const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

async function testLogin() {
  const prisma = new PrismaClient();
  const JWT_SECRET = 'khoango_secret_key_2024_change_in_production_abc123xyz';
  
  try {
    console.log('Testing login for khoacorn938@gmail.com with password KhoaNgo9999');
    
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: 'khoacorn938@gmail.com' }
    });
    
    if (!user) {
      console.log('User not found');
      return;
    }
    
    console.log('User found:', user);
    
    // Check password
    if (!user.passwordHash) {
      console.log('No password hash');
      return;
    }
    
    console.log('Comparing password...');
    const isValidPassword = await bcrypt.compare('KhoaNgo9999', user.passwordHash);
    console.log('Password valid:', isValidPassword);
    
    if (isValidPassword) {
      // Generate token
      const token = jwt.sign(
        {
          userId: user.id,
          email: user.email,
          role: user.role,
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );
      
      console.log('Token generated successfully:', token);
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testLogin();