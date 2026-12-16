/**
 * YASHWANT DIGITAL MEDIA — Master Application Controller
 * Header, Mobile Drawer, Modals, Portfolio Filters, FAQ Accordion, WhatsApp Router
 */

(function () {
  'use strict';

  const AGENCY_PHONE = '918239187927';

  // 1. STICKY HEADER SCROLL LISTENER
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (!header) return;
    if (window.scrollY > 25) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });

  // 2. MOBILE NAVIGATION DRAWER
  const mobileToggleBtn = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileNavDrawer');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');

  function openDrawer() {
    if (mobileDrawer) {
      mobileDrawer.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeDrawer() {
    if (mobileDrawer) {
      mobileDrawer.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (mobileToggleBtn) mobileToggleBtn.addEventListener('click', openDrawer);
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);

  // Close drawer on link click
  const drawerLinks = document.querySelectorAll('.mobile-nav-link, .mobile-service-sublink');
  drawerLinks.forEach(link => {
    link.addEventListener('click', closeDrawer);
  });

  // 3. CONSULTATION & INQUIRY MODAL HANDLER
  const modalOverlay = document.getElementById('consultationModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const consultationTriggers = document.querySelectorAll('.js-open-consultation-modal');

  function openConsultationModal(servicePrefill) {
    if (!modalOverlay) {
      // Fallback navigation to contact page if modal is not on this page
      const isSubDir = window.location.pathname.includes('/services/');
      const targetUrl = (isSubDir ? '../contact.html' : 'contact.html') + (servicePrefill ? '?service=' + encodeURIComponent(servicePrefill) : '');
      window.location.href = targetUrl;
      return;
    }
    if (servicePrefill) {
      const select = modalOverlay.querySelector('[name="service"]');
      if (select) select.value = servicePrefill;
    }
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeConsultationModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  consultationTriggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const service = btn.getAttribute('data-service') || '';
      openConsultationModal(service);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeConsultationModal);

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeConsultationModal();
    });
  }

  // Auto-prefill service on contact.html from query param
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const serviceParam = urlParams.get('service');
    if (serviceParam) {
      const serviceSelects = document.querySelectorAll('select[name="service"]');
      serviceSelects.forEach(select => {
        for (let i = 0; i < select.options.length; i++) {
          const opt = select.options[i];
          if (opt.value.toLowerCase() === serviceParam.toLowerCase() || opt.text.toLowerCase().includes(serviceParam.toLowerCase())) {
            select.selectedIndex = i;
            break;
          }
        }
      });
    }
  } catch (err) {
    // Ignore query param parse error
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeConsultationModal();
      closeDrawer();
      if (typeof closeCaseModal === 'function') closeCaseModal();
    }
  });

  // 4. PORTFOLIO CATEGORY FILTER
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');

  if (filterBtns.length > 0 && portfolioCards.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filterCategory = btn.getAttribute('data-filter');

        portfolioCards.forEach(card => {
          const cardCategory = card.getAttribute('data-category');
          if (filterCategory === 'all' || cardCategory === filterCategory) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // 5. CASE STUDY DETAIL MODAL
  const caseModal = document.getElementById('caseStudyModal');
  const caseModalClose = document.getElementById('caseModalClose');
  const caseTriggers = document.querySelectorAll('.js-view-case');

  const caseData = {
    'zenith-fashion': {
      title: 'Zenith Luxury Apparel — High-Converting E-Commerce Growth',
      category: 'E-commerce & Performance Ads',
      challenge: 'High cost per purchase and abandoned checkouts on an unoptimized Shopify store.',
      solution: 'Full store speed overhaul, simplified 1-page checkout, Advantage+ Meta Shopping campaigns, and automated WhatsApp cart recovery.',
      results: '5.2x Blended ROAS, 42% decrease in cost per acquisition, and 180% growth in monthly orders.'
    },
    'apex-fintech': {
      title: 'Apex Financial Advisors — B2B Lead Engine & Executive Branding',
      category: 'LinkedIn & Performance Marketing',
      challenge: 'Low organic reach and reliance on cold calling with high customer acquisition friction.',
      solution: 'Complete founder profile re-branding, weekly thought leadership pillars, Sales Navigator outreach, and targeted Meta lead generation ads.',
      results: '48 High-ticket corporate consultations generated in 90 days with ₹140 average CPL.'
    },
    'lumina-dentistry': {
      title: 'Lumina Laser Clinic — Local SEO & Google Ads Dominance',
      category: 'SEO & Google Ads',
      challenge: 'Invisible on local Google 3-Pack and spending on generic non-converting keywords.',
      solution: 'Google Business Profile optimization, localized landing pages, exact match negative keyword lists, and call-only ad extensions.',
      results: 'Top 3 rankings for 18 local high-intent keywords and 3.5x increase in qualified inbound appointments.'
    },
    'nexus-ai-saas': {
      title: 'Nexus Intelligence — Full Stack Web App & AI Marketing Engine',
      category: 'Web Development & AI Automation',
      challenge: 'Slow product iteration cycles and manual content marketing workflows.',
      solution: 'Modern responsive web application built with AI-assisted workflows, automated content pipeline, and automated social distribution.',
      results: '65% faster product deployment and 12,000+ waitlist registrations with zero paid media.'
    },
    'solis-energy': {
      title: 'Solis Renewable Tech — Brand Identity & High-Performance Ads',
      category: 'Branding & Meta Ads',
      challenge: 'Weak brand recall in a competitive clean-tech space with poor ad creative fatigue.',
      solution: 'Tech-forward visual brand guidelines, video ad creatives with dynamic hooks, and localized lead forms.',
      results: '380+ Commercial solar installation inquiries generated in 60 days.'
    },
    'urban-nest': {
      title: 'Urban Nest Living — Modern Web Architecture & Technical SEO',
      category: 'Websites & SEO',
      challenge: 'Legacy sluggish WordPress site failing Core Web Vitals on mobile devices.',
      solution: 'Re-engineered high-speed responsive website, modern schema markup, and content topic cluster hierarchy.',
      results: '98/100 Mobile Lighthouse score and 220% increase in organic organic search impressions.'
    }
  };

  function openCaseModal(caseKey) {
    if (!caseModal) return;
    const data = caseData[caseKey] || {
      title: 'Digital Growth Case Study',
      category: 'Sample Concept',
      challenge: 'Comprehensive growth challenge and business bottleneck.',
      solution: 'Custom strategic blueprint combining digital marketing, web engineering, and AI automation.',
      results: 'Measurable, verifiable business impact and sustained ROI.'
    };

    const titleEl = document.getElementById('caseModalTitle');
    const catEl = document.getElementById('caseModalCategory');
    const chalEl = document.getElementById('caseModalChallenge');
    const solEl = document.getElementById('caseModalSolution');
    const resEl = document.getElementById('caseModalResults');

    if (titleEl) titleEl.textContent = data.title;
    if (catEl) catEl.textContent = data.category;
    if (chalEl) chalEl.textContent = data.challenge;
    if (solEl) solEl.textContent = data.solution;
    if (resEl) resEl.textContent = data.results;

    caseModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeCaseModal() {
    if (!caseModal) return;
    caseModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  caseTriggers.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const caseKey = btn.getAttribute('data-case');
      openCaseModal(caseKey);
    });
  });

  if (caseModalClose) caseModalClose.addEventListener('click', closeCaseModal);
  document.querySelectorAll('.js-case-modal-cta').forEach(link => link.addEventListener('click', closeCaseModal));
  if (caseModal) {
    caseModal.addEventListener('click', (e) => {
      if (e.target === caseModal) closeCaseModal();
    });
  }

  // 6. FAQ ACCORDION ENGINE
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question-btn');
    const pane = item.querySelector('.faq-answer-pane');
    if (btn && pane) {
      btn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Close other FAQs
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
            const otherPane = otherItem.querySelector('.faq-answer-pane');
            if (otherPane) otherPane.style.maxHeight = null;
          }
        });

        // Toggle current FAQ
        if (!isActive) {
          item.classList.add('active');
          pane.style.maxHeight = pane.scrollHeight + 'px';
        } else {
          item.classList.remove('active');
          pane.style.maxHeight = null;
        }
      });
    }
  });

  // 7. CONTEXTUAL WHATSAPP CTA LINK GENERATOR
  const waButtons = document.querySelectorAll('[data-wa-topic]');
  waButtons.forEach(btn => {
    const topic = btn.getAttribute('data-wa-topic');
    let message = 'Hi Yashwant Digital Media, I want to discuss a project for my business.';

    if (topic === 'social-media') {
      message = 'Hi Yashwant Digital Media, I want to discuss Social Media Marketing and organic brand growth.';
    } else if (topic === 'meta-ads') {
      message = 'Hi Yashwant Digital Media, I want to discuss Meta Ads (Facebook & Instagram) for lead generation/sales.';
    } else if (topic === 'google-ads') {
      message = 'Hi Yashwant Digital Media, I want to discuss Google Ads & Search Performance marketing.';
    } else if (topic === 'linkedin') {
      message = 'Hi Yashwant Digital Media, I want to discuss LinkedIn B2B Marketing and personal branding.';
    } else if (topic === 'seo') {
      message = 'Hi Yashwant Digital Media, I want to discuss SEO and Google Search Ranking for my website.';
    } else if (topic === 'ecommerce') {
      message = 'Hi Yashwant Digital Media, I want to discuss E-commerce store growth (Shopify / WooCommerce).';
    } else if (topic === 'website') {
      message = 'Hi Yashwant Digital Media, I want to discuss a new Website / Web App development project.';
    } else if (topic === 'ai-automation') {
      message = 'Hi Yashwant Digital Media, I want to discuss AI workflows and business automation.';
    }

    btn.href = `https://wa.me/${AGENCY_PHONE}?text=${encodeURIComponent(message)}`;
    btn.target = '_blank';
    btn.rel = 'noopener noreferrer';
  });

  // 8. SCROLL REVEAL OBSERVER
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.glass-card, .service-card, .why-card, .portfolio-card, .process-card').forEach(el => {
      observer.observe(el);
    });
  }

  // Highlight active navigation links based on current path
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href.endsWith(currentPath) || (currentPath === 'index.html' && (href === './' || href === 'index.html' || href === '/'))) {
      link.classList.add('active');
    }
  });

})();
