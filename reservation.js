/* Reservations page frontend logic: live booking summary, validation, and WhatsApp summary handoff. */
(function () {
  'use strict';

  var form = document.getElementById('rs-form');
  if (!form) return;

  var dateInput = document.getElementById('rs-date');
  var areaInput = document.getElementById('rs-area');
  var nameInput = document.getElementById('rs-name');
  var phoneInput = document.getElementById('rs-phone');
  var notesInput = document.getElementById('rs-notes');
  var guestsHidden = document.getElementById('rs-guests');
  var timeHidden = document.getElementById('rs-time');

  var summaryCard = document.getElementById('rs-summary-card');
  var sumStatus = document.getElementById('sum-status');
  var sumRef = document.getElementById('sum-ref');
  var sumName = document.getElementById('sum-name');
  var sumGuests = document.getElementById('sum-guests');
  var sumDate = document.getElementById('sum-date');
  var sumTime = document.getElementById('sum-time');
  var sumArea = document.getElementById('sum-area');
  var sumPhone = document.getElementById('sum-phone');
  var sumNoteWrap = document.getElementById('sum-note-wrap');
  var sumNotes = document.getElementById('sum-notes');
  var sumActions = document.getElementById('sum-actions');
  var sumWaLink = document.getElementById('sum-wa-link');
  var sumEditBtn = document.getElementById('sum-edit-btn');
  var live = document.getElementById('rs-live');

  /* Set today as minimum & default date */
  var today = new Date();
  var yyyy = today.getFullYear();
  var mm = String(today.getMonth() + 1).padStart(2, '0');
  var dd = String(today.getDate()).padStart(2, '0');
  var todayStr = yyyy + '-' + mm + '-' + dd;
  dateInput.min = todayStr;
  dateInput.value = todayStr;

  function formatDate(val) {
    if (!val) return 'Select a date';
    var parts = val.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString('en-NG', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function guestLabel(val) {
    if (val === '1') return '1 Guest';
    if (val === '8+') return '8+ Group';
    return val + ' Guests';
  }

  function syncSummary() {
    sumName.textContent = nameInput.value.trim() || 'Not entered yet';
    sumGuests.textContent = guestLabel(guestsHidden.value);
    sumDate.textContent = formatDate(dateInput.value);
    sumTime.textContent = timeHidden.value;
    sumArea.textContent = areaInput.value;
    sumPhone.textContent = phoneInput.value.trim() || '—';

    var noteText = notesInput.value.trim();
    if (noteText) {
      sumNotes.textContent = noteText;
      sumNoteWrap.hidden = false;
    } else {
      sumNoteWrap.hidden = true;
    }
  }

  /* Pill selection helper */
  function bindPills(selector, attr, hiddenInput) {
    var btns = Array.prototype.slice.call(document.querySelectorAll(selector));
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btns.forEach(function (b) {
          b.classList.remove('is-selected');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
        hiddenInput.value = btn.getAttribute(attr);
        resetConfirmedState();
        syncSummary();
      });
    });
  }

  bindPills('.rs-pill', 'data-guest', guestsHidden);
  bindPills('.rs-time', 'data-time', timeHidden);

  [dateInput, areaInput, nameInput, phoneInput, notesInput].forEach(function (el) {
    el.addEventListener('input', function () {
      resetConfirmedState();
      syncSummary();
    });
  });

  function resetConfirmedState() {
    if (!summaryCard.classList.contains('is-confirmed')) return;
    summaryCard.classList.remove('is-confirmed');
    sumStatus.textContent = 'Live preview';
    sumActions.hidden = true;
  }

  function makeRef() {
    return 'NB-' + Math.floor(1000 + Math.random() * 9000);
  }

  function clearErrors() {
    document.getElementById('err-date').textContent = '';
    document.getElementById('err-name').textContent = '';
    document.getElementById('err-phone').textContent = '';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearErrors();

    var valid = true;
    if (!dateInput.value) {
      document.getElementById('err-date').textContent = 'Please choose a date.';
      valid = false;
    }
    if (!nameInput.value.trim()) {
      document.getElementById('err-name').textContent = 'Please enter your name.';
      valid = false;
    }
    if (phoneInput.value.trim().length < 7) {
      document.getElementById('err-phone').textContent = 'Please enter a valid phone number.';
      valid = false;
    }

    if (!valid) {
      if (live) live.textContent = 'Please fill in the highlighted reservation fields.';
      return;
    }

    syncSummary();
    var ref = makeRef();
    sumRef.textContent = ref;
    sumStatus.textContent = 'Summary ready';
    summaryCard.classList.add('is-confirmed');
    sumActions.hidden = false;

    /* Pre-fill WhatsApp message with the exact booking summary */
    var lines = [
      'Hello NaijaBite, I would like to reserve a table:',
      'Ref: ' + ref,
      'Name: ' + nameInput.value.trim(),
      'Guests: ' + guestLabel(guestsHidden.value),
      'Date: ' + formatDate(dateInput.value),
      'Time: ' + timeHidden.value,
      'Seating: ' + areaInput.value,
      'Phone: ' + phoneInput.value.trim()
    ];
    if (notesInput.value.trim()) {
      lines.push('Notes: ' + notesInput.value.trim());
    }

    sumWaLink.href = 'https://wa.me/2347061848291?text=' + encodeURIComponent(lines.join('\n'));
    summaryCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    if (live) live.textContent = 'Booking summary ready for ' + nameInput.value.trim();
  });

  if (sumEditBtn) {
    sumEditBtn.addEventListener('click', function () {
      resetConfirmedState();
      nameInput.focus();
    });
  }

  syncSummary();
})();