import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import mongoose from "mongoose";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

for (const file of [".env.development.local", ".env.local", ".env"]) {
  config({ path: path.join(projectRoot, file) });
}

const dryRun = process.argv.includes("--dry-run");

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is not set. Configure it in .env.development.local or .env.local.");
  process.exit(1);
}

function slugify(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });

try {
  const db = mongoose.connection.db;
  const hotels = db.collection("hotels");
  const reviews = db.collection("hotelreviews");

  const docs = await hotels
    .find({}, { projection: { slug: 1, name: 1, previousSlugs: 1 } })
    .toArray();

  const usedSlugs = new Set(docs.map((doc) => doc.slug).filter(Boolean));
  const renames = [];

  for (const doc of docs) {
    if (typeof doc.slug !== "string") continue;

    const base = slugify(doc.slug);
    if (!base) continue;

    let nextSlug = base;
    let suffix = 2;
    while (nextSlug !== doc.slug && usedSlugs.has(nextSlug)) {
      nextSlug = `${base}-${suffix}`;
      suffix += 1;
    }

    if (nextSlug === doc.slug) continue;

    usedSlugs.delete(doc.slug);
    usedSlugs.add(nextSlug);
    renames.push({ _id: doc._id, oldSlug: doc.slug, newSlug: nextSlug, name: doc.name });
  }

  console.log(`Found ${renames.length} hotel slug(s) to normalize.`);

  for (const rename of renames) {
    console.log(`  ${rename.oldSlug} -> ${rename.newSlug}`);

    if (dryRun) continue;

    await hotels.updateOne(
      { _id: rename._id },
      {
        $set: { slug: rename.newSlug },
        $addToSet: { previousSlugs: rename.oldSlug },
      },
    );
    await reviews.updateMany(
      { slug: rename.oldSlug },
      { $set: { slug: rename.newSlug } },
    );
  }

  if (dryRun) {
    console.log("Dry run complete. No changes were written.");
  } else {
    console.log("Hotel slug migration complete.");
  }
} finally {
  await mongoose.disconnect();
}
