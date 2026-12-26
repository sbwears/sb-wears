import React from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import DepartmentPills from "../components/shop/DepartmentPills";
import CategoryChips from "../components/shop/CategoryChips";
import ComingSoonTiles from "../components/shop/ComingSoonTiles";
import ProductGrid, { ProductGridSkeleton } from "../components/shop/ProductGrid";
import SectionHeader from "../components/shop/SectionHeader";
import { SHOP_CONTAINER, SHOP_PANEL } from "../components/shop/layout";
import { getDepartment } from "../data/departments";
import useShopCatalog, { departmentSections } from "../utils/useShopCatalog";

const PRODUCTS_PER_CATEGORY = 10; // rows of four under "All" (4 + 4 + 2)

const countLabel = (count) =>
  count === 0 ? null : `${count} ${count === 1 ? "product" : "products"}`;

// /shop/:department — the department's heading and category bar, then a panel
// per category with its products four to a row. Picking a category
// (?category=<id>) shows only that category, with every product in it.
export default function Department() {
  const { department: slug } = useParams();
  const department = getDepartment(slug);
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, products, isLoading, error } = useShopCatalog();

  if (!department) return <Navigate to="/" replace />;

  const sections = departmentSections(department, categories, products);
  const selected = sections.find((s) => s.id === searchParams.get("category")) || null;
  const selectedSub =
    selected?.subcategories.find((s) => s.id === searchParams.get("sub")) || null;
  // With a subcategory picked, the category panel shows only its products.
  const visible = selected
    ? [selectedSub ? { ...selected, products: selectedSub.products } : selected]
    : sections;

  const selectCategory = (categoryId) => {
    setSearchParams(categoryId ? { category: categoryId } : {});
  };

  const selectSubcategory = (subcategoryId) => {
    setSearchParams(
      subcategoryId ? { category: selected.id, sub: subcategoryId } : { category: selected.id }
    );
  };

  let body;
  if (isLoading) {
    body = (
      <div className={SHOP_PANEL}>
        <ProductGridSkeleton count={4} />
      </div>
    );
  } else if (error) {
    body = (
      <p className={`${SHOP_PANEL} py-16 text-center text-gray-500`}>
        We couldn't load products right now. Please try again shortly.
      </p>
    );
  } else if (sections.length === 0 && department.comingSoonImages) {
    body = (
      <div className={SHOP_PANEL}>
        <ComingSoonTiles images={department.comingSoonImages} label={department.name} />
      </div>
    );
  } else if (sections.length === 0) {
    body = (
      <div className={`${SHOP_PANEL} py-16 text-center`}>
        <p className="text-lg font-medium text-gray-800">Coming soon</p>
        <p className="mt-2 text-gray-500">
          We're adding {department.name.toLowerCase()} to the store. Check back soon!
        </p>
        <Link
          to="/productsList"
          className="inline-block px-6 py-2 mt-6 text-sm font-medium text-white rounded-full bg-rose-500 hover:bg-rose-600"
        >
          Browse all products
        </Link>
      </div>
    );
  } else {
    body = visible.map((category) => {
      const hasMore = !selected && category.products.length > PRODUCTS_PER_CATEGORY;
      return (
        <section
          key={category.id}
          aria-labelledby={`category-${category.id}`}
          className={SHOP_PANEL}
        >
          <SectionHeader
            id={`category-${category.id}`}
            title={selectedSub ? `${category.name} · ${selectedSub.name}` : category.name}
            subtitle={countLabel(category.products.length)}
            actionLabel={selected ? "All categories" : hasMore ? "View all" : null}
            onAction={() => {
              selectCategory(selected ? null : category.id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
          <ProductGrid
            products={selected ? category.products : category.products.slice(0, PRODUCTS_PER_CATEGORY)}
            fillRow
            previewImages={category.previewImages}
          />
        </section>
      );
    });
  }

  return (
    <div className="min-h-screen pb-16 bg-gradient-to-b from-pink-50 via-pink-50/40 to-white">
      <div className={`${SHOP_CONTAINER} pt-6 sm:pt-8 space-y-6 sm:space-y-8`}>
        <DepartmentPills activeSlug={department.slug} />

        <header className="px-4 py-4 text-center bg-white border border-pink-100 shadow-sm rounded-2xl sm:px-6">
          <nav aria-label="Breadcrumb" className="text-[11px] text-gray-500">
            <Link to="/" className="hover:text-rose-600">Home</Link>
            <span className="mx-1.5">/</span>
            {selected ? (
              <>
                <button type="button" onClick={() => selectCategory(null)} className="hover:text-rose-600">
                  {department.name}
                </button>
                <span className="mx-1.5">/</span>
                <span className="text-gray-700">{selected.name}</span>
              </>
            ) : (
              <span className="text-gray-700">{department.name}</span>
            )}
          </nav>
          <h1 className="mt-1 font-serif text-xl text-gray-900 sm:text-2xl">{department.name}</h1>
          <p className="mt-0.5 text-xs text-gray-600 sm:text-sm">{department.tagline}</p>

          {sections.length > 0 && (
            <div className="pt-3 mt-3 border-t border-pink-100">
              <CategoryChips
                categories={sections}
                selectedId={selected?.id ?? null}
                onSelect={selectCategory}
              />
            </div>
          )}

          {selected?.subcategories.length > 0 && (
            <div className="pt-3 mt-3 border-t border-pink-100">
              <CategoryChips
                label={`${selected.name} subcategories`}
                allLabel={`All ${selected.name}`}
                categories={selected.subcategories}
                selectedId={selectedSub?.id ?? null}
                onSelect={selectSubcategory}
              />
            </div>
          )}
        </header>

        {body}
      </div>
    </div>
  );
}
