import React from 'react';
import Link from 'next/link';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

export const metadata = {
  title: 'Privacy Policy - JetShort',
  description: 'Privacy Policy for JetShort URL Shortener',
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header variant="simple" sticky={true} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 md:py-14">
        <div>
          <h1 className="mb-3 text-5xl font-extrabold leading-[0.95] tracking-[-0.045em] sm:text-6xl">
            Privacy <span className="marker">Policy</span>
          </h1>
          <p className="mb-8 text-sm font-semibold text-muted">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

          <div className="card-pop space-y-8 p-6 sm:p-10">
            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">1. Introduction</h2>
              <p className="font-medium leading-relaxed text-muted">
                JetShort (“we,” “our,” or “us”) is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our URL shortening service. Please read this Privacy Policy carefully. If you do not agree with the terms of this Privacy Policy, please do not access the Service.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">2. Information We Collect</h2>

              <h3 className="mb-2 mt-6 text-lg font-bold">2.1 Information You Provide</h3>
              <p className="font-medium leading-relaxed text-muted mb-3">
                We collect information that you provide directly to us, including:
              </p>
              <ul className="ml-4 list-inside list-disc space-y-2 font-medium text-muted marker:text-ink">
                <li>Account information (name, email address) when you register</li>
                <li>URLs that you shorten using our Service</li>
                <li>Custom aliases you create for shortened links</li>
                <li>Payment information processed through our third-party payment processor (Clerk)</li>
              </ul>

              <h3 className="mb-2 mt-6 text-lg font-bold">2.2 Automatically Collected Information</h3>
              <p className="font-medium leading-relaxed text-muted mb-3">
                When you use the Service, we automatically collect certain information, including:
              </p>
              <ul className="ml-4 list-inside list-disc space-y-2 font-medium text-muted marker:text-ink">
                <li>Click analytics and usage statistics for your shortened links</li>
                <li>IP addresses and browser information</li>
                <li>Device information and operating system</li>
                <li>Usage patterns and preferences</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">3. How We Use Your Information</h2>
              <p className="font-medium leading-relaxed text-muted mb-3">
                We use the information we collect to:
              </p>
              <ul className="ml-4 list-inside list-disc space-y-2 font-medium text-muted marker:text-ink">
                <li>Provide, maintain, and improve the Service</li>
                <li>Process transactions and manage your account</li>
                <li>Send you technical notices and support messages</li>
                <li>Respond to your comments, questions, and requests</li>
                <li>Monitor and analyze usage patterns and trends</li>
                <li>Detect, prevent, and address technical issues</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">4. Information Sharing and Disclosure</h2>
              <p className="font-medium leading-relaxed text-muted mb-3">
                We do not sell, trade, or rent your personal information to third parties. We may share your information in the following circumstances:
              </p>
              <ul className="ml-4 list-inside list-disc space-y-2 font-medium text-muted marker:text-ink">
                <li><strong>Service Providers:</strong> We may share information with third-party service providers who perform services on our behalf, such as payment processing (Clerk), analytics (PostHog), and hosting services</li>
                <li><strong>Legal Requirements:</strong> We may disclose information if required by law or in response to valid requests by public authorities</li>
                <li><strong>Business Transfers:</strong> In the event of a merger, acquisition, or sale of assets, your information may be transferred</li>
                <li><strong>With Your Consent:</strong> We may share information with your explicit consent</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">5. Data Storage and Security</h2>
              <p className="font-medium leading-relaxed text-muted">
                We implement appropriate technical and organizational security measures to protect your personal information. However, no method of transmission over the Internet or electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your information, we cannot guarantee absolute security.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">6. Third-Party Services</h2>
              <p className="font-medium leading-relaxed text-muted mb-3">
                Our Service uses third-party services that may collect information used to identify you:
              </p>
              <ul className="ml-4 list-inside list-disc space-y-2 font-medium text-muted marker:text-ink">
                <li><strong>Clerk:</strong> Used for authentication and user management. Their privacy policy can be found at <Link href="https://clerk.com/legal/privacy" className="font-bold text-ink underline decoration-pop-pink decoration-2 underline-offset-2 hover:bg-pop-yellow" target="_blank" rel="noopener noreferrer">clerk.com/legal/privacy</Link></li>
                <li><strong>PostHog:</strong> Used for analytics and product insights. Their privacy policy can be found at <Link href="https://posthog.com/privacy" className="font-bold text-ink underline decoration-pop-pink decoration-2 underline-offset-2 hover:bg-pop-yellow" target="_blank" rel="noopener noreferrer">posthog.com/privacy</Link></li>
              </ul>
              <p className="font-medium leading-relaxed text-muted mt-4">
                We encourage you to review the privacy policies of these third-party services.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">7. Your Rights and Choices</h2>
              <p className="font-medium leading-relaxed text-muted mb-3">
                Depending on your location, you may have certain rights regarding your personal information, including:
              </p>
              <ul className="ml-4 list-inside list-disc space-y-2 font-medium text-muted marker:text-ink">
                <li>The right to access your personal information</li>
                <li>The right to correct inaccurate information</li>
                <li>The right to delete your personal information</li>
                <li>The right to object to or restrict processing of your information</li>
                <li>The right to data portability</li>
                <li>The right to withdraw consent</li>
              </ul>
              <p className="font-medium leading-relaxed text-muted mt-4">
                To exercise these rights, please contact us using the information provided in the Contact section below.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">8. Data Retention</h2>
              <p className="font-medium leading-relaxed text-muted">
                We retain your personal information for as long as necessary to provide the Service and fulfill the purposes outlined in this Privacy Policy, unless a longer retention period is required or permitted by law. When you delete your account, we will delete or anonymize your personal information, except where we are required to retain it for legal purposes.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">9. Children’s Privacy</h2>
              <p className="font-medium leading-relaxed text-muted">
                Our Service is not intended for children under the age of 13. We do not knowingly collect personal information from children under 13. If you are a parent or guardian and believe your child has provided us with personal information, please contact us immediately.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">10. International Data Transfers</h2>
              <p className="font-medium leading-relaxed text-muted">
                Your information may be transferred to and processed in countries other than your country of residence. These countries may have data protection laws that differ from those in your country. By using the Service, you consent to the transfer of your information to these countries.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">11. Changes to This Privacy Policy</h2>
              <p className="font-medium leading-relaxed text-muted">
                We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the “Last updated” date. You are advised to review this Privacy Policy periodically for any changes.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight">12. Contact Us</h2>
              <p className="font-medium leading-relaxed text-muted">
                If you have any questions about this Privacy Policy or our privacy practices, please contact us at <Link href="https://madebyjet.dev" className="font-bold text-ink underline decoration-pop-pink decoration-2 underline-offset-2 hover:bg-pop-yellow" target="_blank" rel="noopener noreferrer">madebyjet.dev</Link>.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
