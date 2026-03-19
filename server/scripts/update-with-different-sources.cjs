const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Updating with images from different sources...');
  
  try {
    // Use completely different image sources
    const updates = [
      {
        slug: "nang-luong-mat-troi-giai-phap-ben-vung",
        imageUrl: "https://images.unsplash.com/photo-1603447497750-9a6c0f32c6bd?w=800&h=400&fit=crop",
        newImageUrl: "https://images.unsplash.com/photo-1613665813446-82a78c468a1d?w=800&h=400&fit=crop"
      },
      {
        slug: "metaverse-tuong-lai-lam-viec-tu-xa", 
        imageUrl: "https://images.unsplash.com/photo-1640018774584-0a650c9c91a7?w=800&h=400&fit=crop",
        newImageUrl: "https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?w=800&h=400&fit=crop"
      }
    ];
    
    for (const update of updates) {
      const updatedBlog = await prisma.blog.update({
        where: { slug: update.slug },
        data: {
          imageUrl: update.newImageUrl
        }
      });
      
      console.log(`✅ Updated: ${updatedBlog.title}`);
      console.log(`   Old URL: ${update.imageUrl}`);
      console.log(`   New URL: ${updatedBlog.imageUrl}`);
    }
    
    // Verify the updates
    console.log('\n--- Final Verification ---');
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
    
    // Check for duplicates
    const imageUrls = {};
    let hasDuplicates = false;
    
    blogs.forEach(blog => {
      console.log(`${blog.title}: ${blog.imageUrl}`);
      
      if (imageUrls[blog.imageUrl]) {
        console.log(`❌ DUPLICATE with ${imageUrls[blog.imageUrl]}`);
        hasDuplicates = true;
      } else {
        imageUrls[blog.imageUrl] = blog.title;
      }
    });
    
    if (!hasDuplicates) {
      console.log("\n✅ SUCCESS: All images are now unique!");
    } else {
      console.log("\n❌ FAILED: Still have duplicates");
    }
    
  } catch (error) {
    console.error('Error updating images:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();