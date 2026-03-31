import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkLatestJobs() {
  try {
    console.log('\n📊 CHECKING LATEST JOBS WITH SKILLS\n');

    const latestJobs = await prisma.job.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        company: true,
        skills: {
          include: {
            skill: true
          }
        }
      }
    });

    console.log(`Found ${latestJobs.length} latest jobs:\n`);

    for (const job of latestJobs) {
      console.log(`📝 Job: ${job.title}`);
      console.log(`   Company: ${job.company.name}`);
      console.log(`   Created: ${new Date(job.createdAt).toLocaleString('vi-VN')}`);
      console.log(`   Skills count: ${job.skills.length}`);
      
      if (job.skills.length > 0) {
        const skillNames = job.skills.map(js => js.skill.name);
        console.log(`   ✅ Skills: ${skillNames.join(', ')}`);
      } else {
        console.log(`   ❌ NO SKILLS`);
      }
      console.log('');
    }

    // Summary
    const totalJobs = await prisma.job.count();
    const jobsWithSkills = await prisma.job.count({
      where: {
        skills: {
          some: {}
        }
      }
    });

    console.log('📊 SUMMARY:');
    console.log(`   Total jobs: ${totalJobs}`);
    console.log(`   Jobs with skills: ${jobsWithSkills}`);
    console.log(`   Jobs without skills: ${totalJobs - jobsWithSkills}`);
    console.log(`   Percentage with skills: ${((jobsWithSkills / totalJobs) * 100).toFixed(2)}%\n`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkLatestJobs();
