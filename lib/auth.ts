import { mongodbAdapter } from "@better-auth/mongo-adapter";
import {
  getMongoClient,
  MONGODB_DATABASE_NAME,
} from "@/lib/server/mongodb";

import { jwt } from "better-auth/plugins"
import { betterAuth } from "better-auth";


const client = getMongoClient();
const db = client.db(MONGODB_DATABASE_NAME);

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
  plugins: [
    jwt()
  ]
});