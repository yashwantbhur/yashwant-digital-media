/**
 * MB EXIM JEWELLERY — PREDICTIVE LIVE SEARCH CONTROLLER
 * Debounced search suggestions with products and collections previews.
 */

(function () {
  'use strict';

  function initPredictiveSearch() {
    // Create Search Modal Container if not in DOM
    let searchModal = document.getElementById('SearchModal');
    if (!searchModal) {
      searchModal = document.createElement('div');
      searchModal.id = 'SearchModal';
      searchModal.className = 'modal-dialog';
      searchModal.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: var(--z-modal);
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding: 40px 16px 20px;
        opacity: 0;
        visibility: hidden;
        transition: opacity var(--transition-normal), visibility var(--transition-normal);
      `;
      searchModal.innerHTML = `
        <div class="modal-dialog__backdrop js-search-modal-close" style="position: absolute; inset: 0; background: rgba(28, 25, 23, 0.7); backdrop-filter: blur(5px);"></div>
        <div style="position: relative; z-index: 2; width: 100%; max-width: 680px; background: var(--color-bg-primary); border-radius: var(--radius-sm); border: 1px solid var(--color-border); box-shadow: var(--shadow-modal); padding: 28px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
            <span style="font-family: var(--font-heading); font-size: 1.25rem; font-weight: 600;">Search Our Masterpieces</span>
            <button type="button" class="header-action-btn js-search-modal-close" aria-label="Close">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          <form action="/search" method="get" style="position: relative;">
            <input
              type="search"
              name="q"
              id="SearchInput"
              class="form-input js-predictive-input"
              placeholder="Search necklaces, bridal sets, bangles, kundan..."
              autocomplete="off"
              style="padding: 14px 44px 14px 18px; font-size: 1.05rem;"
            >
            <button type="submit" style="position: absolute; right: 14px; top: 50%; transform: translateY(-50%); color: var(--color-text-secondary);">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </button>
          </form>

          <!-- Popular Search Tags -->
          <div style="margin-top: 14px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 0.78rem;">
            <span style="color: var(--color-text-muted); font-weight: 500;">Trending:</span>
            <a href="/search?q=Bridal" class="badge badge--hallmark" style="text-decoration: none;">Bridal Sets</a>
            <a href="/search?q=Kundan" class="badge badge--hallmark" style="text-decoration: none;">Kundan Chokers</a>
            <a href="/search?q=Earrings" class="badge badge--hallmark" style="text-decoration: none;">Jhumkas</a>
            <a href="/search?q=Bangles" class="badge badge--hallmark" style="text-decoration: none;">Antique Bangles</a>
          </div>

          <!-- Predictive Results Container -->
          <div id="PredictiveResults" style="margin-top: 24px; max-height: 50vh; overflow-y: auto;"></div>
        </div>
      `;
      document.body.appendChild(searchModal);
    }

    const input = document.getElementById('SearchInput');
    const resultsContainer = document.getElementById('PredictiveResults');
    let debounceTimer;

    function openSearch() {
      searchModal.style.opacity = '1';
      searchModal.style.visibility = 'visible';
      document.body.classList.add('drawer-open');
      setTimeout(() => input?.focus(), 100);
    }

    function closeSearch() {
      searchModal.style.opacity = '0';
      searchModal.style.visibility = 'visible';
      setTimeout(() => { searchModal.style.visibility = 'hidden'; }, 250);
      document.body.classList.remove('drawer-open');
    }

    // Event delegation for search modal open/close
    document.addEventListener('click', (e) => {
      if (e.target.closest('.js-search-modal-open')) {
        e.preventDefault();
        openSearch();
      }
      if (e.target.closest('.js-search-modal-close')) {
        e.preventDefault();
        closeSearch();
      }
    });

    input?.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      const query = input.value.trim();

      if (query.length < 2) {
        resultsContainer.innerHTML = '';
        return;
      }

      debounceTimer = setTimeout(async () => {
        resultsContainer.innerHTML = `<div style="text-align: center; padding: 20px; font-size: 0.85rem; color: var(--color-text-muted);">Searching catalogue...</div>`;

        try {
          const res = await fetch(`/search/suggest.json?q=${encodeURIComponent(query)}&resources[type]=product,collection&resources[limit]=4`);
          const data = await res.json();
          const products = data.resources?.results?.products || [];

          if (products.length === 0) {
            resultsContainer.innerHTML = `<div style="text-align: center; padding: 20px; font-size: 0.85rem; color: var(--color-text-secondary);">No pieces found matching "${query}".</div>`;
            return;
          }

          let html = `<div style="display: flex; flex-direction: column; gap: 12px;">`;
          products.forEach(p => {
            html += `
              <a href="${p.url}" style="display: flex; align-items: center; gap: 14px; padding: 8px; border-radius: 4px; background: var(--color-bg-surface); border: 1px solid var(--color-border); text-decoration: none;">
                <img src="${p.image || ''}" alt="${p.title}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 2px;">
                <div style="flex: 1;">
                  <h4 style="font-family: var(--font-heading); font-size: 0.98rem; margin: 0; color: var(--color-text-primary);">${p.title}</h4>
                  <span style="font-size: 0.85rem; font-weight: 600; color: var(--color-accent-gold-dark);">${MB.formatMoney(p.price)}</span>
                </div>
              </a>
            `;
          });
          html += `
            <a href="/search?q=${encodeURIComponent(query)}" class="btn btn--outline btn--sm btn--full" style="text-align: center; margin-top: 8px;">
              View all results for "${query}"
            </a>
          </div>`;

          resultsContainer.innerHTML = html;
        } catch (e) {
          resultsContainer.innerHTML = '';
        }
      }, 300);
    });
  }

  document.addEventListener('DOMContentLoaded', initPredictiveSearch);
})();
