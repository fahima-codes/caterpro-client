import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "caterpro";
const betterAuthSecret = process.env.BETTER_AUTH_SECRET;
const isBuild = process.env.NEXT_PHASE === "phase-production-build";

if (!mongoUri && !isBuild) {
  throw new Error("MONGODB_URI is required. Add it to .env.local.");
}
if (!betterAuthSecret && !isBuild) {
  throw new Error("BETTER_AUTH_SECRET is required. Add it to .env.local.");
}
const baseUrl = (
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000"
).replace(/\/$/, "");

const globalForMongo = globalThis as unknown as {
  mongoClient?: MongoClient;
};

const client =
  globalForMongo.mongoClient ||
  new MongoClient(mongoUri || "mongodb://127.0.0.1:27017/caterpro_build", {
    maxPoolSize: 15,
  });

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = client;
}

const db = client.db(dbName);

export const auth = betterAuth({
  baseURL: baseUrl,
  secret:
    betterAuthSecret ||
    (isBuild ? "build-only-placeholder-secret-minimum-32-chars" : ""),
  database: mongodbAdapter(db, {
    client,
    transaction: false,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : undefined,
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      businessDescription: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      businessImage: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      managerApproved: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseUrl,
        audience: baseUrl,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as Record<string, unknown>).role || "customer",
        }),
      },
    }),
  ],
  trustedOrigins: [baseUrl],
});

export type Session = typeof auth.$Infer.Session;
