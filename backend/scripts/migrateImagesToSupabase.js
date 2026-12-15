const fs = require("fs");
const path = require("path");
const { supabase } = require("../models/supabaseModel");
const {
  ensureBuckets,
  uploadImage,
} = require("../utils/imageStorage");

const imageDirectory = path.join(__dirname, "..", "Public", "image");

const findLocalImage = (storedName) => {
  if (!storedName || storedName.includes("/storage/v1/object/public/")) {
    return null;
  }

  const exactPath = path.join(imageDirectory, path.basename(storedName));
  if (fs.existsSync(exactPath)) return exactPath;

  const parts = path.basename(storedName).split("_");
  const originalName =
    parts.length > 2 ? parts.slice(2).join("_") : path.basename(storedName);
  const normalizedOriginal = originalName.replace(/_/g, " ");
  const match = fs.readdirSync(imageDirectory).find((filename) => {
    const normalizedFilename = filename.replace(/_/g, " ");
    return (
      filename.endsWith(`_${originalName}`) ||
      normalizedFilename.endsWith(` ${normalizedOriginal}`)
    );
  });

  return match ? path.join(imageDirectory, match) : null;
};

const migrateField = async ({
  table,
  row,
  field,
  preset,
  cache,
  storedValue = row[field],
}) => {
  if (!storedValue || storedValue.includes("/storage/v1/object/public/")) {
    return storedValue;
  }

  const localPath = findLocalImage(storedValue);
  if (!localPath) {
    console.warn(`Missing local image: ${table}/${row.id}/${field} (${storedValue})`);
    return storedValue;
  }

  if (!cache.has(localPath)) {
    const file = {
      buffer: fs.readFileSync(localPath),
      originalname: path.basename(localPath),
    };
    cache.set(localPath, await uploadImage(file, preset));
  }

  return cache.get(localPath);
};

const migrateRows = async ({
  table,
  fields,
  cache,
}) => {
  const result = await supabase.from(table).select("*");
  if (result.error) throw result.error;

  for (const row of result.data || []) {
    const updates = {};

    for (const [field, preset] of Object.entries(fields)) {
      if (Array.isArray(row[field])) {
        const migrated = [];
        for (const value of row[field]) {
          migrated.push(
            await migrateField({ table, row, field, preset, cache, storedValue: value })
          );
        }
        updates[field] = migrated;
      } else {
        updates[field] = await migrateField({
          table,
          row,
          field,
          preset,
          cache,
        });
      }
    }

    const changed = Object.entries(updates).some(
      ([field, value]) => JSON.stringify(value) !== JSON.stringify(row[field])
    );
    if (!changed) continue;

    const updateResult = await supabase
      .from(table)
      .update(updates)
      .eq("id", row.id);
    if (updateResult.error) throw updateResult.error;
    console.log(`Migrated ${table}/${row.id}`);
  }
};

const migrateImagesToSupabase = async () => {
  await ensureBuckets();
  const cache = new Map();

  await migrateRows({
    table: "banners",
    fields: { image: "banner" },
    cache,
  });
  await migrateRows({
    table: "product_categories",
    fields: { image: "category" },
    cache,
  });
  await migrateRows({
    table: "product_subcategories",
    fields: { image: "category" },
    cache,
  });
  await migrateRows({
    table: "occasion_categories",
    fields: { image: "category" },
    cache,
  });
  await migrateRows({
    table: "category_products",
    fields: { images: "product", size_chart: "size-chart" },
    cache,
  });
  await migrateRows({
    table: "occasion_products",
    fields: { images: "product", size_chart: "size-chart" },
    cache,
  });

  console.log(`Image migration complete. Uploaded ${cache.size} unique images.`);
};

if (require.main === module) {
  migrateImagesToSupabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = migrateImagesToSupabase;
