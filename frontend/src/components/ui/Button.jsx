import React from "react";

export default function Button({ children, className = "", ...props }) {
  return (
    <button
      className={`inline-flex items-center gap-2 rounded-md px-3 py-2 bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-300 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
