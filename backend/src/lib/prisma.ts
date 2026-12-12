
import "dotenv/config";

import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const isProduction = process.env.NODE_ENV === "production";

const adapter = new PrismaMariaDb({
  host: isProduction
    ? process.env.AIVEN_DATABASE_HOST!
    : process.env.DATABASE_HOST!,

  port: Number(
    isProduction
      ? process.env.AIVEN_DATABASE_PORT
      : process.env.DATABASE_PORT
  ) || 3306,

  user: isProduction
    ? process.env.AIVEN_DATABASE_USER!
    : process.env.DATABASE_USER!,

  password: isProduction
    ? process.env.AIVEN_DATABASE_PASSWORD!
    : process.env.DATABASE_PASSWORD!,

  database: isProduction
    ? process.env.AIVEN_DATABASE_NAME!
    : process.env.DATABASE_NAME!,

  ...(isProduction && {
    ssl: {
      ca: readFileSync(
        resolve(process.cwd(), "aiven-ca.pem"),
        "utf8"
      ),
    },
  }),

  connectionLimit: 5,
});

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (!isProduction) {
  globalForPrisma.prisma = prisma;
}
