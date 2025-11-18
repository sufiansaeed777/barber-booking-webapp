// src/components/TermsAndConditionsSection.tsx
import React, { useEffect } from 'react';

function TermsAndConditionsSection() {
  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    // Removed id="terms" and scroll-mt as it's a full page now
    // Added padding for page content
    <section className="bg-white py-12 md:py-16"> {/* Reduced top padding slightly as navbar offset is in App.tsx */}
      <div className="container mx-auto px-4">
        <h1 className="text-3xl md:text-4xl font-bold text-center mb-8 md:mb-12 text-black">
          Terms of Service
        </h1>
        <div className="prose prose-lg max-w-3xl mx-auto text-gray-700">
          <p className="text-sm text-gray-500 mb-4">Last Updated: May 7, 2025</p>

          <h3>1. Acceptance of Terms</h3>
          <p>
            By accessing and using the Uzzi Clips website and booking services, you agree to be bound by these Terms of Service ("Terms").
            If you do not agree to all of these Terms, do not use this website or our services. We may update these Terms from time to time,
            and your continued use of the service constitutes acceptance of such changes.
          </p>

          <h3>2. Services</h3>
          <p>
            Uzzi Clips provides barbering services as listed on our website. All services are subject to availability.
            We reserve the right to refuse service to anyone for any reason at any time. Prices for our services are subject to change without notice.
          </p>

          <h3>3. Bookings and Cancellations</h3>
          <p>
            Appointments can be booked through our website or by contacting us directly. We require at least [e.g., 24 hours'] notice for cancellations or rescheduling.
            Failure to provide sufficient notice or no-shows may result in a cancellation fee or refusal of future bookings.
          </p>

          <h3>4. User Conduct</h3>
          <p>
            You agree to use our website and services for lawful purposes only. You are responsible for providing accurate information when booking appointments.
            Any abusive, threatening, or inappropriate behavior towards our staff or other clients will not be tolerated and may result in refusal of service
            and a ban from our premises and services.
          </p>

          <h3>5. Limitation of Liability</h3>
          <p>
            To the fullest extent permitted by applicable law, Uzzi Clips shall not be liable for any indirect, incidental, special, consequential,
            or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill,
            or other intangible losses, resulting from (a) your access to or use of or inability to access or use the services;
            (b) any conduct or content of any third party on the services.
          </p>

          <h3>6. Intellectual Property</h3>
          <p>
            All content on this website, including text, graphics, logos (like the Uzzi Clips logo), images, and software, is the property of
            Uzzi Clips or its content suppliers and protected by UK and international copyright laws.
          </p>

          <h3>7. Governing Law</h3>
          <p>
            These Terms shall be governed and construed in accordance with the laws of England and Wales, without regard to its conflict of law provisions.
          </p>

          <h3>8. Contact Us</h3>
          <p>
            If you have any questions about these Terms, please contact us at {import.meta.env.VITE_BUSINESS_EMAIL || 'robel@uzziclips.vip'}.
          </p>
          <p className="mt-6 text-xs text-gray-500">
            <strong>Disclaimer:</strong> This is a template Terms of Service. It is recommended to consult with a legal professional
            to ensure it meets your specific business needs and legal obligations.
          </p>
        </div>
      </div>
    </section>
  );
}

export default TermsAndConditionsSection;
