// Products the admin has switched off are sent to admins only.
const isVisible = (req, product) => req.isAdmin || product?.status !== false;

const visibleProducts = (req, products) =>
  (products || []).filter((product) => isVisible(req, product));

module.exports = { isVisible, visibleProducts };
