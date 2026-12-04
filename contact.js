/* Contact page: live open/closed status, today's hours, and the message form (opens WhatsApp or email). */
(function () {
  'use strict';

  var NUMBER = '2347061848291';          // WhatsApp number, digits only with country code
  var EMAIL = 'Naijabite@gmail.com';

  /* ---------- Opening hours (Ado Ekiti time) ----------
     Day index: 0 = Sunday ... 6 = Saturday. [opens, closes] in 24-hour time.
     Keep this in step with the hours list in contact.html. */
  var HOURS = { 0: [10, 20], 1: [8, 22], 2: [8, 22], 3: [8, 22], 4: [8, 22], 5: [8, 22], 6: [10, 23] };
  var DAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function hourLabel(h) {
    var n = h % 12 === 0 ? 12 : h % 12;
    return n + ' ' + (h >= 12 ? 'PM' : 'AM');
  }

  /* The visitor may be in another time zone, so read the day and time in Nigeria. */
  function nowInAdoEkiti() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Lagos', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(new Date());
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      return { day: DAY_INDEX[o.weekday], minutes: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function updateStatus() {
    var chip = document.getElementById('ct-status');
    var text = document.getElementById('ct-status-text');
    var now = nowInAdoEkiti();
    var today = HOURS[now.day];
    var isOpen = now.minutes >= today[0] * 60 && now.minutes < today[1] * 60;

    if (chip && text) {
      if (isOpen) {
        text.textContent = 'Open now, until ' + hourLabel(today[1]);
      } else if (now.minutes < today[0] * 60) {
        text.textContent = 'Closed now, opens at ' + hourLabel(today[0]) + ' today';
      } else {
        text.textContent = 'Closed now, opens at ' + hourLabel(HOURS[(now.day + 1) % 7][0]) + ' tomorrow';
      }
      chip.classList.toggle('is-open', isOpen);
    }

    Array.prototype.forEach.call(document.querySelectorAll('#ct-hours li'), function (li) {
      var days = (li.getAttribute('data-days') || '').split(',');
      li.classList.toggle('is-today', days.indexOf(String(now.day)) !== -1);
    });
  }

  updateStatus();
  setInterval(updateStatus, 60000);

  /* ---------- Message form ---------- */
  var form = document.getElementById('ct-form');
  if (!form) return;

  var topicInput = document.getElementById('ct-topic');
  var nameInput = document.getElementById('ct-name');
  var phoneInput = document.getElementById('ct-phone');
  var messageInput = document.getElementById('ct-message');
  var emailBtn = document.getElementById('ct-email-btn');
  var feedback = document.getElementById('ct-msg');
  var pills = Array.prototype.slice.call(form.querySelectorAll('.ct-pill'));

  pills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      pills.forEach(function (p) {
        p.classList.remove('is-selected');
        p.setAttribute('aria-pressed', 'false');
      });
      pill.classList.add('is-selected');
      pill.setAttribute('aria-pressed', 'true');
      topicInput.value = pill.getAttribute('data-topic');
    });
  });

  function setError(input, errId, message) {
    document.getElementById(errId).textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function setFeedback(message, kind) {
    feedback.textContent = message;
    feedback.className = 'ct-msg' + (kind ? ' is-' + kind : '');
  }

  [nameInput, phoneInput, messageInput].forEach(function (el) {
    el.addEventListener('input', function () {
      el.removeAttribute('aria-invalid');
      document.getElementById('err-' + el.id).textContent = '';
      setFeedback('', '');
    });
  });

  function validate() {
    var firstBad = null;
    var name = nameInput.value.trim();
    var phone = phoneInput.value.trim();
    var message = messageInput.value.trim();

    setError(nameInput, 'err-ct-name', '');
    setError(phoneInput, 'err-ct-phone', '');
    setError(messageInput, 'err-ct-message', '');

    if (name.length < 2) {
      setError(nameInput, 'err-ct-name', 'Please enter your name.');
      firstBad = firstBad || nameInput;
    }
    if (phone && phone.replace(/\D/g, '').length < 10) {
      setError(phoneInput, 'err-ct-phone', 'Enter a full phone number, or leave it blank.');
      firstBad = firstBad || phoneInput;
    }
    if (message.length < 10) {
      setError(messageInput, 'err-ct-message', 'Please write a few words so we know how to help.');
      firstBad = firstBad || messageInput;
    }
    if (firstBad) {
      firstBad.focus();
      setFeedback('Please fix the highlighted fields.', 'error');
      return false;
    }
    return true;
  }

  function details() {
    var phone = phoneInput.value.trim();
    return {
      topic: topicInput.value,
      name: nameInput.value.trim(),
      phone: phone,
      message: messageInput.value.trim()
    };
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    var d = details();
    var lines = ['Hello NaijaBite,', '', 'Topic: ' + d.topic, 'Name: ' + d.name];
    if (d.phone) lines.push('Phone: ' + d.phone);
    lines.push('', d.message);
    window.open('https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    setFeedback('WhatsApp is opening with your message ready to send.', 'ok');
  });

  emailBtn.addEventListener('click', function () {
    if (!validate()) return;
    var d = details();
    var body = d.message + '\n\nName: ' + d.name + (d.phone ? '\nPhone: ' + d.phone : '');
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('NaijaBite: ' + d.topic) + '&body=' + encodeURIComponent(body);
    setFeedback('Your email app is opening with your message filled in.', 'ok');
  });
})();
