const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Checking current blog posts...');
  
  try {
    // Get all blog posts with their content
    const blogs = await prisma.blog.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        excerpt: true,
        category: true
      }
    });

    console.log(`Found ${blogs.length} blog posts`);
    
    // Display information about each blog post
    blogs.forEach((blog, index) => {
      console.log(`\n${index + 1}. ${blog.title}`);
      console.log(`   Slug: ${blog.slug}`);
      console.log(`   Category: ${blog.category}`);
      console.log(`   Excerpt: ${blog.excerpt}`);
      
      // Check content length
      console.log(`   Content length: ${blog.content.length} characters`);
      
      // Check if content contains mixed languages
      const vietnameseChars = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/gi;
      const englishWords = /\b(the|and|or|but|in|on|at|to|for|of|with|by|is|are|was|were|be|been|have|has|had|do|does|did|will|would|could|should|may|might|must|can)\b/gi;
      
      const hasVietnamese = vietnameseChars.test(blog.content);
      const hasEnglish = englishWords.test(blog.content);
      
      if (hasVietnamese && hasEnglish) {
        console.log(`   ⚠️  Contains mixed languages`);
      } else if (hasVietnamese) {
        console.log(`   🇻🇳 Vietnamese content`);
      } else if (hasEnglish) {
        console.log(`   🇬🇧 English content`);
      }
    });
    
  } catch (error) {
    console.error('Error checking blog posts:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();