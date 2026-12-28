// Loads product categories, subcategories and products and groups them by
// department. Used by the home page shop section and the department pages.
// Everything shown comes from what the admin has added; nothing is hardcoded
// except the department and chip layout in data/departments.js.
import { useEffect, useState } from "react";
import axios from "axios";
import { departmentOfCategory } from "../data/departments";
import { resolveImageUrl } from "./imageUrl";

// Last catalog loaded during this visit. Pages show it straight away and then
// load the catalog again, so products the admin just added appear without a
// full page reload.
let cache = null; // { categories, products }

const load = async () => {
  const [categoryRes, subcategoryRes, productRes] = await Promise.all([
    axios.get("/api/admin/product/category/homepage"),
    // Subcategories are optional: the shop still works if they fail to load.
    axios.get("/api/admin/subcategory").catch((error) => {
      console.error("Failed to load subcategories:", error);
      return { data: [] };
    }),
    axios.get("/api/admin/category/product"),
  ]);

  const subcategories = (Array.isArray(subcategoryRes.data) ? subcategoryRes.data : []).map(
    (subcategory) => ({
      id: subcategory._id,
      name: subcategory.name,
      image: subcategory.image,
      categoryId: subcategory.parentCategory?._id ?? subcategory.parentCategory,
    })
  );

  const categories = (Array.isArray(categoryRes.data) ? categoryRes.data : []).map(
    (category) => ({
      id: category._id,
      name: category.Category,
      image: category.image,
      department: departmentOfCategory(category.Category),
      subcategories: subcategories.filter((s) => s.categoryId === category._id),
    })
  );

  // Newest first, so a product the admin just added leads "New in store".
  const products = (productRes.data?.products || [])
    .filter((product) => product.status !== false)
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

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
    let isMounted = true;

    load()
      .then((data) => {
        cache = data;
        if (isMounted) setState({ ...data, isLoading: false, error: null });
      })
      .catch((error) => {
        console.error("Failed to load shop catalog:", error);
        // Keep showing the last catalog if there is one.
        if (isMounted && !cache) {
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

const productsInSubcategory = (products, subcategoryId) =>
  products.filter((product) => product.subcategory === subcategoryId);

// Subcategory chips for a database category, each with its products.
const subcategorySections = (category, products) =>
  category.subcategories.map((subcategory) => ({
    id: subcategory.id,
    name: subcategory.name,
    image: subcategory.image,
    products: productsInSubcategory(products, subcategory.id),
  }));

// The chip list for one department: its fixed `categories` (each holding the
// products of the oldest matching database category, possibly none), then every
// other database category in the department, even before it has products. So
// each category the admin adds has exactly one chip.
// Each entry: { id, name, image?, icon?, previewImages?, products, subcategories,
// fromAdmin } where `fromAdmin` is true when an admin category feeds it.
export const departmentSections = (department, categories, products) => {
  const dbCategories = categories.filter((c) => c.department === department.slug);
  const claimed = new Set();

  const fixed = (department.categories || []).map((section) => {
    // The API lists categories oldest first.
    const match = dbCategories.find((c) => !claimed.has(c.id) && section.match.test(c.name));
    if (match) claimed.add(match.id);
    return {
      id: section.slug,
      name: section.name,
      icon: section.icon,
      image: match?.image,
      previewImages: section.previewImages || [],
      products: match ? productsInCategory(products, match.id) : [],
      subcategories: match ? subcategorySections(match, products) : [],
      fromAdmin: Boolean(match),
    };
  });

  const extra = dbCategories
    .filter((c) => !claimed.has(c.id))
    .map((c) => ({
      id: c.id,
      name: c.name,
      image: c.image,
      // Shown on the first empty tile while the category has few products.
      previewImages: c.image ? [resolveImageUrl(c.image)] : [],
      products: productsInCategory(products, c.id),
      subcategories: subcategorySections(c, products),
      fromAdmin: true,
    }));

  return fixed.concat(extra);
};
