import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Deleting all users and related data...')
  
  // This will cascade delete companions, stories, novels, etc.
  await prisma.user.deleteMany({})
  
  console.log('All users deleted successfully.')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })