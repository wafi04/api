import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prismaService = globalForPrisma.prisma || new PrismaClient({});

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prismaService;
}
