import { PrismaClient } from "@prisma/client/extension";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

declare global {
  var __prisma: PrismaClient | undefined;
}

// Database client singleton

const connectionString = process.env.DATABASE_URL!
const pool = new pg.Pool({
  connectionString
});

const adapter = new PrismaPg(pool);

export const db = new PrismaClient({
  adapter,
  log: process.env.NODE_ENV === "development" ? ["query", "info", "warn", "error"] : ["error"]
});

// Cache

if (process.env.NODE_ENV !== "production") globalThis.__prisma = db