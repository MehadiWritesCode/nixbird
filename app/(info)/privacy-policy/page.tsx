/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

// app/privacy-policy/page.tsx

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="border-b border-stone-100 px-5 lg:px-16 py-14">
        <p className="text-[10px] tracking-[0.28em] uppercase text-[#c4a882] mb-3">
          Legal
        </p>
        <h1
          className="text-5xl font-light text-stone-900 tracking-wide"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          Privacy Policy
        </h1>
        <p className="text-[12px] text-stone-400 mt-3">
          Last updated: January 2025
        </p>
      </div>

      <div className="px-5 lg:px-16 py-14 max-w-3xl">
        <div className="flex flex-col gap-12">
          {[
            {
              title: "Information We Collect",
              content:
                "When you place an order or create an account, we collect your name, phone number, email address, and delivery address. We also collect basic usage data such as pages visited and items viewed to improve your experience.",
            },
            {
              title: "How We Use Your Information",
              content:
                "Your information is used solely to process and deliver your orders, send order updates and confirmations, respond to your queries, and improve our service. We do not sell or share your personal data with third parties for marketing purposes.",
            },
            {
              title: "Payment Security",
              content:
                "We do not store your card or mobile banking credentials. All payments are processed through secure, encrypted payment gateways. Cash on Delivery orders require no payment information at checkout.",
            },
            {
              title: "Cookies",
              content:
                "We use minimal cookies to keep your cart active and remember your preferences. We do not use tracking cookies for advertising. You can disable cookies in your browser settings, though this may affect some features.",
            },
            {
              title: "Data Retention",
              content:
                "We retain your order information for up to 2 years for customer service purposes. You may request deletion of your account and associated data at any time by contacting us.",
            },
            {
              title: "Third-Party Services",
              content:
                "We use trusted courier and payment partners to fulfil your orders. These partners process only the minimum data necessary to deliver your order and are bound by their own privacy policies.",
            },
            {
              title: "Your Rights",
              content:
                "You have the right to access, correct, or delete your personal data at any time. To make a request, contact us at nixbird.fashion@gmail.com and we will respond within 5 business days.",
            },
            {
              title: "Contact",
              content:
                "For any privacy-related concerns, reach us at nixbird.fashion@gmail.com or WhatsApp +880 1724-953889.",
            },
          ].map((section) => (
            <section key={section.title}>
              <h2
                className="text-2xl font-light text-stone-800 mb-4 tracking-wide"
                style={{ fontFamily: "var(--font-cormorant)" }}
              >
                {section.title}
              </h2>
              <p className="text-[13px] font-light leading-[1.9] text-stone-500">
                {section.content}
              </p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
