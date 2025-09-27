'use client';

import { useRouter } from 'next/navigation';
import { apiPost } from '@/lib/api';

export default function LogoutAllButton() {
  const router = useRouter();

  const handleLogoutAll = async () => {
    if (confirm('Are you sure you want to log out from all devices? This will invalidate all active sessions.')) {
      try {
        await apiPost('/api/auth/logout-all/');
        // Dispatch event to update auth state
        window.dispatchEvent(new Event('riq-auth-changed'));
        router.push('/login');
      } catch (error) {
        console.error('Failed to log out from all devices:', error);
        alert('Failed to log out from all devices. Please try again.');
      }
    }
  };

  return (
    <button
      onClick={handleLogoutAll}
      className="text-sm text-red-600 hover:text-red-800 hover:underline"
    >
      Logout from all devices
    </button>
  );
}
