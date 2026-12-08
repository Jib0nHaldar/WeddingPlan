import { MongoClient } from "mongodb"

const mongoUri = process.env.BETTER_AUTH_MONGO_URI

if (!mongoUri) {
  throw new Error("BETTER_AUTH_MONGO_URI is not set")
}

const globalForMongo = globalThis as typeof globalThis & {
  __weddingPlanMongo?: {
    uri: string
    client: MongoClient
  }
}

const cachedMongo = globalForMongo.__weddingPlanMongo

export const mongoClient =
  cachedMongo?.uri === mongoUri
    ? cachedMongo.client
    : new MongoClient(mongoUri, {
        serverSelectionTimeoutMS: 10_000,
      })

if (process.env.NODE_ENV !== "production" && cachedMongo?.uri !== mongoUri) {
  globalForMongo.__weddingPlanMongo = { uri: mongoUri, client: mongoClient }
}

export const db = mongoClient.db("weddingPlan")
