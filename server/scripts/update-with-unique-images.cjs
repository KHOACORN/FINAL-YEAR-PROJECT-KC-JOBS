const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Updating with truly unique images...');
  
  try {
    // Update both blog posts with completely different images
    const updates = [
      {
        slug: "nang-luong-mat-troi-giai-phap-ben-vung",
        imageUrl: "https://images.unsplash.com/photo-1603447497750-9a6c0f32c6bd?w=800&h=400&fit=crop&unique=1"
      },
      {
        slug: "metaverse-tuong-lai-lam-viec-tu-xa", 
        imageUrl: "https://images.unsplash.com/photo-1640018774584-0a650c9c91a7?w=800&h=400&fit=crop&unique=2"
      }
    ];
    
    for (const update of updates) {
      const updatedBlog = await prisma.blog.update({
        where: { slug: update.slug },
        data: {
          imageUrl: update.imageUrl
        }
      });
      
      console.log(`✅ Updated: ${updatedBlog.title}`);
      console.log(`   New URL: ${updatedBlog.imageUrl}`);
    }
    
    // Verify the updates
    console.log('\n--- Verification ---');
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
    
    blogs.forEach(blog => {
      console.log(`${blog.title}: ${blog.imageUrl}`);
    });
    
  } catch (error) {
    console.error('Error updating images:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();