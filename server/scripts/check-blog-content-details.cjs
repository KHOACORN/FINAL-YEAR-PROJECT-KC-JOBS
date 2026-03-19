const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Checking detailed blog content...');
  
  try {
    // Check a specific blog post
    const blog = await prisma.blog.findUnique({
      where: { slug: "workshop-lap-trinh-web-react-nextjs" },
      select: {
        title: true,
        content: true,
        excerpt: true
      }
    });

    if (blog) {
      console.log(`Title: ${blog.title}`);
      console.log(`Excerpt: ${blog.excerpt}`);
      console.log(`Content preview: ${blog.content.substring(0, 300)}...`);
      
      // Check if content is in Vietnamese
      const vietnameseChars = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/gi;
      const hasVietnamese = vietnameseChars.test(blog.content);
      
      if (hasVietnamese) {
        console.log('✅ Content is in Vietnamese');
      } else {
        console.log('❌ Content is not in Vietnamese');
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