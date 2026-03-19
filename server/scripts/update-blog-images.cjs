const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Updating blog post images...');
  
  const updates = [
    {
      slug: "metaverse-tuong-lai-lam-viec-tu-xa",
      imageUrl: "https://plus.unsplash.com/premium_photo-1661909100031-80e921c05842?w=800&h=400&fit=crop"
    },
    {
      slug: "nang-luong-mat-troi-giai-phap-ben-vung",
      imageUrl: "https://images.unsplash.com/photo-1603447497750-9a6c0f32c6bd?w=800&h=400&fit=crop"
    }
  ];

  try {
    for (const update of updates) {
      // Check if post exists
      const existingPost = await prisma.blog.findUnique({
        where: { slug: update.slug }
      });

      if (!existingPost) {
        console.log(`Post with slug "${update.slug}" not found, skipping...`);
        continue;
      }

      // Update blog post image
      await prisma.blog.update({
        where: { slug: update.slug },
        data: {
          imageUrl: update.imageUrl
        }
      });

      console.log(`Updated blog post: ${update.slug}`);
    }

    console.log('Successfully updated blog post images!');
  } catch (error) {
    console.error('Error updating blog post images:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();