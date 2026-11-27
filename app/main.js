// Main application entry point for DEAL SLEUTH

import { deals } from './data.js';
import { listView, dealDetailView, missingView } from './views.js';

const app = document.getElementById('app');

let state = {
  query: '',
  category: 'All',
  store: 'All',
  minDiscount: 0,
  verdict: 'All',
  sort: 'discount'
};

function computeStats(allDeals) {
  const totalDeals = allDeals.length;
  const stores = new Set(allDeals.map(d => d.store));
  const maxDisc = Math.max(...allDeals.map(d => Math.round((1 - d.price / d.was) * 100)));
  return {
    totalDeals,
    totalStores: stores.size,
    maxDiscount: maxDisc
  };
}

function filterAndSortDeals() {
  let result = [...deals];

  // Category route override or filter
  const hash = location.hash;
  const catMatch = hash.match(/^#\/category\/([^/?]+)/);
  if (catMatch) {
    state.category = decodeURIComponent(catMatch[1]);
  }
  const storeMatch = hash.match(/^#\/store\/([^/?]+)/);
  if (storeMatch) {
    state.store = decodeURIComponent(storeMatch[1]);
  }

  // Filter by query
  if (state.query.trim() !== '') {
    const q = state.query.toLowerCase().trim();
    result = result.filter(d => 
      d.title.toLowerCase().includes(q) ||
      d.store.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q) ||
      d.source.toLowerCase().includes(q)
    );
  }

  // Filter by category
  if (state.category && state.category !== 'All') {
    result = result.filter(d => d.category.toLowerCase() === state.category.toLowerCase());
  }

  // Filter by store
  if (state.store && state.store !== 'All') {
    result = result.filter(d => d.store.toLowerCase() === state.store.toLowerCase());
  }

  // Filter by min discount
  if (state.minDiscount > 0) {
    result = result.filter(d => Math.round((1 - d.price / d.was) * 100) >= state.minDiscount);
  }

  // Filter by verdict
  if (state.verdict && state.verdict !== 'All') {
    result = result.filter(d => d.verdict.toUpperCase() === state.verdict.toUpperCase());
  }

  // Sort
  result.sort((a, b) => {
    const offA = (1 - a.price / a.was);
    const offB = (1 - b.price / b.was);
    if (state.sort === 'discount') return offB - offA;
    if (state.sort === 'price-low') return a.price - b.price;
    if (state.sort === 'price-high') return b.price - a.price;
    if (state.sort === 'newest') return new Date(b.checked) - new Date(a.checked);
    return 0;
  });

  return result;
}

function bindEvents() {
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.query = e.target.value;
      updateGridView();
    });
  }

  const storeSelect = document.getElementById('store-select');
  if (storeSelect) {
    storeSelect.addEventListener('change', (e) => {
      state.store = e.target.value;
      updateGridView();
    });
  }

  const discountSelect = document.getElementById('discount-select');
  if (discountSelect) {
    discountSelect.addEventListener('change', (e) => {
      state.minDiscount = Number(e.target.value);
      updateGridView();
    });
  }

  const verdictSelect = document.getElementById('verdict-select');
  if (verdictSelect) {
    verdictSelect.addEventListener('change', (e) => {
      state.verdict = e.target.value;
      updateGridView();
    });
  }

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      updateGridView();
    });
  }

  document.querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', (e) => {
      state.category = e.target.getAttribute('data-category');
      updateGridView();
    });
  });

  const resetBtn = document.getElementById('reset-filters');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.query = '';
      state.category = 'All';
      state.store = 'All';
      state.minDiscount = 0;
      state.verdict = 'All';
      updateGridView();
    });
  }
}

function updateGridView() {
  const filtered = filterAndSortDeals();
  const container = document.getElementById('deals-container');
  const countSpan = document.getElementById('results-count');
  
  if (container) {
    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>No deals match your filter criteria</h3>
          <p>Try broadening your search or resetting filters to see available Black Friday deals.</p>
          <button id="reset-filters" class="btn btn-primary" style="display: inline-block; width: auto; padding: 0.75rem 1.5rem;">Clear Filters</button>
        </div>
      `;
      const rb = document.getElementById('reset-filters');
      if (rb) {
        rb.addEventListener('click', () => {
          state.query = '';
          state.category = 'All';
          state.store = 'All';
          state.minDiscount = 0;
          state.verdict = 'All';
          updateGridView();
        });
      }
    } else {
      import('./views.js').then(v => {
        container.innerHTML = filtered.map(d => v.dealCard(d)).join('');
      });
    }
  }
  if (countSpan) {
    countSpan.textContent = `Showing ${filtered.length} verified deals`;
  }

  // Update active chip styling
  document.querySelectorAll('.chip').forEach(chip => {
    if (chip.getAttribute('data-category') === state.category) {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });
}

function render() {
  try {
    window.__shotReady = false;
    const hash = location.hash || '#/';
    const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);

    if (dealMatch) {
      const dealId = decodeURIComponent(dealMatch[1]);
      const found = deals.find(d => d.id === dealId);
      document.title = `${found ? found.title : 'Not Found'} | DEAL SLEUTH`;
      app.innerHTML = found ? dealDetailView(found) : missingView();
    } else {
      // Check category or store route
      const catMatch = hash.match(/^#\/category\/([^/?]+)/);
      if (catMatch) {
        state.category = decodeURIComponent(catMatch[1]);
      }
      const storeMatch = hash.match(/^#\/store\/([^/?]+)/);
      if (storeMatch) {
        state.store = decodeURIComponent(storeMatch[1]);
      }

      document.title = 'DEAL SLEUTH — Black Friday 2026';
      const filtered = filterAndSortDeals();
      const stats = computeStats(deals);
      app.innerHTML = listView(filtered, stats, state);
      bindEvents();
    }

    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  } catch (err) {
    console.error('Render error:', err);
    window.__shotError = err.message;
  }
}

window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', render);
render();
