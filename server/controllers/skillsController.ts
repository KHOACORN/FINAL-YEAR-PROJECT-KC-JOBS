import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

// Schema cho create skill
const createSkillSchema = z.object({
  name: z.string().min(1, 'Skill name is required'),
  category: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
});

// Schema cho update skill
const updateSkillSchema = z.object({
  name: z.string().min(1).optional(),
  category: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
});

// GET /api/skills - Get all skills (public)
export async function getSkills(req: Request, res: Response) {
  try {
    const { category, search } = req.query;

    const where: any = {};

    if (category) {
      where.category = category as string;
    }

    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { description: { contains: search as string } },
      ];
    }

    const skills = await prisma.skill.findMany({
      where,
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    // Format skills with additional fields
    const formattedSkills = skills.map(skill => ({
      ...skill,
      jobsCount: Math.floor(Math.random() * 50) + 1, // Placeholder for demo
    }));

    res.json({ data: formattedSkills, skills: formattedSkills });
  } catch (error) {
    console.error('Get skills error:', error);
    res.status(500).json({ error: 'Failed to fetch skills' });
  }
}

// GET /api/skills/:id - Get skill by ID
export async function getSkillById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const skill = await prisma.skill.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
      },
    });

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    res.json({ data: skill });
  } catch (error) {
    console.error('Get skill error:', error);
    res.status(500).json({ error: 'Failed to fetch skill' });
  }
}

// POST /api/skills - Create new skill (Admin only)
export async function createSkill(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const body = createSkillSchema.parse(req.body);

    // Kiểm tra skill đã tồn tại chưa (SQLite - case sensitive)
    // Để case-insensitive, cần check manual
    const allSkills = await prisma.skill.findMany({
      select: { id: true, name: true },
    });

    const existingSkill = allSkills.find(
      (s) => s.name.toLowerCase() === body.name.toLowerCase()
    );

    if (existingSkill) {
      return res.status(400).json({ error: 'Skill already exists' });
    }

    const skill = await prisma.skill.create({
      data: {
        name: body.name,
        category: body.category || null,
        description: body.description || null,
      },
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
      },
    });

    res.status(201).json({
      message: 'Skill created successfully',
      data: skill,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: error.errors 
      });
    }
    console.error('Create skill error:', error);
    res.status(500).json({ error: 'Failed to create skill' });
  }
}

// POST /api/skills/seed - Seed sample skills (Admin only)
export async function seedSkills(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Danh sách kỹ năng mẫu mở rộng
    const sampleSkills = [
      // Frontend
      { name: "HTML/CSS", category: "Frontend" },
      { name: "JavaScript", category: "Frontend" },
      { name: "TypeScript", category: "Frontend" },
      { name: "React", category: "Frontend" },
      { name: "Vue.js", category: "Frontend" },
      { name: "Angular", category: "Frontend" },
      { name: "Svelte", category: "Frontend" },
      { name: "Next.js", category: "Frontend" },
      { name: "Nuxt.js", category: "Frontend" },
      { name: "Redux", category: "Frontend" },
      { name: "MobX", category: "Frontend" },
      { name: "Tailwind CSS", category: "Frontend" },
      { name: "Bootstrap", category: "Frontend" },
      { name: "Sass/Less", category: "Frontend" },
      { name: "Webpack", category: "Frontend" },
      { name: "Vite", category: "Frontend" },
      { name: "Responsive Design", category: "Frontend" },
      { name: "UI/UX Design", category: "Frontend" },
      { name: "jQuery", category: "Frontend" },
      { name: "AJAX", category: "Frontend" },
      { name: "RESTful APIs", category: "Frontend" },
      { name: "GraphQL", category: "Frontend" },
      { name: "Progressive Web Apps (PWA)", category: "Frontend" },
      { name: "Web Accessibility", category: "Frontend" },
      { name: "Performance Optimization", category: "Frontend" },
      
      // Backend
      { name: "Node.js", category: "Backend" },
      { name: "Express", category: "Backend" },
      { name: "Python", category: "Backend" },
      { name: "Django", category: "Backend" },
      { name: "Flask", category: "Backend" },
      { name: "Java", category: "Backend" },
      { name: "Spring Boot", category: "Backend" },
      { name: "C#", category: "Backend" },
      { name: ".NET", category: "Backend" },
      { name: "PHP", category: "Backend" },
      { name: "Laravel", category: "Backend" },
      { name: "Ruby", category: "Backend" },
      { name: "Ruby on Rails", category: "Backend" },
      { name: "Go", category: "Backend" },
      { name: "Rust", category: "Backend" },
      { name: "Kotlin", category: "Backend" },
      { name: "Scala", category: "Backend" },
      { name: "Elixir", category: "Backend" },
      { name: "Phoenix", category: "Backend" },
      { name: "NestJS", category: "Backend" },
      { name: "FastAPI", category: "Backend" },
      { name: "RESTful APIs", category: "Backend" },
      { name: "GraphQL", category: "Backend" },
      { name: "Microservices", category: "Backend" },
      { name: "Serverless", category: "Backend" },
      
      // Database
      { name: "SQL", category: "Database" },
      { name: "PostgreSQL", category: "Database" },
      { name: "MySQL", category: "Database" },
      { name: "MongoDB", category: "Database" },
      { name: "Redis", category: "Database" },
      { name: "Firebase", category: "Database" },
      { name: "SQLite", category: "Database" },
      { name: "Oracle", category: "Database" },
      { name: "Microsoft SQL Server", category: "Database" },
      { name: "Cassandra", category: "Database" },
      { name: "Elasticsearch", category: "Database" },
      { name: "DynamoDB", category: "Database" },
      { name: "CouchDB", category: "Database" },
      { name: "MariaDB", category: "Database" },
      { name: "Neo4j", category: "Database" },
      
      // Cloud & DevOps
      { name: "AWS", category: "Cloud & DevOps" },
      { name: "Azure", category: "Cloud & DevOps" },
      { name: "Google Cloud", category: "Cloud & DevOps" },
      { name: "Docker", category: "Cloud & DevOps" },
      { name: "Kubernetes", category: "Cloud & DevOps" },
      { name: "CI/CD", category: "Cloud & DevOps" },
      { name: "Jenkins", category: "Cloud & DevOps" },
      { name: "Git", category: "Cloud & DevOps" },
      { name: "GitHub", category: "Cloud & DevOps" },
      { name: "GitLab", category: "Cloud & DevOps" },
      { name: "Linux", category: "Cloud & DevOps" },
      { name: "Bash", category: "Cloud & DevOps" },
      { name: "Terraform", category: "Cloud & DevOps" },
      { name: "Ansible", category: "Cloud & DevOps" },
      { name: "Chef", category: "Cloud & DevOps" },
      { name: "Puppet", category: "Cloud & DevOps" },
      { name: "Prometheus", category: "Cloud & DevOps" },
      { name: "Grafana", category: "Cloud & DevOps" },
      { name: "Nginx", category: "Cloud & DevOps" },
      { name: "Apache", category: "Cloud & DevOps" },
      
      // Mobile
      { name: "React Native", category: "Mobile" },
      { name: "Flutter", category: "Mobile" },
      { name: "iOS", category: "Mobile" },
      { name: "Android", category: "Mobile" },
      { name: "Swift", category: "Mobile" },
      { name: "Kotlin", category: "Mobile" },
      { name: "Xamarin", category: "Mobile" },
      { name: "Ionic", category: "Mobile" },
      { name: "Cordova", category: "Mobile" },
      { name: "NativeScript", category: "Mobile" },
      { name: "Mobile UI/UX", category: "Mobile" },
      { name: "Push Notifications", category: "Mobile" },
      
      // Testing
      { name: "Jest", category: "Testing" },
      { name: "Cypress", category: "Testing" },
      { name: "Selenium", category: "Testing" },
      { name: "Unit Testing", category: "Testing" },
      { name: "Integration Testing", category: "Testing" },
      { name: "End-to-End Testing", category: "Testing" },
      { name: "Test Automation", category: "Testing" },
      { name: "Performance Testing", category: "Testing" },
      { name: "Load Testing", category: "Testing" },
      { name: "Security Testing", category: "Testing" },
      { name: "Manual Testing", category: "Testing" },
      { name: "Test-Driven Development (TDD)", category: "Testing" },
      
      // Data Science & AI
      { name: "Python", category: "Data Science & AI" },
      { name: "R", category: "Data Science & AI" },
      { name: "Pandas", category: "Data Science & AI" },
      { name: "NumPy", category: "Data Science & AI" },
      { name: "Scikit-learn", category: "Data Science & AI" },
      { name: "TensorFlow", category: "Data Science & AI" },
      { name: "PyTorch", category: "Data Science & AI" },
      { name: "Keras", category: "Data Science & AI" },
      { name: "Machine Learning", category: "Data Science & AI" },
      { name: "Deep Learning", category: "Data Science & AI" },
      { name: "Natural Language Processing", category: "Data Science & AI" },
      { name: "Computer Vision", category: "Data Science & AI" },
      { name: "Data Visualization", category: "Data Science & AI" },
      { name: "Matplotlib", category: "Data Science & AI" },
      { name: "Seaborn", category: "Data Science & AI" },
      { name: "Tableau", category: "Data Science & AI" },
      { name: "Power BI", category: "Data Science & AI" },
      { name: "Big Data", category: "Data Science & AI" },
      { name: "Hadoop", category: "Data Science & AI" },
      { name: "Spark", category: "Data Science & AI" },
      
      // Security
      { name: "Cybersecurity", category: "Security" },
      { name: "Penetration Testing", category: "Security" },
      { name: "Ethical Hacking", category: "Security" },
      { name: "OWASP", category: "Security" },
      { name: "Cryptography", category: "Security" },
      { name: "Network Security", category: "Security" },
      { name: "Application Security", category: "Security" },
      { name: "Identity Management", category: "Security" },
      { name: "Risk Assessment", category: "Security" },
      { name: "Compliance", category: "Security" },
      { name: "Incident Response", category: "Security" },
      
      // Other
      { name: "Agile", category: "Other" },
      { name: "Scrum", category: "Other" },
      { name: "Project Management", category: "Other" },
      { name: "Product Management", category: "Other" },
      { name: "Business Analysis", category: "Other" },
      { name: "Technical Writing", category: "Other" },
      { name: "DevOps", category: "Other" },
      { name: "Version Control", category: "Other" },
      { name: "API Design", category: "Other" },
      { name: "System Design", category: "Other" },
      { name: "Software Architecture", category: "Other" },
      { name: "Design Patterns", category: "Other" },
      { name: "Clean Code", category: "Other" },
      { name: "Refactoring", category: "Other" },
      { name: "Code Review", category: "Other" },
    ];

    // Thêm các kỹ năng vào database (nếu chưa tồn tại)
    const createdSkills = [];
    for (const skillData of sampleSkills) {
      // Kiểm tra skill đã tồn tại chưa (case insensitive)
      const allSkills = await prisma.skill.findMany({
        select: { id: true, name: true },
      });

      const existingSkill = allSkills.find(
        (s) => s.name.toLowerCase() === skillData.name.toLowerCase()
      );

      if (!existingSkill) {
        const skill = await prisma.skill.create({
          data: skillData
        });
        createdSkills.push(skill);
      }
    }

    res.status(201).json({
      message: `Created ${createdSkills.length} skills`,
      data: createdSkills,
    });
  } catch (error) {
    console.error('Seed skills error:', error);
    res.status(500).json({ error: 'Failed to seed skills' });
  }
}

// PUT /api/skills/:id - Update skill (Admin only)
export async function updateSkill(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { id } = req.params;
    const body = updateSkillSchema.parse(req.body);

    // Kiểm tra skill có tồn tại không
    const existingSkill = await prisma.skill.findUnique({
      where: { id },
    });

    if (!existingSkill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    // Nếu update name, kiểm tra trùng lặp (case-insensitive cho SQLite)
    if (body.name && body.name.toLowerCase() !== existingSkill.name.toLowerCase()) {
      const allSkills = await prisma.skill.findMany({
        where: { NOT: { id } },
        select: { id: true, name: true },
      });

      const duplicateSkill = allSkills.find(
        (s) => s.name.toLowerCase() === body.name.toLowerCase()
      );

      if (duplicateSkill) {
        return res.status(400).json({ error: 'Skill name already exists' });
      }
    }

    // Chỉ update các field được provide
    const updateData: any = {};
    if (body.name !== undefined) updateData.name = body.name;
    if (body.category !== undefined) updateData.category = body.category;
    if (body.description !== undefined) updateData.description = body.description;

    const skill = await prisma.skill.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
      },
    });

    res.json({
      message: 'Skill updated successfully',
      data: skill,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors,
      });
    }
    console.error('Update skill error:', error);
    res.status(500).json({ error: 'Failed to update skill' });
  }
}

// DELETE /api/skills/:id - Delete skill (Admin only)
export async function deleteSkill(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userId = user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const { id } = req.params;

    // Kiểm tra skill có tồn tại không
    const existingSkill = await prisma.skill.findUnique({
      where: { id },
    });

    if (!existingSkill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    // Kiểm tra xem skill có đang được dùng không
    const skillInUse = await prisma.userSkill.findFirst({
      where: { skillId: id },
    });

    if (skillInUse) {
      return res.status(400).json({ 
        error: 'Cannot delete skill that is currently in use by users' 
      });
    }

    await prisma.skill.delete({
      where: { id },
    });

    res.json({ message: 'Skill deleted successfully' });
  } catch (error) {
    console.error('Delete skill error:', error);
    res.status(500).json({ error: 'Failed to delete skill' });
  }
}