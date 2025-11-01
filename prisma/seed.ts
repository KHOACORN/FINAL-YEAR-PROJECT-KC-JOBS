import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient({
  errorFormat: 'minimal'
});

// Define enums as any to bypass TypeScript checks
const Role: any = {
  ADMIN: 'ADMIN',
  EMPLOYER: 'EMPLOYER',
  CANDIDATE: 'CANDIDATE'
};

const JobType: any = {
  FULL_TIME: 'FULL_TIME',
  PART_TIME: 'PART_TIME',
  CONTRACT: 'CONTRACT',
  INTERNSHIP: 'INTERNSHIP',
  REMOTE: 'REMOTE'
};

const ExperienceLevel: any = {
  ENTRY: 'ENTRY',
  JUNIOR: 'JUNIOR',
  MID: 'MID',
  SENIOR: 'SENIOR',
  LEAD: 'LEAD',
  EXECUTIVE: 'EXECUTIVE'
};

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data - ĐÚNG THỨ TỰ
  await prisma.application.deleteMany();
  await prisma.jobSkill.deleteMany();
  await prisma.userSkill.deleteMany();
  await prisma.courseSkill.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.review.deleteMany();
  await prisma.cV.deleteMany();
  await prisma.savedJob.deleteMany();
  await prisma.profileView.deleteMany();
  await prisma.job.deleteMany();
  await prisma.company.deleteMany();
  await prisma.user.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.course.deleteMany();
  await prisma.industry.deleteMany();

  console.log('✅ Cleared existing data');

  // Create Industries
  const industries = await Promise.all([
    prisma.industry.create({ data: { name: 'Software Development', description: 'Software and web development' } }),
    prisma.industry.create({ data: { name: 'AI/Machine Learning', description: 'Artificial Intelligence and ML' } }),
    prisma.industry.create({ data: { name: 'Cybersecurity', description: 'Information security' } }),
    prisma.industry.create({ data: { name: 'Data Science', description: 'Data analysis and science' } }),
    prisma.industry.create({ data: { name: 'Cloud Computing', description: 'Cloud infrastructure' } }),
  ]);
  console.log('✅ Created industries');

  // Create Skills
  const skills = await Promise.all([
    prisma.skill.create({ data: { name: 'JavaScript', category: 'Programming' } }),
    prisma.skill.create({ data: { name: 'TypeScript', category: 'Programming' } }),
    prisma.skill.create({ data: { name: 'React', category: 'Frontend' } }),
    prisma.skill.create({ data: { name: 'Node.js', category: 'Backend' } }),
    prisma.skill.create({ data: { name: 'Python', category: 'Programming' } }),
    prisma.skill.create({ data: { name: 'Java', category: 'Programming' } }),
    prisma.skill.create({ data: { name: 'SQL', category: 'Database' } }),
    prisma.skill.create({ data: { name: 'MongoDB', category: 'Database' } }),
    prisma.skill.create({ data: { name: 'Docker', category: 'DevOps' } }),
    prisma.skill.create({ data: { name: 'AWS', category: 'Cloud' } }),
    prisma.skill.create({ data: { name: 'Git', category: 'Tools' } }),
    prisma.skill.create({ data: { name: 'Agile', category: 'Methodology' } }),
  ]);
  console.log('✅ Created skills');

  // Create Courses - ✅ FIXED với as any
  const courses = await Promise.all([
    prisma.course.create({
      data: {
        title: 'Complete React Developer Course',
        slug: 'complete-react-developer-course',
        description: 'Learn React from scratch with hands-on projects',
        level: 'Cơ bản',
        price: 1999000,
        duration: '8 tuần',
        students: 1250,
        rating: 4.7,
        image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
        instructor: 'Nguyễn Văn A',
        featured: true,
        curriculum: [
          { title: 'React Basics', duration: '2 tuần' },
          { title: 'React Hooks', duration: '2 tuần' },
          { title: 'State Management', duration: '2 tuần' },
          { title: 'Final Project', duration: '2 tuần' }
        ] as any, // ⬅️ FIX TypeScript
        skills: ['React', 'JavaScript', 'HTML', 'CSS'] as any, // ⬅️ FIX TypeScript
        status: 'active',
        courseSkills: {
          create: [
            { skillId: skills[2].id }, // React
            { skillId: skills[0].id }, // JavaScript
          ],
        },
      },
    }),
    prisma.course.create({
      data: {
        title: 'Node.js - The Complete Guide',
        slug: 'nodejs-complete-guide',
        description: 'Master Node.js backend development with Express and databases',
        level: 'Nâng cao',
        price: 2499000,
        duration: '10 tuần',
        students: 980,
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800',
        instructor: 'Trần Thị B',
        featured: true,
        curriculum: [
          { title: 'Node.js Fundamentals', duration: '2 tuần' },
          { title: 'Express Framework', duration: '2 tuần' },
          { title: 'Database Integration', duration: '3 tuần' },
          { title: 'API Development', duration: '3 tuần' }
        ] as any, // ⬅️ FIX TypeScript
        skills: ['Node.js', 'Express', 'MongoDB', 'REST API'] as any, // ⬅️ FIX TypeScript
        status: 'active',
        courseSkills: {
          create: [
            { skillId: skills[3].id }, // Node.js
            { skillId: skills[1].id }, // TypeScript
          ],
        },
      },
    }),
    prisma.course.create({
      data: {
        title: 'Python for Data Science',
        slug: 'python-for-data-science',
        description: 'Learn Python programming for data analysis and machine learning',
        level: 'Cơ bản',
        price: 1799000,
        duration: '6 tuần',
        students: 1500,
        rating: 4.6,
        image: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800',
        instructor: 'Lê Văn C',
        featured: false,
        curriculum: [
          { title: 'Python Basics', duration: '2 tuần' },
          { title: 'Data Analysis with Pandas', duration: '2 tuần' },
          { title: 'Visualization', duration: '2 tuần' }
        ] as any, // ⬅️ FIX TypeScript
        skills: ['Python', 'Pandas', 'NumPy', 'Matplotlib'] as any, // ⬅️ FIX TypeScript
        status: 'active',
        courseSkills: {
          create: [
            { skillId: skills[4].id }, // Python
            { skillId: skills[6].id }, // SQL
          ],
        },
      },
    }),
  ]);
  console.log('✅ Created courses');

  // Hash password - Đổi password ở đây
  const hashedPassword = await bcrypt.hash('KhoaNgo9999', 10); // ⬅️ ĐỔI PASSWORD

  // Create Admin User - Đổi email và tên ở đây
  const admin = await prisma.user.create({
    data: {
      email: 'khoacorn938@gmail.com', // ⬅️ ĐỔI EMAIL
      name: 'KhoaCorn Admin', // ⬅️ ĐỔI TÊN
      passwordHash: hashedPassword,
      role: Role.ADMIN,
      phone: '0389902649', // ⬅️ ĐỔI SĐT (optional)
      bio: 'System administrator',
    },
  });
  console.log('✅ Created admin user');

  // Create Companies
  const company1 = await prisma.company.create({
    data: {
      name: 'TechViet Solutions',
      website: 'https://techviet.com',
      logoUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=TechViet&backgroundColor=4f46e5',
      description: 'Leading software development company in Vietnam',
      size: 'Large (500+ employees)',
      founded: 2015,
      location: 'Ho Chi Minh City, Vietnam',
      industryId: industries[0].id,
    },
  });

  const company2 = await prisma.company.create({
    data: {
      name: 'AI Innovations',
      website: 'https://aiinnovations.vn',
      logoUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=AIInnovations&backgroundColor=db2777',
      description: 'Cutting-edge AI and ML solutions',
      size: 'Medium (100-500 employees)',
      founded: 2018,
      location: 'Hanoi, Vietnam',
      industryId: industries[1].id,
    },
  });
  console.log('✅ Created companies');

  // Create Employer Users
  const employer1 = await prisma.user.create({
    data: {
      email: 'hr@techviet.com',
      name: 'Nguyen Van HR',
      passwordHash: hashedPassword,
      role: Role.EMPLOYER,
      phone: '0909876543',
      bio: 'HR Manager at TechViet',
    },
  });

  // Associate employer1 with company1
  await prisma.userCompany.create({
    data: {
      userId: employer1.id,
      companyId: company1.id,
      role: 'OWNER'
    }
  });

  const employer2 = await prisma.user.create({
    data: {
      email: 'recruiter@aiinnovations.vn',
      name: 'Tran Thi Recruiter',
      passwordHash: hashedPassword,
      role: Role.EMPLOYER,
      phone: '0908765432',
      bio: 'Tech Recruiter at AI Innovations',
    },
  });

  // Associate employer2 with company2
  await prisma.userCompany.create({
    data: {
      userId: employer2.id,
      companyId: company2.id,
      role: 'OWNER'
    }
  });
  console.log('✅ Created employer users');

  // Create Candidate Users
  const candidate1 = await prisma.user.create({
    data: {
      email: 'candidate1@gmail.com',
      name: 'Le Van A',
      passwordHash: hashedPassword,
      role: Role.CANDIDATE,
      phone: '0907654321',
      bio: 'Fresh graduate in Computer Science',
      userSkills: {
        create: [
          { skillId: skills[0].id, proficiency: 4, yearsOfExperience: 2 },
          { skillId: skills[2].id, proficiency: 4, yearsOfExperience: 1 },
          { skillId: skills[10].id, proficiency: 3, yearsOfExperience: 2 },
        ],
      },
    },
  });

  const candidate2 = await prisma.user.create({
    data: {
      email: 'candidate2@gmail.com',
      name: 'Pham Thi B',
      passwordHash: hashedPassword,
      role: Role.CANDIDATE,
      phone: '0906543210',
      bio: 'Backend developer with 3 years experience',
      userSkills: {
        create: [
          { skillId: skills[3].id, proficiency: 5, yearsOfExperience: 3 },
          { skillId: skills[4].id, proficiency: 4, yearsOfExperience: 3 },
          { skillId: skills[6].id, proficiency: 5, yearsOfExperience: 3 },
        ],
      },
    },
  });
  console.log('✅ Created candidate users');

  // Create Jobs
  const job1 = await prisma.job.create({
    data: {
      title: 'Frontend Developer (React)',
      description: 'We are looking for a talented Frontend Developer to join our team. You will work on exciting projects using React, TypeScript, and modern web technologies.',
      location: 'Ho Chi Minh City',
      type: JobType.FULL_TIME,
      experienceLevel: ExperienceLevel.JUNIOR,
      salaryMin: 15000000,
      salaryMax: 25000000,
      companyId: company1.id,
      industryId: industries[0].id,
      deadline: new Date('2025-12-31'),
      skills: {
        create: [
          { skillId: skills[0].id, importance: 5 },
          { skillId: skills[2].id, importance: 5 },
          { skillId: skills[1].id, importance: 4 },
          { skillId: skills[10].id, importance: 3 },
        ],
      },
    },
  });

  const job2 = await prisma.job.create({
    data: {
      title: 'Backend Developer (Node.js)',
      description: 'Join our backend team to build scalable APIs and microservices using Node.js, Express, and databases.',
      location: 'Ho Chi Minh City',
      type: JobType.FULL_TIME,
      experienceLevel: ExperienceLevel.MID,
      salaryMin: 20000000,
      salaryMax: 35000000,
      companyId: company1.id,
      industryId: industries[0].id,
      deadline: new Date('2025-11-30'),
      skills: {
        create: [
          { skillId: skills[3].id, importance: 5 },
          { skillId: skills[1].id, importance: 4 },
          { skillId: skills[6].id, importance: 5 },
          { skillId: skills[8].id, importance: 3 },
        ],
      },
    },
  });

  const job3 = await prisma.job.create({
    data: {
      title: 'AI Engineer',
      description: 'Looking for AI Engineer to develop machine learning models and AI solutions for our clients.',
      location: 'Hanoi',
      type: JobType.FULL_TIME,
      experienceLevel: ExperienceLevel.SENIOR,
      salaryMin: 30000000,
      salaryMax: 50000000,
      companyId: company2.id,
      industryId: industries[1].id,
      deadline: new Date('2025-12-15'),
      skills: {
        create: [
          { skillId: skills[4].id, importance: 5 },
          { skillId: skills[6].id, importance: 4 },
        ],
      },
    },
  });

  const job4 = await prisma.job.create({
    data: {
      title: 'Internship - Full Stack Developer',
      description: 'Great opportunity for students to learn and grow in a professional environment.',
      location: 'Ho Chi Minh City',
      type: JobType.INTERNSHIP,
      experienceLevel: ExperienceLevel.ENTRY,
      salaryMin: 3000000,
      salaryMax: 5000000,
      companyId: company1.id,
      industryId: industries[0].id,
      deadline: new Date('2025-10-31'),
      skills: {
        create: [
          { skillId: skills[0].id, importance: 3 },
          { skillId: skills[3].id, importance: 3 },
          { skillId: skills[10].id, importance: 4 },
        ],
      },
    },
  });
  console.log('✅ Created jobs');

  // Create CVs
  const cv1 = await prisma.cV.create({
    data: {
      userId: candidate1.id,
      filePath: '/uploads/cv_levana.pdf',
      fileName: 'Le_Van_A_CV.pdf',
      fileSize: 245678,
      fileType: 'application/pdf',
      text: 'Computer Science graduate with strong foundation in web development...',
    },
  });

  const cv2 = await prisma.cV.create({
    data: {
      userId: candidate2.id,
      filePath: '/uploads/cv_phamthib.pdf',
      fileName: 'Pham_Thi_B_CV.pdf',
      fileSize: 312456,
      fileType: 'application/pdf',
      text: '3 years experience in backend development...',
    },
  });
  console.log('✅ Created CVs');

  // Create Applications
  await prisma.application.create({
    data: {
      userId: candidate1.id,
      jobId: job1.id,
      cvId: cv1.id,
      coverNote: 'I am very interested in this position and believe my skills match well.',
      status: 'PENDING',
    },
  });

  await prisma.application.create({
    data: {
      userId: candidate2.id,
      jobId: job2.id,
      cvId: cv2.id,
      coverNote: 'With 3 years of backend experience, I am confident I can contribute to your team.',
      status: 'REVIEWING',
    },
  });

  await prisma.application.create({
    data: {
      userId: candidate1.id,
      jobId: job4.id,
      cvId: cv1.id,
      coverNote: 'I would love to learn from your team as an intern.',
      status: 'INTERVIEW',
      interviewDate: new Date('2025-10-25'),
    },
  });
  console.log('✅ Created applications');

  // Create Enrollments
  await prisma.enrollment.create({
    data: {
      userId: candidate1.id,
      courseId: courses[0].id,
      progress: 45,
      status: 'active',
    },
  });

  await prisma.enrollment.create({
    data: {
      userId: candidate2.id,
      courseId: courses[1].id,
      progress: 80,
      status: 'active',
    },
  });
  console.log('✅ Created enrollments');

  // Create Reviews
  await prisma.review.create({
    data: {
      userId: candidate1.id,
      courseId: courses[0].id,
      rating: 5,
      comment: 'Excellent course! Very practical and easy to follow.',
    },
  });

  await prisma.review.create({
    data: {
      userId: candidate2.id,
      courseId: courses[1].id,
      rating: 4,
      comment: 'Great content but could use more real-world examples.',
    },
  });
  console.log('✅ Created reviews');

  console.log('🎉 Seed completed successfully!');
  console.log('\n📧 Login credentials:');
  console.log('Admin: khoacorn938@gmail.com / KhoaNgo9999'); // ⬅️ Cập nhật đúng thông tin
  console.log('Employer 1: hr@techviet.com / KhoaNgo9999');
  console.log('Employer 2: recruiter@aiinnovations.vn / KhoaNgo9999');
  console.log('Candidate 1: candidate1@gmail.com / KhoaNgo9999');
  console.log('Candidate 2: candidate2@gmail.com / KhoaNgo9999');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
