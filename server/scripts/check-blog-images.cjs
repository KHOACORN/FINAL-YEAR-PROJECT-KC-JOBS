const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Checking blog post images...');
  
  try {
    // Get all blog posts
    const blogs = await prisma.blog.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        imageUrl: true,
        category: true,
        publishedAt: true
      },
      orderBy: {
        publishedAt: 'desc'
      }
    });

    console.log(`Found ${blogs.length} blog posts:`);
    
    blogs.forEach((blog, index) => {
      console.log(`\n${index + 1}. ${blog.title}`);
      console.log(`   Slug: ${blog.slug}`);
      console.log(`   Category: ${blog.category || 'None'}`);
      console.log(`   Image URL: ${blog.imageUrl || 'None'}`);
      console.log(`   Published: ${blog.publishedAt ? new Date(blog.publishedAt).toLocaleDateString('vi-VN') : 'Not published'}`);
      
      // Check if image URL is valid
      if (blog.imageUrl) {
        try {
          new URL(blog.imageUrl);
          console.log(`   Status: ✅ URL is valid`);
        } catch (e) {
          console.log(`   Status: ❌ URL is invalid`);
        }
      } else {
        console.log(`   Status: ⚠️  No image URL`);
      }
    });
  } catch (error) {
    console.error('Error checking blog posts:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();