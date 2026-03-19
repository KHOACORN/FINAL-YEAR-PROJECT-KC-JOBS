const https = require('https');
const fs = require('fs');
const path = require('path');

// URLs to check
const imageUrls = [
  {
    name: "Năng lượng mặt trời",
    url: "https://images.unsplash.com/photo-1603447497750-9a6c0f32c6bd?w=800&h=400&fit=crop"
  },
  {
    name: "Metaverse",
    url: "https://plus.unsplash.com/premium_photo-1661909100031-80e921c05842?w=800&h=400&fit=crop"
  }
];

// Function to download image and get its metadata
async function downloadImage(imageInfo, index) {
  return new Promise((resolve, reject) => {
    const fileName = `temp-image-${index}.jpg`;
    const filePath = path.join(__dirname, fileName);
    
    const file = fs.createWriteStream(filePath);
    
    https.get(imageInfo.url, (response) => {
      response.pipe(file);
      
      file.on('finish', () => {
        file.close(() => {
          // Get file stats
          const stats = fs.statSync(filePath);
          console.log(`${imageInfo.name}:`);
          console.log(`  URL: ${imageInfo.url}`);
          console.log(`  File size: ${stats.size} bytes`);
          console.log(`  Temp file: ${fileName}`);
          resolve({
            name: imageInfo.name,
            url: imageInfo.url,
            fileSize: stats.size,
            tempFile: fileName
          });
        });
      });
    }).on('error', (err) => {
      fs.unlink(filePath, () => {}); // Delete the file async
      reject(err);
    });
  });
}

async function main() {
  console.log('Downloading and comparing images...\n');
  
  try {
    // Download both images
    const results = [];
    for (let i = 0; i < imageUrls.length; i++) {
      const result = await downloadImage(imageUrls[i], i);
      results.push(result);
    }
    
    // Compare file sizes
    console.log('\n--- Comparison Results ---');
    if (results[0].fileSize === results[1].fileSize) {
      console.log('⚠️  WARNING: Images have identical file sizes - they might be the same image!');
    } else {
      console.log('✅ Images have different file sizes - they are likely different');
    }
    
    console.log(`\n${results[0].name}: ${results[0].fileSize} bytes`);
    console.log(`${results[1].name}: ${results[1].fileSize} bytes`);
    
    // Clean up temp files
    results.forEach(result => {
      const filePath = path.join(__dirname, result.tempFile);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });
    
    console.log('\n✅ Cleanup completed');
  } catch (error) {
    console.error('Error downloading images:', error);
  }
}

main();