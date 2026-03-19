const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Checking for duplicate images in blog posts...');
  
  try {
    // Get the specific blog posts
    const blogs = await prisma.blog.findMany({
      where: {
        slug: {
          in: [
            "nang-luong-mat-troi-giai-phap-ben-vung",
            "metaverse-tuong-lai-lam-viec-tu-xa"
          ]
        }
      },
      select: {
        id: true,
        title: true,
        slug: true,
        imageUrl: true,
        category: true
      }
    });

    console.log(`Found ${blogs.length} blog posts`);
    
    // Check for duplicate images
    const imageUrls = {};
    let hasDuplicates = false;
    
    blogs.forEach(blog => {
      console.log(`\n${blog.title}:`);
      console.log(`  Slug: ${blog.slug}`);
      console.log(`  Image URL: ${blog.imageUrl}`);
      console.log(`  Category: ${blog.category}`);
      
      if (blog.imageUrl) {
        if (imageUrls[blog.imageUrl]) {
          console.log(`  ⚠️  DUPLICATE IMAGE with ${imageUrls[blog.imageUrl]}`);
          hasDuplicates = true;
        } else {
          imageUrls[blog.imageUrl] = blog.title;
        }
      }
    });
    
    if (!hasDuplicates) {
      console.log("\n✅ No duplicate images found");
    } else {
      console.log("\n❌ Duplicate images detected - need to fix");
    }
    
    // Show all blog posts with their image URLs for comparison
    console.log("\n--- All Blog Posts Image URLs ---");
    const allBlogs = await prisma.blog.findMany({
      select: {
        title: true,
        slug: true,
        imageUrl: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    allBlogs.forEach(blog => {
      console.log(`${blog.title}: ${blog.imageUrl}`);
    });
  } catch (error) {
    console.error('Error checking blog images:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();