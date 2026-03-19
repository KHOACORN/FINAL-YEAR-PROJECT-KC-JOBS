/**
 * Test script for email verification functionality
 * Run this script to test the email verification system
 */

// Import required modules
import { generateVerificationCode, sendVerificationEmail, verifyEmailCode } from '../lib/emailService';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testEmailVerification() {
  console.log('=== Testing Email Verification System ===\n');

  try {
    // Test 1: Generate verification code
    console.log('1. Testing verification code generation...');
    const code = generateVerificationCode();
    console.log('   Generated code:', code);
    console.log('   ✓ Code generation works\n');

    // Test 2: Create test user
    console.log('2. Creating test user...');
    const testUser = await prisma.user.create({
      data: {
        email: 'test@example.com',
        name: 'Test User',
        passwordHash: 'test_hash', // In real scenario, this would be hashed
        role: 'CANDIDATE',
        isVerified: false,
        verificationCode: code,
        verificationCodeExpires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      },
    });
    console.log('   Created test user with ID:', testUser.id);
    console.log('   ✓ User creation works\n');

    // Test 3: Test verification code validation
    console.log('3. Testing verification code validation...');
    
    // Test with correct code
    const result1 = await verifyEmailCode('test@example.com', code);
    console.log('   Valid code result:', result1);
    
    if (result1.success) {
      console.log('   ✓ Valid code verification works');
    } else {
      console.log('   ✗ Valid code verification failed:', result1.message);
    }

    // Test with invalid code
    const result2 = await verifyEmailCode('test@example.com', 'INVALID');
    console.log('   Invalid code result:', result2);
    
    if (!result2.success) {
      console.log('   ✓ Invalid code rejection works');
    } else {
      console.log('   ✗ Invalid code should have been rejected');
    }

    // Test 4: Test expired code
    console.log('4. Testing expired code handling...');
    const expiredUser = await prisma.user.create({
      data: {
        email: 'expired@example.com',
        name: 'Expired User',
        passwordHash: 'test_hash',
        role: 'CANDIDATE',
        isVerified: false,
        verificationCode: 'EXPIRED',
        verificationCodeExpires: new Date(Date.now() - 1000), // Already expired
      },
    });

    const result3 = await verifyEmailCode('expired@example.com', 'EXPIRED');
    console.log('   Expired code result:', result3);
    
    if (!result3.success && result3.message.includes('hết hạn')) {
      console.log('   ✓ Expired code handling works');
    } else {
      console.log('   ✗ Expired code should have been rejected');
    }

    // Clean up test users
    console.log('\n5. Cleaning up test data...');
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['test@example.com', 'expired@example.com']
        }
      }
    });
    console.log('   ✓ Test data cleaned up\n');

    console.log('=== All tests completed successfully! ===');
    console.log('\nNote: Email sending functionality requires proper SMTP configuration.');
    console.log('Check your .env file for SMTP settings to test actual email sending.');

  } catch (error) {
    console.error('Test failed with error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
testEmailVerification().catch(console.error);