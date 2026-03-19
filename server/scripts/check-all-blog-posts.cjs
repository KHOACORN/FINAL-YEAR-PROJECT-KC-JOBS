const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Checking all blog posts...');
  
  try {
    const posts = await prisma.blog.findMany({
      include: {
        author: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`Total blog posts: ${posts.length}`);
    console.log('\nBlog posts:');
    
    posts.forEach((post, index) => {
      console.log(`\n${index + 1}. ${post.title}`);
      console.log(`   Slug: ${post.slug}`);
      console.log(`   Author: ${post.author.name}`);
      console.log(`   Category: ${post.category || 'None'}`);
      console.log(`   Published: ${post.publishedAt ? post.publishedAt.toISOString() : 'Not published'}`);
      console.log(`   Excerpt: ${post.excerpt || 'No excerpt'}`);
    });
  } catch (error) {
    console.error('Error fetching blog posts:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();