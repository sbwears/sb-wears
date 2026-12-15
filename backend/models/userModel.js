const { model } = require("./supabaseModel");

const User = model("User");
const Banner = model("Banner");
const Title = model("Title");
const OccasionCategory = model("OccasionCategory");
const OccProduct = model("OccasionProduct");
const ProCategory = model("ProductCategory");
const categoryProduct = model("CategoryProduct");
const ProSize = model("ProductSize");
const ProColor = model("ProductColor");
const ProFabric = model("ProductFabric");
const ProTag = model("ProductTag");
const ContactUs = model("ContactUs");

module.exports = {
  User,
  Banner,
  Title,
  OccasionCategory,
  ProCategory,
  ProSize,
  ProColor,
  ProFabric,
  ProTag,
  OccProduct,
  categoryProduct,
  ContactUs,
};
