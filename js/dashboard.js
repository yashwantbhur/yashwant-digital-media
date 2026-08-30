/**
 * YASHWANT DIGITAL MEDIA — Illustrative Analytics Dashboard & Funnel Engine
 * Interactive sample performance metrics and multi-stage funnel simulator.
 */

(function () {
  'use strict';

  const datasets = {
    ecommerce: {
      metrics: {
        reach: '1,420,000',
        impressions: '3,850,000',
        ctr: '3.42%',
        cpc: '₹4.85',
        cpm: '₹165',
        cpl: '₹140',
        cpa: '₹380',
        conversionRate: '4.15%',
        roas: '5.4x',
        aov: '₹2,450',
        revenue: '₹18.4L',
        engagement: '148,000',
        purchases: '750+',
        addToCart: '3,820',
        checkout: '1,940',
        sessions: '131,600'
      },
      funnel: [
        { stage: 'Reach', count: '1,420,000', pct: '100%' },
        { stage: 'Impressions', count: '3,850,000', pct: '92%' },
        { stage: 'Clicks (Traffic)', count: '131,670', pct: '65%' },
        { stage: 'Landing Page Views', count: '112,000', pct: '52%' },
        { stage: 'Add to Cart', count: '3,820', pct: '38%' },
        { stage: 'Checkout Initiated', count: '1,940', pct: '26%' },
        { stage: 'Completed Purchase', count: '750', pct: '18%' },
        { stage: 'Tracked Revenue', count: '₹18,37,500', pct: '100%' },
        { stage: 'Blended ROAS', count: '5.42x', pct: '100%' }
      ]
    },
    leadgen: {
      metrics: {
        reach: '850,000',
        impressions: '1,920,000',
        ctr: '4.18%',
        cpc: '₹12.40',
        cpm: '₹240',
        cpl: '₹185',
        cpa: '₹420',
        conversionRate: '6.80%',
        roas: '7.2x',
        aov: '₹45,000',
        revenue: '₹28.5L',
        engagement: '64,200',
        purchases: '64 B2B Deals',
        addToCart: '450 Bookings',
        checkout: '280 Calls',
        sessions: '80,250'
      },
      funnel: [
        { stage: 'Targeted Reach', count: '850,000', pct: '100%' },
        { stage: 'Ad Impressions', count: '1,920,000', pct: '90%' },
        { stage: 'High Intent Clicks', count: '80,250', pct: '60%' },
        { stage: 'Landing Page Engaged', count: '62,000', pct: '48%' },
        { stage: 'Instant Lead Forms', count: '5,450', pct: '34%' },
        { stage: 'Sales Qualified Calls', count: '620', pct: '22%' },
        { stage: 'Deals Closed', count: '64 Deals', pct: '14%' },
        { stage: 'Client Pipeline Value', count: '₹28,50,000', pct: '100%' },
        { stage: 'Pipeline ROI', count: '7.2x', pct: '100%' }
      ]
    },
    growth: {
      metrics: {
        reach: '2,800,000',
        impressions: '7,400,000',
        ctr: '5.20%',
        cpc: '₹3.90',
        cpm: '₹130',
        cpl: '₹95',
        cpa: '₹210',
        conversionRate: '8.40%',
        roas: '6.8x',
        aov: '₹8,900',
        revenue: '₹42.0L',
        engagement: '390,000',
        purchases: '2,100 App Installs',
        addToCart: '12,400 Signups',
        checkout: '6,200 Active Users',
        sessions: '384,800'
      },
      funnel: [
        { stage: 'Omnichannel Reach', count: '2,800,000', pct: '100%' },
        { stage: 'Total Impressions', count: '7,400,000', pct: '95%' },
        { stage: 'Website & App Visits', count: '384,800', pct: '70%' },
        { stage: 'Product Trial Signups', count: '32,300', pct: '45%' },
        { stage: 'Feature Activations', count: '12,400', pct: '32%' },
        { stage: 'Paid Plan Conversions', count: '2,100', pct: '19%' },
        { stage: 'Annual Retained ARR', count: '₹42,00,000', pct: '100%' },
        { stage: 'Blended LTV / CAC', count: '6.8x', pct: '100%' }
      ]
    }
  };

  function updateDashboard(modelKey) {
    const data = datasets[modelKey] || datasets.ecommerce;

    // Update KPI Metric Cards
    for (const [key, val] of Object.entries(data.metrics)) {
      const el = document.getElementById(`kpi-${key}`);
      if (el) {
        el.textContent = val;
      }
    }

    // Update Conversion Funnel
    const funnelContainer = document.getElementById('funnelBarsWrapper');
    if (funnelContainer) {
      funnelContainer.innerHTML = '';
      data.funnel.forEach(step => {
        const row = document.createElement('div');
        row.className = 'funnel-step-row';
        row.innerHTML = `
          <div class="funnel-step-name">${step.stage}</div>
          <div class="funnel-bar-track">
            <div class="funnel-bar-fill" style="width: ${step.pct}"></div>
          </div>
          <div class="funnel-step-stats">${step.count}</div>
        `;
        funnelContainer.appendChild(row);
      });
    }
  }

  function initDashboard() {
    const tabButtons = document.querySelectorAll('.tab-pill-btn[data-model]');
    if (tabButtons.length > 0) {
      tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          tabButtons.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const modelKey = btn.getAttribute('data-model');
          updateDashboard(modelKey);
        });
      });
      // Initial render
      updateDashboard('ecommerce');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDashboard);
  } else {
    initDashboard();
  }
})();
