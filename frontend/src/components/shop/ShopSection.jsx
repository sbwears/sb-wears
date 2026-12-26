import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DepartmentPills from "./DepartmentPills";
import CategoryChips from "./CategoryChips";
import ProductGrid, { ProductGridSkeleton } from "./ProductGrid";
import SectionHeader from "./SectionHeader";
import { SHOP_CONTAINER, SHOP_PANEL } from "./layout";
import useShopCatalog, { departmentSections } from "../../utils/useShopCatalog";
import { DEPARTMENTS } from "../../data/departments";

const HOME_PRODUCT_LIMIT = 8;

// Home page block: department pills, then one panel with the category bar and
// a product grid that the bar filters.
export default function ShopSection() {
  const { categories, products, isLoading } = useShopCatalog();
  const [selectedId, setSelectedId] = useState(null);

  // Chips for every category the admin has added (e.g. Kurthis, Salwars), plus
  // any fixed category that has products. A new category gets a chip right
  // away, before it has products.
  const stockedCategories = useMemo(
    () =>
      DEPARTMENTS.flatMap((department) =>
        departmentSections(department, categories, products)
      ).filter((section) => section.fromAdmin || section.products.length > 0),
    [categories, products]
  );

  const selected = stockedCategories.find((section) => section.id === selectedId) || null;
  const shown = useMemo(
    () => (selected ? selected.products : products).slice(0, HOME_PRODUCT_LIMIT),
    [products, selected]
  );

  return (
    <section className="py-10 bg-gradient-to-b from-pink-50 via-pink-50/40 to-white sm:py-12">
      <div className={`${SHOP_CONTAINER} space-y-6 sm:space-y-8`}>
        <div className="text-center">
          <h2 className="font-serif text-2xl text-gray-900 sm:text-3xl">Shop by Category</h2>
          <p className="mt-1 text-sm text-gray-600">Discover your fashion</p>
        </div>

        <DepartmentPills />

        <div className={SHOP_PANEL}>
          {stockedCategories.length > 0 && (
            <div className="pb-4 mb-4 border-b border-pink-100">
              <CategoryChips
                categories={stockedCategories}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>
          )}

          <SectionHeader
            title={selected ? selected.name : "New in store"}
            subtitle={
              isLoading
                ? null
                : `${(selected ? selected.products : products).length} products`
            }
          />

          {isLoading ? (
            <ProductGridSkeleton count={4} />
          ) : products.length > 0 ? (
            <ProductGrid products={shown} fillRow previewImages={selected?.previewImages} />
          ) : (
            <p className="py-10 text-center text-gray-500">Products are coming soon.</p>
          )}

          {!isLoading && products.length > 0 && (
            <div className="flex justify-center mt-6">
              <Link
                to="/productsList"
                className="px-6 py-2 text-sm font-medium border rounded-full text-rose-600 border-rose-300 hover:bg-rose-50"
              >
                View all products
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
