// src/components/PrivacyPolicySection.tsx
import React from 'react';

function PrivacyPolicySection() {
  return (
    <section id="privacy" className="bg-gray-50 py-16 scroll-mt-16"> {/* Alternating background color */}
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-8 md:mb-12 text-black">
          Privacy Policy
        </h2>
        <div className="prose prose-lg max-w-3xl mx-auto text-gray-700"> {/* Using Tailwind Typography */}
          <p className="text-sm text-gray-500 mb-4">Last Updated: May 7, 2025</p>

          <h3>1. Introduction</h3>
          <p>
            Uzzi Clips ("we", "us", or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect,
            use, disclose, and safeguard your information when you visit our website or use our booking services.
          </p>

          <h3>2. Information We Collect</h3>
          <p>
            We may collect personal information from you such as your name, phone number, email address, and booking history
            when you make an appointment. We may also collect non-personal information, such as browser type, operating system,
            and website usage data through cookies or similar technologies.
          </p>

          <h3>3. How We Use Your Information</h3>
          <p>
            We use the information we collect to:
          </p>
          <ul>
            <li>Provide, operate, and maintain our services (e.g., manage your bookings).</li>
            <li>Improve, personalize, and expand our services.</li>
            <li>Communicate with you, such as sending appointment reminders or updates.</li>
            <li>Comply with legal obligations.</li>
            {/* TODO: Client to specify other uses, e.g., marketing if consent is obtained */}
          </ul>

          <h3>4. Sharing Your Information</h3>
          <p>
            We do not sell, trade, or otherwise transfer to outside parties your personally identifiable information except as described in this policy.
            We may share information with trusted third parties who assist us in operating our website, conducting our business, or servicing you,
            so long as those parties agree to keep this information confidential (e.g., booking system provider, if any). We may also release your
            information when we believe release is appropriate to comply with the law, enforce our site policies, or protect ours or others' rights,
            property, or safety.
          </p>

          <h3>5. Data Security</h3>
          <p>
            We implement a variety of security measures to maintain the safety of your personal information. However, no method of
            transmission over the Internet or method of electronic storage is 100% secure.
          </p>

          <h3>6. Your Data Protection Rights (GDPR/UK GDPR)</h3>
          <p>
            If you are a resident of the UK or European Economic Area (EEA), you have certain data protection rights. These include the right to access,
            correct, update, or request deletion of your personal information. If you wish to exercise any of these rights, please contact us.
            {/* TODO: Client to detail how users can exercise these rights */}
          </p>

          <h3>7. Cookies</h3>
          <p>
            Our website may use "cookies" to enhance user experience. You can set your web browser to refuse cookies or to alert you when cookies are being sent.
            If you do so, note that some parts of the site may not function properly.
          </p>

          <h3>8. Changes to This Privacy Policy</h3>
          <p>
            We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.
            You are advised to review this Privacy Policy periodically for any changes.
          </p>

          <h3>9. Contact Us</h3>
          <p>
            If you have any questions about this Privacy Policy, please contact us at {import.meta.env.VITE_BUSINESS_EMAIL || 'robel@uzziclips.vip'}.
          </p>
          <p className="mt-6 text-xs text-gray-500">
            <strong>Disclaimer:</strong> This is a template Privacy Policy. It is crucial to consult with a legal professional
            to ensure it is tailored to your specific data processing activities and complies with all relevant data protection laws (like GDPR and UK GDPR).
          </p>
        </div>
      </div>
    </section>
  );
}

export default PrivacyPolicySection;
