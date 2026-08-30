/**
 * MB EXIM JEWELLERY — LOCALSTORAGE WISHLIST SYSTEM
 * Fast, lightweight, zero-dependency saved pieces management.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'mb_exim_jewellery_wishlist';

  window.MBWishlist = {
    getItems() {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
      } catch (e) {
        return [];
      }
    },

    saveItems(items) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        this.updateBadges();
        this.syncCardButtons();
      } catch (e) {
        console.warn('LocalStorage access denied', e);
      }
    },

    toggle(product) {
      let items = this.getItems();
      const existingIdx = items.findIndex(item => item.id == product.id || item.handle === product.handle);

      if (existingIdx > -1) {
        items.splice(existingIdx, 1);
        this.saveItems(items);
        MB.showToast('Piece removed from Saved Collection', 'info');
        return false;
      } else {
        items.push(product);
        this.saveItems(items);
        MB.showToast('Piece saved to your Wishlist', 'success');
        return true;
      }
    },

    updateBadges() {
      const items = this.getItems();
      const count = items.length;

      document.querySelectorAll('.js-wishlist-count-badge').forEach(badge => {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'flex' : 'none';
      });
    },

    syncCardButtons() {
      const items = this.getItems();
      const ids = items.map(item => String(item.id));
      const handles = items.map(item => item.handle);

      document.querySelectorAll('.js-wishlist-toggle').forEach(btn => {
        const btnId = String(btn.dataset.productId);
        const btnHandle = btn.dataset.productHandle;

        if (ids.includes(btnId) || handles.includes(btnHandle)) {
          btn.classList.add('is-active');
        } else {
          btn.classList.remove('is-active');
        }
      });
    },

    init() {
      this.updateBadges();
      this.syncCardButtons();

      // Click Event Delegation
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('.js-wishlist-toggle');
        if (!btn) return;

        const product = {
          id: btn.dataset.productId,
          handle: btn.dataset.productHandle,
          title: btn.dataset.productTitle,
          price: btn.dataset.productPrice,
          image: btn.dataset.productImage,
          url: btn.dataset.productUrl
        };

        const isSaved = this.toggle(product);
        btn.classList.toggle('is-active', isSaved);
      });

      // Render Wishlist Page if on wishlist container
      const pageGrid = document.getElementById('WishlistPageGrid');
      if (pageGrid) {
        this.renderWishlistPage(pageGrid);
      }
    },

    renderWishlistPage(container) {
      const items = this.getItems();
      const emptyState = document.getElementById('WishlistEmptyState');
      const headerActions = document.getElementById('WishlistHeaderActions');

      if (items.length === 0) {
        if (emptyState) emptyState.style.display = 'block';
        if (headerActions) headerActions.style.display = 'none';
        container.innerHTML = '';
        return;
      }

      if (emptyState) emptyState.style.display = 'none';
      if (headerActions) headerActions.style.display = 'flex';

      let html = '';
      items.forEach(item => {
        html += `
          <div class="product-card" data-product-id="${item.id}" data-product-handle="${item.handle}">
            <div class="product-card__media-wrapper product-card__media-wrapper--portrait">
              <a href="${item.url || '#'}" class="product-card__media-link">
                <img src="${item.image}" alt="${item.title}" class="product-card__image product-card__image--primary" loading="lazy">
              </a>
              <button type="button" class="product-card__wishlist-btn js-wishlist-toggle is-active" data-product-id="${item.id}" data-product-handle="${item.handle}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#C62828" stroke="#C62828" stroke-width="1.8" class="icon icon-heart"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
              </button>
            </div>
            <div class="product-card__content">
              <h3 class="product-card__title"><a href="${item.url}">${item.title}</a></h3>
              <div class="product-price">${item.price}</div>
              <div style="margin-top: 14px;">
                <a href="${item.url}" class="btn btn--primary btn--sm btn--full">View Piece</a>
              </div>
            </div>
          </div>
        `;
      });
      container.innerHTML = html;
    }
  };

  document.addEventListener('DOMContentLoaded', () => window.MBWishlist.init());
})();
