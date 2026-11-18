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

// app/contact/page.tsx
"use client";

import Link from "next/link";
import { useState } from "react";

const WHATSAPP_NUMBER = "8801724953889";
const EMAIL_ADDRESS = "nixbird.fashion@gmail.com";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sent, setSent] = useState(false);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit() {
    if (!form.name || !form.email || !form.message) return;
    const mailtoLink = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(form.subject || "Contact from Nixbird website")}&body=${encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`)}`;
    window.location.href = mailtoLink;
    setSent(true);
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <div className="border-b border-stone-100 px-5 lg:px-16 py-14">
        <p className="text-[10px] tracking-[0.28em] uppercase text-[#c4a882] mb-3">
          We`d love to hear from you
        </p>
        <h1
          className="text-5xl font-light text-stone-900 tracking-wide"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          Contact Us
        </h1>
      </div>

      <div className="px-5 lg:px-16 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 max-w-5xl">
          {/* Left — Form */}
          <div>
            <p className="text-[13px] font-light leading-[1.9] text-stone-500 mb-10">
              Have a question about sizing, your order, or just want to say
              hello? Fill out the form and we`ll get back to you within 24
              hours.
            </p>

            {!sent ? (
              <div className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] tracking-[0.18em] uppercase text-stone-400">
                      Name
                    </label>
                    <input
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className="border border-stone-200 px-4 py-3 text-[13px] text-stone-800 placeholder:text-stone-300 outline-none focus:border-stone-500 transition-colors bg-white"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] tracking-[0.18em] uppercase text-stone-400">
                      Email
                    </label>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
                      className="border border-stone-200 px-4 py-3 text-[13px] text-stone-800 placeholder:text-stone-300 outline-none focus:border-stone-500 transition-colors bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] tracking-[0.18em] uppercase text-stone-400">
                    Subject
                  </label>
                  <select
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    className="border border-stone-200 px-4 py-3 text-[13px] text-stone-800 outline-none focus:border-stone-500 transition-colors bg-white appearance-none cursor-pointer"
                  >
                    <option value="">Select a topic</option>
                    <option value="Order Inquiry">Order Inquiry</option>
                    <option value="Return or Exchange">
                      Return or Exchange
                    </option>
                    <option value="Sizing Help">Sizing Help</option>
                    <option value="Payment Issue">Payment Issue</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] tracking-[0.18em] uppercase text-stone-400">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Tell us how we can help..."
                    className="border border-stone-200 px-4 py-3 text-[13px] text-stone-800 placeholder:text-stone-300 outline-none focus:border-stone-500 transition-colors bg-white resize-none"
                  />
                </div>

                <button
                  onClick={handleSubmit}
                  className="w-full bg-stone-900 text-white text-[11px] tracking-[0.14em] uppercase py-3.5 hover:bg-black transition-colors mt-2"
                >
                  Send Message
                </button>
              </div>
            ) : (
              <div className="border border-stone-100 p-8 bg-stone-50 text-center">
                <p
                  className="text-3xl font-light text-stone-800 mb-3"
                  style={{ fontFamily: "var(--font-cormorant)" }}
                >
                  Message Sent
                </p>
                <p className="text-[13px] font-light text-stone-500 mb-6">
                  We`ll get back to you within 24 hours.
                </p>
                <button
                  onClick={() => {
                    setSent(false);
                    setForm({ name: "", email: "", subject: "", message: "" });
                  }}
                  className="text-[11px] tracking-[0.12em] uppercase text-stone-400 hover:text-stone-700 transition-colors border-b border-stone-200 pb-0.5"
                >
                  Send another message
                </button>
              </div>
            )}
          </div>

          {/* Right — Info */}
          <div className="flex flex-col gap-10 lg:pt-2">
            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400 mb-4">
                Quick Contact
              </p>
              <div className="flex flex-col gap-4">
                <Link
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 group"
                >
                  <div className="w-10 h-10 border border-stone-200 flex items-center justify-center group-hover:border-stone-800 group-hover:bg-stone-800 transition-all">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="text-stone-400 group-hover:text-white transition-colors"
                    >
                      <path d="M20.52 3.48A11.93 11.93 0 0 0 12 0C5.37 0 0 5.37 0 12c0 2.11.55 4.17 1.59 5.98L0 24l6.19-1.62A11.94 11.94 0 0 0 12 24c6.63 0 12-5.37 12-12 0-3.2-1.25-6.21-3.48-8.52zM12 22c-1.85 0-3.66-.5-5.23-1.43l-.37-.22-3.87 1.01 1.04-3.76-.24-.39A9.94 9.94 0 0 1 2 12C2 6.48 6.48 2 12 2c2.67 0 5.18 1.04 7.07 2.93A9.93 9.93 0 0 1 22 12c0 5.52-4.48 10-10 10zm5.44-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.6-.91-2.19-.24-.57-.48-.5-.67-.5-.17 0-.37-.02-.57-.02s-.52.07-.8.37c-.27.3-1.04 1.01-1.04 2.47s1.06 2.87 1.21 3.07c.15.2 2.09 3.19 5.06 4.47.71.3 1.26.48 1.69.62.71.22 1.36.19 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[11px] tracking-[0.12em] uppercase text-stone-400 mb-0.5">
                      WhatsApp
                    </p>
                    <p className="text-[13px] text-stone-800">
                      +880 1724-953889
                    </p>
                  </div>
                </Link>

                <Link
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="flex items-center gap-4 group"
                >
                  <div className="w-10 h-10 border border-stone-200 flex items-center justify-center group-hover:border-stone-800 group-hover:bg-stone-800 transition-all">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-stone-400 group-hover:text-white transition-colors"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="M2 7l10 7 10-7" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[11px] tracking-[0.12em] uppercase text-stone-400 mb-0.5">
                      Email
                    </p>
                    <p className="text-[13px] text-stone-800">
                      {EMAIL_ADDRESS}
                    </p>
                  </div>
                </Link>
              </div>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400 mb-4">
                Business Hours
              </p>
              <div className="flex flex-col gap-2">
                {[
                  { day: "Saturday – Thursday", time: "10:00 AM – 8:00 PM" },
                  { day: "Friday", time: "Closed" },
                ].map((item) => (
                  <div
                    key={item.day}
                    className="flex items-center justify-between border-b border-stone-100 pb-2"
                  >
                    <p className="text-[13px] font-light text-stone-500">
                      {item.day}
                    </p>
                    <p className="text-[13px] font-light text-stone-800">
                      {item.time}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400 mb-4">
                Location
              </p>
              <p className="text-[13px] font-light leading-[1.8] text-stone-500">
                Dhaka, Bangladesh
                <br />
                Online orders only — no physical store.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
