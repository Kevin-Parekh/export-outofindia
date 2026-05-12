/**
 * Export Out Of India — EmailJS integration (frontend only)
 *
 * SETUP (EmailJS Dashboard: https://www.emailjs.com/)
 * 1. Create an Email Service (e.g. Gmail) and connect your inbox.
 * 2. Create an Email Template with these suggested variables (match `name` on inputs):
 *    {{name}}, {{time}}, {{full_name}}, {{business_name}}, {{product_category}},
 *    {{email}}, {{phone}}, {{website}}, {{message}}
 * 3. Copy your Public Key from Account → General.
 *
 * Replace the placeholders below with your real IDs (never commit real keys to public repos
 * if the repo is public; use env injection or build-time replacement for production).
 */
(function () {
  'use strict';

  // ─── EmailJS credentials — replace before going live ─────────────────────
  /** @type {string} EmailJS > Email Services > Service ID */
  var EMAILJS_SERVICE_ID = 'service_zthyhmp';

  /** @type {string} EmailJS > Email Templates > Template ID */
  var EMAILJS_TEMPLATE_ID = 'template_oj0orkb';

  /** @type {string} EmailJS > Account > API Keys > Public Key */
  var EMAILJS_PUBLIC_KEY = 'Pl9rxain9pBB45qoJ';
  // ─────────────────────────────────────────────────────────────────────────

  var form = document.getElementById('consultation-form');
  if (!form) return;

  var submitBtn = form.querySelector('[type="submit"]');
  var btnLabel = submitBtn ? submitBtn.querySelector('.btn-text') : null;
  var btnSpinner = submitBtn ? submitBtn.querySelector('.btn-spinner') : null;
  var formFields = document.getElementById('form-fields');
  var formSuccess = document.getElementById('form-success');
  var formError = document.getElementById('form-error');
  var errorText = formError ? formError.querySelector('.form-error-text') : null;

  function showError(msg) {
    if (!formError || !errorText) return;
    errorText.textContent = msg;
    formError.hidden = false;
    formError.setAttribute('aria-live', 'polite');
  }

  function hideError() {
    if (!formError) return;
    formError.hidden = true;
    errorText.textContent = '';
  }

  function setLoading(loading) {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    submitBtn.setAttribute('aria-busy', loading ? 'true' : 'false');
    if (btnLabel) btnLabel.hidden = loading;
    if (btnSpinner) btnSpinner.hidden = !loading;
  }

  function validate() {
    hideError();
    var fullName = form.querySelector('#full_name');
    var business = form.querySelector('#business_name');
    var category = form.querySelector('#product_category');
    var email = form.querySelector('#email');
    var phone = form.querySelector('#phone');
    var website = form.querySelector('#website');
    var message = form.querySelector('#message');

    if (!fullName.value.trim()) {
      showError('Please enter your full name.');
      fullName.focus();
      return false;
    }
    if (!business.value.trim()) {
      showError('Please enter your business name.');
      business.focus();
      return false;
    }
    var em = email.value.trim();
    if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
      showError('Please enter a valid email address.');
      email.focus();
      return false;
    }
    if (category.value.trim()) category.value = category.value.trim();
    if (phone.value.trim()) {
      var digits = phone.value.replace(/\D/g, '');
      if (digits.length < 8) {
        showError('Please enter a valid phone number.');
        phone.focus();
        return false;
      }
    }
    if (website && website.value.trim()) {
      var urlLike = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/[^\s]*)?$/i;
      if (!urlLike.test(website.value.trim())) {
        showError('Please enter a valid website link.');
        website.focus();
        return false;
      }
      website.value = website.value.trim();
    }
    if (message.value.trim()) message.value = message.value.trim();
    return true;
  }

  function isEmailJsConfigured() {
    return (
      EMAILJS_SERVICE_ID &&
      EMAILJS_SERVICE_ID !== 'YOUR_SERVICE_ID' &&
      EMAILJS_TEMPLATE_ID &&
      EMAILJS_TEMPLATE_ID !== 'YOUR_TEMPLATE_ID' &&
      EMAILJS_PUBLIC_KEY &&
      EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY'
    );
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideError();

    if (!validate()) return;

    if (typeof emailjs === 'undefined') {
      showError('Email service is loading. Please wait a moment and try again.');
      return;
    }

    if (!isEmailJsConfigured()) {
      showError(
        'Email is not configured yet. Add your EmailJS Service ID, Template ID, and Public Key in js/email.js.'
      );
      return;
    }

    setLoading(true);

    var fullNameVal = form.querySelector('#full_name').value.trim();
    var websiteVal = (form.querySelector('#website') && form.querySelector('#website').value.trim()) || '';
    var now = new Date();
    var templateParams = {
      name: fullNameVal,
      from_name: fullNameVal,
      reply_to: form.querySelector('#email').value.trim(),
      time: now.toLocaleString('en-IN'),
      full_name: fullNameVal,
      fullName: fullNameVal,
      business_name: form.querySelector('#business_name').value.trim(),
      businessName: form.querySelector('#business_name').value.trim(),
      product_category: form.querySelector('#product_category').value.trim(),
      productCategory: form.querySelector('#product_category').value.trim(),
      email: form.querySelector('#email').value.trim(),
      phone: form.querySelector('#phone').value.trim(),
      phone_number: form.querySelector('#phone').value.trim(),
      website: websiteVal,
      website_link: websiteVal,
      message: form.querySelector('#message').value.trim(),
      message_text: form.querySelector('#message').value.trim(),
      form_data:
        'Full Name: ' +
        fullNameVal +
        '\nBusiness Name: ' +
        form.querySelector('#business_name').value.trim() +
        '\nProduct Category: ' +
        form.querySelector('#product_category').value.trim() +
        '\nEmail: ' +
        form.querySelector('#email').value.trim() +
        '\nPhone: ' +
        form.querySelector('#phone').value.trim() +
        '\nWebsite: ' +
        websiteVal +
        '\nMessage: ' +
        form.querySelector('#message').value.trim(),
    };

    emailjs
      .send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, {
        publicKey: EMAILJS_PUBLIC_KEY,
      })
      .then(function () {
        setLoading(false);
        if (formFields) formFields.hidden = true;
        if (formSuccess) {
          formSuccess.hidden = false;
          formSuccess.focus();
        }
        form.reset();
      })
      .catch(function (err) {
        setLoading(false);
        console.error('EmailJS error:', err);
        var details = (err && (err.text || err.message)) || '';
        var hint =
          'Please verify EmailJS Service ID, Template ID, Public Key, and template variables.';
        showError(
          'Something went wrong sending your message. ' +
            hint +
            (details ? ' Error: ' + details : '')
        );
      });
  });

  // Initialise EmailJS once the SDK is present
  function tryInit() {
    if (typeof emailjs === 'undefined') return;
    if (isEmailJsConfigured()) {
      emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryInit);
  } else {
    tryInit();
  }
})();
