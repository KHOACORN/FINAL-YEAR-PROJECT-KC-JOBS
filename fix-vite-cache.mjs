import { rmSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const viteCacheDir = join(__dirname, 'node_modules', '.vite');

console.log('🔍 Checking Vite cache...');

if (existsSync(viteCacheDir)) {
  console.log('🗑️  Removing outdated Vite cache...');
  try {
    rmSync(viteCacheDir, { recursive: true, force: true });
    console.log('✅ Vite cache removed successfully!');
  } catch (error) {
    console.error('❌ Error removing cache:', error.message);
    process.exit(1);
  }
} else {
  console.log('ℹ️  No Vite cache found. Nothing to clean.');
}

console.log('\n💡 Now run: pnpm dev');
console.log('   Vite will rebuild cache with fresh dependencies.\n');
