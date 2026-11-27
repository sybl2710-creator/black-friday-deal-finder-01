// View builders for DEAL SLEUTH

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString('en-US')}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

function verdictClass(v) {
  switch (v) {
    case 'NEW LOW': return 'verdict-new-low';
    case 'STRONG DEAL': return 'verdict-strong-deal';
    case 'ROUTINE SALE': return 'verdict-routine-sale';
    case 'INFLATED': return 'verdict-inflated';
    default: return 'verdict-routine-sale';
  }
}

export function dealCard(d) {
  const off = percentOff(d);
  return `<div class="deal-card" data-id="${escape(d.id)}">
    <div>
      <div class="deal-header-meta">
        <span class="store-badge">${escape(d.store)}</span>
        <span class="discount-badge">${off}% OFF</span>
      </div>
      <h3 class="deal-title"><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
      <div>
        <span class="verdict-tag ${verdictClass(d.verdict)}">${escape(d.verdict)}</span>
        <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.75rem;">${escape(d.verdictNote)}</p>
      </div>
    </div>
    <div>
      <div class="deal-pricing">
        <span class="sale-price">${usd(d.price)}</span>
        <span class="was-price">${usd(d.was)}</span>
      </div>
      <div class="deal-meta-footer">
        Checked: ${day(d.checked)} · Source: ${escape(d.source)}
      </div>
      <div class="card-actions">
        <a href="#/deal/${encodeURIComponent(d.id)}" class="btn btn-secondary">Details</a>
        <a href="${escape(d.url)}" target="_blank" rel="noopener" class="btn btn-primary">View at ${escape(d.store)}</a>
      </div>
    </div>
  </div>`;
}

export function listView(deals, stats, state) {
  const categories = ['All', 'Audio', 'TVs', 'Laptops', 'Gaming', 'Smart home', 'Kitchen', 'Wearables', 'Phones & Tablets', 'Home'];
  const stores = ['All', ...new Set(deals.map(d => d.store))];

  return `
    <div class="hero">
      <h1>DEAL SLEUTH — Black Friday 2026</h1>
      <p>Real, verified Black Friday & Cyber Monday deals vetted live on 27 November 2026. Every deal checked against store prices and historical price trackers with zero inflated claims.</p>
      <div class="hero-stats">
        <div class="stat-card">
          <div class="stat-value">${stats.totalDeals}</div>
          <div class="stat-label">Verified Deals</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.totalStores}</div>
          <div class="stat-label">Top Stores</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.maxDiscount}%</div>
          <div class="stat-label">Max Discount</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">27 Nov 2026</div>
          <div class="stat-label">Last Live Check</div>
        </div>
      </div>
    </div>

    <div class="filters-bar">
      <div class="filter-row">
        <div class="search-box">
          <input type="search" id="search-input" placeholder="Search by product, store, category..." value="${escape(state.query)}">
        </div>
        <div class="filter-group">
          <select id="store-select" class="filter-select">
            <option value="All">All Stores</option>
            ${stores.filter(s => s !== 'All').map(s => `<option value="${escape(s)}" ${state.store === s ? 'selected' : ''}>${escape(s)}</option>`).join('')}
          </select>
          <select id="discount-select" class="filter-select">
            <option value="0" ${state.minDiscount === 0 ? 'selected' : ''}>Any Discount</option>
            <option value="20" ${state.minDiscount === 20 ? 'selected' : ''}>20%+ Off</option>
            <option value="30" ${state.minDiscount === 30 ? 'selected' : ''}>30%+ Off</option>
            <option value="40" ${state.minDiscount === 40 ? 'selected' : ''}>40%+ Off</option>
            <option value="50" ${state.minDiscount === 50 ? 'selected' : ''}>50%+ Off</option>
          </select>
          <select id="verdict-select" class="filter-select">
            <option value="All">All Verdicts</option>
            <option value="NEW LOW" ${state.verdict === 'NEW LOW' ? 'selected' : ''}>New Low</option>
            <option value="STRONG DEAL" ${state.verdict === 'STRONG DEAL' ? 'selected' : ''}>Strong Deal</option>
            <option value="ROUTINE SALE" ${state.verdict === 'ROUTINE SALE' ? 'selected' : ''}>Routine Sale</option>
            <option value="INFLATED" ${state.verdict === 'INFLATED' ? 'selected' : ''}>Inflated</option>
          </select>
          <select id="sort-select" class="filter-select">
            <option value="discount" ${state.sort === 'discount' ? 'selected' : ''}>Sort: Biggest Discount</option>
            <option value="price-low" ${state.sort === 'price-low' ? 'selected' : ''}>Sort: Price Low to High</option>
            <option value="price-high" ${state.sort === 'price-high' ? 'selected' : ''}>Sort: Price High to Low</option>
            <option value="newest" ${state.sort === 'newest' ? 'selected' : ''}>Sort: Newest Check</option>
          </select>
        </div>
      </div>
      <div class="category-chips">
        ${categories.map(c => `<button class="chip ${state.category === c ? 'active' : ''}" data-category="${escape(c)}">${escape(c)}</button>`).join('')}
      </div>
    </div>

    <div class="results-info">
      <span id="results-count">Showing ${deals.length} verified deals</span>
      <span>Checked live at retail source</span>
    </div>

    <div id="deals-container" class="deals-grid">
      ${deals.length > 0 ? deals.map(d => dealCard(d)).join('') : `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>No deals match your filter criteria</h3>
          <p>Try broadening your search or resetting filters to see available Black Friday deals.</p>
          <button id="reset-filters" class="btn btn-primary" style="display: inline-block; width: auto; padding: 0.75rem 1.5rem;">Clear Filters</button>
        </div>
      `}
    </div>

    <div class="methodology-box">
      <h3>How DEAL SLEUTH Verifies Deals</h3>
      <ul>
        <li><strong>Live Verification:</strong> Prices are checked directly at major retailer websites and authoritative live holiday deal trackers on 27 November 2026.</li>
        <li><strong>Historical Price Audit:</strong> "Was" prices are cross-referenced against historical list prices and CamelCamelCamel/retailer street price records to filter out inflated baseline claims.</li>
        <li><strong>Honest Verdicts:</strong> Each item is rated as <em>New Low</em>, <em>Strong Deal</em>, <em>Routine Sale</em>, or <em>Inflated</em> with explicit evidence notes so you know exactly what you are getting.</li>
      </ul>
    </div>
  `;
}

export function dealDetailView(d) {
  const off = percentOff(d);
  const savings = d.was - d.price;
  return `
    <div class="detail-container">
      <a href="#/" class="back-link">&larr; Back to all deals</a>
      
      <div class="detail-header">
        <div>
          <div style="display: flex; gap: 0.75rem; align-items: center; margin-bottom: 0.75rem;">
            <span class="store-badge">${escape(d.store)}</span>
            <span class="chip" style="cursor: default;">${escape(d.category)}</span>
            <span class="discount-badge">${off}% OFF</span>
          </div>
          <h1 class="detail-title">${escape(d.title)}</h1>
          <span class="verdict-tag ${verdictClass(d.verdict)}" style="font-size: 0.9rem; padding: 0.35rem 0.75rem;">${escape(d.verdict)}: ${escape(d.verdictNote)}</span>
        </div>
      </div>

      <div class="detail-grid">
        <div class="detail-item">
          <dt>Sale Price</dt>
          <dd style="color: var(--accent); font-size: 1.5rem;">${usd(d.price)}</dd>
        </div>
        <div class="detail-item">
          <dt>Usual Price (Was)</dt>
          <dd style="text-decoration: line-through; color: var(--text-muted);">${usd(d.was)}</dd>
        </div>
        <div class="detail-item">
          <dt>Total Savings</dt>
          <dd style="color: var(--success);">${usd(savings)} (${off}% off)</dd>
        </div>
        <div class="detail-item">
          <dt>Verified Time</dt>
          <dd>${day(d.checked)}</dd>
        </div>
        <div class="detail-item">
          <dt>Source Vetted</dt>
          <dd>${escape(d.source)}</dd>
        </div>
        <div class="detail-item">
          <dt>Store Listing</dt>
          <dd><a href="${escape(d.url)}" target="_blank" rel="noopener">Open Store Page &rarr;</a></dd>
        </div>
      </div>

      <div class="price-comparison-bar">
        <h3 style="margin-bottom: 0.75rem; font-size: 1.1rem;">Price Analysis</h3>
        <p style="color: var(--text-muted); margin-bottom: 1rem;">
          This product is currently listed at <strong>${usd(d.price)}</strong> by ${escape(d.store)}, compared to its historical baseline of <strong>${usd(d.was)}</strong>. 
          Vetted via live tracking on 27 Nov 2026.
        </p>
        <div style="display: flex; gap: 1rem;">
          <a href="${escape(d.url)}" target="_blank" rel="noopener" class="btn btn-primary" style="max-width: 240px;">View Deal at ${escape(d.store)}</a>
          <a href="#/" class="btn btn-secondary" style="max-width: 180px;">Back to Grid</a>
        </div>
      </div>

      <div class="methodology-box">
        <h3>Verification Note</h3>
        <p style="color: var(--text-muted);">
          DEAL SLEUTH independently reviews deal claims to protect shoppers from fake discounts and inflated list prices. 
          If you spot a price discrepancy, please verify directly on the retailer product page before purchase.
        </p>
      </div>
    </div>
  `;
}

export function missingView() {
  return `
    <div class="empty-state">
      <h3>Deal Not Found</h3>
      <p>The deal you are looking for does not exist or has been removed from the active tracker.</p>
      <a href="#/" class="btn btn-primary" style="display: inline-block; width: auto; padding: 0.75rem 1.5rem;">Return to Deal Grid</a>
    </div>
  `;
}
