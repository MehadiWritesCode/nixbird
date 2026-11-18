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

// app/terms-of-service/page.tsx

export default function TermsOfServicePage() {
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
          Terms of Service
        </h1>
        <p className="text-[12px] text-stone-400 mt-3">
          Last updated: January 2025
        </p>
      </div>

      <div className="px-5 lg:px-16 py-14 max-w-3xl">
        <div className="flex flex-col gap-12">
          {[
            {
              title: "Acceptance of Terms",
              content:
                "By accessing or using the Nixbird website and placing orders, you agree to be bound by these Terms of Service. If you do not agree, please do not use our services.",
            },
            {
              title: "Products & Pricing",
              content:
                "All prices are listed in Bangladeshi Taka (৳) and include applicable taxes. We reserve the right to change prices at any time without prior notice. Product images are for illustration purposes; actual colours may vary slightly due to screen differences.",
            },
            {
              title: "Orders & Payment",
              content:
                "An order is confirmed only after successful payment or COD confirmation. We reserve the right to cancel any order due to stock unavailability or suspected fraudulent activity. In such cases, any payment made will be fully refunded.",
            },
            {
              title: "Shipping & Delivery",
              content:
                "Delivery timelines are estimates and not guaranteed. Nixbird is not liable for delays caused by courier partners, natural events, or circumstances beyond our control. Risk of loss passes to you upon delivery.",
            },
            {
              title: "Returns & Exchanges",
              content:
                "Returns and exchanges are subject to our Returns Policy. Items must be returned in original condition within 7 days of delivery. We reserve the right to refuse returns that do not meet our stated conditions.",
            },
            {
              title: "Intellectual Property",
              content:
                "All content on this website — including images, text, logos, and design — is the property of Nixbird and may not be reproduced, distributed, or used without written permission.",
            },
            {
              title: "Limitation of Liability",
              content:
                "Nixbird is not liable for any indirect, incidental, or consequential damages arising from the use of our products or services. Our maximum liability is limited to the value of the order in question.",
            },
            {
              title: "Governing Law",
              content:
                "These terms are governed by the laws of Bangladesh. Any disputes shall be subject to the exclusive jurisdiction of the courts of Dhaka, Bangladesh.",
            },
            {
              title: "Changes to Terms",
              content:
                "We may update these terms from time to time. Continued use of our website after changes constitutes acceptance of the updated terms.",
            },
            {
              title: "Contact",
              content:
                "For any questions about these terms, contact us at nixbird.fashion@gmail.com or WhatsApp +880 1724-953889.",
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
