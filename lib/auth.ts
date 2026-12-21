import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI || "";

const globalForMongo = globalThis as unknown as {
  __bloodBridgeMongoClient?: MongoClient;
  __bloodBridgeMongoConnectPromise?: Promise<MongoClient>;
};

const client =
  globalForMongo.__bloodBridgeMongoClient ??
  new MongoClient(mongoUri || "mongodb://127.0.0.1:27017", {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });

if (!globalForMongo.__bloodBridgeMongoClient) {
  globalForMongo.__bloodBridgeMongoClient = client;
}

if (mongoUri && !globalForMongo.__bloodBridgeMongoConnectPromise) {
  globalForMongo.__bloodBridgeMongoConnectPromise = client
    .connect()
    .catch((err) => {
      globalForMongo.__bloodBridgeMongoConnectPromise = undefined;
      throw err;
    });
}

const db = client.db("blood_donation");

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
    usePlural: false,
  }),
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
  },
  trustedOrigins: [
    "http://localhost:3000",
    "https://blood-donetion-client-omega.vercel.app",
  ],
  user: {
    additionalFields: {
      avatar: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      bloodGroup: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      district: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      upazila: {
        type: "string",
        required: false,
        defaultValue: "",
      },
      role: {
        type: "string",
        required: false,
        defaultValue: "donor",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
    },
  },
});