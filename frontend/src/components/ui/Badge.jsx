import React from "react";

export default function Badge({ children, variant = "default", className = "" }) {
  const base = "inline-flex items-center px-2 py-1 rounded-full text-sm font-medium";

  const variants = {
    default: "bg-gray-100 text-gray-800",
    success: "bg-green-100 text-green-800",
    warning: "bg-yellow-100 text-yellow-800",
    danger: "bg-red-100 text-red-800",
  };

  return (
    <span className={`${base} ${variants[variant] || variants.default} ${className}`}>
      {children}
    </span>
  );
}
