// The four shop departments shown as pills on the home page.
// The database has no department field, so each product category is placed in a
// department by its name: a category whose name matches a department's `match`
// pattern goes there, and anything that matches none goes to Womenswear.
// Name new categories accordingly (e.g. "Kids Frocks", "Heels", "Handbags").
// A department with `comingSoonImages` shows two "Coming soon" tiles while it has
// no products; put the pictures in frontend/public/coming-soon/.
//
// `categories` is the fixed chip list for a department. Each one shows the
// products of the oldest database category (in that department) whose name
// matches its `match`. Empty slots in a row of four are plain pink tiles, which show
// the category's `previewImages` (in frontend/public/coming-soon/) in order. Every
// other database category gets its own chip as soon as the admin adds it.
import {
  AllIcon,
  BagIcon,
  CoordIcon,
  DressIcon,
  FootwearIcon,
  JewelleryIcon,
  KurtaIcon,
  PartyDressIcon,
  SalwarIcon,
  TraditionalIcon,
  WesternIcon,
} from "../components/shop/CategoryIcons";

export const DEPARTMENTS = [
  {
    slug: "womenswear",
    name: "Womenswear",
    image: "/departments/womenswear.png",
    tagline: "Kurthis, salwars and co-ords for every occasion",
    match: null, // fallback department
    categories: [
      {
        slug: "kurthis",
        name: "Kurthis",
        icon: KurtaIcon,
        match: /kurt/i,
        previewImages: ["/coming-soon/kurthis-1.jpg"],
      },
      {
        slug: "salwars",
        name: "Salwars",
        icon: SalwarIcon,
        match: /salwar|selwar|suit/i,
        previewImages: ["/coming-soon/salwars-1.jpg"],
      },
      {
        slug: "co-ords",
        name: "Co-ords",
        icon: CoordIcon,
        match: /co-?ord/i,
        previewImages: ["/coming-soon/co-ords-1.jpg"],
      },
    ],
  },
  {
    slug: "kids",
    name: "Kids Wear",
    image: "/departments/kids.png",
    tagline: "Party dresses and everyday outfits for little ones",
    match: /kid|girl|boy|child|baby|infant|frock/i,
    categories: [
      { slug: "kids-traditional", name: "Traditional", icon: TraditionalIcon, match: /traditional|ethnic|lehenga|pattu/i },
      { slug: "kids-western", name: "Western", icon: WesternIcon, match: /western|frock|top|jean/i },
      { slug: "kids-birthday", name: "Birthday", icon: PartyDressIcon, match: /birthday|party/i },
    ],
  },
  {
    slug: "footwear",
    name: "Footwears",
    image: "/departments/footwear.png",
    tagline: "Heels, flats, juttis and sandals",
    match: /foot|shoe|sandal|heel|flat|slipper|chappal|jutti|mojari|sneaker/i,
    comingSoonImages: ["/coming-soon/bags-1.png", "/coming-soon/bags-1.png"], // swap for footwear photos
  },
  {
    slug: "bags",
    name: "Bags & Accessories",
    image: "/departments/bags.png",
    tagline: "Handbags, clutches and finishing touches",
    match: /bag|accessor|clutch|purse|wallet|jewel|belt|scarf|stole/i,
    comingSoonImages: ["/coming-soon/bags-1.png", "/coming-soon/bags-1.png"],
  },
];

export const getDepartment = (slug) =>
  DEPARTMENTS.find((department) => department.slug === slug);

export const departmentOfCategory = (categoryName = "") =>
  DEPARTMENTS.find((d) => d.match?.test(categoryName))?.slug || "womenswear";

// Icon for a category chip, picked by keywords in the category's name.
const CATEGORY_ICONS = [
  [/kurta|kurti/i, KurtaIcon],
  [/salwar|selwar|suit|anarkali/i, SalwarIcon],
  [/western|top|shirt/i, WesternIcon],
  [/traditional|ethnic|saree|sari|lehenga/i, TraditionalIcon],
  [/birthday|party|kid|girl|frock/i, PartyDressIcon],
  [/foot|shoe|sandal|heel|jutti/i, FootwearIcon],
  [/bag|clutch|purse/i, BagIcon],
  [/jewel|accessor|necklace/i, JewelleryIcon],
];

export const categoryIcon = (categoryName = "") =>
  CATEGORY_ICONS.find(([pattern]) => pattern.test(categoryName))?.[1] || DressIcon;

export { AllIcon };
export { DEPARTMENTS as departments };