import React from "react";
import { Link } from "react-router-dom";
import { DEPARTMENTS } from "../../data/departments";

// The four pink department pills; each opens /shop/<department>.
export default function DepartmentPills({ activeSlug }) {
  return (
    <nav aria-label="Departments" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {DEPARTMENTS.map((department) => {
        const isActive = department.slug === activeSlug;
        return (
          <Link
            key={department.slug}
            to={`/shop/${department.slug}`}
            aria-current={isActive ? "page" : undefined}
            className={`group flex items-center min-w-0 gap-2 h-14 pl-1.5 pr-3 sm:gap-3 rounded-full border transition-colors sm:h-20 sm:pl-2 sm:pr-5 ${
              isActive
                ? "bg-pink-300/80 border-pink-400"
                : "bg-pink-100 border-pink-100 hover:bg-pink-200 hover:border-pink-200"
            }`}
          >
            <img
              src={department.image}
              alt=""
              className="object-cover w-10 h-10 bg-white rounded-full shrink-0 sm:w-16 sm:h-16"
            />
            <span className="flex-1 min-w-0 text-xs font-semibold leading-tight text-gray-900 min-[400px]:text-sm sm:text-base">
              {department.name}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
