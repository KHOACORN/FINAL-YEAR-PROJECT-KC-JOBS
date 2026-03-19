import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkBlogData() {
  try {
    const blogs = await prisma.blog.findMany();
    console.log('Total blogs:', blogs.length);
    
    if (blogs.length > 0) {
      console.log('First blog:', blogs[0]);
    } else {
      console.log('No blogs found in database');
    }
    
    // Check users for authors
    const users = await prisma.user.findMany();
    console.log('Total users:', users.length);
    
    if (users.length > 0) {
      console.log('First user:', users[0]);
    }
  } catch (error) {
    console.error('Error checking blog data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkBlogData();