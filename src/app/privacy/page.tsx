export default function PrivacyPolicy() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
      <p className="text-sm text-gray-500 mb-8">Last updated: January 29, 2026</p>

      <div className="space-y-6 text-gray-700">
        <section>
          <h2 className="text-xl font-semibold mb-2">1. Information We Collect</h2>
          <p>When you use Bloom, we collect:</p>
          <ul className="list-disc ml-6 mt-2 space-y-1">
            <li>Account information (Discord username, email, avatar)</li>
            <li>Content you upload for distribution (videos, images, text)</li>
            <li>Connected platform tokens (encrypted, used only for posting)</li>
            <li>Scheduling preferences and post history</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">2. How We Use Your Information</h2>
          <p>We use your information to:</p>
          <ul className="list-disc ml-6 mt-2 space-y-1">
            <li>Distribute your content to selected platforms</li>
            <li>Schedule and manage your posts</li>
            <li>Authenticate your identity</li>
            <li>Improve the Service</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">3. Data Sharing</h2>
          <p>
            We do not sell your personal information. We share data only with the
            social media platforms you explicitly connect (TikTok, Instagram, YouTube)
            for the purpose of publishing your content. No data is shared with
            advertisers or other third parties.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">4. Data Storage &amp; Security</h2>
          <p>
            Your data is stored securely. Platform credentials are encrypted at rest.
            We use industry-standard security measures to protect your information.
            Uploaded content is stored only as long as needed for distribution.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">5. Third-Party Platforms</h2>
          <p>
            When you connect a social media account, that platform may collect data
            according to their own privacy policy. We encourage you to review the
            privacy policies of TikTok, Instagram/Meta, and YouTube/Google.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">6. Your Rights</h2>
          <p>You have the right to:</p>
          <ul className="list-disc ml-6 mt-2 space-y-1">
            <li>Access your personal data</li>
            <li>Delete your account and all associated data</li>
            <li>Disconnect any linked platform at any time</li>
            <li>Export your data</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">7. Cookies</h2>
          <p>
            We use essential cookies for authentication and session management.
            No tracking or advertising cookies are used.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">8. Children&apos;s Privacy</h2>
          <p>
            Bloom is not intended for users under 13 years of age. We do not
            knowingly collect information from children.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">9. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will notify
            users of significant changes through the Service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-2">10. Contact</h2>
          <p>
            For privacy-related questions, contact us at privacy@usebloom.app.
          </p>
        </section>
      </div>
    </main>
  );
}
