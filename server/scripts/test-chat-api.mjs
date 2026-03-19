import jwt from 'jsonwebtoken';

// Create a test JWT token with the correct secret from .env
const JWT_SECRET = "khoango_secret_key_2024_change_in_production_abc123xyz";
const testUser = {
  userId: 'test-user-id',
  email: 'test@example.com',
  role: 'CANDIDATE'
};

const token = jwt.sign(testUser, JWT_SECRET, { expiresIn: '1h' });

console.log('Test token:', token);

// Test the API endpoints
async function testChatAPI() {
  try {
    // Test get messages
    console.log('\n--- Testing GET /api/chat/messages ---');
    const getResponse = await fetch('http://localhost:8080/api/chat/messages');
    console.log('GET Status:', getResponse.status);
    const getData = await getResponse.json();
    console.log('GET Response:', JSON.stringify(getData, null, 2));

    // Test send message
    console.log('\n--- Testing POST /api/chat/messages ---');
    const postResponse = await fetch('http://localhost:8080/api/chat/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        content: 'Test message from API test script'
      })
    });
    console.log('POST Status:', postResponse.status);
    const postData = await postResponse.json();
    console.log('POST Response:', JSON.stringify(postData, null, 2));
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testChatAPI();