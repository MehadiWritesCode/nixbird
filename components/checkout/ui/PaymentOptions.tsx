"use client";

import { ReactNode } from "react";

type Props = {
  value: string;
  name: string;
  description: string;
  checked: boolean;
  onChange: () => void;
  extra?: ReactNode;
};

export function PaymentOption({
  value,
  name,
  description,
  checked,
  onChange,
  extra,
}: Props) {
  return (
    <div
      className="py-4 border-b border-zinc-100 cursor-pointer transition-all duration-150"
      onClick={onChange}
    >
      <div className="flex items-start gap-4">
        {/* Radio */}
        <div className="mt-0.5 shrink-0">
          <input
            type="radio"
            name="payment"
            value={value}
            checked={checked}
            onChange={onChange}
            className="sr-only"
          />
          <div
            className={`w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
              checked ? "border-zinc-900" : "border-zinc-300"
            }`}
          >
            {checked && <div className="w-2 h-2 rounded-full bg-zinc-900" />}
          </div>
        </div>

        {/* Label */}
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold tracking-wide mb-0.5 text-zinc-800">
            {name}
          </p>
          <p className="text-[12px] tracking-wide text-zinc-400">
            {description}
          </p>
          {extra}
        </div>
      </div>
    </div>
  );
}
