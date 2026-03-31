import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkJobSkills() {
  try {
    // Get all jobs with their skills
    const jobs = await prisma.job.findMany({
      include: {
        skills: {
          include: {
            skill: true,
          },
        },
        company: true,
      },
    });

    console.log('\n=== JOB SKILLS CHECK ===\n');
    
    jobs.forEach((job, index) => {
      console.log(`\n${index + 1}. Job: ${job.title}`);
      console.log(`   Company: ${job.company.name}`);
      console.log(`   Skills count: ${job.skills.length}`);
      
      if (job.skills.length > 0) {
        const skillNames = job.skills.map(js => js.skill.name);
        console.log(`   Skills: ${skillNames.join(', ')}`);
      } else {
        console.log(`   ⚠️  NO SKILLS`);
      }
    });

    console.log('\n======================\n');
    
    // Summary
    const jobsWithSkills = jobs.filter(j => j.skills.length > 0).length;
    const jobsWithoutSkills = jobs.filter(j => j.skills.length === 0).length;
    
    console.log('SUMMARY:');
    console.log(`- Total jobs: ${jobs.length}`);
    console.log(`- Jobs WITH skills: ${jobsWithSkills}`);
    console.log(`- Jobs WITHOUT skills: ${jobsWithoutSkills}`);
    console.log(`- Percentage with skills: ${((jobsWithSkills / jobs.length) * 100).toFixed(2)}%`);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkJobSkills();
