import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedSkillsAndJobs() {
  try {
    console.log('\n🌱 STARTING SEED: Skills & Jobs with Matching\n');

    // 1. Create common tech skills
    console.log('📝 Creating skills...');
    const skillsData = [
      { name: 'React', category: 'Frontend' },
      { name: 'TypeScript', category: 'Language' },
      { name: 'JavaScript', category: 'Language' },
      { name: 'Node.js', category: 'Backend' },
      { name: 'Python', category: 'Backend' },
      { name: 'Java', category: 'Backend' },
      { name: 'CSS', category: 'Frontend' },
      { name: 'HTML', category: 'Frontend' },
      { name: 'SQL', category: 'Database' },
      { name: 'MongoDB', category: 'Database' },
      { name: 'Docker', category: 'DevOps' },
      { name: 'AWS', category: 'Cloud' },
      { name: 'Git', category: 'Tools' },
      { name: 'Figma', category: 'Design' },
      { name: 'UI/UX', category: 'Design' },
    ];

    const createdSkills = [];
    for (const skillData of skillsData) {
      const skill = await prisma.skill.upsert({
        where: { name: skillData.name },
        update: {},
        create: skillData,
      });
      createdSkills.push(skill);
      console.log(`  ✓ Created skill: ${skill.name}`);
    }

    // 2. Get or create test user (Candidate)
    console.log('\n👤 Getting test candidate...');
    let candidate = await prisma.user.findFirst({
      where: { email: 'candidate@test.com' },
    });

    if (!candidate) {
      candidate = await prisma.user.create({
        data: {
          email: 'candidate@test.com',
          name: 'Nguyen Van A',
          passwordHash: '$2a$10$rOOFjxvvS3mNqkP4kpMzYu.LYfM9MqHh8MiKMOy6mxWVpGZvC1w5G', // password123
          role: 'CANDIDATE',
          address: 'Hà Nội',
          title: 'Frontend Developer',
          bio: 'Passionate developer with React expertise',
        },
      });
      console.log('  ✓ Created candidate user');
    } else {
      console.log('  ✓ Found existing candidate user');
    }

    // 3. Add skills to candidate
    console.log('\n💪 Adding skills to candidate...');
    const candidateSkills = ['React', 'JavaScript', 'TypeScript', 'CSS', 'HTML'];
    for (const skillName of candidateSkills) {
      const skill = createdSkills.find(s => s.name === skillName);
      if (skill) {
        await prisma.userSkill.upsert({
          where: {
            userId_skillId: {
              userId: candidate.id,
              skillId: skill.id,
            },
          },
          update: {
            proficiency: 80,
            yearsOfExperience: 2,
          },
          create: {
            userId: candidate.id,
            skillId: skill.id,
            proficiency: 80,
            yearsOfExperience: 2,
          },
        });
        console.log(`  ✓ Added skill: ${skill.name} (proficiency: 80)`);
      }
    }

    // 4. Get or create test employer
    console.log('\n🏢 Getting test employer...');
    let employer = await prisma.user.findFirst({
      where: { email: 'employer@test.com' },
    });

    if (!employer) {
      employer = await prisma.user.create({
        data: {
          email: 'employer@test.com',
          name: 'Company HR',
          passwordHash: '$2a$10$rOOFjxvvS3mNqkP4kpMzYu.LYfM9MqHh8MiKMOy6mxWVpGZvC1w5G',
          role: 'EMPLOYER',
        },
      });
      console.log('  ✓ Created employer user');
    } else {
      console.log('  ✓ Found existing employer user');
    }

    // 5. Get or create company
    console.log('\n🏭 Getting test company...');
    let company = await prisma.company.findFirst({
      where: { name: 'Tech Company Ltd' },
    });

    if (!company) {
      company = await prisma.company.create({
        data: {
          name: 'Tech Company Ltd',
          description: 'Leading technology company in Vietnam',
          website: 'https://techcompany.com',
          location: 'Hà Nội',
          size: '50-100',
        },
      });
      console.log('  ✓ Created company');
    } else {
      console.log('  ✓ Found existing company');
    }

    // 6. Link employer to company
    await prisma.userCompany.upsert({
      where: {
        userId_companyId: {
          userId: employer.id,
          companyId: company.id,
        },
      },
      update: {},
      create: {
        userId: employer.id,
        companyId: company.id,
        role: 'OWNER',
      },
    });

    // 7. Create jobs with different skill requirements
    console.log('\n💼 Creating jobs with skills...');

    const jobsData = [
      {
        title: 'React Developer',
        description: 'We are looking for an experienced React developer to join our team. You will work on building modern web applications using React, TypeScript, and related technologies.',
        location: 'Hà Nội',
        type: 'FULL_TIME',
        experienceLevel: 'MID',
        salaryMin: 1500,
        salaryMax: 2500,
        skills: ['React', 'TypeScript', 'JavaScript', 'CSS'],
      },
      {
        title: 'Frontend Developer',
        description: 'Join our frontend team to build beautiful and responsive user interfaces. Experience with modern frontend frameworks is required.',
        location: 'Hồ Chí Minh',
        type: 'FULL_TIME',
        experienceLevel: 'JUNIOR',
        salaryMin: 1000,
        salaryMax: 1800,
        skills: ['JavaScript', 'CSS', 'HTML', 'React'],
      },
      {
        title: 'Full Stack Developer',
        description: 'We need a full stack developer who can work on both frontend and backend. You should be comfortable with React and Node.js.',
        location: 'Đà Nẵng',
        type: 'FULL_TIME',
        experienceLevel: 'SENIOR',
        salaryMin: 2000,
        salaryMax: 3500,
        skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'AWS'],
      },
      {
        title: 'Backend Developer',
        description: 'Looking for a backend developer with strong Python skills. You will work on API development and database optimization.',
        location: 'Hà Nội',
        type: 'CONTRACT',
        experienceLevel: 'MID',
        salaryMin: 1200,
        salaryMax: 2000,
        skills: ['Python', 'SQL', 'Docker', 'AWS'],
      },
      {
        title: 'UI/UX Designer',
        description: 'Creative UI/UX designer needed to design beautiful user interfaces for our products.',
        location: 'Hồ Chí Minh',
        type: 'PART_TIME',
        experienceLevel: 'JUNIOR',
        salaryMin: 800,
        salaryMax: 1500,
        skills: ['Figma', 'UI/UX', 'CSS'],
      },
    ];

    for (const jobData of jobsData) {
      const { skills, ...jobInfo } = jobData;
      
      // Create job
      const job = await prisma.job.create({
        data: {
          title: jobInfo.title,
          description: jobInfo.description,
          location: jobInfo.location,
          type: jobInfo.type as any,
          experienceLevel: jobInfo.experienceLevel as any,
          salaryMin: jobInfo.salaryMin,
          salaryMax: jobInfo.salaryMax,
          companyId: company.id,
          isActive: true,
        },
      });

      console.log(`\n  ✓ Created job: ${job.title}`);

      // Add skills to job
      for (const skillName of skills) {
        const skill = createdSkills.find(s => s.name === skillName);
        if (skill) {
          await prisma.jobSkill.create({
            data: {
              jobId: job.id,
              skillId: skill.id,
              importance: 100,
            },
          });
          console.log(`    - Added skill: ${skill.name}`);
        }
      }
    }

    // 8. Summary
    console.log('\n✅ SEED COMPLETED SUCCESSFULLY!\n');
    console.log('📊 SUMMARY:');
    console.log(`  - Skills created: ${createdSkills.length}`);
    console.log(`  - Candidate: ${candidate.email} (${candidateSkills.length} skills)`);
    console.log(`  - Employer: ${employer.email}`);
    console.log(`  - Company: ${company.name}`);
    console.log(`  - Jobs created: ${jobsData.length}`);
    
    console.log('\n🎯 NEXT STEPS:');
    console.log('  1. Login as candidate: candidate@test.com / password123');
    console.log('  2. Go to Dashboard → Tab "Gợi ý"');
    console.log('  3. You should see job recommendations with match scores!');
    console.log('\n💡 Expected matches for candidate:');
    console.log('  - React Developer: HIGH MATCH (has React, TypeScript, JavaScript, CSS)');
    console.log('  - Frontend Developer: HIGH MATCH (has JavaScript, CSS, HTML, React)');
    console.log('  - Full Stack Developer: MEDIUM MATCH (has React, TypeScript)');
    console.log('  - Backend Developer: LOW MATCH (no matching skills)');
    console.log('  - UI/UX Designer: LOW MATCH (only has CSS)\n');

  } catch (error) {
    console.error('❌ Error during seed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedSkillsAndJobs();
