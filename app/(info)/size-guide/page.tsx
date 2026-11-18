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

// app/size-guide/page.tsx

export default function SizeGuidePage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <div className="border-b border-stone-100 px-5 lg:px-16 py-14">
        <p className="text-[10px] tracking-[0.28em] uppercase text-[#c4a882] mb-3">
          Fit perfectly
        </p>
        <h1
          className="text-5xl font-light text-stone-900 tracking-wide"
          style={{ fontFamily: "var(--font-cormorant)" }}
        >
          Size Guide
        </h1>
      </div>

      <div className="px-5 lg:px-16 py-14 max-w-5xl">
        {/* Note */}
        <p className="text-[13px] font-light leading-[1.9] text-stone-500 mb-12">
          All measurements are in centimeters (cm). We recommend measuring
          yourself and comparing with our size chart below for the best fit. If
          you are between sizes, we suggest sizing up.
        </p>

        {/* T-Shirts & Tops */}
        <section className="mb-14">
          <h2
            className="text-2xl font-light text-stone-800 mb-6 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            T-Shirts & Tops
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px] text-stone-600">
              <thead>
                <tr className="border-b border-stone-200">
                  <th className="text-left py-3 pr-8 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Size
                  </th>
                  <th className="text-left py-3 pr-8 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Chest (cm)
                  </th>
                  <th className="text-left py-3 pr-8 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Shoulder (cm)
                  </th>
                  <th className="text-left py-3 pr-8 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Length (cm)
                  </th>
                  <th className="text-left py-3 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Sleeve (cm)
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    size: "S",
                    chest: "96–101",
                    shoulder: "43",
                    length: "69",
                    sleeve: "20",
                  },
                  {
                    size: "M",
                    chest: "101–106",
                    shoulder: "45",
                    length: "71",
                    sleeve: "21",
                  },
                  {
                    size: "L",
                    chest: "106–111",
                    shoulder: "47",
                    length: "73",
                    sleeve: "22",
                  },
                  {
                    size: "XL",
                    chest: "111–116",
                    shoulder: "49",
                    length: "75",
                    sleeve: "23",
                  },
                  {
                    size: "XXL",
                    chest: "116–121",
                    shoulder: "51",
                    length: "77",
                    sleeve: "24",
                  },
                ].map((row) => (
                  <tr
                    key={row.size}
                    className="border-b border-stone-100 hover:bg-stone-50 transition-colors"
                  >
                    <td className="py-3.5 pr-8 font-medium text-stone-800">
                      {row.size}
                    </td>
                    <td className="py-3.5 pr-8">{row.chest}</td>
                    <td className="py-3.5 pr-8">{row.shoulder}</td>
                    <td className="py-3.5 pr-8">{row.length}</td>
                    <td className="py-3.5">{row.sleeve}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Pants & Bottoms */}
        <section className="mb-14">
          <h2
            className="text-2xl font-light text-stone-800 mb-6 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            Pants & Bottoms
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-[12px] text-stone-600">
              <thead>
                <tr className="border-b border-stone-200">
                  <th className="text-left py-3 pr-8 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Size
                  </th>
                  <th className="text-left py-3 pr-8 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Waist (cm)
                  </th>
                  <th className="text-left py-3 pr-8 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Hip (cm)
                  </th>
                  <th className="text-left py-3 text-[10px] tracking-[0.18em] uppercase text-stone-400 font-normal">
                    Inseam (cm)
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  { size: "S", waist: "72–76", hip: "90–94", inseam: "74" },
                  { size: "M", waist: "76–80", hip: "94–98", inseam: "76" },
                  { size: "L", waist: "80–84", hip: "98–102", inseam: "78" },
                  { size: "XL", waist: "84–88", hip: "102–106", inseam: "80" },
                  { size: "XXL", waist: "88–94", hip: "106–110", inseam: "82" },
                ].map((row) => (
                  <tr
                    key={row.size}
                    className="border-b border-stone-100 hover:bg-stone-50 transition-colors"
                  >
                    <td className="py-3.5 pr-8 font-medium text-stone-800">
                      {row.size}
                    </td>
                    <td className="py-3.5 pr-8">{row.waist}</td>
                    <td className="py-3.5 pr-8">{row.hip}</td>
                    <td className="py-3.5">{row.inseam}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* How to Measure */}
        <section className="mb-14">
          <h2
            className="text-2xl font-light text-stone-800 mb-6 tracking-wide"
            style={{ fontFamily: "var(--font-cormorant)" }}
          >
            How to Measure
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
            {[
              {
                label: "Chest",
                desc: "Measure around the fullest part of your chest, keeping the tape horizontal.",
              },
              {
                label: "Shoulder",
                desc: "Measure from the edge of one shoulder to the other across the back.",
              },
              {
                label: "Waist",
                desc: "Measure around your natural waistline, keeping the tape comfortably loose.",
              },
              {
                label: "Hip",
                desc: "Measure around the fullest part of your hips, about 20cm below the waist.",
              },
              {
                label: "Inseam",
                desc: "Measure from the crotch seam to the bottom of the leg along the inner leg.",
              },
              {
                label: "Sleeve",
                desc: "Measure from the shoulder seam to the end of the sleeve.",
              },
            ].map((item) => (
              <div key={item.label} className="flex gap-4">
                <div className="w-px bg-stone-200 shrink-0 mt-1" />
                <div>
                  <p className="text-[11px] tracking-[0.14em] uppercase text-stone-800 font-medium mb-1.5">
                    {item.label}
                  </p>
                  <p className="text-[13px] font-light leading-[1.8] text-stone-500">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Note */}
        <div className="border border-stone-100 p-6 bg-stone-50">
          <p className="text-[10px] tracking-[0.18em] uppercase text-stone-400 mb-2">
            Please note
          </p>
          <p className="text-[13px] font-light leading-[1.8] text-stone-500">
            Measurements may vary slightly depending on the garment style and
            fabric. All sizes are approximate. If you need help choosing your
            size, feel free to contact us via WhatsApp or email.
          </p>
        </div>
      </div>
    </main>
  );
}
