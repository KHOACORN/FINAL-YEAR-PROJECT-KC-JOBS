const https = require('https');
const fs = require('fs');
const path = require('path');
const { createHash } = require('crypto');

// URLs to check
const imageUrls = [
  {
    name: "Năng lượng mặt trời",
    url: "https://images.unsplash.com/photo-1603447497750-9a6c0f32c6bd?w=800&h=400&fit=crop"
  },
  {
    name: "Metaverse",
    url: "https://images.unsplash.com/photo-1640018774584-0a650c9c91a7?w=800&h=400&fit=crop"
  }
];

// Function to download image and calculate hash
async function downloadAndHashImage(imageInfo, index) {
  return new Promise((resolve, reject) => {
    const fileName = `temp-image-${index}.jpg`;
    const filePath = path.join(__dirname, fileName);
    
    const file = fs.createWriteStream(filePath);
    
    https.get(imageInfo.url, (response) => {
      response.pipe(file);
      
      file.on('finish', () => {
        file.close(() => {
          // Calculate file hash
          const fileBuffer = fs.readFileSync(filePath);
          const hashSum = createHash('sha256');
          hashSum.update(fileBuffer);
          const hex = hashSum.digest('hex');
          
          console.log(`${imageInfo.name}:`);
          console.log(`  URL: ${imageInfo.url}`);
          console.log(`  File size: ${fileBuffer.length} bytes`);
          console.log(`  SHA256 hash: ${hex.substring(0, 32)}...`);
          console.log(`  Temp file: ${fileName}`);
          
          resolve({
            name: imageInfo.name,
            url: imageInfo.url,
            fileSize: fileBuffer.length,
            hash: hex,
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
  console.log('Deep image comparison...\n');
  
  try {
    // Download both images and calculate hashes
    const results = [];
    for (let i = 0; i < imageUrls.length; i++) {
      const result = await downloadAndHashImage(imageUrls[i], i);
      results.push(result);
    }
    
    // Compare hashes
    console.log('\n--- Deep Comparison Results ---');
    if (results[0].hash === results[1].hash) {
      console.log('❌ CONFIRMED: Images are identical (same hash)!');
      console.log('   This means they are literally the same image file');
    } else {
      console.log('✅ Images are different (different hashes)');
    }
    
    console.log(`\n${results[0].name}: ${results[0].hash.substring(0, 32)}...`);
    console.log(`${results[1].name}: ${results[1].hash.substring(0, 32)}...`);
    
    // Show detailed comparison
    console.log('\n--- Detailed Comparison ---');
    console.log('File sizes:');
    console.log(`  ${results[0].name}: ${results[0].fileSize} bytes`);
    console.log(`  ${results[1].name}: ${results[1].fileSize} bytes`);
    
    console.log('\nURLs:');
    console.log(`  ${results[0].name}: ${results[0].url}`);
    console.log(`  ${results[1].name}: ${results[1].url}`);
    
    // Clean up temp files
    results.forEach(result => {
      const filePath = path.join(__dirname, result.tempFile);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });
    
    console.log('\n✅ Cleanup completed');
  } catch (error) {
    console.error('Error during deep image comparison:', error);
  }
}

main();