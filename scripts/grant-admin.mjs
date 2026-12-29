import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";
import mongoose from "mongoose";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

for (const file of [".env.development.local", ".env.local", ".env"]) {
  config({ path: path.join(projectRoot, file) });
}

const [, , emailArg, flag] = process.argv;
const email = (emailArg || "").trim().toLowerCase();
const revoke = flag === "--revoke";

if (!email) {
  console.error("Usage: node scripts/grant-admin.mjs <email> [--revoke]");
  process.exit(1);
}

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is not set. Configure it in .env.development.local or .env.local.");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });

try {
  const users = mongoose.connection.collection("users");
  const candidates = await users
    .find({}, { projection: { email: 1 } })
    .toArray();
  const match = candidates.find(
    (candidate) => String(candidate.email || "").trim().toLowerCase() === email,
  );

  if (!match) {
    console.error(`No user found with email ${email}. Ask them to sign up first.`);
    process.exitCode = 1;
  } else {
    await users.updateOne(
      { _id: match._id },
      { $set: { role: revoke ? "user" : "admin" } },
    );
    console.log(
      revoke
        ? `Admin access revoked for ${match.email}.`
        : `Admin access granted to ${match.email}.`,
    );
  }
} finally {
  await mongoose.disconnect();
}
