import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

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
const client =
  cachedMongo?.uri === mongoUri
    ? cachedMongo.client
    : new MongoClient(mongoUri, {
        serverSelectionTimeoutMS: 10_000,
      })

if (process.env.NODE_ENV !== "production" && cachedMongo?.uri !== mongoUri) {
  globalForMongo.__weddingPlanMongo = { uri: mongoUri, client }
}

const db = client.db("weddingPlan")

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),

  user: {
    additionalFields: {
      role: {
        type: ["customer", "vendor", "admin"],
        required: false,
        defaultValue: "customer",
        input: true,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          return {
            data: {
              ...user,
              role: user.role === "vendor" ? "vendor" : "customer",
            },
          }
        },
      },
      update: {
        before: async (user) => {
          if ("role" in user) {
            return false
          }
        },
      },
    },
  },

  database: mongodbAdapter(db, {
    client,
  }),
})
