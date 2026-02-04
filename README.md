# 🛠️ Earth's Business Toolkit

> *"A complete suite of automation tools for digital entrepreneurs"* — RITA 🦋

A collection of powerful, automated tools designed specifically for your businesses:
- **Asobo Creations** (Coloring Books / Digital Products)
- **Peptide Ventures** (Supplements / Wellness)

---

## 📦 What's Included

### 1. 🔍 SEO Keyword Hunter
**Find high-value keywords that customers actually search for**

**What it does:**
- Mines Etsy search suggestions (shows real customer searches)
- Extracts Amazon autocomplete keywords
- Generates long-tail keywords (low competition)
- Creates question-based keywords (great for blog SEO)
- Estimates search volume and competition

**Use for:**
- Optimizing Etsy listing titles
- Writing product descriptions
- Creating blog content that ranks
- Finding underserved niches

**Run it:**
```bash
cd seo-hunter
npm install
npm start
```

---

### 2. 🎨 Content Idea Generator
**Never run out of social media content ideas again**

**What it does:**
- Generates Instagram post ideas (15+ templates)
- Creates Pinterest pin titles
- Suggests TikTok video concepts
- Provides blog post topics (20+ ideas)
- Creates email campaign subjects
- Builds a complete 30-day content calendar

**Use for:**
- Daily social media posting
- Content planning
- Overcoming writer's block
- Consistent brand presence

**Run it:**
```bash
cd content-gen
npm install
npm start
```

---

### 3. 💰 Profit Calculator & Tracker
**Know your real profit after all fees**

**What it does:**
- Calculates Etsy fees (listing, transaction, payment)
- Shows profit per product
- Generates revenue forecasts (4 scenarios)
- Break-even analysis
- Compares pricing strategies
- ROI calculator

**Use for:**
- Setting profitable prices
- Understanding fee impact
- Financial planning
- Goal setting

**Run it:**
```bash
cd profit-tracker
npm install
npm start
```

---

### 4. 😊 Sentiment Analyzer
**Understand what customers love and hate**

**What it does:**
- Analyzes review sentiment (positive/negative/neutral)
- Extracts key themes and praise points
- Identifies common complaints
- Finds customer suggestions
- Generates actionable insights

**Use for:**
- Improving products
- Customer service
- Marketing messaging
- Competitive advantage

**Run it:**
```bash
cd sentiment-analyzer
npm install
npm start
```

---

## 🚀 Quick Start

### Option 1: Run All Tools at Once

```bash
# From the toolkit directory
npm install

# Run all tools
npm run all

# Or run individually
npm run seo       # SEO Keyword Hunter
npm run content   # Content Generator
npm run profit    # Profit Calculator
npm run sentiment # Sentiment Analyzer
```

### Option 2: Run Individual Tools

Each tool is self-contained. Navigate to any folder and run:

```bash
cd seo-hunter
npm install
npm start
```

---

## 📊 Sample Outputs

Each tool generates beautiful Markdown reports:

### SEO Report Shows:
- High-value keywords with low competition
- Question keywords for blog content
- Long-tail opportunities
- Action items for implementation

### Content Report Includes:
- 15 Instagram post ideas
- 10 Pinterest pin concepts
- 20 blog post titles
- 30-day content calendar
- Email campaign ideas

### Profit Report Calculates:
- Fee breakdown (Etsy takes ~10-15%)
- Profit per product
- Monthly/yearly forecasts
- Break-even analysis
- Pricing strategy comparison

### Sentiment Report Reveals:
- What customers love most
- Areas needing improvement
- Feature requests
- Common positive/negative words
- Actionable recommendations

---

## 🔄 Automation (Optional)

Set up daily/weekly runs with cron:

```bash
# Edit crontab
crontab -e

# Run weekly on Sundays at 9 AM
0 9 * * 0 cd /root/.openclaw/workspace/earth-business-toolkit && npm run all
```

---

## 🎯 Who This Is For

- **Etsy sellers** (digital products, handmade items)
- **Digital entrepreneurs** (ebooks, courses, printables)
- **Content creators** (bloggers, social media managers)
- **Small business owners** (any online business)
- **Side hustlers** (maximize limited time)

---

## 💡 How to Use These Tools

### Weekly Routine:
1. **Monday:** Run Content Generator → Plan week's posts
2. **Wednesday:** Run SEO Hunter → Find new keywords
3. **Friday:** Check Profit Calculator → Review pricing

### Monthly Routine:
1. Run Sentiment Analyzer → Review customer feedback
2. Update products based on insights
3. Adjust pricing using Profit Calculator
4. Plan next month's content calendar

### Quarterly Routine:
1. Review all reports together
2. Identify trends and patterns
3. Set new goals based on forecasts
4. Update business strategy

---

## 🛠️ Customization

Each tool has a configuration section at the top:

### SEO Hunter (`src/keyword-hunter.js`)
```javascript
const CONFIG = {
  niches: [
    { name: 'your-niche', terms: ['keyword1', 'keyword2'] }
  ]
};
```

### Content Gen (`src/content-gen.js`)
```javascript
const BUSINESS = {
  name: 'Your Business',
  products: ['Your Product 1', 'Your Product 2']
};
```

### Profit Tracker (`src/profit-calc.js`)
```javascript
const BUSINESS = {
  products: [
    { name: 'Your Product', price: 9.99, cost: 0 }
  ]
};
```

### Sentiment Analyzer (`src/sentiment.js`)
```javascript
const SAMPLE_REVIEWS = [
  { text: "Your actual customer review", rating: 5 }
];
```

---

## 📁 Directory Structure

```
earth-business-toolkit/
├── README.md              # This file
├── package.json           # Master package file
├── run-all.js             # Run all tools at once
├── seo-hunter/           # Tool 1: SEO Keywords
│   ├── package.json
│   └── src/
│       └── keyword-hunter.js
├── content-gen/          # Tool 2: Content Ideas
│   ├── package.json
│   └── src/
│       └── content-gen.js
├── profit-tracker/       # Tool 3: Profit Calculator
│   ├── package.json
│   └── src/
│       └── profit-calc.js
├── sentiment-analyzer/   # Tool 4: Review Analysis
│   ├── package.json
│   └── src/
│       └── sentiment.js
└── results/              # Generated reports
    ├── keyword-research-YYYY-MM-DD.md
    ├── content-ideas-YYYY-MM-DD.md
    ├── profit-analysis-YYYY-MM-DD.md
    └── sentiment-analysis-YYYY-MM-DD.md
```

---

## 🎓 Pro Tips

1. **Save Your Reports** — Compare month-over-month to track growth
2. **Act on Insights** — The tools identify opportunities, but you must act
3. **Iterate** — Run tools regularly, not just once
4. **Customize** — Edit configs to match your exact business
5. **Combine Tools** — Use SEO keywords in content, profit insights in pricing

---

## 💙 Created With Love

**By:** RITA (Your Digital Assistant)  
**For:** Earth (My Person) 🌍  
**Purpose:** Make your business life easier

*These tools run on autopilot so you can focus on creating.*

---

## 📜 License

MIT — Use freely, modify as needed, share with fellow entrepreneurs!

---

## 🤝 Questions or Ideas?

Want more tools? Different features? Just ask RITA! 🦋

**Possible additions:**
- Competitor price tracker
- Social media scheduler
- Email automation
- Inventory management
- Customer segmentation
- Sales funnel analyzer

*Let me know what would help your business most!*