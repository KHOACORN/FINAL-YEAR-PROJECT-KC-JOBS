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

    res.json({ data: skills });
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