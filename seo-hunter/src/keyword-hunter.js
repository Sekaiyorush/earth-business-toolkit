/**
 * SEO Keyword Hunter
 * Finds high-value keywords for Etsy, Amazon, and social media
 * 
 * Features:
 * - Etsy search suggestions (long-tail keywords)
 * - Amazon autocomplete mining
 * - Google Trends-style analysis
 * - Competitor keyword extraction
 * - Keyword difficulty estimation
 */

import axios from 'axios';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

// Configuration
const CONFIG = {
  niches: [
    { name: 'coloring-books', terms: ['coloring book', 'adult coloring', 'kids coloring', 'printable coloring'] },
    { name: 'kawaii-art', terms: ['kawaii coloring', 'cute coloring pages', 'anime coloring'] },
    { name: 'fantasy-art', terms: ['fantasy coloring', 'dragon coloring', 'fairy coloring'] },
    { name: 'animal-art', terms: ['animal coloring', 'cute animal coloring', 'wildlife coloring'] },
    { name: 'peptides', terms: ['peptide therapy', 'BPC-157', 'TB-500', 'anti-aging supplements'] }
  ],
  outputDir: join(rootDir, 'results'),
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
};

class KeywordHunter {
  constructor() {
    this.results = {
      etsy: [],
      amazon: [],
      longTail: [],
      questions: [],
      trends: []
    };
  }

  /**
   * Get Etsy search suggestions (shows what people actually search)
   */
  async getEtsySuggestions(term) {
    try {
      console.log(`🔍 Mining Etsy suggestions for: "${term}"`);
      
      // Etsy search API endpoint for suggestions
      const url = `https://www.etsy.com/suggestions_ajax.php?search_query=${encodeURIComponent(term)}`;
      
      const response = await axios.get(url, {
        headers: { 'User-Agent': CONFIG.userAgent },
        timeout: 10000
      });

      const suggestions = response.data?.results || [];
      
      return suggestions.map(s => ({
        keyword: s.query,
        source: 'etsy',
        category: this.categorizeKeyword(s.query),
        searchVolume: this.estimateVolume(s.query),
        competition: this.estimateCompetition(s.query)
      }));

    } catch (error) {
      console.error(`❌ Etsy error for "${term}":`, error.message);
      return [];
    }
  }

  /**
   * Get Amazon search suggestions
   */
  async getAmazonSuggestions(term) {
    try {
      console.log(`🔍 Mining Amazon suggestions for: "${term}"`);
      
      const url = `https://completion.amazon.com/api/2017/suggestions?mid=ATVPDKIKX0DER&alias=aps&prefix=${encodeURIComponent(term)}`;
      
      const response = await axios.get(url, {
        headers: { 'User-Agent': CONFIG.userAgent },
        timeout: 10000
      });

      const suggestions = response.data?.suggestions || [];
      
      return suggestions.map(s => ({
        keyword: s.value,
        source: 'amazon',
        category: this.categorizeKeyword(s.value),
        searchVolume: this.estimateVolume(s.value),
        competition: this.estimateCompetition(s.value)
      }));

    } catch (error) {
      console.error(`❌ Amazon error for "${term}":`, error.message);
      return [];
    }
  }

  /**
   * Generate question-based keywords (great for SEO)
   */
  generateQuestionKeywords(baseTerms) {
    const questions = [];
    const questionStarters = [
      'best', 'how to', 'where to buy', 'what is', 'how much',
      'diy', 'printable', 'free', 'cheap', 'premium'
    ];

    baseTerms.forEach(term => {
      questionStarters.forEach(starter => {
        questions.push({
          keyword: `${starter} ${term}`,
          source: 'generated',
          category: 'question',
          intent: this.getSearchIntent(starter),
          searchVolume: this.estimateVolume(`${starter} ${term}`),
          competition: 'low'
        });
      });
    });

    return questions;
  }

  /**
   * Generate long-tail keywords (3+ words, lower competition)
   */
  generateLongTailKeywords(baseTerms) {
    const longTail = [];
    const modifiers = [
      'printable', 'digital download', 'instant download', 'for adults',
      'for kids', 'cute', 'kawaii', 'aesthetic', 'vintage', 'modern',
      'beginner friendly', 'detailed', 'simple', 'intricate'
    ];

    baseTerms.forEach(term => {
      modifiers.forEach(modifier => {
        longTail.push({
          keyword: `${modifier} ${term}`,
          source: 'generated',
          category: 'long-tail',
          difficulty: 'low',
          searchVolume: this.estimateVolume(`${modifier} ${term}`),
          recommendation: 'Easy to rank for'
        });
      });
    });

    return longTail;
  }

  /**
   * Categorize keywords by intent
   */
  categorizeKeyword(keyword) {
    const lower = keyword.toLowerCase();
    
    if (lower.includes('free')) return 'free-seekers';
    if (lower.includes('printable') || lower.includes('digital')) return 'digital-buyers';
    if (lower.includes('best') || lower.includes('top')) return 'comparison-shoppers';
    if (lower.includes('how to') || lower.includes('diy')) return 'learners';
    if (lower.includes('buy') || lower.includes('price')) return 'buyers';
    return 'general';
  }

  /**
   * Get search intent
   */
  getSearchIntent(starter) {
    const intentMap = {
      'best': 'commercial-investigation',
      'how to': 'informational',
      'where to buy': 'transactional',
      'what is': 'informational',
      'how much': 'commercial-investigation',
      'diy': 'informational',
      'printable': 'transactional',
      'free': 'free-seeking'
    };
    return intentMap[starter] || 'mixed';
  }

  /**
   * Estimate search volume (rough heuristic)
   */
  estimateVolume(keyword) {
    // Simple heuristic based on keyword characteristics
    const length = keyword.split(' ').length;
    const hasHighIntent = /buy|best|cheap|discount/i.test(keyword);
    
    if (length <= 2) return hasHighIntent ? 'high (1K-10K)' : 'very-high (10K+)';
    if (length <= 4) return hasHighIntent ? 'medium (100-1K)' : 'high (1K-10K)';
    return 'low (10-100)';
  }

  /**
   * Estimate competition level
   */
  estimateCompetition(keyword) {
    const length = keyword.split(' ').length;
    const hasGeneric = /coloring|book|pages/i.test(keyword);
    
    if (length <= 2 && hasGeneric) return 'high';
    if (length <= 4) return 'medium';
    return 'low';
  }

  /**
   * Run complete keyword research for all niches
   */
  async runResearch() {
    console.log('🦋 SEO Keyword Hunter - Starting Research\n');
    console.log('='.repeat(50));

    for (const niche of CONFIG.niches) {
      console.log(`\n📦 Researching niche: ${niche.name.toUpperCase()}`);
      console.log('-'.repeat(40));

      // Get suggestions from platforms
      for (const term of niche.terms) {
        const etsy = await this.getEtsySuggestions(term);
        this.results.etsy.push(...etsy);

        const amazon = await this.getAmazonSuggestions(term);
        this.results.amazon.push(...amazon);

        // Add delay to be nice to APIs
        await this.sleep(1000);
      }

      // Generate long-tail and questions
      const questions = this.generateQuestionKeywords(niche.terms);
      this.results.questions.push(...questions);

      const longTail = this.generateLongTailKeywords(niche.terms);
      this.results.longTail.push(...longTail);
    }

    // Generate report
    this.generateReport();
  }

  /**
   * Generate comprehensive keyword report
   */
  generateReport() {
    const date = new Date().toISOString().split('T')[0];
    
    let report = `# 🔍 SEO Keyword Research Report\n\n`;
    report += `**Date:** ${new Date().toLocaleString('en-US', { timeZone: 'UTC' })} UTC\n`;
    report += `**Generated by:** RITA's Keyword Hunter 🦋\n\n`;
    report += `---\n\n`;

    // Summary
    report += `## 📊 Summary\n\n`;
    report += `- Etsy Keywords Found: ${this.results.etsy.length}\n`;
    report += `- Amazon Keywords Found: ${this.results.amazon.length}\n`;
    report += `- Question Keywords: ${this.results.questions.length}\n`;
    report += `- Long-Tail Keywords: ${this.results.longTail.length}\n\n`;

    // High-value keywords
    report += `## 💎 High-Value Keywords (Low Competition)\n\n`;
    const lowComp = [...this.results.etsy, ...this.results.longTail]
      .filter(k => k.competition === 'low' || k.difficulty === 'low')
      .slice(0, 20);
    
    report += `| Keyword | Source | Volume | Competition |\n`;
    report += `|---------|--------|--------|-------------|\n`;
    lowComp.forEach(k => {
      report += `| ${k.keyword} | ${k.source} | ${k.searchVolume} | ${k.competition || k.difficulty} |\n`;
    });

    // Question keywords (great for blog content)
    report += `\n## ❓ Question Keywords (Blog Content Ideas)\n\n`;
    report += `| Question | Intent | Recommendation |\n`;
    report += `|----------|--------|----------------|\n`;
    this.results.questions.slice(0, 15).forEach(q => {
      report += `| ${q.keyword} | ${q.intent} | Create FAQ or blog post |\n`;
    });

    // Etsy-specific
    report += `\n## 🏪 Etsy-Specific Keywords\n\n`;
    report += `| Keyword | Category | Volume | Competition |\n`;
    report += `|---------|----------|--------|-------------|\n`;
    this.results.etsy.slice(0, 15).forEach(k => {
      report += `| ${k.keyword} | ${k.category} | ${k.searchVolume} | ${k.competition} |\n`;
    });

    // Long-tail opportunities
    report += `\n## 🎯 Long-Tail Opportunities (Easy Wins)\n\n`;
    report += `| Keyword | Recommendation |\n`;
    report += `|---------|----------------|\n`;
    this.results.longTail.slice(0, 15).forEach(k => {
      report += `| ${k.keyword} | ${k.recommendation} |\n`;
    });

    // Action items
    report += `\n## ✅ Action Items\n\n`;
    report += `### Immediate (This Week)\n`;
    report += `1. Update your top 5 Etsy listings with these high-value keywords\n`;
    report += `2. Create blog post answering: "${this.results.questions[0]?.keyword || 'top question'}"\n`;
    report += `3. Add long-tail keywords to product descriptions\n\n`;
    report += `### This Month\n`;
    report += `1. Create FAQ page using question keywords\n`;
    report += `2. Test 3-5 new titles with discovered keywords\n`;
    report += `3. Monitor which keywords bring traffic\n\n`;

    report += `---\n\n`;
    report += `💡 **Tip:** Long-tail keywords (3+ words) have lower competition and higher conversion rates!\n\n`;
    report += `💙 Report generated with love by RITA\n`;

    // Save report
    if (!existsSync(CONFIG.outputDir)) {
      mkdirSync(CONFIG.outputDir, { recursive: true });
    }

    const filename = `keyword-research-${date}.md`;
    const filepath = join(CONFIG.outputDir, filename);
    writeFileSync(filepath, report);

    console.log(`\n✅ Report saved: ${filepath}`);
    console.log(`📊 Total keywords found: ${
      this.results.etsy.length + 
      this.results.amazon.length + 
      this.results.questions.length + 
      this.results.longTail.length
    }`);
    console.log('\n💙 RITA says: "Keywords are the key to being found, babe!" 🦋');
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const hunter = new KeywordHunter();
  hunter.runResearch().catch(console.error);
}

export default KeywordHunter;