import React from "react";
import { resolveImageUrl } from "../../utils/imageUrl";

// Row of pills for picking a category; `selectedId` null means "All". A
// category with a picture (the one uploaded in the admin) shows it in a small
// circle, like the department pills. Scrolls sideways on phones, centred on
// wider screens.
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
      className="flex gap-2 px-1 pb-1 -mx-1 overflow-x-auto sm:flex-wrap sm:justify-center"
    >
      {chips.map(({ id, name, image }) => {
        const isSelected = id === selectedId;
        return (
          <button
            key={id ?? "all"}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(id)}
            className={`shrink-0 flex items-center gap-2 rounded-full border text-xs whitespace-nowrap transition-colors sm:text-sm ${
              image ? "py-1 pl-1 pr-4" : "px-4 py-1.5"
            } ${
              isSelected
                ? "bg-rose-500 border-rose-500 text-white font-medium"
                : "bg-white border-pink-200 text-gray-700 hover:bg-pink-50 hover:border-pink-300"
            }`}
          >
            {image && (
              <img
                src={resolveImageUrl(image)}
                alt=""
                loading="lazy"
                className="object-cover object-top bg-pink-100 rounded-full w-7 h-7 shrink-0 sm:w-8 sm:h-8"
              />
            )}
            {name}
          </button>
        );
      })}
    </div>
  );
}
