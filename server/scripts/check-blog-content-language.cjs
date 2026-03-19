const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Checking blog content for language consistency...');
  
  try {
    // Get all blog posts with their content
    const blogs = await prisma.blog.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        category: true,
        excerpt: true
      }
    });

    console.log(`Found ${blogs.length} blog posts`);
    
    // Check for language consistency in content
    blogs.forEach((blog, index) => {
      console.log(`\n${index + 1}. ${blog.title}`);
      console.log(`   Slug: ${blog.slug}`);
      console.log(`   Category: ${blog.category}`);
      
      // Check if content contains mixed languages
      const vietnameseChars = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/gi;
      const englishWords = /\b(the|and|or|but|in|on|at|to|for|of|with|by|is|are|was|were|be|been|have|has|had|do|does|did|will|would|could|should|may|might|must|can)\b/gi;
      
      const hasVietnamese = vietnameseChars.test(blog.content);
      const hasEnglish = englishWords.test(blog.content);
      
      if (hasVietnamese && hasEnglish) {
        console.log(`   ⚠️  Content contains mixed languages (Vietnamese & English)`);
      } else if (hasVietnamese) {
        console.log(`   🇻🇳 Content is in Vietnamese`);
      } else if (hasEnglish) {
        console.log(`   🇬🇧 Content is in English`);
      } else {
        console.log(`   🤷 Content language unclear`);
      }
      
      // Check excerpt
      if (blog.excerpt) {
        const excerptHasVietnamese = vietnameseChars.test(blog.excerpt);
        const excerptHasEnglish = englishWords.test(blog.excerpt);
        
        if (excerptHasVietnamese && excerptHasEnglish) {
          console.log(`   ⚠️  Excerpt contains mixed languages`);
        } else if (excerptHasVietnamese) {
          console.log(`   🇻🇳 Excerpt is in Vietnamese`);
        } else if (excerptHasEnglish) {
          console.log(`   🇬🇧 Excerpt is in English`);
        }
      }
    });
    
    // Show sample content of first blog post
    if (blogs.length > 0) {
      console.log('\n--- Sample Content (First Blog Post) ---');
      console.log(`Title: ${blogs[0].title}`);
      console.log(`Content preview: ${blogs[0].content.substring(0, 200)}...`);
    }
  } catch (error) {
    console.error('Error checking blog content:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();