import { contactApi, ContactMessage } from '@/lib/api';
import { adminApi } from '@/lib/adminApi';

// Test contact message creation
async function testCreateContactMessage() {
  try {
    const contactData: { name: string; email: string; subject: string; message: string } = {
      name: 'Test User',
      email: 'test@example.com',
      subject: 'Test Subject',
      message: 'Test Message'
    };
    
    const response = await contactApi.createMessage(contactData);
    console.log('Created contact message:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error creating contact message:', error);
  }
}

// Test fetching all contact messages (admin)
async function testGetAllContactMessages() {
  try {
    const viewData = await adminApi.contact.getAllMessages({ status: 'unread' });
    console.log('All contact messages:', viewData.data);
    return viewData.data;
  } catch (error) {
    console.error('Error fetching contact messages:', error);
  }
}

// Test replying to a contact message (admin)
async function testReplyToContactMessage(messageId: string) {
  try {
    const replyData = await adminApi.contact.updateMessageStatus(messageId, {
      status: 'replied',
      response: 'Thank you for your message. We will get back to you soon.',
      respondedBy: 'Admin'
    });
    console.log('Reply sent:', replyData.data);
    return replyData.data;
  } catch (error) {
    console.error('Error replying to contact message:', error);
  }
}

// Test fetching user's contact messages
async function testGetUserContactMessages() {
  try {
    const userMessagesData: { data: ContactMessage[] } = await contactApi.getUserMessages();
    console.log('User contact messages:', userMessagesData.data);
    return userMessagesData.data;
  } catch (error) {
    console.error('Error fetching user contact messages:', error);
  }
}

// Run tests
async function runTests() {
  console.log('Running contact API tests...');
  
  // Create a test message
  const createdMessage = await testCreateContactMessage();
  if (createdMessage) {
    // Get all messages
    await testGetAllContactMessages();
    
    // Reply to the created message
    await testReplyToContactMessage(createdMessage.id);
    
    // Get user messages
    await testGetUserContactMessages();
  }
}

// Export functions for testing
export {
  testCreateContactMessage,
  testGetAllContactMessages,
  testReplyToContactMessage,
  testGetUserContactMessages,
  runTests
};

// Run tests if this file is executed directly
if (typeof window !== 'undefined' && window.location.pathname.includes('test')) {
  runTests();
}

export default runTests;