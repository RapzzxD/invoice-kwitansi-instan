(() => {
  'use strict';

  const STORAGE_KEY = 'invoice_kwitansi_seller_profile_v1';

  const els = {
    docForm: document.getElementById('docForm'),
    toggleBtns: document.querySelectorAll('.toggle-btn'),
    sellerSaveBadge: document.getElementById('sellerSaveBadge'),

    // Inputs
    sellerName: document.getElementById('sellerName'),
    sellerContact: document.getElementById('sellerContact'),
    sellerPayment: document.getElementById('sellerPayment'),
    docNumber: document.getElementById('docNumber'),
    docDate: document.getElementById('docDate'),
    invoiceStatusField: document.getElementById('invoiceStatusField'),
    invoiceStatus: document.getElementById('invoiceStatus'),
    buyerName: document.getElementById('buyerName'),
    buyerContact: document.getElementById('buyerContact'),
    itemName: document.getElementById('itemName'),
    itemDesc: document.getElementById('itemDesc'),
    itemPrice: document.getElementById('itemPrice'),
    itemQty: document.getElementById('itemQty'),
    itemDiscount: document.getElementById('itemDiscount'),
    docNotes: document.getElementById('docNotes'),

    // Form summary
    formSubtotal: document.getElementById('formSubtotal'),
    formDiscount: document.getElementById('formDiscount'),
    formTotal: document.getElementById('formTotal'),

    // Buttons
    resetBtn: document.getElementById('resetBtn'),
    printBtn: document.getElementById('printBtn'),

    // Preview elements
    documentPaper: document.getElementById('documentPaper'),
    prevSellerName: document.getElementById('prevSellerName'),
    prevSellerContact: document.getElementById('prevSellerContact'),
    prevDocType: document.getElementById('prevDocType'),
    prevStatusWrap: document.getElementById('prevStatusWrap'),
    prevStatusBadge: document.getElementById('prevStatusBadge'),
    prevBuyerLabel: document.getElementById('prevBuyerLabel'),
    prevBuyerName: document.getElementById('prevBuyerName'),
    prevBuyerContact: document.getElementById('prevBuyerContact'),
    prevDocNumber: document.getElementById('prevDocNumber'),
    prevDocDate: document.getElementById('prevDocDate'),

    prevReceiptBox: document.getElementById('prevReceiptBox'),
    prevReceiptFrom: document.getElementById('prevReceiptFrom'),
    prevReceiptAmount: document.getElementById('prevReceiptAmount'),
    prevReceiptFor: document.getElementById('prevReceiptFor'),
    prevReceiptTerbilang: document.getElementById('prevReceiptTerbilang'),

    prevItemName: document.getElementById('prevItemName'),
    prevItemDesc: document.getElementById('prevItemDesc'),
    prevItemPrice: document.getElementById('prevItemPrice'),
    prevItemQty: document.getElementById('prevItemQty'),
    prevSubtotalCell: document.getElementById('prevSubtotalCell'),

    prevPaymentBox: document.getElementById('prevPaymentBox'),
    prevSellerPayment: document.getElementById('prevSellerPayment'),
    prevSubtotal: document.getElementById('prevSubtotal'),
    prevDiscountRow: document.getElementById('prevDiscountRow'),
    prevDiscount: document.getElementById('prevDiscount'),
    prevTotalLabel: document.getElementById('prevTotalLabel'),
    prevTotal: document.getElementById('prevTotal'),

    prevNotesBox: document.getElementById('prevNotesBox'),
    prevNotes: document.getElementById('prevNotes'),
    prevSignName: document.getElementById('prevSignName'),
  };

  let currentDocType = 'INVOICE';
  let saveBadgeTimer = null;

  // Helpers
  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function buildDocNumber(type, isoDate) {
    const prefix = type === 'KWITANSI' ? 'KWT' : 'INV';
    const compactDate = (isoDate || getTodayISO()).replace(/-/g, '');
    return `${prefix}-${compactDate}-001`;
  }

  function parseDigits(str) {
    const cleaned = String(str || '').replace(/\D/g, '');
    return cleaned ? parseInt(cleaned, 10) : 0;
  }

  function formatNumberID(num) {
    return new Intl.NumberFormat('id-ID').format(Math.max(0, num));
  }

  function formatRupiah(num) {
    return `Rp ${formatNumberID(num)}`;
  }

  function formatDateID(isoDate) {
    if (!isoDate) return '-';
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return isoDate;
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${d} ${months[m - 1]} ${y}`;
  }

  function numberToWordsID(n) {
    if (n === 0) return 'nol';
    const words = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];

    function convert(num) {
      if (num < 12) return words[num];
      if (num < 20) return `${words[num - 10]} belas`;
      if (num < 100) {
        const tens = Math.floor(num / 10);
        const rem = num % 10;
        return `${words[tens]} puluh${rem ? ' ' + convert(rem) : ''}`;
      }
      if (num < 200) return `seratus${num - 100 ? ' ' + convert(num - 100) : ''}`;
      if (num < 1000) {
        const hundreds = Math.floor(num / 100);
        const rem = num % 100;
        return `${words[hundreds]} ratus${rem ? ' ' + convert(rem) : ''}`;
      }
      if (num < 2000) return `seribu${num - 1000 ? ' ' + convert(num - 1000) : ''}`;
      if (num < 1000000) {
        const thousands = Math.floor(num / 1000);
        const rem = num % 1000;
        return `${convert(thousands)} ribu${rem ? ' ' + convert(rem) : ''}`;
      }
      if (num < 1000000000) {
        const millions = Math.floor(num / 1000000);
        const rem = num % 1000000;
        return `${convert(millions)} juta${rem ? ' ' + convert(rem) : ''}`;
      }
      if (num < 1000000000000) {
        const billions = Math.floor(num / 1000000000);
        const rem = num % 1000000000;
        return `${convert(billions)} miliar${rem ? ' ' + convert(rem) : ''}`;
      }
      return '';
    }

    const result = convert(n).trim();
    return result ? `${result.charAt(0).toUpperCase() + result.slice(1)} rupiah` : '';
  }

  // LocalStorage for Seller Profile
  function loadSellerProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (typeof data.name === 'string') els.sellerName.value = data.name;
      if (typeof data.contact === 'string') els.sellerContact.value = data.contact;
      if (typeof data.payment === 'string') els.sellerPayment.value = data.payment;
    } catch {
      // Ignore storage errors
    }
  }

  function saveSellerProfile() {
    try {
      const payload = {
        name: els.sellerName.value,
        contact: els.sellerContact.value,
        payment: els.sellerPayment.value,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      els.sellerSaveBadge.textContent = 'Tersimpan';
      clearTimeout(saveBadgeTimer);
      saveBadgeTimer = setTimeout(() => {
        els.sellerSaveBadge.textContent = 'Tersimpan otomatis';
      }, 1400);
    } catch {
      // Ignore storage errors
    }
  }

  // Currency input formatting
  function handleCurrencyInput(inputEl) {
    const digits = parseDigits(inputEl.value);
    inputEl.value = formatNumberID(digits);
    renderPreview();
  }

  // Switch document type
  function setDocType(type) {
    currentDocType = type;

    els.toggleBtns.forEach((btn) => {
      const active = btn.dataset.type === type;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    // Update doc number prefix automatically if it follows INV- or KWT-
    const currentNum = els.docNumber.value.trim();
    if (/^(INV|KWT)-/.test(currentNum)) {
      const newPrefix = type === 'KWITANSI' ? 'KWT-' : 'INV-';
      els.docNumber.value = currentNum.replace(/^(INV|KWT)-/, newPrefix);
    } else if (!currentNum) {
      els.docNumber.value = buildDocNumber(type, els.docDate.value);
    }

    els.invoiceStatusField.hidden = type === 'KWITANSI';
    renderPreview();
  }

  // Render Live Preview
  function renderPreview() {
    const isKwitansi = currentDocType === 'KWITANSI';
    els.documentPaper.classList.toggle('is-kwitansi', isKwitansi);

    // Seller
    const sellerName = els.sellerName.value.trim() || 'Nama Toko / Jasa Anda';
    const sellerContact = els.sellerContact.value.trim() || 'Kontak / WhatsApp';
    const sellerPayment = els.sellerPayment.value.trim();

    els.prevSellerName.textContent = sellerName;
    els.prevSellerContact.textContent = sellerContact;
    els.prevSignName.textContent = sellerName;

    // Document type & status
    els.prevDocType.textContent = currentDocType;
    if (isKwitansi) {
      els.prevStatusWrap.hidden = true;
      els.prevBuyerLabel.textContent = 'Diterima Dari:';
      els.prevPaymentBox.hidden = true;
      els.prevTotalLabel.textContent = 'Total Dibayar';
    } else {
      els.prevStatusWrap.hidden = false;
      els.prevBuyerLabel.textContent = 'Ditagihkan Kepada:';
      els.prevPaymentBox.hidden = false;
      els.prevTotalLabel.textContent = 'Total Tagihan';

      const status = els.invoiceStatus.value;
      els.prevStatusBadge.textContent = status;
      els.prevStatusBadge.className = 'status-badge';
      if (status === 'LUNAS') {
        els.prevStatusBadge.classList.add('paid');
      } else if (status === 'DP / SEBAGIAN') {
        els.prevStatusBadge.classList.add('partial');
      } else {
        els.prevStatusBadge.classList.add('unpaid');
      }
    }

    els.prevSellerPayment.textContent = sellerPayment || 'Belum ada info rekening / e-wallet.';

    // Document meta
    els.prevDocNumber.textContent = els.docNumber.value.trim() || buildDocNumber(currentDocType, els.docDate.value);
    els.prevDocDate.textContent = formatDateID(els.docDate.value);

    // Buyer
    const buyerName = els.buyerName.value.trim() || 'Nama / Username Pembeli';
    const buyerContact = els.buyerContact.value.trim();
    els.prevBuyerName.textContent = buyerName;
    els.prevBuyerContact.textContent = buyerContact;
    els.prevBuyerContact.hidden = !buyerContact;

    // Item & calculations
    const itemName = els.itemName.value.trim() || 'Nama Item / Jasa';
    const itemDesc = els.itemDesc.value.trim();
    const price = parseDigits(els.itemPrice.value);
    const qty = Math.max(1, parseInt(els.itemQty.value, 10) || 1);
    const rawDiscount = parseDigits(els.itemDiscount.value);

    const subtotal = price * qty;
    const discount = Math.min(rawDiscount, subtotal);
    const total = Math.max(0, subtotal - discount);

    // Form summary
    els.formSubtotal.textContent = formatRupiah(subtotal);
    els.formDiscount.textContent = `- ${formatRupiah(discount)}`;
    els.formTotal.textContent = formatRupiah(total);

    // Preview table
    els.prevItemName.textContent = itemName;
    els.prevItemDesc.textContent = itemDesc;
    els.prevItemDesc.hidden = !itemDesc;
    els.prevItemPrice.textContent = formatRupiah(price);
    els.prevItemQty.textContent = String(qty);
    els.prevSubtotalCell.textContent = formatRupiah(subtotal);

    // Preview totals
    els.prevSubtotal.textContent = formatRupiah(subtotal);
    els.prevDiscountRow.hidden = discount === 0;
    els.prevDiscount.textContent = `- ${formatRupiah(discount)}`;
    els.prevTotal.textContent = formatRupiah(total);

    // Kwitansi official receipt statement
    els.prevReceiptBox.hidden = !isKwitansi;
    if (isKwitansi) {
      els.prevReceiptFrom.textContent = buyerName;
      els.prevReceiptAmount.textContent = formatRupiah(total);
      els.prevReceiptFor.textContent = qty > 1 ? `${itemName} (${qty}x)` : itemName;
      const terbilang = numberToWordsID(total);
      els.prevReceiptTerbilang.textContent = terbilang ? `Terbilang: # ${terbilang} #` : '';
    }

    // Notes
    const notes = els.docNotes.value.trim();
    els.prevNotesBox.style.visibility = notes ? 'visible' : 'hidden';
    els.prevNotes.textContent = notes;
  }

  // Reset transaction fields (keeps saved Seller Profile)
  function resetTransactionForm() {
    const today = getTodayISO();
    els.docDate.value = today;
    els.docNumber.value = buildDocNumber(currentDocType, today);
    els.invoiceStatus.value = 'BELUM LUNAS';
    els.buyerName.value = '';
    els.buyerContact.value = '';
    els.itemName.value = '';
    els.itemDesc.value = '';
    els.itemPrice.value = '0';
    els.itemQty.value = '1';
    els.itemDiscount.value = '0';
    els.docNotes.value = 'Terima kasih atas orderannya!';
    renderPreview();
  }

  // Init
  function init() {
    loadSellerProfile();

    const today = getTodayISO();
    els.docDate.value = today;
    els.docNumber.value = buildDocNumber(currentDocType, today);
    els.docNotes.value = 'Terima kasih atas orderannya!';

    // Event listeners
    els.toggleBtns.forEach((btn) => {
      btn.addEventListener('click', () => setDocType(btn.dataset.type));
    });

    [els.sellerName, els.sellerContact, els.sellerPayment].forEach((el) => {
      el.addEventListener('input', () => {
        saveSellerProfile();
        renderPreview();
      });
    });

    [els.docNumber, els.docDate, els.invoiceStatus, els.buyerName, els.buyerContact, els.itemName, els.itemDesc, els.docNotes].forEach((el) => {
      el.addEventListener('input', renderPreview);
      el.addEventListener('change', renderPreview);
    });

    els.itemPrice.addEventListener('input', () => handleCurrencyInput(els.itemPrice));
    els.itemDiscount.addEventListener('input', () => handleCurrencyInput(els.itemDiscount));

    els.itemQty.addEventListener('input', renderPreview);
    els.itemQty.addEventListener('blur', () => {
      if (!els.itemQty.value || parseInt(els.itemQty.value, 10) < 1) {
        els.itemQty.value = '1';
        renderPreview();
      }
    });

    els.resetBtn.addEventListener('click', resetTransactionForm);
    els.printBtn.addEventListener('click', () => window.print());

    renderPreview();
  }

  init();
})();
