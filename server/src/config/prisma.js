import { PrismaClient } from '@prisma/client';

let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient({
    log: ['error'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL
      }
    }
  });
} else {
  if (!global._prisma) {
    global._prisma = new PrismaClient({
      log: ['query', 'error', 'warn']
    });
  }
  prisma = global._prisma;
}

export default prisma;
