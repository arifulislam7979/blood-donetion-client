import { MongoClient, type Db } from "mongodb";

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is not set");
}

const globalForMongo = globalThis as unknown as {
  __bloodBridgeDomainMongoClient?: MongoClient;
};

const client =
  globalForMongo.__bloodBridgeDomainMongoClient ?? new MongoClient(mongoUri);

if (!globalForMongo.__bloodBridgeDomainMongoClient) {
  globalForMongo.__bloodBridgeDomainMongoClient = client;
}

export function getDb(): Db {
  return client.db("blood_donation");
}
