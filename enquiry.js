/**
 * Pure validation, phone normalization, WhatsApp handoff, and gallery index utilities
 * for Star Cricket Academy. Works natively via direct file:// open, GitHub Pages,
 * static hosting, and Node's built-in test runner.
 */
(function initStarCricketEnquiry(root) {
  'use strict';

  const ACADEMY_WHATSAPP_NUMBER = '919871055575';

  /**
   * Strips whitespace, hyphens, parentheses, and optional Indian +91 / 0 prefixes.
   * Returns normalized 10-digit string if valid Indian mobile format, otherwise digits only.
   */
  function normalizeIndianPhone(rawPhone) {
    const digits = String(rawPhone || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      return digits.slice(2);
    }
    if (digits.length === 11 && digits.startsWith('0')) {
      return digits.slice(1);
    }
    return digits;
  }

  /**
   * Validates callback enquiry form input values.
   */
  function validateEnquiry(input) {
    const fullName = String(input?.fullName || '').trim();
    const normalizedPhone = normalizeIndianPhone(input?.mobileNumber || '');
    const rawAge = String(input?.age ?? '').trim();
    const numericAge = Number(rawAge);
    const preferredBatch = String(input?.preferredBatch || '').trim();
    const query = String(input?.query || '').trim();

    const errors = {};

    if (fullName.length < 2) {
      errors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      errors.mobileNumber = 'Please enter a valid 10-digit Indian mobile number.';
    }

    if (!rawAge || !Number.isInteger(numericAge) || numericAge < 4 || numericAge > 60) {
      errors.age = 'Please enter a valid age between 4 and 60.';
    }

    if (!preferredBatch) {
      errors.preferredBatch = 'Please choose a preferred training batch.';
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      sanitized: {
        fullName,
        mobileNumber: normalizedPhone,
        age: Number.isInteger(numericAge) ? numericAge : 0,
        preferredBatch,
        query,
      },
    };
  }

  /**
   * Builds a pre-filled WhatsApp Click-to-Chat URL containing the validated enquiry details.
   */
  function buildWhatsAppUrl(enquiry) {
    const lines = [
      'Hello Star Cricket Academy,',
      'I would like to enquire about cricket coaching:',
      `Name: ${enquiry.fullName}`,
      `Mobile: +91 ${enquiry.mobileNumber}`,
      `Age: ${enquiry.age} years`,
      `Preferred Batch: ${enquiry.preferredBatch}`,
    ];

    if (enquiry.query) {
      lines.push(`Query: ${enquiry.query}`);
    }

    const encoded = encodeURIComponent(lines.join('\n'));
    return `https://wa.me/${ACADEMY_WHATSAPP_NUMBER}?text=${encoded}`;
  }

  /**
   * Safely wraps a gallery index forward or backward across `total` photos.
   */
  function stepGalleryIndex(currentIndex, delta, total) {
    if (total <= 0) return 0;
    return (((currentIndex + delta) % total) + total) % total;
  }

  root.StarCricketEnquiry = {
    ACADEMY_WHATSAPP_NUMBER,
    normalizeIndianPhone,
    validateEnquiry,
    buildWhatsAppUrl,
    stepGalleryIndex,
  };
})(globalThis);
