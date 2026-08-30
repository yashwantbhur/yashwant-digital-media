/**
 * MB EXIM JEWELLERY — AJAX CART DRAWER ENGINE
 * Handles asynchronous cart additions, updates, free shipping calculation & live drawer rendering.
 */

(function () {
  'use strict';

  const CartEngine = {
    drawer: null,
    backdrop: null,

    init() {
      this.drawer = document.getElementById('CartDrawer');
      this.backdrop = document.getElementById('DrawerBackdrop');

      this.bindEvents();
      this.updateFreeShipping();
    },

    /**
     * Opens the Cart Drawer
     */
    openDrawer() {
      if (!this.drawer) {
        this.drawer = document.getElementById('CartDrawer');
        this.backdrop = document.getElementById('DrawerBackdrop');
      }
      if (!this.drawer) return;

      // Close quick view modal if open to prevent stacking issues
      const qvModal = document.getElementById('QuickViewModal');
      if (qvModal && qvModal.classList.contains('is-open')) {
        qvModal.classList.remove('is-open');
        qvModal.setAttribute('aria-hidden', 'true');
      }

      this.drawer.classList.add('is-open');
      this.drawer.setAttribute('aria-hidden', 'false');
      if (this.backdrop) this.backdrop.classList.add('is-active');
      document.body.classList.add('drawer-open');
    },

    /**
     * Closes the Cart Drawer
     */
    closeDrawer() {
      if (!this.drawer) {
        this.drawer = document.getElementById('CartDrawer');
        this.backdrop = document.getElementById('DrawerBackdrop');
      }
      if (!this.drawer) return;

      this.drawer.classList.remove('is-open');
      this.drawer.setAttribute('aria-hidden', 'true');
      if (this.backdrop) this.backdrop.classList.remove('is-active');
      document.body.classList.remove('drawer-open');
    },

    // Method aliases for backward and API compatibility
    open() {
      this.openDrawer();
    },

    close() {
      this.closeDrawer();
    },

    render() {
      return this.renderDrawer();
    },

    refresh() {
      return this.renderDrawer();
    },

    refreshCart() {
      return this.renderDrawer();
    },

    /**
     * Adds an item to cart via AJAX
     */
    async add(variantId, quantity = 1) {
      const cartAddUrl = window.MB_EXIM?.routes?.cart_add_url || '/cart/add.js';
      const res = await fetch(cartAddUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({ id: variantId, quantity: quantity })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.description || 'Could not add item to cart');
      }

      const itemData = await res.json();
      await this.renderDrawer();
      this.openDrawer();
      return itemData;
    },

    /**
     * Updates item quantity in cart
     */
    async changeQuantity(key, quantity) {
      const cartChangeUrl = window.MB_EXIM?.routes?.cart_change_url || '/cart/change.js';
      try {
        const res = await fetch(cartChangeUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: JSON.stringify({ id: key, quantity: quantity })
        });

        if (!res.ok) throw new Error('Quantity update failed');
        await this.renderDrawer();
      } catch (err) {
        if (window.MB && typeof MB.showToast === 'function') {
          MB.showToast('Failed to update quantity', 'error');
        }
      }
    },

    async update(key, quantity) {
      return this.changeQuantity(key, quantity);
    },

    async remove(key) {
      return this.changeQuantity(key, 0);
    },

    /**
     * Renders / re-renders the Cart Drawer HTML and updates subtotal & badges
     */
    async renderDrawer() {
      try {
        const cartUrl = window.MB_EXIM?.routes?.cart_url || '/cart';
        const cartJsonUrl = cartUrl.endsWith('.js') ? cartUrl : `${cartUrl}.js`;

        const cartJsonRes = await fetch(cartJsonUrl, {
          headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
        });
        if (!cartJsonRes.ok) throw new Error('Cart fetch failed');
        const cartData = await cartJsonRes.json();

        // Update Header Badges
        document.querySelectorAll('.js-cart-count-badge').forEach(badge => {
          badge.textContent = cartData.item_count || 0;
          badge.style.display = (cartData.item_count > 0) ? 'flex' : 'none';
        });

        document.querySelectorAll('.js-cart-header-count').forEach(el => {
          el.textContent = `(${cartData.item_count || 0})`;
        });

        // Update Subtotal
        document.querySelectorAll('.js-cart-drawer-subtotal').forEach(el => {
          el.innerHTML = window.MB && typeof MB.formatMoney === 'function'
            ? MB.formatMoney(cartData.total_price)
            : `₹${((cartData.total_price || 0) / 100).toLocaleString('en-IN')}`;
        });

        // Toggle Drawer Footer visibility
        const footer = document.getElementById('CartDrawerFooter');
        if (footer) {
          footer.style.display = (cartData.item_count > 0) ? 'flex' : 'none';
        }

        // Re-render Cart Items Body
        const itemsContainer = document.getElementById('CartDrawerItems');
        if (itemsContainer) {
          if (!cartData.items || cartData.items.length === 0) {
            itemsContainer.innerHTML = `
              <div class="cart-empty">
                <div class="cart-empty__icon" style="width: 56px; height: 56px; color: var(--color-accent-gold-dark);">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 12L2 9l4-6z"></path><path d="M2 9h20"></path><path d="M10 3v6l-4 12"></path><path d="M14 3v6l4 12"></path></svg>
                </div>
                <h3 style="font-family: var(--font-heading); font-size: 1.35rem; margin-bottom: 4px;">Your Jewellery Box is Waiting</h3>
                <p style="font-size: 0.85rem; color: var(--color-text-secondary); max-width: 280px; margin-bottom: 16px;">
                  Discover our signature handcrafted necklaces, rings, bangles, and bridal collections.
                </p>
                <a href="${window.MB_EXIM?.routes?.root_url || '/'}collections/all" class="btn btn--primary btn--sm js-cart-drawer-close">
                  Explore Collections
                </a>
              </div>
            `;
          } else {
            let html = '';
            cartData.items.forEach((item, index) => {
              const formattedPrice = window.MB && typeof MB.formatMoney === 'function'
                ? MB.formatMoney(item.final_line_price)
                : `₹${((item.final_line_price || 0) / 100).toLocaleString('en-IN')}`;

              html += `
                <div class="cart-item" data-line="${index + 1}" data-key="${item.key}">
                  <div class="cart-item__media">
                    ${item.image ? `<img src="${item.image}" alt="${item.title}" loading="lazy">` : ''}
                  </div>
                  <div class="cart-item__details">
                    <h3 class="cart-item__title">
                      <a href="${item.url || '#'}">${item.product_title || item.title}</a>
                    </h3>
                    ${item.variant_title && item.variant_title !== 'Default Title' ? `<span class="cart-item__variant">${item.variant_title}</span>` : ''}
                    <div class="cart-item__price">${formattedPrice}</div>
                    <div class="quantity-stepper" style="margin-top: 6px;">
                      <button type="button" class="quantity-btn js-cart-qty-change" data-action="minus" data-key="${item.key}" data-current-qty="${item.quantity}">-</button>
                      <span class="quantity-input" style="display: flex; align-items: center; justify-content: center;">${item.quantity}</span>
                      <button type="button" class="quantity-btn js-cart-qty-change" data-action="plus" data-key="${item.key}" data-current-qty="${item.quantity}">+</button>
                    </div>
                  </div>
                  <button type="button" class="cart-item__remove js-cart-item-remove" data-key="${item.key}" aria-label="Remove item">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                </div>
              `;
            });
            itemsContainer.innerHTML = html;
          }
        }

        this.updateFreeShipping(cartData.total_price);
      } catch (err) {
        console.warn('Cart renderDrawer notice:', err.message);
      }
    },

    updateFreeShipping(totalPrice) {
      const container = document.querySelector('.js-free-shipping-container');
      const textEl = document.querySelector('.js-free-shipping-text');
      const barEl = document.querySelector('.js-free-shipping-bar');

      if (!container || !textEl || !barEl) return;

      const threshold = window.MB_EXIM?.free_shipping_threshold || 299900;
      let currentTotal = totalPrice;

      if (currentTotal === undefined) {
        currentTotal = 0;
      }

      const percent = Math.min(100, Math.round((currentTotal / threshold) * 100));
      barEl.style.width = `${percent}%`;

      if (currentTotal >= threshold && currentTotal > 0) {
        textEl.innerHTML = window.MB_EXIM?.strings?.freeShippingReached || 'Congratulations! You unlocked Free Insured Express Delivery.';
      } else {
        const remaining = threshold - currentTotal;
        const formattedRemaining = window.MB && typeof MB.formatMoney === 'function'
          ? MB.formatMoney(remaining)
          : `₹${(remaining / 100).toLocaleString('en-IN')}`;
        textEl.innerHTML = `Add <strong>${formattedRemaining}</strong> more for <strong>Free Insured Delivery</strong>`;
      }
    },

    bindEvents() {
      // Open / Close triggers
      document.querySelectorAll('.js-cart-drawer-trigger').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          this.openDrawer();
        });
      });

      document.querySelectorAll('.js-cart-drawer-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          this.closeDrawer();
        });
      });

      // Standard Form Add-To-Cart Handler
      document.addEventListener('submit', async (e) => {
        const form = e.target.closest('form[action*="/cart/add"]');
        if (!form) return;

        e.preventDefault();
        const submitBtn = form.querySelector('[type="submit"], .js-add-to-cart-btn');
        const origText = submitBtn ? submitBtn.textContent : '';

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = window.MB_EXIM?.strings?.addingToCart || 'Adding to Box...';
        }

        try {
          const formData = new FormData(form);
          const cartAddUrl = window.MB_EXIM?.routes?.cart_add_url || '/cart/add.js';
          const res = await fetch(cartAddUrl, {
            method: 'POST',
            body: formData,
            headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' }
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.description || 'Could not add piece to cart');
          }

          await this.renderDrawer();
          this.openDrawer();
          if (window.MB && typeof MB.showToast === 'function') {
            MB.showToast(window.MB_EXIM?.strings?.addedToCart || 'Piece added to your Jewellery Box', 'success');
          }
        } catch (err) {
          if (window.MB && typeof MB.showToast === 'function') {
            MB.showToast(err.message || 'Error adding piece to box', 'error');
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
          }
        }
      });

      // Quick Add Button Handler
      document.addEventListener('click', async (e) => {
        const quickBtn = e.target.closest('.js-quick-add-btn');
        if (!quickBtn) return;

        e.preventDefault();
        const variantId = quickBtn.dataset.variantId;
        if (!variantId) return;

        quickBtn.disabled = true;
        const origText = quickBtn.textContent;
        quickBtn.textContent = window.MB_EXIM?.strings?.addingToCart || 'Adding...';

        try {
          const cartAddUrl = window.MB_EXIM?.routes?.cart_add_url || '/cart/add.js';
          const res = await fetch(cartAddUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            body: JSON.stringify({ id: variantId, quantity: 1 })
          });

          if (!res.ok) throw new Error('Add to cart failed');

          await this.renderDrawer();
          this.openDrawer();
          if (window.MB && typeof MB.showToast === 'function') {
            MB.showToast('Added to your Jewellery Box', 'success');
          }
        } catch (err) {
          if (window.MB && typeof MB.showToast === 'function') {
            MB.showToast('Unable to add item', 'error');
          }
        } finally {
          quickBtn.disabled = false;
          quickBtn.textContent = origText;
        }
      });

      // Quantity Stepper in Drawer
      document.addEventListener('click', async (e) => {
        const qtyBtn = e.target.closest('.js-cart-qty-change');
        if (!qtyBtn) return;

        e.preventDefault();
        const key = qtyBtn.dataset.key;
        const currentQty = parseInt(qtyBtn.dataset.currentQty, 10);
        const action = qtyBtn.dataset.action;
        const newQty = action === 'plus' ? currentQty + 1 : currentQty - 1;

        await this.changeQuantity(key, newQty);
      });

      // Remove item in Drawer
      document.addEventListener('click', async (e) => {
        const removeBtn = e.target.closest('.js-cart-item-remove');
        if (!removeBtn) return;

        e.preventDefault();
        const key = removeBtn.dataset.key;
        await this.changeQuantity(key, 0);
      });
    }
  };

  // Expose both window.MBCart and window.Cart for universal theme compatibility
  window.MBCart = CartEngine;
  window.Cart = CartEngine;

  document.addEventListener('DOMContentLoaded', () => window.MBCart.init());
})();
