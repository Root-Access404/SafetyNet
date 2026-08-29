export default function Input({ label, id, className = "", ...props }) {
  return (
    <label htmlFor={id} className="block text-left text-sm text-[#3a3a3c]">
      {label && <span className="mb-2 block font-medium text-[#1d1d1f]">{label}</span>}
      <input
        id={id}
        className={`w-full rounded-2xl border border-[#d2d2d7] bg-[#f5f5f7] px-3.5 py-3 text-[15px] text-[#1d1d1f] placeholder:text-[#8e8e93] transition duration-200 focus:border-[#0a84ff] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#dfeeff] ${className}`}
        {...props}
      />
    </label>
  );
}
