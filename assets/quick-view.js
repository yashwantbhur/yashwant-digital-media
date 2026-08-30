/**
 * MB EXIM JEWELLERY — LIGHTWEIGHT QUICK VIEW CONTROLLER
 * Fetches product JSON and renders clean preview dialog.
 */

(function () {
  'use strict';

  function initQuickView() {
    const modal = document.getElementById('QuickViewModal');
    const content = document.getElementById('QuickViewContent');
    const backdrop = document.getElementById('DrawerBackdrop');

    if (!modal || !content) return;

    function openModal() {
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      if (backdrop) backdrop.classList.add('is-active');
      document.body.classList.add('drawer-open');
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      if (backdrop) backdrop.classList.remove('is-active');
      document.body.classList.remove('drawer-open');
    }

    document.querySelectorAll('.js-quick-view-close').forEach(btn => {
      btn.addEventListener('click', closeModal);
    });

    document.addEventListener('click', async (e) => {
      const trigger = e.target.closest('.js-quick-view-trigger');
      if (!trigger) return;

      const handle = trigger.dataset.productHandle;
      if (!handle) return;

      content.innerHTML = `<div style="text-align: center; padding: 48px 0; color: var(--color-text-muted);">Loading piece details...</div>`;
      openModal();

      try {
        const res = await fetch(`${window.MB_EXIM?.routes?.root_url || '/'}products/${handle}.js`);
        if (!res.ok) throw new Error('Product fetch failed');
        const product = await res.json();

        const featuredImg = product.featured_image || (product.images && product.images[0]) || '';
        const priceFormatted = MB.formatMoney(product.price);
        const compareFormatted = product.compare_at_price > product.price ? MB.formatMoney(product.compare_at_price) : '';

        content.innerHTML = `
          <div style="display: grid; grid-template-columns: 1fr; gap: 24px;">
            <div style="width: 100%; border-radius: 4px; overflow: hidden; background: var(--color-bg-secondary);">
              <img src="${featuredImg}" alt="${product.title}" style="width: 100%; max-height: 380px; object-fit: cover;">
            </div>
            <div>
              <span style="font-size: 0.72rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--color-accent-gold-dark);">${product.vendor || 'MB EXIM'}</span>
              <h2 style="font-family: var(--font-heading); font-size: 1.6rem; margin: 6px 0 10px;">${product.title}</h2>
              <div style="display: flex; align-items: baseline; gap: 10px; margin-bottom: 16px;">
                <span style="font-family: var(--font-heading); font-size: 1.4rem; font-weight: 600;">${priceFormatted}</span>
                ${compareFormatted ? `<s style="font-size: 0.95rem; color: var(--color-text-muted);">${compareFormatted}</s>` : ''}
              </div>
              <div style="font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.6; margin-bottom: 20px; max-height: 120px; overflow-y: auto;">
                ${product.description ? product.description.replace(/<[^>]*>?/gm, '').substring(0, 180) + '...' : 'Handcrafted luxury Indian jewellery.'}
              </div>
              <div style="display: flex; flex-direction: column; gap: 10px;">
                <button type="button" class="btn btn--primary btn--full js-quick-add-btn" data-variant-id="${product.variants[0].id}">
                  Add to Cart &mdash; ${priceFormatted}
                </button>
                <a href="${product.url}" class="btn btn--outline btn--full" style="text-align: center;">
                  View Full Product Details
                </a>
              </div>
            </div>
          </div>
        `;
      } catch (err) {
        content.innerHTML = `<div style="text-align: center; padding: 32px; color: var(--color-error);">Unable to load product details. Please try again.</div>`;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initQuickView);
})();
