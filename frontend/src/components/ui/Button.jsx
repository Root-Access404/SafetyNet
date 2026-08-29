export default function Button({
  children,
  className = "",
  type = "button",
  variant = "primary",
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7cb7ff] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

  const variants = {
    primary:
      "bg-[#0a84ff] text-white shadow-[0_8px_24px_rgba(10,132,255,0.2)] hover:-translate-y-0.5 hover:bg-[#0077ed]",
    secondary:
      "border border-[#d2d2d7] bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#ebebf0]",
    ghost: "bg-transparent text-[#1d1d1f] hover:bg-[#f5f5f7]",
    danger:
      "bg-[#ff3b30] text-white shadow-[0_8px_24px_rgba(255,59,48,0.18)] hover:-translate-y-0.5 hover:bg-[#e6352f]",
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
