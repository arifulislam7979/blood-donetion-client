import { MongoClient, type Db } from "mongodb";

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is not set");
}

const connectionString = mongoUri;

export const MONGODB_DATABASE_NAME = "blood_donation";

const globalForMongo = globalThis as unknown as {
  __bloodBridgeMongoClient?: MongoClient;
};

function createMongoClient(): MongoClient {
  return new MongoClient(connectionString, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });
}

export function getMongoClient(): MongoClient {
  if (!globalForMongo.__bloodBridgeMongoClient) {
    globalForMongo.__bloodBridgeMongoClient = createMongoClient();
  }

  return globalForMongo.__bloodBridgeMongoClient;
}

/**
 * Connects the cached client. Calling `connect()` on an already connected
 * client is a no-op, while a client whose previous attempt failed can create
 * a fresh topology instead of staying stuck with a closed one.
 */
export async function connectMongo(): Promise<MongoClient> {
  const client = getMongoClient();
  await client.connect();
  return client;
}

export async function getDb(): Promise<Db> {
  const client = await connectMongo();
  return client.db(MONGODB_DATABASE_NAME);
}
