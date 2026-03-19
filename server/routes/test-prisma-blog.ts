import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// This should not show a TypeScript error if the blog model is properly generated
console.log(typeof prisma.blog);

// Test a simple query to verify the blog model works
async function test() {
  try {
    // This should work without TypeScript errors
    const blogs = await prisma.blog.findMany();
    console.log('Blog model is working correctly');
  } catch (error) {
    console.error('Error testing blog model:', error);
  } finally {
    await prisma.$disconnect();
  }
}

test();