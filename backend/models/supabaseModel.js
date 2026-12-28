const { createClient } = require("@supabase/supabase-js");
const { randomUUID } = require("crypto");
const path = require("path");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

const modelConfigs = {
  Banner: {
    table: "banners",
    fields: {
      imageLink: "image_link",
      couponCode: "coupon_code",
      createdAt: "created_at",
    },
  },
  Title: {
    table: "occasion_titles",
    fields: { createdAt: "created_at" },
  },
  OccasionCategory: {
    table: "occasion_categories",
    fields: {
      OccCategory: "name",
      Occasion: "occasion_id",
      createdAt: "created_at",
    },
  },
  OccasionProduct: {
    table: "occasion_products",
    fields: {
      offerPrice: "offer_price",
      sizeChart: "size_chart",
      size: "sizes",
      Minstocks: "min_stocks",
      occasionCategory: "occasion_category_id",
      stockHistory: "stock_history",
      createdAt: "created_at",
    },
  },
  ProductCategory: {
    table: "product_categories",
    fields: {
      Category: "name",
      Description: "description",
      createdAt: "created_at",
    },
  },
  CategoryProduct: {
    table: "category_products",
    fields: {
      offerPrice: "offer_price",
      sizeChart: "size_chart",
      color: "colors",
      availableSizes: "available_sizes",
      additionalInfo: "additional_info",
      Minstocks: "min_stocks",
      productCategory: "product_category_id",
      subcategory: "subcategory_id",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  ProductSize: {
    table: "product_sizes",
    fields: { Size: "name", createdAt: "created_at" },
  },
  ProductColor: {
    table: "product_colors",
    fields: { Color: "name", createdAt: "created_at" },
  },
  ProductFabric: {
    table: "product_fabrics",
    fields: { Fabric: "name", createdAt: "created_at" },
  },
  ProductTag: {
    table: "product_tags",
    fields: { Tag: "name", createdAt: "created_at" },
  },
  User: {
    table: "users",
    fields: {
      otp: "otp_hash",
      otpExpires: "otp_expires_at",
      shippingDetails: "shipping_details",
      phoneNumber: "phone_number",
      googleId: "google_id",
      otpAttempts: "otp_attempts",
      firstName: "first_name",
      lastName: "last_name",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  ContactUs: {
    table: "contact_messages",
    fields: { createdAt: "created_at", updatedAt: "updated_at" },
  },
  Contact: {
    table: "contact_info",
    fields: { createdAt: "created_at", updatedAt: "updated_at" },
  },
  Admin: {
    table: "admins",
    fields: {
      socialMedia: "social_media",
      passwordHash: "password_hash",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  Order: {
    table: "orders",
    fields: {
      user: "user_id",
      shippingAddress: "shipping_address",
      paymentMethod: "payment_method",
      couponCode: "coupon_code",
      shippingCharge: "shipping_charge",
      paymentStatus: "payment_status",
      trackingNumber: "tracking_number",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
  ProductSubcategory: {
    table: "product_subcategories",
    fields: {
      parentCategory: "parent_category_id",
      createdAt: "created_at",
    },
  },
  PhonepeTransaction: {
    table: "payment_transactions",
    fields: {
      userId: "user_id",
      username: "username",
      Mobile: "mobile",
      orderId: "order_id",
      transactionid: "transaction_id",
      transactionStatus: "transaction_status",
      successUrl: "success_url",
      failedUrl: "failed_url",
      config: "pending_order",
      orderRef: "order_ref",
      orderError: "order_error",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  },
};

// Filled in from other tables when a document is read; not columns of its own table.
const derivedFields = {
  User: ["cart", "orders", "wishlist", "recentlyViewed"],
  Title: ["categories"],
  OccasionCategory: ["products"],
  ProductCategory: ["products", "subcategories"],
  CategoryProduct: ["stockBySize", "stockHistory"],
};

// Never included when a document is sent to a client.
const privateFields = {
  User: ["otp", "otpExpires", "otpAttempts", "googleId"],
  Admin: ["passwordHash"],
  // Admins read stock history from its own endpoint.
  CategoryProduct: ["stockHistory"],
  OccasionProduct: ["stockHistory"],
};

const reverseFieldMap = (modelName) =>
  Object.fromEntries(
    Object.entries(modelConfigs[modelName].fields || {}).map(([key, value]) => [
      value,
      key,
    ])
  );

const toDocument = (modelName, row) => {
  if (!row) return null;
  const document = { ...row };
  const reverseMap = reverseFieldMap(modelName);

  Object.entries(reverseMap).forEach(([column, field]) => {
    if (column in document) {
      document[field] = document[column];
      delete document[column];
    }
  });

  document._id = row.id;
  delete document.id;

  if (modelName === "PhonepeTransaction" && document.config != null) {
    document.config =
      typeof document.config === "string"
        ? document.config
        : JSON.stringify(document.config);
  }

  return document;
};

const toRow = (modelName, document) => {
  const row = { ...document };
  const fields = modelConfigs[modelName].fields || {};

  delete row._id;
  delete row.__v;
  delete row._modelName; // internal marker set by Document, not a column
  (derivedFields[modelName] || []).forEach((field) => delete row[field]);

  Object.entries(fields).forEach(([field, column]) => {
    if (field in row) {
      row[column] = row[field];
      delete row[field];
    }
  });

  if (modelName === "PhonepeTransaction" && "config" in row) {
    try {
      row.pending_order =
        typeof row.config === "string" ? JSON.parse(row.config) : row.config;
    } catch {
      row.pending_order = row.config;
    }
    delete row.config;
  }

  if (modelName === "CategoryProduct") {
    row.offer_price =
      row.offer_price ??
      (row.mrp - (row.mrp * (row.discount || 0)) / 100);
  }

  return row;
};

const getValue = (object, path) =>
  path.split(".").reduce((value, key) => value?.[key], object);

const matchesFilter = (document, filter) =>
  Object.entries(filter || {}).every(([field, expected]) => {
    if (field === "$or") {
      return expected.some((condition) => matchesFilter(document, condition));
    }

    const actual = getValue(document, field);

    if (expected && typeof expected === "object" && !Array.isArray(expected)) {
      if ("$in" in expected) return expected.$in.includes(actual);
      if ("$gt" in expected) return new Date(actual) > new Date(expected.$gt);
      if ("$gte" in expected) return new Date(actual) >= new Date(expected.$gte);
      if ("$lt" in expected) return new Date(actual) < new Date(expected.$lt);
      if ("$lte" in expected) return new Date(actual) <= new Date(expected.$lte);
      if ("$ne" in expected) return actual !== expected.$ne;
    }

    return actual === expected;
  });

const sortDocuments = (documents, sort) => {
  if (!sort) return documents;

  return [...documents].sort((left, right) => {
    for (const [field, direction] of Object.entries(sort)) {
      const leftValue = getValue(left, field);
      const rightValue = getValue(right, field);
      if (leftValue === rightValue) continue;
      const comparison =
        leftValue == null
          ? -1
          : rightValue == null
            ? 1
            : leftValue < rightValue
              ? -1
              : 1;
      return comparison * (direction < 0 ? -1 : 1);
    }
    return 0;
  });
};

const applyUpdate = (document, update) => {
  const next = { ...document };

  Object.entries(update.$set || {}).forEach(([field, value]) => {
    next[field] = value;
  });

  Object.entries(update.$push || {}).forEach(([field, value]) => {
    next[field] = [...(next[field] || []), value];
  });

  Object.entries(update.$pull || {}).forEach(([field, value]) => {
    next[field] = (next[field] || []).filter((item) => {
      if (value && typeof value === "object") {
        return Object.entries(value).some(
          ([key, expected]) => item[key] !== expected
        );
      }
      return item !== value;
    });
  });

  if (!update.$set && !update.$push && !update.$pull) {
    Object.assign(next, update);
  }

  return next;
};

const populateCollection = async (modelName, field, values) => {
  const collection = modelName === "OccasionCategory" && field === "products"
    ? "OccasionProduct"
    : modelName === "ProductCategory" && field === "products"
      ? "CategoryProduct"
      : modelName === "ProductCategory" && field === "subcategories"
        ? "ProductSubcategory"
        : modelName === "Title" && field === "categories"
          ? "OccasionCategory"
          : field === "user"
            ? "User"
            : field === "parentCategory"
              ? "ProductCategory"
              : field === "Occasion"
                ? "Title"
                : field === "occasionCategory"
                  ? "OccasionCategory"
                  : field === "productCategory"
                    ? "ProductCategory"
                    : field === "subcategory"
                      ? "ProductSubcategory"
                      : field === "productId"
                        ? "CategoryProduct"
                        : null;

  if (!collection) return values;

  const ids = (Array.isArray(values) ? values : [values])
    .map((value) => value?._id || value?.id || value)
    .filter(Boolean);

  if (ids.length === 0) return Array.isArray(values) ? [] : null;

  const related = await model(collection).find({ _id: { $in: ids } });
  const relatedById = new Map(related.map((item) => [item._id, item]));

  return Array.isArray(values)
    ? ids.map((id) => relatedById.get(id)).filter(Boolean)
    : relatedById.get(ids[0]) || null;
};

const hydrateDocument = async (modelName, document, populatePaths) => {
  const hydrated = { ...document };

  const populateNested = async (target, parts) => {
    if (Array.isArray(target)) {
      return Promise.all(target.map((item) => populateNested(item, parts)));
    }
    if (!target || typeof target !== "object") return target;

    const [field, ...remaining] = parts;
    if (!field || !(field in target)) return target;

    if (remaining.length > 0) {
      target[field] = await populateNested(target[field], remaining);
      return target;
    }

    if (Array.isArray(target[field])) {
      target[field] = await Promise.all(
        target[field].map(async (item) => {
          if (item && typeof item === "object" && item.productType) {
            const related = await model(item.productType).findById(item.productId);
            return { ...item, productId: related };
          }
          return populateCollection(modelName, field, item);
        })
      );
    } else {
      target[field] = await populateCollection(modelName, field, target[field]);
    }

    return target;
  };

  for (const path of populatePaths) {
    await populateNested(hydrated, path.split("."));
  }

  if (modelName === "User") {
    const cart = await supabase
      .from("cart_items")
      .select("*")
      .eq("user_id", document._id);
    hydrated.cart = (cart.data || []).map((item) => ({
      _id: item.id,
      productId: item.product_id,
      quantity: item.quantity,
      size: item.size,
      addedAt: item.added_at,
    }));
    hydrated.orders = (
      await supabase.from("orders").select("id").eq("user_id", document._id)
    ).data?.map((item) => item.id) || [];
    hydrated.wishlist = [];
    hydrated.recentlyViewed = [];
  }

  if (modelName === "ProductCategory") {
    hydrated.products = (
      await supabase
        .from("category_products")
        .select("id")
        .eq("product_category_id", document._id)
    ).data?.map((item) => item.id) || [];
    hydrated.subcategories = (
      await supabase
        .from("product_subcategories")
        .select("id")
        .eq("parent_category_id", document._id)
    ).data?.map((item) => item.id) || [];
  }

  if (modelName === "OccasionCategory") {
    hydrated.products = (
      await supabase
        .from("occasion_products")
        .select("id")
        .eq("occasion_category_id", document._id)
    ).data?.map((item) => item.id) || [];
  }

  if (modelName === "Title") {
    hydrated.categories = (
      await supabase
        .from("occasion_categories")
        .select("id")
        .eq("occasion_id", document._id)
    ).data?.map((item) => item.id) || [];
  }

  if (modelName === "CategoryProduct") {
    hydrated.stockBySize = (
      await supabase
        .from("product_size_stock")
        .select("*")
        .eq("product_id", document._id)
    ).data?.map((item) => ({
      size: item.size,
      quantity: item.quantity,
      minQuantity: item.min_quantity,
    })) || [];
    hydrated.stockHistory = (
      await supabase
        .from("product_stock_history")
        .select("*")
        .eq("product_id", document._id)
        .order("added_at", { ascending: false })
    ).data?.map((item) => ({
      _id: item.id,
      size: item.size,
      stockName: item.stock_name,
      addedStock: item.added_stock,
      previousStock: item.previous_stock,
      addedAt: item.added_at,
    })) || [];
  }

  for (const path of populatePaths) {
    await populateNested(hydrated, path.split("."));
  }

  return hydrated;
};

class Query {
  constructor(modelName, operation, isSingle = false) {
    this.modelName = modelName;
    this.operation = operation;
    this.isSingle = isSingle;
    this.populatePaths = [];
    this.sortSpec = null;
    this.limitValue = null;
    this.skipValue = 0;
    this.selectFields = null;
  }

  populate(path) {
    this.populatePaths.push(typeof path === "string" ? path : path.path);
    return this;
  }

  sort(spec) {
    this.sortSpec = spec;
    return this;
  }

  limit(value) {
    this.limitValue = value;
    return this;
  }

  skip(value) {
    this.skipValue = value;
    return this;
  }

  select(fields) {
    this.selectFields = fields;
    return this;
  }

  lean() {
    return this;
  }

  async exec() {
    let documents = await this.operation();
    documents = sortDocuments(documents, this.sortSpec);

    if (this.skipValue) {
      documents = documents.slice(this.skipValue);
    }
    if (this.limitValue != null) {
      documents = documents.slice(0, this.limitValue);
    }

    documents = await Promise.all(
      documents.map((document) =>
        hydrateDocument(this.modelName, document, this.populatePaths)
      )
    );
    documents = documents.map(
      (document) => new Document(this.modelName, document)
    );

    if (this.selectFields) {
      const fields = `_id ${this.selectFields}`
        .split(/\s+/)
        .filter(Boolean)
        .filter((field) => field !== "-__v");
      documents = documents.map((document) =>
        Object.fromEntries(
          fields
            .filter((field) => field in document)
            .map((field) => [field, document[field]])
        )
      );
    }

    return this.isSingle ? documents[0] || null : documents;
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

class Document {
  constructor(modelName, data) {
    Object.assign(this, data);
    this._modelName = modelName;
  }

  async save() {
    const modelName = this._modelName;
    const config = modelConfigs[modelName];
    const existing = this._id;
    const payload = toRow(modelName, this);
    if (config.fields.updatedAt) {
      payload.updated_at = new Date().toISOString();
    }

    if (!existing) {
      this._id = randomUUID();
      payload.id = this._id;
      payload.created_at ||= new Date().toISOString();
      const result = await supabase
        .from(config.table)
        .insert(payload)
        .select("*")
        .single();
      if (result.error) throw result.error;
      Object.assign(this, toDocument(modelName, result.data));
    } else {
      const result = await supabase
        .from(config.table)
        .update(payload)
        .eq("id", existing)
        .select("*")
        .single();
      if (result.error) throw result.error;
      Object.assign(this, toDocument(modelName, result.data));
    }

    await saveRelatedRows(modelName, this);
    return this;
  }

  toObject() {
    const object = { ...this };
    delete object._modelName;
    return object;
  }

  toJSON() {
    const object = this.toObject();
    (privateFields[this._modelName] || []).forEach((field) => delete object[field]);
    return object;
  }
}

const saveRelatedRows = async (modelName, document) => {
  if (modelName === "User" && Array.isArray(document.cart)) {
    await supabase.from("cart_items").delete().eq("user_id", document._id);
    if (document.cart.length > 0) {
      const rows = document.cart.map((item) => ({
        id: item._id || randomUUID(),
        user_id: document._id,
        product_id: item.productId?._id || item.productId,
        size: item.size,
        quantity: item.quantity || 1,
        added_at: item.addedAt || new Date().toISOString(),
      }));
      const result = await supabase.from("cart_items").insert(rows);
      if (result.error) throw result.error;
    }
  }

  if (modelName === "CategoryProduct" && Array.isArray(document.stockBySize)) {
    await supabase
      .from("product_size_stock")
      .delete()
      .eq("product_id", document._id);
    if (document.stockBySize.length > 0) {
      const result = await supabase.from("product_size_stock").insert(
        document.stockBySize.map((item) => ({
          product_id: document._id,
          size: item.size,
          quantity: item.quantity || 0,
          min_quantity: item.minQuantity || 0,
        }))
      );
      if (result.error) throw result.error;
    }
  }

  if (modelName === "CategoryProduct" && Array.isArray(document.stockHistory)) {
    await supabase
      .from("product_stock_history")
      .delete()
      .eq("product_id", document._id);
    if (document.stockHistory.length > 0) {
      const result = await supabase.from("product_stock_history").insert(
        document.stockHistory.map((item) => ({
          id: item._id || randomUUID(),
          product_id: document._id,
          size: item.size,
          stock_name: item.stockName,
          added_stock: item.addedStock,
          previous_stock: item.previousStock,
          added_at: item.addedAt || new Date().toISOString(),
        }))
      );
      if (result.error) throw result.error;
    }
  }
};

const readDocuments = async (modelName, filter = {}) => {
  const config = modelConfigs[modelName];
  const result = await supabase.from(config.table).select("*");
  if (result.error) throw result.error;
  return (result.data || [])
    .map((row) => toDocument(modelName, row))
    .filter((document) => matchesFilter(document, filter));
};

const model = (modelName) => {
  const config = modelConfigs[modelName];
  if (!config) throw new Error(`Unknown model: ${modelName}`);

  class SupabaseModel extends Document {
    constructor(data = {}) {
      super(modelName, data);
    }

    static create(data) {
      const document = new SupabaseModel(data);
      return document.save();
    }

    static find(filter = {}) {
      return new Query(modelName, () => readDocuments(modelName, filter));
    }

    static findOne(filter = {}) {
      return new Query(
        modelName,
        () => readDocuments(modelName, filter),
        true
      );
    }

    static findById(id) {
      return SupabaseModel.findOne({ _id: String(id) });
    }

    static findByIdAndUpdate(id, update, options = {}) {
      return new Query(
        modelName,
        async () => {
          const document = await SupabaseModel.findById(id);
          if (!document) return [];
          const original = document.toObject();
          const next = new SupabaseModel(applyUpdate(document, update));
          next._id = document._id;
          await next.save();
          return [options.new === false ? original : next];
        },
        true
      );
    }

    static findOneAndUpdate(filter, update, options = {}) {
      return new Query(
        modelName,
        async () => {
          const document = await SupabaseModel.findOne(filter);
          if (!document) return [];
          const original = document.toObject();
          const next = new SupabaseModel(applyUpdate(document, update));
          next._id = document._id;
          await next.save();
          return [options.new === false ? original : next];
        },
        true
      );
    }

    static async findByIdAndDelete(id) {
      const document = await SupabaseModel.findById(id);
      if (!document) return null;
      const result = await supabase
        .from(config.table)
        .delete()
        .eq("id", String(id));
      if (result.error) throw result.error;
      return document;
    }

    static async countDocuments(filter = {}) {
      return (await readDocuments(modelName, filter)).length;
    }
  }

  return SupabaseModel;
};

const connectSupabase = async () => {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");
  }

  const result = await supabase.from("users").select("id").limit(1);
  if (result.error) throw result.error;
  console.log("Supabase connected");
};

module.exports = {
  connectSupabase,
  model,
  supabase,
};
