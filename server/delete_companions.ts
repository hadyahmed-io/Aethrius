import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const res = await prisma.companion.deleteMany({});
  console.log(`Deleted ${res.count} companions`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());