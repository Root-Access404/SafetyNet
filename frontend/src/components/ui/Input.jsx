import React from "react";

export default function Input({ label, className = "", ...props }) {
  return (
    <label className="block text-left text-sm">
      {label && <span className="text-sm text-gray-700 mb-1 block">{label}</span>}
      <input
        className={`w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-200 ${className}`}
        {...props}
      />
    </label>
  );
}
