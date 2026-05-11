const fieldLabelClass =
  "block text-[10px] tracking-[0.16em] uppercase text-stone-500 mb-2 font-medium";

const fieldInputClass = (hasError?: boolean) =>
  `w-full bg-transparent border-b py-3 text-[15px] text-stone-800 outline-none transition-colors placeholder:text-stone-300 tracking-wide ${
    hasError
      ? "border-red-400 focus:border-red-500"
      : "border-stone-200 focus:border-stone-800"
  }`;

export { fieldLabelClass, fieldInputClass };

export function FieldInput({
  label,
  placeholder,
  value,
  onChange,
  error,
  onFocus,
  className = "",
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  onFocus?: () => void;
  className?: string;
}) {
  return (
    <div className={`pb-5 ${className}`}>
      <label className={fieldLabelClass}>{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        placeholder={placeholder}
        className={fieldInputClass(!!error)}
      />
      {error && (
        <p className="text-[10px] text-red-500 mt-1.5 tracking-wide">{error}</p>
      )}
    </div>
  );
}
