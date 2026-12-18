import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "caterpro";
const appUrl = (process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
const email = process.env.SEED_ADMIN_EMAIL || "admin@caterpro.com";
const password = process.env.SEED_ADMIN_PASSWORD || "CaterPro@Admin2026!";

if (!mongoUri) {
  throw new Error("MONGODB_URI is required in .env.local");
}

const client = new MongoClient(mongoUri);

async function seedAdmin() {
  await client.connect();
  const db = client.db(dbName);

  const signup = await fetch(`${appUrl}/api/auth/sign-up/email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: appUrl,
    },
    body: JSON.stringify({
      name: "CaterPro Admin",
      email,
      password,
    }),
  });

  if (!signup.ok) {
    const payload = await signup.json().catch(() => ({}));
    if (!payload?.code?.includes("USER_ALREADY_EXISTS")) {
      throw new Error(payload?.message || `Admin signup failed (${signup.status})`);
    }
  }

  const now = new Date();
  await db.collection("user").updateOne(
    { email: email.toLowerCase() },
    {
      $set: {
        role: "admin",
        isActive: true,
        managerApproved: true,
        updatedAt: now,
      },
      $setOnInsert: {
        name: "CaterPro Admin",
        email: email.toLowerCase(),
        emailVerified: true,
        createdAt: now,
      },
    }
  );

  console.log(`Admin ready: ${email}`);
  console.log(`Admin password: ${password}`);
}

seedAdmin()
  .catch((error) => {
    console.error("Admin seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await client.close();
  });
