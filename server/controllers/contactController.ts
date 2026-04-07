import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Create a new contact message
export async function createContactMessage(req: Request, res: Response) {
  try {
    const { name, email, subject, message } = req.body;

    const contactMessage = await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject,
        message,
        status: 'unread',
      },
    });

    res.status(201).json({
      message: 'Contact message created successfully',
      data: contactMessage,
    });
  } catch (error) {
    console.error('Create contact message error:', error);
    res.status(500).json({ error: 'Failed to create contact message' });
  }
}

// Get all contact messages (admin only)
export async function getContactMessages(req: Request, res: Response) {
  try {
    const { status, search } = req.query;
    
    const where: any = {};
    
    if (status && status !== 'all') {
      where.status = status;
    }
    
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { subject: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const messages = await prisma.contactMessage.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ data: messages });
  } catch (error) {
    console.error('Get contact messages error:', error);
    res.status(500).json({ error: 'Failed to fetch contact messages' });
  }
}

// Get contact message by ID (admin only)
export async function getContactMessageById(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const message = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!message) {
      return res.status(404).json({ error: 'Contact message not found' });
    }

    // Update status to 'read' if it's unread
    if (message.status === 'unread') {
      await prisma.contactMessage.update({
        where: { id },
        data: { status: 'read' },
      });
    }

    res.json({ data: message });
  } catch (error) {
    console.error('Get contact message error:', error);
    res.status(500).json({ error: 'Failed to fetch contact message' });
  }
}

// Get contact messages for a specific user by email
export async function getUserContactMessages(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    const userEmail = user?.email;
    
    if (!userEmail) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const messages = await prisma.contactMessage.findMany({
      where: { 
        email: userEmail,
        status: 'replied'  // Only show replied messages
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ data: messages });
  } catch (error) {
    console.error('Get user contact messages error:', error);
    res.status(500).json({ error: 'Failed to fetch contact messages' });
  }
}

// Update contact message status (admin only)
export async function updateContactMessageStatus(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const { status, response, respondedBy } = req.body;

    const message = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!message) {
      return res.status(404).json({ error: 'Contact message not found' });
    }

    const updateData: any = {
      status,
    };

    if (response) {
      updateData.response = response;
      updateData.respondedAt = new Date();
    }

    if (respondedBy) {
      updateData.respondedBy = respondedBy;
    }

    const updatedMessage = await prisma.contactMessage.update({
      where: { id },
      data: updateData,
    });

    res.json({
      message: 'Contact message updated successfully',
      data: updatedMessage,
    });
  } catch (error) {
    console.error('Update contact message error:', error);
    res.status(500).json({ error: 'Failed to update contact message' });
  }
}

// Delete contact message (admin only)
export async function deleteContactMessage(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const message = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!message) {
      return res.status(404).json({ error: 'Contact message not found' });
    }

    await prisma.contactMessage.delete({
      where: { id },
    });

    res.json({ message: 'Contact message deleted successfully' });
  } catch (error) {
    console.error('Delete contact message error:', error);
    res.status(500).json({ error: 'Failed to delete contact message' });
  }
}