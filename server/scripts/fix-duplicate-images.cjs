const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Fixing duplicate images...');
  
  try {
    // Update the Metaverse blog post with a new image URL
    const updatedBlog = await prisma.blog.update({
      where: { slug: "metaverse-tuong-lai-lam-viec-tu-xa" },
      data: {
        imageUrl: "https://images.unsplash.com/photo-1640018774584-0a650c9c91a7?w=800&h=400&fit=crop"
      }
    });
    
    console.log(`✅ Updated blog post: ${updatedBlog.title}`);
    console.log(`   New image URL: ${updatedBlog.imageUrl}`);
    
    // Verify the fix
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
        title: true,
        slug: true,
        imageUrl: true
      }
    });
    
    console.log('\n--- Verification ---');
    blogs.forEach(blog => {
      console.log(`${blog.title}: ${blog.imageUrl}`);
    });
    
    // Check for duplicates again
    const imageUrls = {};
    let hasDuplicates = false;
    
    blogs.forEach(blog => {
      if (imageUrls[blog.imageUrl]) {
        console.log(`\n❌ STILL HAVE DUPLICATE: ${blog.title} and ${imageUrls[blog.imageUrl]}`);
        hasDuplicates = true;
      } else {
        imageUrls[blog.imageUrl] = blog.title;
      }
    });
    
    if (!hasDuplicates) {
      console.log("\n✅ No more duplicate images!");
    }
  } catch (error) {
    console.error('Error fixing duplicate images:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();