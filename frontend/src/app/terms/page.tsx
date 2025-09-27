export const metadata = { title: "Terms of Service - RedditIQ" };

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <section className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-bold mb-6">Terms of Service</h1>
        <p className="text-sm text-slate-500 mb-8">Last updated: September 8, 2025</p>

        <h2 className="text-xl font-semibold mt-8 mb-2">1. Agreement to Terms</h2>
        <p>
          By accessing or using RedditIQ (the "Service"), you agree to be bound by these Terms. If you disagree with any part of the terms,
          then you may not access the Service.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">2. Service Description</h2>
        <p>
          RedditIQ provides summarized insights from Reddit content along with references. We are not affiliated with Reddit.
          Content originates from third-party sources and may change or be removed at any time.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">3. Accounts</h2>
        <p>
          You are responsible for safeguarding the password you use to access the Service and for any activities or actions under your account.
          You agree not to disclose your password to any third party.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">4. Acceptable Use</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>Do not misuse the Service, including attempting to access it using a method other than the interface provided.</li>
          <li>Do not infringe on intellectual property rights or violate any law in your jurisdiction.</li>
          <li>Do not attempt to harm or overload our infrastructure.</li>
        </ul>

        <h2 className="text-xl font-semibold mt-8 mb-2">5. Intellectual Property</h2>
        <p>
          The Service and its original content, features and functionality are and will remain the exclusive property of RedditIQ and its licensors.
          Third-party trademarks and content are owned by their respective owners.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">6. Termination</h2>
        <p>
          We may terminate or suspend access to our Service immediately, without prior notice or liability, for any reason whatsoever,
          including without limitation if you breach the Terms.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">7. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by law, RedditIQ and its suppliers shall not be liable for any indirect, incidental, special,
          consequential or punitive damages.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">8. Changes</h2>
        <p>
          We may modify these Terms at any time. The updated version will be indicated by an updated "Last updated" date and will be effective when posted.
        </p>

        <h2 className="text-xl font-semibold mt-8 mb-2">9. Contact</h2>
        <p>
          Questions about these Terms? Contact us at <a className="text-indigo-600 hover:underline" href="mailto:support@redditiq.app">support@redditiq.app</a>.
        </p>
      </section>
    </main>
  );
}
