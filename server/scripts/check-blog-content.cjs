const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Checking blog content for styling issues...');
  
  try {
    // Get all blog posts with their content
    const blogs = await prisma.blog.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        category: true
      }
    });

    console.log(`Found ${blogs.length} blog posts`);
    
    // Check for specific content patterns that might cause styling issues
    blogs.forEach((blog, index) => {
      console.log(`\n${index + 1}. ${blog.title}`);
      console.log(`   Slug: ${blog.slug}`);
      console.log(`   Category: ${blog.category}`);
      
      // Check for div elements with background classes that might conflict
      const hasBgClasses = blog.content.includes('bg-');
      const hasTextClasses = blog.content.includes('text-');
      
      if (hasBgClasses) {
        console.log(`   ⚠️  Contains background classes that might affect text visibility`);
      }
      
      if (hasTextClasses) {
        console.log(`   ⚠️  Contains text color classes that might conflict with theme`);
      }
      
      // Look for specific div with background that might be causing the issue
      if (blog.content.includes('bg-blue-50') || blog.content.includes('border-l-4') || blog.content.includes('border-blue-500')) {
        console.log(`   🔍 Found potential issue: Statistics box with blue background`);
        
        // Extract the specific content
        const match = blog.content.match(/<div class="bg-blue-50 border-l-4 border-blue-500 p-4 my-6">[\s\S]*?<\/div>/);
        if (match) {
          console.log(`   Content snippet: ${match[0].substring(0, 100)}...`);
        }
      }
    });
  } catch (error) {
    console.error('Error checking blog content:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();