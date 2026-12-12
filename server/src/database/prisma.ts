import { PrismaClient } from '@prisma/client';

/**
 * Singleton Prisma Client instance for the Express application.
 *
 * In development, this uses a global variable to prevent creating
 * multiple instances during hot-reloading.
 * In production, a single instance is created and reused.
 */

const prismaClientSingleton = () => {
  return new PrismaClient();
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma;
}

export default prisma;
