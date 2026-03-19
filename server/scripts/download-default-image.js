const https = require('https');
const fs = require('fs');

const url = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&h=400&fit=crop';
const file = fs.createWriteStream('public/Images/default-blog-image.jpg');

https.get(url, (response) => {
  response.pipe(file);
  file.on('finish', () => {
    file.close();
    console.log('Downloaded default blog image');
  });
}).on('error', (err) => {
  console.error('Error downloading image:', err);
  fs.unlink('public/Images/default-blog-image.jpg', () => {}); // Delete the file async
});