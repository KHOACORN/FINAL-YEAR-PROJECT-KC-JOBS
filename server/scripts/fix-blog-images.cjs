const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Checking and fixing blog post images...');
  
  try {
    // Get all blog posts
    const blogs = await prisma.blog.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        imageUrl: true,
        category: true
      }
    });

    console.log(`Found ${blogs.length} blog posts`);
    
    let fixedCount = 0;
    
    for (const blog of blogs) {
      console.log(`\nChecking: ${blog.title}`);
      
      // Check if image URL is valid
      if (blog.imageUrl) {
        try {
          new URL(blog.imageUrl);
          console.log(`  Status: ✅ URL is valid`);
        } catch (e) {
          console.log(`  Status: ❌ URL is invalid, fixing...`);
          
          // Fix invalid URLs by setting to default image
          await prisma.blog.update({
            where: { id: blog.id },
            data: {
              imageUrl: "/Images/default-blog-image.jpg"
            }
          });
          
          console.log(`  Fixed: Set to default image`);
          fixedCount++;
        }
      } else {
        console.log(`  Status: ⚠️  No image URL, setting default...`);
        
        // Set default image for posts without image
        await prisma.blog.update({
          where: { id: blog.id },
          data: {
            imageUrl: "/Images/default-blog-image.jpg"
          }
        });
        
        console.log(`  Fixed: Set to default image`);
        fixedCount++;
      }
    }
    
    console.log(`\n✅ Successfully fixed ${fixedCount} blog post images!`);
  } catch (error) {
    console.error('Error fixing blog post images:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();