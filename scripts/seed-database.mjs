/**
 * Database Seed Script for Brzi AI Command Center
 * Seeds the database with Brzi's prompts, tracks, and initial data
 */

import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';

const PROMPTS_DIR = '/home/ubuntu/brzi-content/Lyrics & Prompts';
const DATABASE_URL = process.env.DATABASE_URL;

// Brzi Arzi's known tracks from Spotify
const KNOWN_TRACKS = [
  { title: "Sarajevo Cyberpunk", artist: "Brzi Arzi", platform: "Spotify", releaseDate: "2024-01-15" },
  { title: "Digital Shaman", artist: "Brzi Arzi", platform: "Spotify", releaseDate: "2024-02-20" },
  { title: "Glitch", artist: "Brzi Arzi", platform: "Spotify", releaseDate: "2024-03-10" },
  { title: "Protocol: Brzi Boss", artist: "Brzi Arzi", platform: "Spotify", releaseDate: "2024-04-05" },
  { title: "GTI - Riki's Beast", artist: "Brzi Arzi", platform: "Spotify", releaseDate: "2024-05-15" },
  { title: "Zurla Meets Memphis", artist: "Brzi Arzi", platform: "Spotify", releaseDate: "2024-06-01" },
  { title: "Am I AI?", artist: "Brzi Arzi", platform: "Spotify", releaseDate: "2024-07-20" },
  { title: "Architect Prompt Engineering", artist: "Brzi Arzi", platform: "Spotify", releaseDate: "2024-08-10" },
];

// Categories for organizing prompts
function categorizePrompt(filename) {
  const lower = filename.toLowerCase();
  if (lower.includes('prompt') || lower.includes('instruct') || lower.includes('cameo')) return 'AI Prompts';
  if (lower.includes('cover') || lower.includes('remix')) return 'Covers & Remixes';
  if (lower.includes('cyberpunk') || lower.includes('glitch') || lower.includes('techno')) return 'Cyberpunk/Glitch';
  if (lower.includes('balkan') || lower.includes('sarajevo') || lower.includes('zurla')) return 'Balkan Fusion';
  if (lower.includes('gti') || lower.includes('riki')) return 'GTI Series';
  if (lower.includes('ai') || lower.includes('digital')) return 'AI/Digital Themes';
  return 'Lyrics';
}

function extractTags(filename) {
  const tags = [];
  const lower = filename.toLowerCase();
  if (/v[2-9]/.test(lower)) tags.push('revised');
  if (lower.includes('extend')) tags.push('extended');
  if (lower.includes('cover')) tags.push('cover');
  if (lower.includes('remix')) tags.push('remix');
  if (lower.includes('glitch')) tags.push('glitch');
  if (lower.includes('cyberpunk')) tags.push('cyberpunk');
  if (lower.includes('balkan')) tags.push('balkan');
  return tags.join(',');
}

async function main() {
  if (!DATABASE_URL) {
    console.error('DATABASE_URL not set');
    process.exit(1);
  }

  console.log('Connecting to database...');
  const connection = await mysql.createConnection(DATABASE_URL);
  
  try {
    // Get the owner user ID (Arnes)
    const [users] = await connection.execute(
      'SELECT id FROM users WHERE openId = ? OR name LIKE ?',
      [process.env.OWNER_OPEN_ID || '', '%Arnes%']
    );
    
    let userId = 1;
    if (users.length > 0) {
      userId = users[0].id;
      console.log(`Found user ID: ${userId}`);
    } else {
      console.log('Using default user ID: 1');
    }

    // Seed tracks
    console.log('\nSeeding tracks...');
    for (const track of KNOWN_TRACKS) {
      try {
        await connection.execute(
          'INSERT INTO tracks (userId, title, artist, platform, releaseDate) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=title',
          [userId, track.title, track.artist, track.platform, track.releaseDate]
        );
        console.log(`  Added: ${track.title}`);
      } catch (err) {
        console.log(`  Skipped (exists): ${track.title}`);
      }
    }

    // Seed prompts from files
    console.log('\nSeeding prompts...');
    const files = fs.readdirSync(PROMPTS_DIR);
    let promptCount = 0;
    
    for (const file of files) {
      if (!file.endsWith('.txt')) continue;
      
      const name = file.replace('.txt', '').trim();
      // Skip UUID-named files
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(name)) continue;
      
      const filePath = path.join(PROMPTS_DIR, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const category = categorizePrompt(file);
      const tags = extractTags(file);
      
      try {
        await connection.execute(
          'INSERT INTO prompts (userId, category, name, content, tags) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=name',
          [userId, category, name.substring(0, 255), content, tags]
        );
        promptCount++;
      } catch (err) {
        // Ignore duplicates
      }
    }
    console.log(`  Added ${promptCount} prompts`);

    // Seed initial tasks
    console.log('\nSeeding initial tasks...');
    const tasks = [
      { title: 'Review Spotify analytics', priority: 'high', description: 'Check streaming performance for recent releases' },
      { title: 'Plan next release', priority: 'high', description: 'Prepare marketing strategy for upcoming single' },
      { title: 'Update YouTube channel', priority: 'medium', description: 'Upload new tutorial video to @brziai' },
      { title: 'Engage with Discord community', priority: 'medium', description: 'Respond to messages in Brzi [Ai] Arzi server' },
      { title: 'Create TikTok content', priority: 'low', description: 'Short-form content for social media promotion' },
    ];
    
    for (const task of tasks) {
      try {
        await connection.execute(
          'INSERT INTO tasks (userId, title, description, priority, status) VALUES (?, ?, ?, ?, ?)',
          [userId, task.title, task.description, task.priority, 'pending']
        );
        console.log(`  Added: ${task.title}`);
      } catch (err) {
        console.log(`  Skipped: ${task.title}`);
      }
    }

    console.log('\nDatabase seeding complete!');
    
  } finally {
    await connection.end();
  }
}

main().catch(console.error);
