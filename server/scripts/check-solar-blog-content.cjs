const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Checking detailed content for "Năng lượng Mặt trời" blog post...');
  
  try {
    // Get the specific blog post
    const blog = await prisma.blog.findUnique({
      where: { slug: "nang-luong-mat-troi-giai-phap-ben-vung" },
      select: {
        id: true,
        title: true,
        content: true
      }
    });

    if (blog) {
      console.log(`Title: ${blog.title}\n`);
      
      // Look for the specific div with background that might be causing the issue
      const regex = /<div class="bg-blue-50 border-l-4 border-blue-500 p-4 my-6">[\s\S]*?<\/div>/g;
      let match;
      let count = 0;
      
      while ((match = regex.exec(blog.content)) !== null) {
        count++;
        console.log(`Found statistics box #${count}:`);
        console.log(match[0]);
        console.log('\n');
      }
      
      if (count === 0) {
        console.log('No statistics boxes found with blue background');
      }
    } else {
      console.log('Blog post not found');
    }
  } catch (error) {
    console.error('Error checking blog content:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();