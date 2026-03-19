import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

/**
 * Get recent chat messages for the authenticated user
 */
export const getRecentMessages = async (req: Request, res: Response) => {
  try {
    const { limit = '50' } = req.query;
    const limitNum = parseInt(limit as string);
    
    // Get authenticated user ID
    const userId = (req as any).user.userId;

    const messages = await prisma.message.findMany({
      where: {
        userId: userId, // Only return messages for this user
      },
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true, // Add role to user data
          },
        },
      },
    });

    // Reverse to show oldest first
    const sortedMessages = messages.reverse();

    res.json({
      success: true,
      messages: sortedMessages,
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

/**
 * Create a new chat message
 */
export const createMessage = async (req: Request, res: Response) => {
  try {
    const { content } = req.body;
    // Fix: Access userId instead of id from the authenticated user
    const userId = (req as any).user.userId;

    // Validate content
    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    // Limit message length
    if (content.length > 500) {
      return res.status(400).json({ error: 'Message too long (max 500 characters)' });
    }

    const message = await prisma.message.create({
      data: {
        content: content.trim(),
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            role: true, // Add role to user data
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    console.error('Create message error:', error);
    res.status(500).json({ error: 'Failed to create message' });
  }
};