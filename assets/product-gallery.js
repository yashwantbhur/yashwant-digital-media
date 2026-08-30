/**
 * MB EXIM JEWELLERY — PRODUCT MEDIA & VARIANT CONTROLLER
 * Thumbnail switching, variant swatch synchronization & quantity logic.
 */

(function () {
  'use strict';

  function initProductGallery() {
    // Thumbnail Click Switching
    document.addEventListener('click', (e) => {
      const thumb = e.target.closest('.js-gallery-thumb');
      if (!thumb) return;

      const newSrc = thumb.dataset.targetSrc;
      const mainImg = document.querySelector('.js-gallery-main-img');
      if (mainImg && newSrc) {
        mainImg.src = newSrc;
        document.querySelectorAll('.js-gallery-thumb').forEach(t => t.classList.remove('is-active'));
        thumb.classList.add('is-active');
      }
    });

    // Quantity Stepper
    document.addEventListener('click', (e) => {
      const qtyBtn = e.target.closest('.js-qty-btn');
      if (!qtyBtn) return;

      const input = qtyBtn.parentElement.querySelector('.js-qty-input');
      if (!input) return;

      let currentVal = parseInt(input.value, 10) || 1;
      const action = qtyBtn.dataset.action;

      if (action === 'plus') {
        input.value = currentVal + 1;
      } else if (action === 'minus' && currentVal > 1) {
        input.value = currentVal - 1;
      }

      input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    // Swatch Selection & Variant Resolution
    document.addEventListener('click', (e) => {
      const swatchBtn = e.target.closest('.js-swatch-btn');
      if (!swatchBtn) return;

      const group = swatchBtn.closest('.swatch-group');
      if (group) {
        group.querySelectorAll('.js-swatch-btn').forEach(b => b.classList.remove('is-selected'));
        swatchBtn.classList.add('is-selected');

        const labelVal = group.querySelector('.js-swatch-selected-val');
        if (labelVal) {
          labelVal.textContent = swatchBtn.dataset.value;
        }
      }

      // Resolve matching variant from selected options
      const productSection = swatchBtn.closest('[data-product-id]');
      if (!productSection) return;

      const productId = productSection.dataset.productId;
      const jsonScript = document.getElementById(`ProductJson-${productId}`);
      if (!jsonScript) return;

      try {
        const productData = JSON.parse(jsonScript.textContent);
        const selectedOptions = Array.from(productSection.querySelectorAll('.js-swatch-btn.is-selected')).map(b => b.dataset.value);

        const matchingVariant = productData.variants.find(variant => {
          return selectedOptions.every((opt, idx) => variant.options[idx] === opt);
        });

        if (matchingVariant) {
          // Update hidden variant input
          const variantInput = productSection.querySelector('.js-variant-id-input');
          if (variantInput) variantInput.value = matchingVariant.id;

          // Update sticky buy bar button ID
          const stickyBtn = document.querySelector('.js-sticky-add-btn');
          if (stickyBtn) stickyBtn.dataset.variantId = matchingVariant.id;

          // Update price display
          const priceEl = productSection.querySelector('.js-product-price');
          if (priceEl) priceEl.innerHTML = MB.formatMoney(matchingVariant.price);

          const comparePriceEl = productSection.querySelector('.js-product-compare-price');
          if (comparePriceEl) {
            if (matchingVariant.compare_at_price > matchingVariant.price) {
              comparePriceEl.innerHTML = MB.formatMoney(matchingVariant.compare_at_price);
              comparePriceEl.style.display = 'inline';
            } else {
              comparePriceEl.style.display = 'none';
            }
          }

          // Update Add to Cart Button state
          const atcBtn = productSection.querySelector('.js-add-to-cart-btn');
          if (atcBtn) {
            if (matchingVariant.available) {
              atcBtn.removeAttribute('disabled');
              atcBtn.textContent = window.MB_EXIM?.strings?.addToCart || 'Add to Cart';
            } else {
              atcBtn.setAttribute('disabled', 'disabled');
              atcBtn.textContent = window.MB_EXIM?.strings?.soldOut || 'Sold Out';
            }
          }

          // Update Featured Image if variant has one
          if (matchingVariant.featured_image) {
            const mainImg = productSection.querySelector('.js-gallery-main-img');
            if (mainImg) mainImg.src = matchingVariant.featured_image.src;
          }
        }
      } catch (err) {
        console.warn('Variant resolution error:', err);
      }
    });

    // Copy Product Link
    document.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('.js-copy-product-link');
      if (!copyBtn) return;

      navigator.clipboard.writeText(window.location.href).then(() => {
        MB.showToast(window.MB_EXIM?.strings?.linkCopied || 'Link copied to clipboard!', 'success');
      }).catch(() => {
        MB.showToast('Failed to copy link', 'error');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', initProductGallery);
})();
