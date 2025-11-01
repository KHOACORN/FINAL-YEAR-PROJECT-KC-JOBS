const http = require('http');

const data = JSON.stringify({
  title: 'Frontend Developer',
  description: 'We are looking for a skilled Frontend Developer with experience in React and TypeScript. You will be responsible for building user interfaces and working with our design team to create amazing user experiences.',
  location: 'Hanoi',
  type: 'FULL_TIME',
  experienceLevel: 'MID',
  salaryMin: 1000,
  salaryMax: 2000,
  companyId: 'cmh4eim05000mht5sl0g1yqzv' // Thay bằng ID công ty hợp lệ trong database
});

const options = {
  hostname: 'localhost',
  port: 8080,
  path: '/api/jobs',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length,
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWg0ZWlsengwMDBraHQ1c2xsYnNuM3dlIiwiZW1haWwiOiJrcG9hY29ybjkzOEBnbWFpbC5jb20iLCJyb2xlIjoiRU1QTE9ZRUUiLCJpYXQiOjE3NjEyODMzNDAsImV4cCI6MTc2MTg4ODE0MH0.3J9v9v9v9v9v9v9v9v9v9v9v9v9' // Thay bằng token hợp lệ
  }
};

const req = http.request(options, res => {
  console.log(`Status: ${res.statusCode}`);
  
  let responseData = '';
  
  res.on('data', chunk => {
    responseData += chunk;
  });
  
  res.on('end', () => {
    console.log('Response:', responseData);
    try {
      const jsonData = JSON.parse(responseData);
      console.log('Parsed JSON:', jsonData);
    } catch (e) {
      console.error('Error parsing JSON:', e);
    }
  });
});

req.on('error', error => {
  console.error('Request error:', error);
});

req.write(data);
req.end();