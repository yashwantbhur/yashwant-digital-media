/**
 * MB EXIM JEWELLERY — AJAX CART DRAWER ENGINE
 * Handles asynchronous cart additions, updates, free shipping calculation & live renders.
 */

(function () {
  'use strict';

  window.MBCart = {
    drawer: null,
    backdrop: null,

    init() {
      this.drawer = document.getElementById('CartDrawer');
      this.backdrop = document.getElementById('DrawerBackdrop');

      this.bindEvents();
      this.updateFreeShipping();
    },

    open() {
      if (!this.drawer) return;
      this.drawer.classList.add('is-open');
      this.drawer.setAttribute('aria-hidden', 'false');
      if (this.backdrop) this.backdrop.classList.add('is-active');
      document.body.classList.add('drawer-open');
    },

    close() {
      if (!this.drawer) return;
      this.drawer.classList.remove('is-open');
      this.drawer.setAttribute('aria-hidden', 'true');
      if (this.backdrop) this.backdrop.classList.remove('is-active');
      document.body.classList.remove('drawer-open');
    },

    bindEvents() {
      // Open / Close triggers
      document.querySelectorAll('.js-cart-drawer-trigger').forEach(btn => {
        btn.addEventListener('click', () => this.open());
      });

      document.querySelectorAll('.js-cart-drawer-close').forEach(btn => {
        btn.addEventListener('click', () => this.close());
      });

      // Ajax Add To Cart Form Handler
      document.addEventListener('submit', async (e) => {
        const form = e.target.closest('form[action*="/cart/add"]');
        if (!form) return;

        e.preventDefault();
        const submitBtn = form.querySelector('[type="submit"]');
        const origText = submitBtn ? submitBtn.textContent : '';

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = window.MB_EXIM?.strings?.addingToCart || 'Adding to Box...';
        }

        try {
          const formData = new FormData(form);
          const res = await fetch(window.MB_EXIM?.routes?.cart_add_url || '/cart/add.js', {
            method: 'POST',
            body: formData,
            headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' }
          });

          if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.description || 'Could not add piece to cart');
          }

          await this.refreshCart();
          this.open();
          MB.showToast(window.MB_EXIM?.strings?.addedToCart || 'Piece added to your Jewellery Box', 'success');
        } catch (err) {
          MB.showToast(err.message || 'Error adding piece to box', 'error');
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
          }
        }
      });

      // Quick Add Button Handler (Product cards, Quick view)
      document.addEventListener('click', async (e) => {
        const quickBtn = e.target.closest('.js-quick-add-btn');
        if (!quickBtn) return;

        const variantId = quickBtn.dataset.variantId;
        if (!variantId) return;

        quickBtn.disabled = true;
        const origText = quickBtn.textContent;
        quickBtn.textContent = 'Adding...';

        try {
          const res = await fetch(window.MB_EXIM?.routes?.cart_add_url || '/cart/add.js', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ id: variantId, quantity: 1 })
          });

          if (!res.ok) throw new Error('Add to cart failed');

          await this.refreshCart();
          this.open();
          MB.showToast('Added to your Jewellery Box', 'success');
        } catch (err) {
          MB.showToast('Unable to add item', 'error');
        } finally {
          quickBtn.disabled = false;
          quickBtn.textContent = origText;
        }
      });

      // Quantity Stepper in Drawer
      document.addEventListener('click', async (e) => {
        const qtyBtn = e.target.closest('.js-cart-qty-change');
        if (!qtyBtn) return;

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

        const key = removeBtn.dataset.key;
        await this.changeQuantity(key, 0);
      });
    },

    async changeQuantity(key, quantity) {
      try {
        const res = await fetch(window.MB_EXIM?.routes?.cart_change_url || '/cart/change.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ id: key, quantity: quantity })
        });

        if (!res.ok) throw new Error('Quantity update failed');
        await this.refreshCart();
      } catch (err) {
        MB.showToast('Failed to update quantity', 'error');
      }
    },

    async refreshCart() {
      try {
        const res = await fetch(window.MB_EXIM?.routes?.cart_url + '?view=drawer' || '/cart?view=drawer');
        const cartJsonRes = await fetch(window.MB_EXIM?.routes?.cart_url + '.js' || '/cart.js');
        const cartData = await cartJsonRes.json();

        // Update Badges
        document.querySelectorAll('.js-cart-count-badge').forEach(badge => {
          badge.textContent = cartData.item_count;
          badge.style.display = cartData.item_count > 0 ? 'flex' : 'none';
        });

        document.querySelectorAll('.js-cart-header-count').forEach(el => {
          el.textContent = `(${cartData.item_count})`;
        });

        // Update Subtotal
        document.querySelectorAll('.js-cart-drawer-subtotal').forEach(el => {
          el.innerHTML = MB.formatMoney(cartData.total_price);
        });

        // Toggle Drawer Footer
        const footer = document.getElementById('CartDrawerFooter');
        if (footer) {
          footer.style.display = cartData.item_count > 0 ? 'flex' : 'none';
        }

        // Re-render Cart Items Body
        const itemsContainer = document.getElementById('CartDrawerItems');
        if (itemsContainer) {
          if (cartData.item_count === 0) {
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
              html += `
                <div class="cart-item" data-line="${index + 1}" data-key="${item.key}">
                  <div class="cart-item__media">
                    ${item.image ? `<img src="${item.image}" alt="${item.title}" loading="lazy">` : ''}
                  </div>
                  <div class="cart-item__details">
                    <h3 class="cart-item__title">
                      <a href="${item.url}">${item.product_title || item.title}</a>
                    </h3>
                    ${item.variant_title && item.variant_title !== 'Default Title' ? `<span class="cart-item__variant">${item.variant_title}</span>` : ''}
                    <div class="cart-item__price">${MB.formatMoney(item.final_line_price)}</div>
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
        console.warn('Cart refresh error:', err);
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
        // First page load estimate
        currentTotal = 0;
      }

      const percent = Math.min(100, Math.round((currentTotal / threshold) * 100));
      barEl.style.width = `${percent}%`;

      if (currentTotal >= threshold && currentTotal > 0) {
        textEl.innerHTML = window.MB_EXIM?.strings?.freeShippingReached || 'Congratulations! You unlocked Free Insured Express Delivery.';
      } else {
        const remaining = threshold - currentTotal;
        textEl.innerHTML = `Add <strong>${MB.formatMoney(remaining)}</strong> more for <strong>Free Insured Delivery</strong>`;
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => window.MBCart.init());
})();
