import React from "react";
import { IoArrowForward } from "react-icons/io5";

// Title row of a product panel: name and count on the left, an optional
// action ("View all") on the right, with a divider underneath.
export default function SectionHeader({ id, title, subtitle, actionLabel, onAction }) {
  return (
    <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-pink-100">
      <div className="flex flex-wrap items-baseline min-w-0 gap-x-3 gap-y-1">
        <h2 id={id} className="font-serif text-xl text-gray-900 sm:text-2xl">
          {title}
        </h2>
        {subtitle && <span className="text-xs text-gray-500">{subtitle}</span>}
      </div>
      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-full shrink-0 text-rose-600 hover:bg-rose-50"
        >
          {actionLabel} <IoArrowForward className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
