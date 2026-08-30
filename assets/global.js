/**
 * MB EXIM JEWELLERY — GLOBAL THEME JAVASCRIPT
 * Modular, lightweight vanilla JS for luxury interaction patterns.
 */

(function () {
  'use strict';

  // Utilities
  window.MB = window.MB || {};

  MB.formatMoney = function (cents, format) {
    if (typeof cents === 'string') cents = cents.replace('.', '');
    let value = '';
    const placeholderRegex = /\{\{\s*(\w+)\s*\}\}/;
    const formatString = format || window.MB_EXIM?.money_format || '₹{{amount}}';

    function defaultOption(opt, def) {
      return typeof opt === 'undefined' ? def : opt;
    }

    function formatWithDelimiters(number, precision, thousands, decimal) {
      precision = defaultOption(precision, 2);
      thousands = defaultOption(thousands, ',');
      decimal = defaultOption(decimal, '.');

      if (isNaN(number) || number == null) return 0;

      number = (number / 100.0).toFixed(precision);
      const parts = number.split('.');
      const dollarsAmount = parts[0].replace(/(\d)(?=(\d\d\d)+(?!\d))/g, '$1' + thousands);
      const centsAmount = parts[1] ? decimal + parts[1] : '';

      return dollarsAmount + (precision > 0 ? centsAmount : '');
    }

    switch (formatString.match(placeholderRegex)?.[1]) {
      case 'amount':
        value = formatWithDelimiters(cents, 2);
        break;
      case 'amount_no_decimals':
        value = formatWithDelimiters(cents, 0);
        break;
      case 'amount_with_comma_separator':
        value = formatWithDelimiters(cents, 2, '.', ',');
        break;
      case 'amount_no_decimals_with_comma_separator':
        value = formatWithDelimiters(cents, 0, '.', ',');
        break;
      default:
        value = formatWithDelimiters(cents, 2);
    }

    return formatString.replace(placeholderRegex, value);
  };

  // Toast Notification
  MB.showToast = function (message, type = 'info') {
    let container = document.getElementById('MB-ToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'MB-ToastContainer';
      container.style.cssText = `
        position: fixed;
        bottom: 80px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 8px;
        pointer-events: none;
      `;
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast-message toast--${type}`;
    toast.style.cssText = `
      background: #1C1917;
      color: #FAF7F2;
      padding: 12px 24px;
      border-radius: 4px;
      font-size: 0.85rem;
      font-family: var(--font-body);
      box-shadow: 0 8px 24px rgba(0,0,0,0.25);
      border-left: 3px solid var(--color-accent-gold);
      opacity: 0;
      transform: translateY(12px);
      transition: all 300ms ease;
      pointer-events: auto;
    `;
    toast.innerHTML = message;
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(12px)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  };

  // Sticky Header Controller
  function initStickyHeader() {
    const header = document.getElementById('SiteHeader');
    if (!header || header.dataset.sticky !== 'true') return;

    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const currentScroll = window.pageYOffset;
      if (currentScroll > 50) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
      lastScroll = currentScroll;
    }, { passive: true });
  }

  // Mobile Drawer Navigation
  function initMobileDrawer() {
    const drawer = document.getElementById('MobileDrawer');
    const backdrop = document.getElementById('DrawerBackdrop');
    const openBtns = document.querySelectorAll('.js-mobile-menu-open');
    const closeBtns = document.querySelectorAll('.js-mobile-menu-close');

    if (!drawer) return;

    function openDrawer() {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      if (backdrop) backdrop.classList.add('is-active');
      document.body.classList.add('drawer-open');
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      if (backdrop) backdrop.classList.remove('is-active');
      document.body.classList.remove('drawer-open');
    }

    openBtns.forEach(btn => btn.addEventListener('click', openDrawer));
    closeBtns.forEach(btn => btn.addEventListener('click', closeDrawer));

    // Accordion Toggles in Mobile Menu
    document.querySelectorAll('.js-mobile-accordion-toggle').forEach(btn => {
      btn.addEventListener('click', function () {
        const sublist = this.nextElementSibling;
        if (sublist) {
          const isOpen = sublist.classList.toggle('is-open');
          const icon = this.querySelector('.icon-chevron-down');
          if (icon) {
            icon.style.transform = isOpen ? 'rotate(180deg)' : 'none';
            icon.style.transition = 'transform 200ms ease';
          }
        }
      });
    });
  }

  // Accordion Tabs Component (Product page & FAQ)
  function initAccordions() {
    document.addEventListener('click', (e) => {
      const header = e.target.closest('.js-accordion-header');
      if (!header) return;

      const parentTab = header.closest('.accordion-tab');
      if (!parentTab) return;

      const isOpen = parentTab.classList.toggle('is-open');
      header.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // Global Backdrop Click Handler (Closes any open drawer/modal)
  function initBackdrop() {
    const backdrop = document.getElementById('DrawerBackdrop');
    if (!backdrop) return;

    backdrop.addEventListener('click', () => {
      document.querySelectorAll('.is-open').forEach(el => el.classList.remove('is-open'));
      backdrop.classList.remove('is-active');
      document.body.classList.remove('drawer-open');
    });

    // Close on Escape Key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.is-open').forEach(el => el.classList.remove('is-open'));
        backdrop.classList.remove('is-active');
        document.body.classList.remove('drawer-open');
      }
    });
  }

  // DOM Content Loaded Initializer
  document.addEventListener('DOMContentLoaded', () => {
    initStickyHeader();
    initMobileDrawer();
    initAccordions();
    initBackdrop();
  });

})();
