import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function checkMessages() {
  try {
    console.log('📊 Checking recent messages in database...\n');
    
    const messages = await prisma.message.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          }
        }
      }
    });
    
    console.log(`Found ${messages.length} messages\n`);
    
    if (messages.length === 0) {
      console.log('❌ No messages found in database!');
      console.log('This means notifications are NOT being created.');
    } else {
      console.log('✅ Messages found. Showing details:\n');
      
      messages.forEach((msg, idx) => {
        console.log(`${idx + 1}. [${new Date(msg.createdAt).toLocaleString('vi-VN')}]`);
        console.log(`   User: ${msg.user.name} (${msg.user.email})`);
        console.log(`   Content: ${msg.content.substring(0, 150)}...`);
        console.log(`   ID: ${msg.id}\n`);
      });
    }
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('Error:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

checkMessages();
