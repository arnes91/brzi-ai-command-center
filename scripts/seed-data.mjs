/**
 * Seed script to populate the database with Brzi's content
 * Run with: node scripts/seed-data.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROMPTS_DIR = '/home/ubuntu/brzi-content/Lyrics & Prompts';

// Categories for organizing prompts
function categorizePrompt(filename) {
  const lower = filename.toLowerCase();
  if (lower.includes('prompt') || lower.includes('instruct') || lower.includes('cameo')) {
    return 'AI Prompts';
  }
  if (lower.includes('cover') || lower.includes('remix')) {
    return 'Covers & Remixes';
  }
  if (lower.includes('cyberpunk') || lower.includes('glitch') || lower.includes('techno')) {
    return 'Cyberpunk/Glitch';
  }
  if (lower.includes('balkan') || lower.includes('sarajevo') || lower.includes('zurla')) {
    return 'Balkan Fusion';
  }
  if (lower.includes('gti') || lower.includes('riki')) {
    return 'GTI Series';
  }
  if (lower.includes('ai') || lower.includes('digital')) {
    return 'AI/Digital Themes';
  }
  return 'Lyrics';
}

// Extract tags from filename
function extractTags(filename) {
  const tags = [];
  const lower = filename.toLowerCase();
  
  if (lower.includes('v2') || lower.includes('v3') || lower.includes('v4') || lower.includes('v5') || lower.includes('v6') || lower.includes('v7')) {
    tags.push('revised');
  }
  if (lower.includes('extend')) tags.push('extended');
  if (lower.includes('cover')) tags.push('cover');
  if (lower.includes('remix')) tags.push('remix');
  if (lower.includes('glitch')) tags.push('glitch');
  if (lower.includes('cyberpunk')) tags.push('cyberpunk');
  if (lower.includes('balkan')) tags.push('balkan');
  if (lower.includes('japanese') || lower.includes('カオス')) tags.push('japanese');
  if (lower.includes('bosnian') || lower.includes('sarajevo')) tags.push('bosnian');
  
  return tags.join(',');
}

async function main() {
  console.log('Reading prompts directory...');
  
  const files = fs.readdirSync(PROMPTS_DIR);
  console.log(`Found ${files.length} files`);
  
  const prompts = [];
  
  for (const file of files) {
    if (!file.endsWith('.txt')) continue;
    
    const filePath = path.join(PROMPTS_DIR, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    const name = file.replace('.txt', '').trim();
    
    // Skip UUID-named files (likely auto-generated)
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(name)) {
      continue;
    }
    
    prompts.push({
      name,
      category: categorizePrompt(file),
      tags: extractTags(file),
      contentPreview: content.substring(0, 200) + (content.length > 200 ? '...' : ''),
      contentLength: content.length,
    });
  }
  
  console.log(`\nProcessed ${prompts.length} prompts (excluding UUID files)`);
  
  // Group by category
  const byCategory = {};
  for (const p of prompts) {
    if (!byCategory[p.category]) byCategory[p.category] = [];
    byCategory[p.category].push(p);
  }
  
  console.log('\nCategories:');
  for (const [cat, items] of Object.entries(byCategory)) {
    console.log(`  ${cat}: ${items.length} items`);
  }
  
  // Output JSON for database seeding
  const output = {
    totalPrompts: prompts.length,
    categories: Object.keys(byCategory),
    prompts: prompts.slice(0, 50), // First 50 for preview
  };
  
  fs.writeFileSync(
    path.join(__dirname, 'prompts-catalog.json'),
    JSON.stringify(output, null, 2)
  );
  
  console.log('\nCatalog saved to scripts/prompts-catalog.json');
  
  // Generate SQL insert statements
  console.log('\n--- Sample SQL Inserts ---');
  for (const p of prompts.slice(0, 5)) {
    console.log(`INSERT INTO prompts (userId, category, name, tags) VALUES (1, '${p.category}', '${p.name.replace(/'/g, "''")}', '${p.tags}');`);
  }
}

main().catch(console.error);
