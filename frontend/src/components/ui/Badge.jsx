export default function Badge({ children, variant = "neutral", className = "" }) {
  const base =
    "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-[0.02em]";

  const variants = {
    neutral: "border-[#e5e5ea] bg-[#f5f5f7] text-[#3a3a3c]",
    success: "border-[#cfe9d6] bg-[#edf7ee] text-[#186b3a]",
    warning: "border-[#f4d68a] bg-[#fff4d6] text-[#8a5d00]",
    danger: "border-[#efc7c7] bg-[#fbe9e9] text-[#a32727]",
    info: "border-[#d2e3ff] bg-[#edf3ff] text-[#0a3d91]",
    purple: "border-[#ddd0ff] bg-[#f3ecff] text-[#5f3dc4]",
  };

  return (
    <span className={`${base} ${variants[variant] || variants.neutral} ${className}`}>
      {children}
    </span>
  );
}
