/**
 * YASHWANT DIGITAL MEDIA — Production-Ready Lead Generation Form Handler
 * Target Notification Email: yashwantbhura444555@gmail.com
 * WhatsApp Route: +91 8239187927
 * Features:
 * - Anti-spam Honeypot & Bot Velocity validation
 * - Asynchronous secure server-side POST /api/enquiry dispatch
 * - Dynamic fallback to WhatsApp direct chat on connection errors
 * - Zero client-side credential exposure
 */

(function () {
  'use strict';

  const AGENCY_PHONE = '918239187927';
  const AGENCY_EMAIL = 'yashwantbhura444555@gmail.com';
  const API_ENDPOINT = '/api/enquiry';

  function initForm(form) {
    if (!form) return;

    // Inject hidden Honeypot and Timestamp fields if not present
    let honeypot = form.querySelector('[name="_gotcha"]');
    if (!honeypot) {
      honeypot = document.createElement('input');
      honeypot.type = 'text';
      honeypot.name = '_gotcha';
      honeypot.style.display = 'none';
      honeypot.tabIndex = -1;
      honeypot.autocomplete = 'off';
      form.appendChild(honeypot);
    }

    let timestampInput = form.querySelector('[name="formTimestamp"]');
    if (!timestampInput) {
      timestampInput = document.createElement('input');
      timestampInput.type = 'hidden';
      timestampInput.name = 'formTimestamp';
      timestampInput.value = Date.now().toString();
      form.appendChild(timestampInput);
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      // Clear previous error states
      const formGroups = form.querySelectorAll('.form-group');
      formGroups.forEach(group => group.classList.remove('has-error'));
      const submitError = form.querySelector('.form-submit-error');
      if (submitError) submitError.textContent = '';

      const nameInput = form.querySelector('[name="name"]');
      const companyInput = form.querySelector('[name="company"]');
      const phoneInput = form.querySelector('[name="phone"]');
      const emailInput = form.querySelector('[name="email"]');
      const serviceInput = form.querySelector('[name="service"]');
      const budgetInput = form.querySelector('[name="budget"]');
      const messageInput = form.querySelector('[name="message"]');
      const submitBtn = form.querySelector('button[type="submit"]');

      let isValid = true;

      // 1. Validate Name
      if (!nameInput || !nameInput.value.trim() || nameInput.value.trim().length < 2) {
        showError(nameInput, 'Please enter your name (at least 2 characters)');
        isValid = false;
      }

      // 2. Validate Phone (At least 10 digits)
      const phoneClean = phoneInput ? phoneInput.value.trim().replace(/[\s\-\(\)]/g, '') : '';
      const phoneRegex = /^[+]?[0-9]{10,15}$/;
      if (!phoneInput || !phoneClean || !phoneRegex.test(phoneClean)) {
        showError(phoneInput, 'Please enter a valid 10-digit phone number');
        isValid = false;
      }

      // 3. Validate Email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailInput || !emailInput.value.trim() || !emailRegex.test(emailInput.value.trim())) {
        showError(emailInput, 'Please enter a valid email address');
        isValid = false;
      }

      // 4. Validate Service
      if (!serviceInput || !serviceInput.value) {
        showError(serviceInput, 'Please select a service');
        isValid = false;
      }

      if (!isValid) return;

      // 5. Anti-Spam Honeypot check
      if (honeypot && honeypot.value.trim() !== '') {
        console.warn('[Anti-Spam] Bot submission blocked.');
        return;
      }

      const leadData = {
        name: nameInput ? nameInput.value.trim() : '',
        company: companyInput ? companyInput.value.trim() : 'N/A',
        phone: phoneInput ? phoneInput.value.trim() : '',
        email: emailInput ? emailInput.value.trim() : '',
        service: serviceInput ? serviceInput.value : '',
        budget: budgetInput ? budgetInput.value : 'Flexible / Discussion',
        message: messageInput ? messageInput.value.trim() : '',
        submittedAt: new Date().toISOString(),
        sourceUrl: window.location.href,
        _gotcha: honeypot ? honeypot.value : '',
        formTimestamp: timestampInput ? timestampInput.value : Date.now().toString()
      };

      // Set Loading State
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.dataset.originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = `
          <svg class="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite; vertical-align: middle; margin-right: 6px;">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-opacity="0.25"></circle>
            <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" stroke-linecap="round"></path>
          </svg>
          Submitting Enquiry...
        `;
      }

      const formContainer = form.closest('.form-wrapper') || form.parentElement;
      const successContainer = formContainer.querySelector('.form-state-container');

      // WhatsApp link preparation
      const waMessage = encodeURIComponent(
        `Hi Yashwant Digital Media,\nI just submitted an enquiry on your website.\n\n*Name:* ${leadData.name}\n*Company:* ${leadData.company}\n*Phone:* ${leadData.phone}\n*Email:* ${leadData.email}\n*Service:* ${leadData.service}\n*Budget:* ${leadData.budget}\n*Notes:* ${leadData.message || 'Ready to discuss growth.'}`
      );
      const directWaUrl = `https://wa.me/${AGENCY_PHONE}?text=${waMessage}`;

      try {
        const response = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(leadData)
        });

        const result = await response.json().catch(() => ({}));

        const leadId = (result && result.leadId) ? result.leadId : ('LEAD-' + Math.random().toString(36).substring(2, 10).toUpperCase());

        if (response.ok && result.success !== false) {
          // Success State
          if (successContainer) {
            form.style.display = 'none';
            successContainer.classList.add('active');

            // Inject or update Lead Reference ID badge
            let refBadge = successContainer.querySelector('.lead-ref-badge');
            if (!refBadge) {
              refBadge = document.createElement('div');
              refBadge.className = 'lead-ref-badge';
              refBadge.style.cssText = 'display:inline-block; padding:0.35rem 0.85rem; background:rgba(0,242,254,0.08); border:1px solid rgba(0,242,254,0.3); border-radius:6px; font-family:var(--font-mono, monospace); font-size:0.85rem; color:var(--accent-cyan, #00f2fe); margin-bottom:1.25rem; font-weight:600;';
              const heading = successContainer.querySelector('h3');
              if (heading && heading.nextSibling) {
                heading.parentNode.insertBefore(refBadge, heading.nextSibling);
              } else {
                successContainer.prepend(refBadge);
              }
            }
            refBadge.textContent = `Reference ID: ${leadId}`;

            const waActionBtn = successContainer.querySelector('.success-wa-btn');
            if (waActionBtn) {
              waActionBtn.href = directWaUrl;
            }
          } else {
            alert(`Thank you! Your enquiry has been received. Reference ID: ${leadId}`);
            form.reset();
          }
        } else if (response.status === 400) {
          // The visitor can fix this: keep the form and show the server's message.
          showFormMessage(form, submitBtn, result.error || 'Please check your details and try again.');
        } else {
          throw new Error(result.error || 'Server responded with an error');
        }
      } catch (err) {
        console.warn('[LEAD SUBMISSION FALLBACK] Server error or offline mode:', err.message);

        // Fallback: the enquiry was NOT recorded, so say so and hand over to WhatsApp.
        if (successContainer) {
          form.style.display = 'none';
          successContainer.classList.add('active');

          const heading = successContainer.querySelector('h3');
          if (heading) heading.textContent = 'Almost there — please send it on WhatsApp';
          const note = successContainer.querySelector('p');
          if (note) note.textContent = 'We could not save your enquiry online right now. Tap the button below — your details are already filled in, just press send.';

          const waActionBtn = successContainer.querySelector('.success-wa-btn');
          if (waActionBtn) {
            waActionBtn.href = directWaUrl;
          }
        } else {
          window.location.href = directWaUrl;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = submitBtn.dataset.originalText || 'Send Enquiry';
        }
      }
    });
  }

  function showFormMessage(form, submitBtn, message) {
    let box = form.querySelector('.form-submit-error');
    if (!box) {
      box = document.createElement('p');
      box.className = 'form-submit-error';
      box.setAttribute('role', 'alert');
      box.style.cssText = 'color:#ff6b6b; font-size:0.9rem; margin-top:0.75rem;';
      if (submitBtn && submitBtn.parentNode) {
        submitBtn.parentNode.insertBefore(box, submitBtn.nextSibling);
      } else {
        form.appendChild(box);
      }
    }
    box.textContent = message;
  }

  function showError(inputElement, message) {
    if (!inputElement) return;
    const parentGroup = inputElement.closest('.form-group');
    if (parentGroup) {
      parentGroup.classList.add('has-error');
      const errorMsg = parentGroup.querySelector('.form-error-msg');
      if (errorMsg) {
        errorMsg.textContent = message;
      }
    }
  }

  // Initialize on all forms with class 'js-lead-form'
  function initAllForms() {
    const leadForms = document.querySelectorAll('.js-lead-form');
    leadForms.forEach(initForm);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllForms);
  } else {
    initAllForms();
  }
})();
