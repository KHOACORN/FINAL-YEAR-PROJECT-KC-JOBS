const https = require('https');
const fs = require('fs');

// URLs to download
const imageUrls = [
  {
    name: "nangluong",
    url: "https://images.unsplash.com/photo-1603447497750-9a6c0f32c6bd?w=800&h=400&fit=crop"
  },
  {
    name: "metaverse",
    url: "https://images.unsplash.com/photo-1640018774584-0a650c9c91a7?w=800&h=400&fit=crop"
  }
];

// Function to download image
async function downloadImage(imageInfo) {
  return new Promise((resolve, reject) => {
    const fileName = `${imageInfo.name}_test.jpg`;
    
    const file = fs.createWriteStream(fileName);
    
    https.get(imageInfo.url, (response) => {
      response.pipe(file);
      
      file.on('finish', () => {
        file.close(() => {
          console.log(`✅ Downloaded ${fileName}`);
          resolve(fileName);
        });
      });
    }).on('error', (err) => {
      fs.unlink(fileName, () => {}); // Delete the file async
      reject(err);
    });
  });
}

async function main() {
  console.log('Downloading images for inspection...\n');
  
  try {
    for (const imageInfo of imageUrls) {
      await downloadImage(imageInfo);
    }
    
    console.log('\n✅ Download complete. Please check the downloaded files to see if they are the same image.');
  } catch (error) {
    console.error('Error downloading images:', error);
  }
}

main();