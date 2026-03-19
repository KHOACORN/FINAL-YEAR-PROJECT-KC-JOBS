import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUserData() {
  try {
    console.log('🔍 Checking for your account in the database...');

    // Check for your specific user
    const user = await prisma.user.findUnique({
      where: {
        email: 'minhhoangkhoa1221@gmail.com'
      }
    });

    if (user) {
      console.log('✅ Found your user account:');
      console.log('- ID:', user.id);
      console.log('- Name:', user.name);
      console.log('- Email:', user.email);
      console.log('- Role:', user.role);
      console.log('- Verified:', user.isVerified);
      console.log('- Created:', user.createdAt);
    } else {
      console.log('❌ Your user account was not found in the database');
    }

    // Check total number of users
    const totalUsers = await prisma.user.count();
    console.log('\n📊 Total users in database:', totalUsers);

    // Check if there are any employer accounts
    const employers = await prisma.user.count({
      where: {
        role: 'EMPLOYER'
      }
    });
    console.log('💼 Employer accounts:', employers);

    // Check for admin accounts
    const admins = await prisma.user.count({
      where: {
        role: 'ADMIN'
      }
    });
    console.log('🛡️ Admin accounts:', admins);

    // Check for candidate accounts
    const candidates = await prisma.user.count({
      where: {
        role: 'CANDIDATE'
      }
    });
    console.log('👤 Candidate accounts:', candidates);

  } catch (error) {
    console.error('❌ Error checking database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserData();