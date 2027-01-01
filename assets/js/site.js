(function () {
  'use strict';
  var header = document.querySelector('.site-header');
  var navToggle = document.querySelector('.nav-toggle');
  var primaryNav = document.getElementById('primary-nav');

  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', function () {
      var open = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    primaryNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth <= 1080) {
          primaryNav.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        }
      });
    });
  }

  document.querySelectorAll('.menu-button').forEach(function (button) {
    button.addEventListener('click', function (event) {
      event.preventDefault();
      var submenu = button.parentElement.querySelector('.submenu');
      if (!submenu) return;
      var willOpen = !submenu.classList.contains('is-open');
      submenu.classList.toggle('is-open', willOpen);
      button.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
  });

  document.addEventListener('click', function (event) {
    if (!event.target.closest('.has-menu')) {
      document.querySelectorAll('.submenu.is-open').forEach(function (menu) {
        menu.classList.remove('is-open');
        var btn = menu.parentElement.querySelector('.menu-button');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }
  });

  document.querySelectorAll('.acc-trigger').forEach(function (button) {
    button.addEventListener('click', function () {
      var panel = document.getElementById(button.getAttribute('aria-controls'));
      var open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (panel) panel.classList.toggle('is-open', !open);
      var symbol = button.querySelector('span');
      if (symbol) symbol.textContent = open ? '+' : '−';
    });
  });

  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('contact-status');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var data = new FormData(form);
      var name = (data.get('name') || '').toString().trim();
      var email = (data.get('email') || '').toString().trim();
      var phone = (data.get('phone') || '').toString().trim();
      var subject = (data.get('subject') || 'Website enquiry').toString();
      var message = (data.get('message') || '').toString().trim();
      var body = 'Name: ' + name + '\nEmail: ' + email + '\nPhone: ' + phone + '\nSubject: ' + subject + '\n\n' + message;
      var mailto = 'mailto:support@miamicrofinancebank.com?cc=info@miamicrofinancebank.com&subject=' + encodeURIComponent(subject + ' — ' + name) + '&body=' + encodeURIComponent(body);
      status.className = 'form-status is-visible is-success';
      status.textContent = 'Thank you, ' + name + '. Your email application is opening with your enquiry addressed to our support team. Please press Send in your email app to deliver it. You can also call +234 (0) 704 781 1111.';
      window.location.href = mailto;
    });
  }
})();
