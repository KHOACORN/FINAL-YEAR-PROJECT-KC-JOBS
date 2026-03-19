const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Checking specific blog post images for Metaverse and Nang luong mat troi...');
  
  try {
    // Check specific blog posts
    const specificBlogs = [
      "metaverse-tuong-lai-lam-viec-tu-xa",
      "nang-luong-mat-troi-giai-phap-ben-vung"
    ];
    
    for (const slug of specificBlogs) {
      const blog = await prisma.blog.findUnique({
        where: { slug: slug },
        select: {
          id: true,
          title: true,
          slug: true,
          imageUrl: true,
          category: true
        }
      });
      
      if (blog) {
        console.log(`\n${blog.title}:`);
        console.log(`  Slug: ${blog.slug}`);
        console.log(`  Image URL: ${blog.imageUrl}`);
        console.log(`  Category: ${blog.category}`);
        
        // Check if image URL is valid
        if (blog.imageUrl) {
          try {
            new URL(blog.imageUrl);
            console.log(`  Status: ✅ URL is valid`);
          } catch (e) {
            console.log(`  Status: ❌ URL is invalid`);
          }
        } else {
          console.log(`  Status: ⚠️  No image URL`);
        }
      } else {
        console.log(`\nBlog with slug "${slug}" not found`);
      }
    }
  } catch (error) {
    console.error('Error checking specific blog posts:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();