const { model } = require("./supabaseModel");

const Admin = model("Admin");

// Never send the password hash to a client.
const toPublicAdmin = (admin) => {
  if (!admin) return admin;
  const { passwordHash, _modelName, ...rest } =
    typeof admin.toObject === "function" ? admin.toObject() : admin;
  return rest;
};

module.exports = {
  Admin,
  toPublicAdmin,
};
