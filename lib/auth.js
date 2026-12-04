import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("Missing MONGODB_URI.");

const globalForMongo = globalThis;
if (!globalForMongo.bioQuestAuthClient) {
  globalForMongo.bioQuestAuthClient = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000,
  });
}

const mongoClient = globalForMongo.bioQuestAuthClient;

// Explicitly establish or re-establish the shared client before Better Auth handles a request.
export async function ensureAuthMongoConnection() {
  await mongoClient.connect();
  return mongoClient;
}

export const authDatabase = mongoClient.db();

if (!process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32) {
  throw new Error("BETTER_AUTH_SECRET must be at least 32 characters.");
}

export const auth = betterAuth({
  appName: "BioQuest CMS",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(authDatabase, { client: mongoClient }),
  emailAndPassword: {
    enabled: true,
    // Public sign-up is blocked in the auth route. The one-time setup endpoint
    // creates the first administrator through the server-side API.
    disableSignUp: false,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  advanced: {
    database: { joins: true },
  },
});
