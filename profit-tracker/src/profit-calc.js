/**
 * Profit Calculator & Tracker
 * Calculates real profit after fees, tracks ROI, forecasts revenue
 * 
 * Features:
 * - Etsy fee calculator (listing, transaction, payment, advertising)
 * - Revenue forecasting
 * - ROI tracking
 * - Break-even analysis
 * - Product profitability comparison
 * - Monthly/yearly projections
 */

import { writeFileSync, existsSync, mkdirSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

// Fee Structures
const FEES = {
  etsy: {
    listing: 0.20, // per listing, 4-month renewal
    transaction: 0.065, // 6.5% of sale price
    payment: 0.03, // 3% + $0.25 per transaction
    paymentFixed: 0.25,
    offsiteAds: 0.15, // 15% if under $10k/year, 12% if over
    etsyPlus: 10.00 // monthly subscription (optional)
  },
  paypal: {
    domestic: 0.029, // 2.9% + $0.30
    international: 0.049, // 4.9% + fixed fee
    fixed: 0.30
  },
  stripe: {
    standard: 0.029, // 2.9% + $0.30
    fixed: 0.30
  }
};

// Business Configuration
const BUSINESS = {
  name: 'Asobo Creations',
  monthlyOverhead: 0, // Etsy Plus, tools, etc.
  products: [
    { name: 'Single Coloring Page', price: 2.99, cost: 0, type: 'digital' },
    { name: 'Mini Coloring Book', price: 5.99, cost: 0, type: 'digital' },
    { name: 'Full Coloring Book', price: 9.99, cost: 0, type: 'digital' },
    { name: 'Premium Bundle', price: 19.99, cost: 0, type: 'digital' },
    { name: 'Custom Commission', price: 49.99, cost: 0, type: 'service' }
  ]
};

class ProfitCalculator {
  constructor() {
    this.results = {
      products: [],
      forecasts: [],
      scenarios: []
    };
  }

  /**
   * Calculate fees for a single sale
   */
  calculateEtsyFees(price, usesOffsiteAds = false) {
    const listingFee = FEES.etsy.listing;
    const transactionFee = price * FEES.etsy.transaction;
    const paymentFee = (price * FEES.etsy.payment) + FEES.etsy.paymentFixed;
    const offsiteAdFee = usesOffsiteAds ? price * FEES.etsy.offsiteAds : 0;

    const totalFees = listingFee + transactionFee + paymentFee + offsiteAdFee;
    
    return {
      listing: listingFee,
      transaction: transactionFee,
      payment: paymentFee,
      offsiteAds: offsiteAdFee,
      total: totalFees,
      percentage: ((totalFees / price) * 100).toFixed(2)
    };
  }

  /**
   * Calculate profit for a product
   */
  calculateProductProfit(product, monthlySales = 10) {
    const fees = this.calculateEtsyFees(product.price);
    const profitPerUnit = product.price - fees.total - product.cost;
    const margin = ((profitPerUnit / product.price) * 100).toFixed(2);

    return {
      name: product.name,
      price: product.price,
      cost: product.cost,
      fees: fees,
      profitPerUnit: profitPerUnit.toFixed(2),
      margin: margin,
      monthlySales: monthlySales,
      monthlyRevenue: (product.price * monthlySales).toFixed(2),
      monthlyProfit: (profitPerUnit * monthlySales).toFixed(2),
      yearlyRevenue: (product.price * monthlySales * 12).toFixed(2),
      yearlyProfit: (profitPerUnit * monthlySales * 12).toFixed(2)
    };
  }

  /**
   * Calculate break-even point
   */
  calculateBreakEven(product, monthlyOverhead = 0) {
    const fees = this.calculateEtsyFees(product.price);
    const profitPerUnit = product.price - fees.total - product.cost;
    
    if (profitPerUnit <= 0) {
      return { units: Infinity, message: 'Product is not profitable per unit!' };
    }

    const unitsNeeded = Math.ceil(monthlyOverhead / profitPerUnit);
    
    return {
      units: unitsNeeded,
      days: Math.ceil(unitsNeeded / 1), // Assuming 1 sale per day
      message: `Need to sell ${unitsNeeded} units to cover $${monthlyOverhead} overhead`
    };
  }

  /**
   * Generate revenue forecast
   */
  generateForecast(products, scenarios) {
    const forecasts = [];

    scenarios.forEach(scenario => {
      const { name, monthlySalesMultiplier, description } = scenario;
      
      let totalMonthlyRevenue = 0;
      let totalMonthlyProfit = 0;
      let totalYearlyRevenue = 0;
      let totalYearlyProfit = 0;

      const productForecasts = products.map(product => {
        const adjustedSales = Math.floor(10 * monthlySalesMultiplier); // Base 10 sales
        const calc = this.calculateProductProfit(product, adjustedSales);
        
        totalMonthlyRevenue += parseFloat(calc.monthlyRevenue);
        totalMonthlyProfit += parseFloat(calc.monthlyProfit);
        totalYearlyRevenue += parseFloat(calc.yearlyRevenue);
        totalYearlyProfit += parseFloat(calc.yearlyProfit);

        return {
          name: product.name,
          monthlySales: adjustedSales,
          monthlyRevenue: calc.monthlyRevenue,
          monthlyProfit: calc.monthlyProfit
        };
      });

      forecasts.push({
        scenario: name,
        description,
        products: productForecasts,
        totalMonthlyRevenue: totalMonthlyRevenue.toFixed(2),
        totalMonthlyProfit: totalMonthlyProfit.toFixed(2),
        totalYearlyRevenue: totalYearlyRevenue.toFixed(2),
        totalYearlyProfit: totalYearlyProfit.toFixed(2),
        profitMargin: ((totalMonthlyProfit / totalMonthlyRevenue) * 100).toFixed(2)
      });
    });

    return forecasts;
  }

  /**
   * Compare pricing strategies
   */
  comparePricingStrategies(baseProduct) {
    const strategies = [
      { name: 'Penetration (Low)', multiplier: 0.7 },
      { name: 'Market Rate', multiplier: 1.0 },
      { name: 'Premium', multiplier: 1.3 },
      { name: 'Luxury', multiplier: 2.0 }
    ];

    return strategies.map(strategy => {
      const adjustedPrice = baseProduct.price * strategy.multiplier;
      const fees = this.calculateEtsyFees(adjustedPrice);
      const profit = adjustedPrice - fees.total;
      
      return {
        strategy: strategy.name,
        price: adjustedPrice.toFixed(2),
        fees: fees.total.toFixed(2),
        profit: profit.toFixed(2),
        margin: ((profit / adjustedPrice) * 100).toFixed(2),
        recommendation: this.getPricingRecommendation(strategy.name, profit)
      };
    });
  }

  /**
   * Get pricing recommendation
   */
  getPricingRecommendation(strategy, profit) {
    if (strategy === 'Penetration (Low)') {
      return profit > 1 ? 'Good for building reviews and traction' : 'Too low - risk of loss';
    }
    if (strategy === 'Market Rate') {
      return 'Safe choice - competitive pricing';
    }
    if (strategy === 'Premium') {
      return profit > 5 ? 'Good if you have unique value' : 'Premium price needs premium product';
    }
    return 'Only if luxury positioning is justified';
  }

  /**
   * Generate complete financial report
   */
  generateReport() {
    console.log('🦋 Profit Calculator & Tracker - Financial Analysis\n');
    console.log('='.repeat(60));

    // Calculate profits for all products
    const productProfits = BUSINESS.products.map(p => 
      this.calculateProductProfit(p, 10) // Assume 10 sales/month each
    );

    // Calculate break-even
    const breakEvens = BUSINESS.products.map(p => ({
      product: p.name,
      breakEven: this.calculateBreakEven(p, BUSINESS.monthlyOverhead)
    }));

    // Generate forecasts
    const scenarios = [
      { name: 'Conservative', monthlySalesMultiplier: 0.5, description: 'Starting out, building reputation' },
      { name: 'Moderate', monthlySalesMultiplier: 1.0, description: 'Steady growth phase' },
      { name: 'Optimistic', monthlySalesMultiplier: 3.0, description: 'Viral product or holiday season' },
      { name: 'Scaling', monthlySalesMultiplier: 10.0, description: 'Established shop with marketing' }
    ];
    const forecasts = this.generateForecast(BUSINESS.products, scenarios);

    // Pricing comparison
    const pricingComparison = this.comparePricingStrategies(BUSINESS.products[2]); // Full Coloring Book

    // Build report
    let report = `# 💰 Profit Calculator & Financial Report\n\n`;
    report += `**Business:** ${BUSINESS.name}\n`;
    report += `**Generated:** ${new Date().toLocaleString('en-US', { timeZone: 'UTC' })} UTC\n`;
    report += `**Created by:** RITA 🦋\n\n`;
    report += `---\n\n`;

    // Executive Summary
    const totalMonthlyProfit = productProfits.reduce((sum, p) => sum + parseFloat(p.monthlyProfit), 0);
    const totalYearlyProfit = productProfits.reduce((sum, p) => sum + parseFloat(p.yearlyProfit), 0);

    report += `## 📊 Executive Summary\n\n`;
    report += `| Metric | Value |\n`;
    report += `|--------|-------|\n`;
    report += `| Products Analyzed | ${productProfits.length} |\n`;
    report += `| Est. Monthly Profit | $${totalMonthlyProfit.toFixed(2)} |\n`;
    report += `| Est. Yearly Profit | $${totalYearlyProfit.toFixed(2)} |\n`;
    report += `| Avg. Profit Margin | ${(productProfits.reduce((sum, p) => sum + parseFloat(p.margin), 0) / productProfits.length).toFixed(1)}% |\n`;
    report += `| Etsy Fee Range | 8-23% |\n\n`;

    // Fee breakdown
    report += `## 💸 Etsy Fee Breakdown\n\n`;
    report += `### Fee Structure (as of 2024)\n\n`;
    report += `| Fee Type | Amount | Notes |\n`;
    report += `|----------|--------|-------|\n`;
    report += `| Listing Fee | $0.20 | Per item, renewed every 4 months |\n`;
    report += `| Transaction Fee | 6.5% | Of total sale price |\n`;
    report += `| Payment Processing | 3% + $0.25 | Per transaction |\n`;
    report += `| Offsite Ads | 12-15% | Only if enabled and sale comes from ad |\n`;
    report += `| Etsy Plus | $10/month | Optional subscription |\n\n`;
    report += `**Note:** Digital products have lower fees than physical items (no shipping costs)!\n\n`;

    // Product profitability
    report += `## 📈 Product Profitability Analysis\n\n`;
    report += `Assuming 10 sales per product per month:\n\n`;
    report += `| Product | Price | Fees | Profit/Unit | Margin | Monthly Profit | Yearly Profit |\n`;
    report += `|---------|-------|------|-------------|--------|----------------|---------------|\n`;
    productProfits.forEach(p => {
      report += `| ${p.name} | $${p.price} | $${p.fees.total.toFixed(2)} (${p.fees.percentage}%) | $${p.profitPerUnit} | ${p.margin}% | $${p.monthlyProfit} | $${p.yearlyProfit} |\n`;
    });

    // Break-even analysis
    report += `\n## 🎯 Break-Even Analysis\n\n`;
    report += `How many units to sell to cover costs:\n\n`;
    report += `| Product | Units Needed | Timeframe | Status |\n`;
    report += `|---------|--------------|-----------|--------|\n`;
    breakEvens.forEach(be => {
      const status = be.breakEven.units === Infinity ? '❌ Not profitable' : 
                    be.breakEven.units <= 30 ? '✅ Easy' : 
                    be.breakEven.units <= 100 ? '⚠️ Moderate' : '🔴 Challenging';
      report += `| ${be.product} | ${be.breakEven.units === Infinity ? 'N/A' : be.breakEven.units} | ${be.breakEven.message} | ${status} |\n`;
    });

    // Revenue forecasts
    report += `\n## 🔮 Revenue Forecasts (Scenarios)\n\n`;
    forecasts.forEach(f => {
      report += `### ${f.scenario}\n`;
      report += `_${f.description}_\n\n`;
      report += `| Metric | Amount |\n`;
      report += `|--------|--------|\n`;
      report += `| Monthly Revenue | $${f.totalMonthlyRevenue} |\n`;
      report += `| Monthly Profit | $${f.totalMonthlyProfit} |\n`;
      report += `| Yearly Revenue | $${f.totalYearlyRevenue} |\n`;
      report += `| Yearly Profit | $${f.totalYearlyProfit} |\n`;
      report += `| Profit Margin | ${f.profitMargin}% |\n\n`;
    });

    // Pricing strategy comparison
    report += `## 💎 Pricing Strategy Comparison\n\n`;
    report += `Using "${BUSINESS.products[2].name}" ($${BUSINESS.products[2].price}) as example:\n\n`;
    report += `| Strategy | Price | Fees | Profit | Margin | Recommendation |\n`;
    report += `|----------|-------|------|--------|--------|----------------|\n`;
    pricingComparison.forEach(p => {
      report += `| ${p.strategy} | $${p.price} | $${p.fees} | $${p.profit} | ${p.margin}% | ${p.recommendation} |\n`;
    });

    // ROI Calculator section
    report += `\n## 📊 ROI Calculator\n\n`;
    report += `### Time Investment Analysis\n\n`;
    report += `Assuming you spend 20 hours/month on your business:\n\n`;
    
    ['Conservative', 'Moderate', 'Optimistic'].forEach(scenarioName => {
      const scenario = forecasts.find(f => f.scenario === scenarioName);
      const hourlyRate = (parseFloat(scenario.totalMonthlyProfit) / 20).toFixed(2);
      
      report += `**${scenarioName} Scenario:**\n`;
      report += `- Monthly Profit: $${scenario.totalMonthlyProfit}\n`;
      report += `- Hourly Rate: $${hourlyRate}/hour\n\n`;
    });

    // Action items
    report += `## ✅ Action Items\n\n`;
    report += `### Immediate (This Week)\n`;
    report += `1. [ ] Review your current prices against the profitability table\n`;
    report += `2. [ ] Identify your highest-margin products (focus marketing there)\n`;
    report += `3. [ ] Calculate your actual monthly overhead (tools, subscriptions)\n`;
    report += `4. [ ] Set a revenue goal based on the Conservative forecast\n\n`;
    report += `### This Month\n`;
    report += `1. [ ] Test a 10% price increase on your best seller\n`;
    report += `2. [ ] Create bundles to increase average order value\n`;
    report += `3. [ ] Track actual sales vs. these projections\n`;
    report += `4. [ ] Optimize lowest-margin products (increase price or reduce costs)\n\n`;
    report += `### This Quarter\n`;
    report += `1. [ ] Aim for the Moderate scenario numbers\n`;
    report += `2. [ ] Consider adding higher-priced premium products\n`;
    report += `3. [ ] Evaluate if Etsy Plus ($10/month) is worth it\n`;
    report += `4. [ ] Build email list to reduce reliance on Etsy fees\n\n`;

    // Tips
    report += `## 💡 Profit Maximization Tips\n\n`;
    report += `1. **Bundle Products:** Selling 3 pages for $7.99 vs 3×$2.99 = higher profit margin\n`;
    report += `2. **Upsells:** Offer premium/custom versions at higher prices\n`;
    report += `3. **Email Marketing:** Build list to sell directly (bypass Etsy fees)\n`;
    report += `4. **Volume Strategy:** Lower prices slightly for significantly higher volume\n`;
    report += `5. **Seasonal Pricing:** Increase prices during holidays (peak demand)\n`;
    report += `6. **Review Building:** Accept lower margins initially for reviews, then raise prices\n\n`;

    report += `---\n\n`;
    report += `💰 Know your numbers, grow your business! - RITA 🦋\n`;
    report += `\n*Note: This is an estimate. Actual fees may vary based on location and specific circumstances.*\n`;

    // Save report
    const outputDir = join(rootDir, 'results');
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }

    const date = new Date().toISOString().split('T')[0];
    const filename = `profit-analysis-${date}.md`;
    const filepath = join(outputDir, filename);
    writeFileSync(filepath, report);

    console.log(`\n✅ Profit report saved: ${filepath}`);
    console.log(`\n📊 Key Insights:`);
    console.log(`   - Average Etsy fees: ~10-15% of sale price`);
    console.log(`   - Potential monthly profit: $${totalMonthlyProfit.toFixed(2)}`);
    console.log(`   - Potential yearly profit: $${totalYearlyProfit.toFixed(2)}`);
    console.log('\n💙 RITA says: "Revenue is vanity, profit is sanity!" 💰🦋');
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const calculator = new ProfitCalculator();
  calculator.generateReport();
}

export default ProfitCalculator;