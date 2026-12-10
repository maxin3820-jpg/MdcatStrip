#!/usr/bin/env node
/**
 * Image Optimization Script
 * Converts PNG images to WebP format for 90% size reduction
 */

import { promises as fs } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

console.log('🖼️  Image Optimization Script\n');

// Check if ImageMagick or sharp CLI is available
async function checkTools() {
  try {
    await execAsync('magick -version');
    return 'imagemagick';
  } catch {
    try {
      await execAsync('convert -version');
      return 'imagemagick-legacy';
    } catch {
      console.log('⚠️  ImageMagick not found. Install it for automatic conversion:');
      console.log('   Windows: https://imagemagick.org/script/download.php');
      console.log('   Or use an online converter: https://cloudconvert.com/png-to-webp\n');
      return null;
    }
  }
}

async function convertToWebP(inputPath, outputPath, tool) {
  if (tool === 'imagemagick') {
    await execAsync(`magick "${inputPath}" -quality 85 -define webp:lossless=false "${outputPath}"`);
  } else if (tool === 'imagemagick-legacy') {
    await execAsync(`convert "${inputPath}" -quality 85 -define webp:lossless=false "${outputPath}"`);
  }
}

async function optimizeImages() {
  const tool = await checkTools();
  
  const images = [
    { input: 'public/logo.png', output: 'public/logo.webp' },
    { input: 'public/icon-192.png', output: 'public/icon-192.webp' },
    { input: 'public/icon-512.png', output: 'public/icon-512.webp' },
  ];

  for (const img of images) {
    const inputPath = join(rootDir, img.input);
    const outputPath = join(rootDir, img.output);
    
    try {
      const inputStats = await fs.stat(inputPath);
      const inputSize = Math.round(inputStats.size / 1024);
      
      if (!tool) {
        console.log(`⚠️  Skipping ${img.input} (${inputSize}KB) - no conversion tool available`);
        continue;
      }

      console.log(`Converting ${img.input} (${inputSize}KB)...`);
      await convertToWebP(inputPath, outputPath, tool);
      
      const outputStats = await fs.stat(outputPath);
      const outputSize = Math.round(outputStats.size / 1024);
      const savings = Math.round((1 - outputSize / inputSize) * 100);
      
      console.log(`✅ Created ${img.output} (${outputSize}KB) - ${savings}% smaller\n`);
    } catch (e) {
      if (e.code === 'ENOENT') {
        console.log(`⚠️  ${img.input} not found, skipping...\n`);
      } else {
        console.error(`❌ Error processing ${img.input}:`, e.message, '\n');
      }
    }
  }

  if (!tool) {
    console.log('\n📝 MANUAL STEPS REQUIRED:');
    console.log('   1. Visit https://cloudconvert.com/png-to-webp');
    console.log('   2. Upload public/logo.png');
    console.log('   3. Set quality to 85%');
    console.log('   4. Download as logo.webp');
    console.log('   5. Place in public/ folder\n');
  } else {
    console.log('✅ All images optimized!\n');
    console.log('💡 Update your code to use <Image> component:');
    console.log('   import Image from "next/image"');
    console.log('   <Image src="/logo.webp" width={200} height={50} alt="Logo" />\n');
  }
}

optimizeImages().catch(err => {
  console.error('❌ Optimization failed:', err);
  process.exit(1);
});
