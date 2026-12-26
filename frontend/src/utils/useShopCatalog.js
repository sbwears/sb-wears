// Loads product categories and products once and groups them by department.
// Used by the home page shop section and the department pages.
import { useEffect, useState } from "react";
import axios from "axios";
import { departmentOfCategory } from "../data/departments";

let cache = null; // { categories, products } shared between pages for this visit

const load = async () => {
  const [categoryRes, productRes] = await Promise.all([
    axios.get("/api/admin/product/category/homepage"),
    axios.get("/api/admin/category/product"),
  ]);

  const categories = (Array.isArray(categoryRes.data) ? categoryRes.data : []).map(
    (category) => ({
      id: category._id,
      name: category.Category,
      image: category.image,
      department: departmentOfCategory(category.Category),
    })
  );

  const products = (productRes.data?.products || []).filter(
    (product) => product.status !== false
  );

  return { categories, products };
};

export default function useShopCatalog() {
  const [state, setState] = useState(() => ({
    categories: cache?.categories || [],
    products: cache?.products || [],
    isLoading: !cache,
    error: null,
  }));

  useEffect(() => {
    if (cache) return undefined;
    let isMounted = true;

    load()
      .then((data) => {
        cache = data;
        if (isMounted) setState({ ...data, isLoading: false, error: null });
      })
      .catch((error) => {
        console.error("Failed to load shop catalog:", error);
        if (isMounted) {
          setState({ categories: [], products: [], isLoading: false, error });
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return state;
}

export const productsInCategory = (products, categoryId) =>
  products.filter((product) => product.productCategory === categoryId);

// The chip list for one department: its fixed `categories` (each holding the
// products of the matching database categories, possibly none), then any of
// the department's database categories that matched none of them but have
// products. Each entry: { id, name, icon?, previewImages?, products }.
export const departmentSections = (department, categories, products) => {
  const dbCategories = categories.filter((c) => c.department === department.slug);
  const claimed = new Set();

  const fixed = (department.categories || []).map((section) => {
    const matches = dbCategories.filter((c) => section.match.test(c.name));
    matches.forEach((c) => claimed.add(c.id));
    return {
      id: section.slug,
      name: section.name,
      icon: section.icon,
      previewImages: section.previewImages || [],
      products: matches.flatMap((c) => productsInCategory(products, c.id)),
    };
  });

  const extra = dbCategories
    .filter((c) => !claimed.has(c.id))
    .map((c) => ({ id: c.id, name: c.name, products: productsInCategory(products, c.id) }))
    .filter((section) => section.products.length > 0);

  return fixed.concat(extra);
};
