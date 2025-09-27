function computeDefaultApiBase() {
  if (typeof window !== "undefined") {
    const host = window.location.hostname; // 'localhost' or '127.0.0.1'
    const protocol = window.location.protocol; // http: or https:
    return `${protocol}//${host}:8000`;
  }
  // SSR fallback
  return "http://127.0.0.1:8000";
}

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || computeDefaultApiBase();

// Request queue for handling 401 responses
let isRefreshing = false;
let refreshFailedAt: number | null = null; // ms timestamp of last refresh failure
let announcedAuthLoss = false; // ensure we only announce once per failure window

interface QueuedRequest<T = any> {
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (reason?: any) => void;
  config: RequestInit;
  url: string;
  method: string;
}

let failedQueue: QueuedRequest[] = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  // Process all queued requests
  failedQueue.forEach(({ resolve, reject, config, url, method }) => {
    if (error) {
      reject(error);
      return;
    }

    // Retry the request with the new token
    const headers = new Headers(config.headers);
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    // Create a new request with updated headers
    const newConfig = { ...config, headers };
    
    // Execute the request
    fetch(url, newConfig)
      .then(async (response) => {
        if (!response.ok) {
          throw await response.text().then(text => ({
            status: response.status,
            statusText: response.statusText,
            message: text || response.statusText
          }));
        }
        return response.json();
      })
      .then(data => resolve(data))
      .catch(err => reject(err));
  });
  
  // Clear the queue
  failedQueue = [];
};

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const text = await response.text();
    // Normalize error message as JSON string if possible
    let message = text || `${response.status} ${response.statusText}`;
    try {
      const parsed = JSON.parse(text);
      message = JSON.stringify(parsed);
    } catch {}
    // If unauthorized, signal special case
    if (response.status === 401) {
      const err = new Error('UNAUTHORIZED');
      // @ts-expect-error attach detail
      err.__body = message;
      throw err;
    }
    const err = new Error(message);
    // @ts-expect-error attach detail
    err.__status = response.status;
    throw err;
  }
  
  // Handle 204 No Content responses
  if (response.status === 204) {
    return {} as T;
  }
  
  return response.json();
}

export async function apiRequest<T>(
  path: string, 
  method: string, 
  body?: unknown,
  options: RequestInit = {}
): Promise<T> {
  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include' as const,
    ...options,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, config);
    return await handleResponse<T>(response);
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      // If we've recently failed a refresh, avoid hammering the backend
      const now = Date.now();
      if (refreshFailedAt && (now - refreshFailedAt) < 5000) { // 5s backoff
        const e = new Error('Unauthorized');
        throw e;
      }
      // Avoid refresh flow for auth endpoints themselves
      if (path.startsWith('/api/auth/') && path !== '/api/auth/me/') {
        // Re-throw with original body if present
        const e = new Error((error as any).__body || 'Unauthorized');
        throw e;
      }
      // If we're already refreshing, add to queue
      if (isRefreshing) {
        return new Promise<T>((resolve, reject) => {
          failedQueue.push({ 
            resolve: resolve as (value: any) => void, 
            reject, 
            config, 
            url: `${API_BASE_URL}${path}`, 
            method 
          });
        });
      }

      isRefreshing = true;

      try {
        // Try to refresh the token
        const { access } = await apiRequest<{ access: string }>(
          '/api/auth/refresh/',
          'POST',
          undefined,
          { credentials: 'include' }
        );

        // Update the original request with the new token
        const headers = new Headers(config.headers);
        headers.set('Authorization', `Bearer ${access}`);
        
        // Retry the original request
        const response = await fetch(`${API_BASE_URL}${path}`, {
          ...config,
          headers,
        });

        // Process any queued requests
        processQueue(null, access);
        
        return handleResponse<T>(response);
      } catch (refreshError) {
        // If refresh fails, clear auth and redirect to login
        processQueue(refreshError as Error);
        refreshFailedAt = Date.now();
        if (!announcedAuthLoss) {
            window.dispatchEvent(new Event('riq-auth-changed'));
            announcedAuthLoss = true;
        }
        throw refreshError;
      } finally {
        isRefreshing = false;
      }
    }
    
    throw error;
  }
}

export async function apiGet<T>(path: string, options: RequestInit = {}): Promise<T> {
  return apiRequest<T>(path, 'GET', undefined, {
    ...options,
    cache: 'no-store',
  });
}

export async function apiPost<T>(path: string, body?: unknown, options: RequestInit = {}): Promise<T> {
  return apiRequest<T>(path, 'POST', body, options);
}

export async function apiPut<T>(path: string, body?: unknown, options: RequestInit = {}): Promise<T> {
  return apiRequest<T>(path, 'PUT', body, options);
}

export async function apiDelete<T>(path: string, options: RequestInit = {}): Promise<T> {
  return apiRequest<T>(path, 'DELETE', undefined, options);
}
