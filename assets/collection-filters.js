/**
 * MB EXIM JEWELLERY — COLLECTION FILTERS & SORTING
 * Dynamic AJAX facet filtering without page jumps.
 */

(function () {
  'use strict';

  function initCollectionFilters() {
    const filterDrawer = document.getElementById('FilterDrawer');
    const backdrop = document.getElementById('DrawerBackdrop');
    const openBtn = document.querySelector('.js-filter-drawer-open');
    const closeBtn = document.querySelector('.js-filter-drawer-close');

    if (openBtn && filterDrawer) {
      openBtn.addEventListener('click', () => {
        filterDrawer.classList.add('is-open');
        filterDrawer.setAttribute('aria-hidden', 'false');
        if (backdrop) backdrop.classList.add('is-active');
        document.body.classList.add('drawer-open');
      });
    }

    if (closeBtn && filterDrawer) {
      closeBtn.addEventListener('click', () => {
        filterDrawer.classList.remove('is-open');
        filterDrawer.setAttribute('aria-hidden', 'true');
        if (backdrop) backdrop.classList.remove('is-active');
        document.body.classList.remove('drawer-open');
      });
    }

    // Sort By Change
    const sortSelect = document.querySelector('.js-sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        const url = new URL(window.location.href);
        url.searchParams.set('sort_by', this.value);
        window.location.href = url.toString();
      });
    }

    // Facet Checkboxes Change
    const facetForm = document.getElementById('FacetFiltersForm');
    if (facetForm) {
      facetForm.addEventListener('change', () => {
        const formData = new FormData(facetForm);
        const searchParams = new URLSearchParams(formData);
        const currentUrl = new URL(window.location.href);

        // Retain sort_by if present
        const currentSort = currentUrl.searchParams.get('sort_by');
        if (currentSort) {
          searchParams.set('sort_by', currentSort);
        }

        window.location.search = searchParams.toString();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initCollectionFilters);
})();
