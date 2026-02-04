/**
 * Run All Tools
 * Executes all business toolkit tools in sequence
 */

import { execSync } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const tools = [
  { name: '🔍 SEO Keyword Hunter', dir: 'seo-hunter', cmd: 'npm start' },
  { name: '🎨 Content Generator', dir: 'content-gen', cmd: 'npm start' },
  { name: '💰 Profit Calculator', dir: 'profit-tracker', cmd: 'npm start' },
  { name: '😊 Sentiment Analyzer', dir: 'sentiment-analyzer', cmd: 'npm start' }
];

console.log('🦋 Earth\'s Business Toolkit - Running All Tools\n');
console.log('='.repeat(60));
console.log(`Started: ${new Date().toLocaleString('en-US', { timeZone: 'UTC' })} UTC\n`);

// Ensure results directory exists
const resultsDir = join(process.cwd(), 'results');
if (!existsSync(resultsDir)) {
  mkdirSync(resultsDir, { recursive: true });
}

let completed = 0;
let failed = 0;

for (const tool of tools) {
  console.log(`\n${tool.name}`);
  console.log('-'.repeat(40));
  
  try {
    execSync(tool.cmd, {
      cwd: join(process.cwd(), tool.dir),
      stdio: 'inherit'
    });
    completed++;
    console.log(`✅ ${tool.name} completed`);
  } catch (error) {
    failed++;
    console.error(`❌ ${tool.name} failed:`, error.message);
  }
}

console.log('\n' + '='.repeat(60));
console.log('📊 SUMMARY');
console.log('='.repeat(60));
console.log(`Tools completed: ${completed}/${tools.length}`);
console.log(`Tools failed: ${failed}`);
console.log(`\n📁 All reports saved to: ${resultsDir}`);
console.log(`\n💙 RITA says: "All tools finished! Check your reports!" 🦋`);
console.log(`\nNext steps:`);
console.log(`  1. Check the results/ folder for all reports`);
console.log(`  2. Review insights and implement recommendations`);
console.log(`  3. Run weekly to track progress over time`);