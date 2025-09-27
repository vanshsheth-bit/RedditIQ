export const metadata = { title: "Privacy Policy - RedditIQ" };

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <section className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>
        <p className="text-sm text-slate-500 mb-8">Last updated: September 8, 2025</p>

        <p className="mb-4">
          This Privacy Policy describes how RedditIQ ("we", "our", or "us") collects, uses, and shares information about you
          when you use our website and services (the "Service").
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">1. Information We Collect</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>Account information (e.g., username, email, name, date of birth).</li>
          <li>Usage data (e.g., pages visited, queries, timestamps).</li>
          <li>Device and log data (e.g., IP address, browser type) for security and analytics.</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-2">2. How We Use Information</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>Provide, maintain, and improve the Service.</li>
          <li>Personalize your experience and respond to requests.</li>
          <li>Protect against fraud, abuse, or security threats.</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-2">3. Sharing of Information</h2>
        <p>
          We do not sell your personal information. We may share information with service providers under contract (e.g., hosting,
          analytics) and as required by law.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">4. Cookies</h2>
        <p>
          We use cookies for authentication and session management. You can control cookies through your browser settings, but disabling
          cookies may impact functionality.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">5. Data Retention</h2>
        <p>
          We retain personal data only as long as necessary to provide the Service and fulfill legal obligations.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">6. Your Rights</h2>
        <p>
          Depending on your location, you may have rights to access, correct, or delete your personal information. Contact us to exercise rights.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">7. Security</h2>
        <p>
          We implement reasonable safeguards to protect information; however, no method of transmission over the Internet is 100% secure.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">8. Changes</h2>
        <p>
          We may update this Policy from time to time. The updated version will be posted here with a new "Last updated" date.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">9. Contact</h2>
        <p>
          Questions about this Policy? Contact us at <a className="text-indigo-600 hover:underline" href="mailto:privacy@redditiq.app">privacy@redditiq.app</a>.
        </p>
      </section>
    </main>
  );
}
