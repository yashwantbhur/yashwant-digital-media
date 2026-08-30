/**
 * MB EXIM JEWELLERY — STICKY ADD TO CART OBSERVER
 * Displays bottom purchase bar when main Add to Cart scrolls out of viewport.
 */

(function () {
  'use strict';

  function initStickyAddToCart() {
    const stickyBar = document.getElementById('StickyAddToCart');
    const mainForm = document.getElementById('MainProductForm');

    if (!stickyBar || !mainForm) return;

    const atcBtn = mainForm.querySelector('.js-add-to-cart-btn');
    if (!atcBtn) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
          stickyBar.classList.add('is-visible');
        } else {
          stickyBar.classList.remove('is-visible');
        }
      });
    }, {
      root: null,
      threshold: 0
    });

    observer.observe(atcBtn);

    // Sticky Button Click Handler
    const stickyBtn = stickyBar.querySelector('.js-sticky-add-btn');
    if (stickyBtn) {
      stickyBtn.addEventListener('click', () => {
        atcBtn.click();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initStickyAddToCart);
})();
