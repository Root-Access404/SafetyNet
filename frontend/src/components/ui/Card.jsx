export default function Card({ children, className = "", as: Component = "div" }) {
  return (
    <Component
      className={`rounded-[28px] border border-[#e5e5ea] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.04)] ${className}`}
    >
      {children}
    </Component>
  );
}
