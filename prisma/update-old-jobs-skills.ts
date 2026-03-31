import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Skills mapping for old jobs based on job titles/descriptions
const SKILLS_MAPPING: Record<string, string[]> = {
  // Frontend jobs
  'frontend': ['React', 'JavaScript', 'CSS', 'HTML'],
  'react': ['React', 'TypeScript', 'JavaScript', 'CSS'],
  'mobile': ['React Native', 'JavaScript', 'TypeScript', 'Mobile Development'],
  'ui/ux': ['Figma', 'UI/UX', 'CSS', 'Design Thinking'],
  'designer': ['Figma', 'UI/UX', 'Adobe XD', 'CSS'],
  
  // Backend jobs
  'backend': ['Node.js', 'Python', 'SQL', 'REST API'],
  'data': ['Python', 'SQL', 'Data Analysis', 'Excel'],
  'analyst': ['SQL', 'Python', 'Data Analysis', 'Excel'],
};

async function updateOldJobsWithSkills() {
  try {
    console.log('\n🔄 STARTING: Update old jobs with skills\n');

    // Get all jobs without skills
    const jobsWithoutSkills = await prisma.job.findMany({
      where: {
        skills: {
          none: {} // No skills associated
        }
      },
      include: {
        company: true
      }
    });

    console.log(`📊 Found ${jobsWithoutSkills.length} jobs without skills\n`);

    if (jobsWithoutSkills.length === 0) {
      console.log('✅ All jobs already have skills!');
      return;
    }

    let updatedCount = 0;
    let skippedCount = 0;

    for (const job of jobsWithoutSkills) {
      console.log(`📝 Processing: ${job.title}`);
      
      // Determine skills based on title
      const titleLower = job.title.toLowerCase();
      let selectedSkills: string[] = [];

      // Find matching skills from mapping
      for (const [keyword, skills] of Object.entries(SKILLS_MAPPING)) {
        if (titleLower.includes(keyword)) {
          selectedSkills = skills;
          break;
        }
      }

      // Default skills if no match found
      if (selectedSkills.length === 0) {
        selectedSkills = ['JavaScript', 'Git', 'Problem Solving', 'Teamwork'];
        console.log(`  ⚠️  No keyword match, using default skills`);
      } else {
        console.log(`  ✓ Matched keyword, assigning skills: ${selectedSkills.join(', ')}`);
      }

      // Create or get skills
      for (const skillName of selectedSkills) {
        const skill = await prisma.skill.upsert({
          where: { name: skillName },
          update: {},
          create: {
            name: skillName,
            category: 'Technical'
          }
        });

        // Create JobSkill relationship
        await prisma.jobSkill.create({
          data: {
            jobId: job.id,
            skillId: skill.id,
            importance: 100
          }
        });
      }

      updatedCount++;
      console.log(`  ✅ Updated with ${selectedSkills.length} skills\n`);
    }

    console.log('\n✅ UPDATE COMPLETED!\n');
    console.log('📊 SUMMARY:');
    console.log(`  - Jobs updated: ${updatedCount}`);
    console.log(`  - Jobs skipped: ${skippedCount}`);
    console.log(`  - Total processed: ${jobsWithoutSkills.length}`);
    
    console.log('\n✨ All jobs now have skills!\n');

  } catch (error) {
    console.error('❌ Error during update:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

updateOldJobsWithSkills();
