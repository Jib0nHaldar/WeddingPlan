import { MongoClient, type Db } from "mongodb"

const configuredMongoUri = process.env.BETTER_AUTH_MONGO_URI

if (!configuredMongoUri) {
  throw new Error("BETTER_AUTH_MONGO_URI is not set")
}

const mongoUri: string = configuredMongoUri

const dbName = "weddingPlan"

type MongoInternals = {
  s?: { hasBeenClosed?: boolean }
  topology?: { s?: { state?: string } }
}

type MongoState = {
  uri: string
  client: MongoClient
  db: Db
}

const globalForMongo = globalThis as typeof globalThis & {
  __weddingPlanMongo?: MongoState
}

function createState(uri: string): MongoState {
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 10_000,
  })
  return { uri, client, db: client.db(dbName) }
}

function isClientReusable(client: MongoClient) {
  const internals = client as unknown as MongoInternals
  if (internals.s?.hasBeenClosed) {
    return false
  }
  const topologyState = internals.topology?.s?.state
  return topologyState !== "closed" && topologyState !== "closing"
}

function getState(): MongoState {
  const cached = globalForMongo.__weddingPlanMongo
  if (cached && cached.uri === mongoUri && isClientReusable(cached.client)) {
    return cached
  }

  const next = createState(mongoUri)
  globalForMongo.__weddingPlanMongo = next
  return next
}

/**
 * Resolve the active client/database lazily so a failed initial connection
 * (which closes that MongoClient's topology in the driver) cannot permanently
 * poison a warm serverless instance. The next operation creates a fresh client.
 */
export const mongoClient = new Proxy({} as MongoClient, {
  get(_target, property) {
    const client = getState().client
    const value = Reflect.get(client, property, client)
    return typeof value === "function" ? value.bind(client) : value
  },
})

export const db = new Proxy({} as Db, {
  get(_target, property) {
    const database = getState().db
    const value = Reflect.get(database, property, database)
    return typeof value === "function" ? value.bind(database) : value
  },
})
