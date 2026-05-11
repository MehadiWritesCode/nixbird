export function PaymentOption({
  checked,
  onChange,
  name,
  description,
  value,
  extra,
}: {
  checked: boolean;
  onChange: () => void;
  name: string;
  description: string;
  value: string;
  extra?: React.ReactNode;
}) {
  return (
    <label
      className={`flex items-start gap-3.5 py-4 cursor-pointer transition-all duration-150 border-b ${
        checked ? "border-stone-800" : "border-stone-100 hover:border-stone-300"
      }`}
    >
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
          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-150 ${
            checked ? "border-stone-800" : "border-stone-300"
          }`}
        >
          {checked && <div className="w-1.5 h-1.5 rounded-full bg-stone-800" />}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium text-stone-800 tracking-wide">
          {name}
        </p>
        <p className="text-[12px] text-stone-400 tracking-wide mt-0.5">
          {description}
        </p>
        {extra}
      </div>
    </label>
  );
}
