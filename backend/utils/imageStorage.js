const path = require("path");
const { randomUUID } = require("crypto");
const sharp = require("sharp");
const { supabase } = require("../models/supabaseModel");

const buckets = {
  banners: "banner-images",
  categories: "category-images",
  products: "product-images",
  sizeCharts: "size-charts",
};

const ensureBuckets = async () => {
  const existing = await supabase.storage.listBuckets();
  if (existing.error) throw existing.error;

  const existingNames = new Set(existing.data.map((bucket) => bucket.name));

  await Promise.all(
    Object.values(buckets).map(async (bucketName) => {
      if (existingNames.has(bucketName)) return;

      const result = await supabase.storage.createBucket(bucketName, {
        public: true,
        fileSizeLimit: "5MB",
        allowedMimeTypes: ["image/webp"],
      });
      if (result.error) throw result.error;
    })
  );
};

const optimizeImage = async (file, preset) => {
  const width = preset === "banner" ? 1600 : preset === "category" ? 800 : 1200;
  const height = preset === "banner" ? 900 : preset === "category" ? 800 : 1500;

  return sharp(file.buffer)
    .rotate()
    .resize({
      width,
      height,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({
      quality: 82,
      effort: 6,
    })
    .toBuffer();
};

const uploadImage = async (file, preset) => {
  if (!file?.buffer) {
    throw new Error("A valid image file is required");
  }

  const bucket =
    preset === "banner"
      ? buckets.banners
      : preset === "category"
        ? buckets.categories
        : preset === "size-chart"
          ? buckets.sizeCharts
          : buckets.products;
  const optimized = await optimizeImage(file, preset);
  const originalName = path.basename(file.originalname, path.extname(file.originalname));
  const safeName = originalName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "image";
  const objectPath = `${safeName}-${randomUUID()}.webp`;

  const upload = await supabase.storage
    .from(bucket)
    .upload(objectPath, optimized, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });

  if (upload.error) throw upload.error;

  const publicUrl = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return publicUrl.data.publicUrl;
};

const getStorageObject = (imageUrl) => {
  if (!imageUrl || !imageUrl.includes("/storage/v1/object/public/")) {
    return null;
  }

  const storagePath = imageUrl.split("/storage/v1/object/public/")[1];
  const slashIndex = storagePath.indexOf("/");
  if (slashIndex < 1) return null;

  return {
    bucket: storagePath.slice(0, slashIndex),
    path: storagePath.slice(slashIndex + 1),
  };
};

const deleteImage = async (imageUrl) => {
  const object = getStorageObject(imageUrl);
  if (!object) return;

  const result = await supabase.storage
    .from(object.bucket)
    .remove([object.path]);
  if (result.error) throw result.error;
};

module.exports = {
  buckets,
  ensureBuckets,
  uploadImage,
  deleteImage,
};
