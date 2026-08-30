/**
 * MB EXIM JEWELLERY — MAIN THEME JAVASCRIPT & QUICK ADD CONTROLLER
 * Handles Quick Add, product card interactions, and coordinates with Cart Drawer API.
 */

(function () {
  'use strict';

  // Ensure window.Cart and window.MBCart are synchronized
  window.Cart = window.Cart || window.MBCart || {};

  const QuickAddController = {
    init() {
      document.addEventListener('click', (e) => this.handleQuickAddClick(e));
    },

    /**
     * Handles Quick Add button clicks from product cards, collections, and quick view
     */
    async handleQuickAddClick(e) {
      const btn = e.target.closest('.js-quick-add-btn');
      if (!btn) return;

      // Prevent default action if button is inside a form or anchor
      e.preventDefault();

      const variantId = btn.dataset.variantId;
      if (!variantId) {
        console.warn('Quick Add: No variant ID found on element', btn);
        return;
      }

      // Check if button is already processing
      if (btn.classList.contains('is-loading') || btn.disabled) return;

      btn.disabled = true;
      btn.classList.add('is-loading');
      const originalContent = btn.innerHTML;
      btn.textContent = window.MB_EXIM?.strings?.addingToCart || 'Adding...';

      try {
        const cartAddUrl = window.MB_EXIM?.routes?.cart_add_url || '/cart/add.js';

        // 1. Add item to cart via Shopify Cart API
        const response = await fetch(cartAddUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: JSON.stringify({
            id: variantId,
            quantity: 1
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.description || 'Unable to add item to bag');
        }

        // 2. Refresh & Render Cart Drawer
        const cart = window.Cart || window.MBCart;
        if (cart) {
          if (typeof cart.renderDrawer === 'function') {
            await cart.renderDrawer();
          } else if (typeof cart.refreshCart === 'function') {
            await cart.refreshCart();
          }

          // 3. Open Cart Drawer
          if (typeof cart.openDrawer === 'function') {
            cart.openDrawer();
          } else if (typeof cart.open === 'function') {
            cart.open();
          }
        }

        // 4. Show Feedback Toast
        if (window.MB && typeof MB.showToast === 'function') {
          MB.showToast(window.MB_EXIM?.strings?.addedToCart || 'Piece added to your Jewellery Box', 'success');
        }
      } catch (error) {
        console.error('Quick Add Execution Error:', error);
        if (window.MB && typeof MB.showToast === 'function') {
          MB.showToast(error.message || 'Error adding piece to bag', 'error');
        }
      } finally {
        btn.disabled = false;
        btn.classList.remove('is-loading');
        btn.innerHTML = originalContent;
      }
    }
  };

  // Initialize on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => QuickAddController.init());
  } else {
    QuickAddController.init();
  }

  // Expose globally
  window.QuickAdd = QuickAddController;
})();
