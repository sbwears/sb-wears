import React from "react";

// Two large image tiles with "Coming soon" centred on each, for a department
// that has no products yet. A slot without an image shows a soft pink tile.
export default function ComingSoonTiles({ images = [], label }) {
  return (
    <div className="grid max-w-xl grid-cols-2 gap-3 mx-auto sm:gap-5">
      {[0, 1].map((index) => {
        const image = images[index];
        return (
          <div
            key={index}
            className="relative overflow-hidden bg-gradient-to-br from-pink-200 to-pink-300 rounded-2xl aspect-[4/5]"
          >
            {image && (
              <img
                src={image}
                alt={`${label} coming soon`}
                className={`object-cover w-full h-full ${
                  // the same picture twice reads as a pair when the second is mirrored
                  index === 1 && images[0] === image ? "-scale-x-100" : ""
                }`}
              />
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-white/10">
              <span className="px-4 py-1.5 font-serif text-base tracking-wide text-gray-900 rounded-full shadow-md sm:text-xl bg-white/90">
                Coming soon
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
