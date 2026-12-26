import React from "react";

// Row of small text pills for picking a category; `selectedId` null means
// "All". Scrolls sideways on phones, centred on wider screens.
export default function CategoryChips({
  categories,
  selectedId,
  onSelect,
  label = "Categories",
  allLabel = "All",
}) {
  const chips = [{ id: null, name: allLabel }].concat(categories);

  return (
    <div
      role="group"
      aria-label={label}
      className="flex gap-2 -mx-1 px-1 overflow-x-auto sm:flex-wrap sm:justify-center"
    >
      {chips.map(({ id, name }) => {
        const isSelected = id === selectedId;
        return (
          <button
            key={id ?? "all"}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(id)}
            className={`shrink-0 px-4 py-1.5 rounded-full border text-xs whitespace-nowrap transition-colors sm:text-sm ${
              isSelected
                ? "bg-rose-500 border-rose-500 text-white font-medium"
                : "bg-white border-pink-200 text-gray-700 hover:bg-pink-50 hover:border-pink-300"
            }`}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}
