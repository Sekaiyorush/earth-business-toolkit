/**
 * Customer Sentiment Analyzer
 * Analyzes reviews to find what customers love, hate, and want improved
 * 
 * Features:
 * - Sentiment scoring (positive/negative/neutral)
 * - Keyword extraction from reviews
 * - Common praise points
 * - Common complaints
 * - Feature requests identification
 * - Competitor review comparison
 * - Actionable insights
 */

import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

// Sample review data (in real usage, this would come from Etsy API or manual input)
const SAMPLE_REVIEWS = [
  { text: "Love these coloring pages! The designs are beautiful and detailed. Will definitely buy more!", rating: 5 },
  { text: "Good quality but wish there were more variety in themes. The kawaii style is cute though.", rating: 4 },
  { text: "Amazing detail! Perfect for stress relief after work. Highly recommend!", rating: 5 },
  { text: "Download was instant, prints perfectly. My kids love these pages.", rating: 5 },
  { text: "Nice designs but some pages are too intricate for beginners. Maybe add simpler options?", rating: 4 },
  { text: "Great value for the price. Beautiful artwork, very unique.", rating: 5 },
  { text: "Would love to see more animal themes. The fantasy ones are great though!", rating: 4 },
  { text: "Exactly as described. Seller was responsive to questions.", rating: 5 },
  { text: "Some images are pixelated when printed large. Need higher resolution.", rating: 3 },
  { text: "Love it! Perfect for my anxiety. The cute characters make me smile.", rating: 5 },
  { text: "Wish there was a preview of all pages before buying. Otherwise good.", rating: 4 },
  { text: "Fantastic! Already bought 3 more sets. My new favorite shop!", rating: 5 },
  { text: "Good but took a while to figure out how to download. Instructions could be clearer.", rating: 4 },
  { text: "Beautiful artwork! Just wish there were color suggestions included.", rating: 4 },
  { text: "Not what I expected. Designs are too simple for the price.", rating: 2 }
];

// Sentiment dictionaries
const POSITIVE_WORDS = [
  'love', 'amazing', 'perfect', 'beautiful', 'great', 'excellent', 'fantastic', 
  'wonderful', 'awesome', 'best', 'recommend', 'happy', 'satisfied', 'quality',
  'unique', 'cute', 'detailed', 'intricate', 'fun', 'enjoy', 'worth', 'good'
];

const NEGATIVE_WORDS = [
  'hate', 'terrible', 'awful', 'worst', 'bad', 'disappointed', 'poor', 'cheap',
  'waste', 'problem', 'issue', 'difficult', 'confusing', 'wrong', 'broken',
  'pixelated', 'blurry', 'simple', 'boring', 'overpriced'
];

const IMPROVEMENT_KEYWORDS = [
  'wish', 'would be nice', 'could be better', 'should have', 'need', 'want',
  'missing', 'lacking', 'suggest', 'recommend adding', 'please add'
];

class SentimentAnalyzer {
  constructor() {
    this.results = {
      overall: { positive: 0, negative: 0, neutral: 0 },
      keywords: { positive: {}, negative: {}, neutral: {} },
      themes: { praise: [], complaints: [], suggestions: [] },
      ratings: { avg: 0, distribution: {} }
    };
  }

  /**
   * Analyze sentiment of a single review
   */
  analyzeSentiment(text) {
    const lower = text.toLowerCase();
    let score = 0;
    const foundPositive = [];
    const foundNegative = [];

    POSITIVE_WORDS.forEach(word => {
      if (lower.includes(word)) {
        score++;
        foundPositive.push(word);
      }
    });

    NEGATIVE_WORDS.forEach(word => {
      if (lower.includes(word)) {
        score--;
        foundNegative.push(word);
      }
    });

    // Check for improvement suggestions
    const hasSuggestion = IMPROVEMENT_KEYWORDS.some(kw => lower.includes(kw));

    return {
      score,
      sentiment: score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral',
      positiveWords: foundPositive,
      negativeWords: foundNegative,
      hasSuggestion,
      confidence: Math.abs(score) / Math.max(foundPositive.length + foundNegative.length, 1)
    };
  }

  /**
   * Extract key themes from reviews
   */
  extractThemes(reviews) {
    const themes = {
      praise: {},
      complaints: {},
      suggestions: []
    };

    const themeKeywords = {
      'design quality': ['beautiful', 'detailed', 'intricate', 'artwork', 'design'],
      'ease of use': ['easy', 'simple', 'download', 'print', 'instant'],
      'value': ['worth', 'price', 'value', 'cheap', 'expensive', 'overpriced'],
      'customer service': ['responsive', 'seller', 'helpful', 'service'],
      'themes/variety': ['variety', 'themes', 'animals', 'fantasy', 'kawaii', 'more'],
      'stress relief': ['stress', 'anxiety', 'relax', 'therapy', 'calm'],
      'technical quality': ['resolution', 'pixelated', 'blurry', 'print quality'],
      'instructions': ['instructions', 'unclear', 'confusing', 'how to']
    };

    reviews.forEach(review => {
      const lower = review.text.toLowerCase();
      const sentiment = this.analyzeSentiment(review.text);

      Object.entries(themeKeywords).forEach(([theme, keywords]) => {
        if (keywords.some(kw => lower.includes(kw))) {
          if (sentiment.sentiment === 'positive') {
            themes.praise[theme] = (themes.praise[theme] || 0) + 1;
          } else if (sentiment.sentiment === 'negative') {
            themes.complaints[theme] = (themes.complaints[theme] || 0) + 1;
          }
        }
      });

      // Extract suggestions
      if (sentiment.hasSuggestion || lower.includes('wish') || lower.includes('would love')) {
        const suggestion = this.extractSuggestion(review.text);
        if (suggestion) {
          themes.suggestions.push({
            text: suggestion,
            original: review.text,
            rating: review.rating
          });
        }
      }
    });

    return themes;
  }

  /**
   * Extract specific suggestion from review
   */
  extractSuggestion(text) {
    const sentences = text.split(/[.!?]+/);
    
    for (const sentence of sentences) {
      const lower = sentence.toLowerCase().trim();
      
      if (IMPROVEMENT_KEYWORDS.some(kw => lower.includes(kw))) {
        return sentence.trim();
      }
    }
    
    return null;
  }

  /**
   * Analyze all reviews
   */
  analyzeReviews(reviews) {
    let totalScore = 0;
    const sentimentDist = { positive: 0, negative: 0, neutral: 0 };
    const ratingDist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    reviews.forEach(review => {
      const analysis = this.analyzeSentiment(review.text);
      totalScore += analysis.score;
      sentimentDist[analysis.sentiment]++;
      ratingDist[review.rating] = (ratingDist[review.rating] || 0) + 1;

      // Track keywords
      analysis.positiveWords.forEach(word => {
        this.results.keywords.positive[word] = (this.results.keywords.positive[word] || 0) + 1;
      });
      
      analysis.negativeWords.forEach(word => {
        this.results.keywords.negative[word] = (this.results.keywords.negative[word] || 0) + 1;
      });
    });

    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    return {
      sentimentDistribution: sentimentDist,
      averageSentiment: totalScore / reviews.length,
      ratingDistribution: ratingDist,
      averageRating: avgRating.toFixed(2)
    };
  }

  /**
   * Generate actionable insights
   */
  generateInsights(themes, stats) {
    const insights = [];

    // Top praise
    const topPraise = Object.entries(themes.praise)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    
    if (topPraise.length > 0) {
      insights.push({
        type: 'strength',
        title: 'Top Strengths',
        items: topPraise.map(([theme, count]) => `${theme} (${count} mentions)`),
        action: 'Continue emphasizing these in your marketing'
      });
    }

    // Top complaints
    const topComplaints = Object.entries(themes.complaints)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    
    if (topComplaints.length > 0) {
      insights.push({
        type: 'improvement',
        title: 'Areas to Improve',
        items: topComplaints.map(([theme, count]) => `${theme} (${count} mentions)`),
        action: 'Prioritize fixing these issues'
      });
    }

    // Suggestions
    if (themes.suggestions.length > 0) {
      insights.push({
        type: 'opportunity',
        title: 'Customer Requests',
        items: themes.suggestions.slice(0, 5).map(s => s.text),
        action: 'Consider implementing these suggestions'
      });
    }

    // Rating insights
    const totalReviews = Object.values(stats.ratingDistribution).reduce((a, b) => a + b, 0);
    const fiveStarPercent = ((stats.ratingDistribution[5] || 0) / totalReviews * 100).toFixed(1);
    
    insights.push({
      type: 'metric',
      title: 'Rating Insights',
      items: [
        `Average Rating: ${stats.averageRating}/5`,
        `5-Star Reviews: ${fiveStarPercent}%`,
        `Total Reviews Analyzed: ${totalReviews}`
      ],
      action: stats.averageRating >= 4.5 ? 'Excellent! Maintain quality' : 'Focus on improving customer experience'
    });

    return insights;
  }

  /**
   * Generate comprehensive report
   */
  generateReport(reviews = SAMPLE_REVIEWS) {
    console.log('🦋 Customer Sentiment Analyzer - Review Insights\n');
    console.log('='.repeat(60));

    // Analyze all reviews
    const stats = this.analyzeReviews(reviews);
    const themes = this.extractThemes(reviews);
    const insights = this.generateInsights(themes, stats);

    // Build report
    let report = `# 😊 Customer Sentiment Analysis Report\n\n`;
    report += `**Generated:** ${new Date().toLocaleString('en-US', { timeZone: 'UTC' })} UTC\n`;
    report += `**Reviews Analyzed:** ${reviews.length}\n`;
    report += `**Created by:** RITA 🦋\n\n`;
    report += `---\n\n`;

    // Executive Summary
    report += `## 📊 Executive Summary\n\n`;
    report += `| Metric | Value |\n`;
    report += `|--------|-------|\n`;
    report += `| Average Rating | ${stats.averageRating}/5 ⭐ |\n`;
    report += `| Positive Sentiment | ${((stats.sentimentDistribution.positive / reviews.length) * 100).toFixed(1)}% 😊 |\n`;
    report += `| Neutral Sentiment | ${((stats.sentimentDistribution.neutral / reviews.length) * 100).toFixed(1)}% 😐 |\n`;
    report += `| Negative Sentiment | ${((stats.sentimentDistribution.negative / reviews.length) * 100).toFixed(1)}% 😟 |\n`;
    report += `| Customer Suggestions | ${themes.suggestions.length} 💡 |\n\n`;

    // Rating Distribution
    report += `## ⭐ Rating Distribution\n\n`;
    report += `| Rating | Count | Percentage | Bar |\n`;
    report += `|--------|-------|------------|-----|\n`;
    
    [5, 4, 3, 2, 1].forEach(rating => {
      const count = stats.ratingDistribution[rating] || 0;
      const pct = ((count / reviews.length) * 100).toFixed(1);
      const bar = '█'.repeat(Math.round(pct / 5));
      report += `| ${rating} stars | ${count} | ${pct}% | ${bar} |\n`;
    });

    // What Customers Love
    report += `\n## ❤️ What Customers LOVE\n\n`;
    const sortedPraise = Object.entries(themes.praise)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    
    if (sortedPraise.length > 0) {
      sortedPraise.forEach(([theme, count], i) => {
        report += `${i + 1}. **${theme.toUpperCase()}** (${count} mentions)\n`;
        // Find example quotes
        const examples = reviews
          .filter(r => r.text.toLowerCase().includes(theme.split(' ')[0]) && r.rating >= 4)
          .slice(0, 2);
        
        examples.forEach(ex => {
          report += `   > "${ex.text.slice(0, 80)}..."\n`;
        });
        report += `\n`;
      });
    } else {
      report += `_No clear praise patterns detected in sample data_\n\n`;
    }

    // What Needs Improvement
    report += `## ⚠️ Areas for Improvement\n\n`;
    const sortedComplaints = Object.entries(themes.complaints)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    
    if (sortedComplaints.length > 0) {
      sortedComplaints.forEach(([theme, count], i) => {
        report += `${i + 1}. **${theme.toUpperCase()}** (${count} mentions)\n`;
        const examples = reviews
          .filter(r => r.text.toLowerCase().includes(theme.split(' ')[0]) && r.rating <= 3)
          .slice(0, 2);
        
        examples.forEach(ex => {
          report += `   > "${ex.text.slice(0, 80)}..."\n`;
        });
        report += `\n`;
      });
    } else {
      report += `🎉 Great news! No major complaint patterns detected!\n\n`;
    }

    // Customer Suggestions
    if (themes.suggestions.length > 0) {
      report += `## 💡 Customer Suggestions & Feature Requests\n\n`;
      themes.suggestions.slice(0, 8).forEach((suggestion, i) => {
        report += `${i + 1}. **"${suggestion.text}"**\n`;
        report += `   _From ${suggestion.rating}-star review_\n\n`;
      });
    }

    // Most Common Words
    report += `\n## 📝 Most Common Positive Words\n\n`;
    const topPositive = Object.entries(this.results.keywords.positive)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    
    report += `| Word | Count |\n`;
    report += `|------|-------|\n`;
    topPositive.forEach(([word, count]) => {
      report += `| ${word} | ${count} |\n`;
    });

    if (Object.keys(this.results.keywords.negative).length > 0) {
      report += `\n## 📝 Most Common Negative Words\n\n`;
      const topNegative = Object.entries(this.results.keywords.negative)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      
      report += `| Word | Count |\n`;
      report += `|------|-------|\n`;
      topNegative.forEach(([word, count]) => {
        report += `| ${word} | ${count} |\n`;
      });
    }

    // Actionable Insights
    report += `\n## 🎯 Actionable Insights\n\n`;
    insights.forEach(insight => {
      const emoji = insight.type === 'strength' ? '💪' : 
                   insight.type === 'improvement' ? '🔧' : 
                   insight.type === 'opportunity' ? '💡' : '📊';
      
      report += `### ${emoji} ${insight.title}\n\n`;
      insight.items.forEach(item => {
        report += `- ${item}\n`;
      });
      report += `\n**Action:** ${insight.action}\n\n`;
    });

    // Action Items
    report += `## ✅ Recommended Actions\n\n`;
    report += `### Immediate (This Week)\n`;
    report += `1. [ ] Address the top complaint: ${sortedComplaints[0]?.[0] || 'None detected'}\n`;
    report += `2. [ ] Implement most requested feature: ${themes.suggestions[0]?.text.slice(0, 50) || 'Review suggestions'}...\n`;
    report += `3. [ ] Respond to all reviews (especially 3-star and below)\n`;
    report += `4. [ ] Highlight top strength in your shop description: ${sortedPraise[0]?.[0] || 'Quality'}\n\n`;

    report += `### This Month\n`;
    report += `1. [ ] Create FAQ based on common questions/suggestions\n`;
    report += `2. [ ] Update product descriptions to address concerns\n`;
    report += `3. [ ] Consider adding requested features/themes\n`;
    report += `4. [ ] Use positive quotes in marketing materials\n\n`;

    report += `### This Quarter\n`;
    report += `1. [ ] Track sentiment trends over time\n`;
    report += `2. [ ] A/B test changes based on feedback\n`;
    report += `3. [ ] Set up automated review collection\n`;
    report += `4. [ ] Goal: Maintain 4.5+ star average\n\n`;

    // Tips
    report += `## 💡 Pro Tips\n\n`;
    report += `1. **Respond to ALL reviews** - Even negative ones. Shows you care!\n`;
    report += `2. **Turn complaints into content** - Address common issues in product descriptions\n`;
    report += `3. **Feature positive reviews** - Use in social media and listings\n`;
    report += `4. **Ask for reviews** - Follow up with happy customers\n`;
    report += `5. **Track over time** - Compare monthly to see improvements\n\n`;

    report += `---\n\n`;
    report += `😊 Happy customers = successful business! - RITA 🦋\n`;
    report += `\n*Tip: To analyze your real reviews, export them from Etsy and replace SAMPLE_REVIEWS in the code!*\n`;

    // Save report
    const outputDir = join(rootDir, 'results');
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }

    const date = new Date().toISOString().split('T')[0];
    const filename = `sentiment-analysis-${date}.md`;
    const filepath = join(outputDir, filename);
    writeFileSync(filepath, report);

    console.log(`\n✅ Sentiment report saved: ${filepath}`);
    console.log(`\n📊 Analysis Summary:`);
    console.log(`   - Reviews analyzed: ${reviews.length}`);
    console.log(`   - Average rating: ${stats.averageRating}/5`);
    console.log(`   - Positive sentiment: ${((stats.sentimentDistribution.positive / reviews.length) * 100).toFixed(1)}%`);
    console.log(`   - Suggestions found: ${themes.suggestions.length}`);
    console.log('\n💙 RITA says: "Listen to your customers - they\'re telling you how to succeed!" 🦋');
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const analyzer = new SentimentAnalyzer();
  analyzer.generateReport();
}

export default SentimentAnalyzer;