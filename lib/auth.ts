import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is not set");
}

const globalForMongo = globalThis as unknown as {
  __bloodBridgeMongoClient?: MongoClient;
};

const client =
  globalForMongo.__bloodBridgeMongoClient ?? new MongoClient(mongoUri);

if (!globalForMongo.__bloodBridgeMongoClient) {
  globalForMongo.__bloodBridgeMongoClient = client;
}

const db = client.db("blood_donation");

export const auth = betterAuth({
  database: mongodbAdapter(db, { usePlural: false }),
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: {
    enabled: true,
  },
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