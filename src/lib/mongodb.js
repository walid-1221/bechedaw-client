import { MongoClient } from "mongodb";

// Server-only MongoDB client for Better Auth. MONGODB_URI has no
// NEXT_PUBLIC_ prefix, so it is never sent to the browser.
// The placeholder default only keeps module import (e.g. `next build`)
// from crashing before env vars are set; real requests need a valid URI.
const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/assignment10";

if (!process.env.MONGODB_URI) {
  console.warn(
    "MONGODB_URI is not set. Better Auth will fall back to mongodb://localhost:27017/assignment10."
  );
}

// Reuse one client across hot reloads (dev) and warm serverless instances.
const globalForMongo = globalThis;

if (!globalForMongo.__assignmentMongoClient) {
  globalForMongo.__assignmentMongoClient = new MongoClient(uri);
}

export const mongoClient = globalForMongo.__assignmentMongoClient;

export function getDb() {
  return mongoClient.db();
}
