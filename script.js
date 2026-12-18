(function () {
  'use strict';

  /* ---------- Menu Móvel ---------- */
  var menuToggle = document.getElementById('menu-toggle');
  var navMobile = document.getElementById('nav-mobile');

  function setMenuOpen(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    navMobile.hidden = !open;
  }

  if (menuToggle && navMobile) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    navMobile.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenuOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (
        menuToggle.getAttribute('aria-expanded') === 'true' &&
        !navMobile.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ---------- Navegação Ativa por Secção ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-desktop a'));
  var trackedSections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href').slice(1);
      return { link: link, el: document.getElementById(id) };
    })
    .filter(function (item) { return !!item.el; });

  if ('IntersectionObserver' in window && trackedSections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-active'); });
        var match = trackedSections.find(function (item) { return item.el === entry.target; });
        if (match) match.link.classList.add('is-active');
      });
    }, { rootMargin: '-25% 0px -60% 0px' });

    trackedSections.forEach(function (item) { observer.observe(item.el); });
  }

  /* ---------- Separadores e Galeria de Casos Práticos ---------- */
  function initTabGroup(tablist) {
    var buttons = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = buttons
      .map(function (b) { return document.getElementById(b.getAttribute('aria-controls')); })
      .filter(function (p) { return !!p; });

    function activate(btn, moveFocus) {
      buttons.forEach(function (b) {
        var selected = b === btn;
        b.setAttribute('aria-selected', String(selected));
        b.setAttribute('tabindex', selected ? '0' : '-1');
      });
      var targetId = btn.getAttribute('aria-controls');
      panels.forEach(function (p) {
        p.hidden = p.id !== targetId;
      });
      if (moveFocus) btn.focus();
    }

    buttons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        activate(btn, false);
      });
      btn.addEventListener('keydown', function (e) {
        var nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % buttons.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + buttons.length) % buttons.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = buttons.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          activate(buttons[nextIdx], true);
        }
      });
    });
  }

  Array.prototype.slice.call(document.querySelectorAll('[role="tablist"]')).forEach(initTabGroup);

  /* ---------- Copiar Email ---------- */
  var copyBtn = document.getElementById('copy-email');
  var copyFeedback = document.getElementById('copy-feedback');
  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener('click', function () {
      var email = 'luis@lltconsulting.pt';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          copyFeedback.textContent = 'Email copiado.';
          setTimeout(function () { copyFeedback.textContent = ''; }, 3000);
        }).catch(function () {
          copyFeedback.textContent = email;
        });
      } else {
        copyFeedback.textContent = email;
      }
    });
  }

  /* ---------- Formulário de Contacto ---------- */
  var form = document.getElementById('contact-form');
  var statusBox = document.getElementById('form-status');
  var statusText = document.getElementById('form-status-text');
  var mailtoLink = document.getElementById('mailto-link');

  function setError(inputId, errId, message) {
    var input = document.getElementById(inputId);
    var err = document.getElementById(errId);
    if (!input || !err) return;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    err.textContent = message || '';
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = document.getElementById('f-name').value.trim();
      var companyVal = document.getElementById('f-company').value.trim();
      var emailVal = document.getElementById('f-email').value.trim();
      var revVal = document.getElementById('f-revenue').value;
      var formatVal = document.getElementById('f-format').value;
      var msgVal = document.getElementById('f-message').value.trim();

      var valid = true;
      var firstInvalid = null;

      if (!nameVal) {
        setError('f-name', 'err-name', 'Indique o seu nome.');
        valid = false;
        firstInvalid = firstInvalid || document.getElementById('f-name');
      } else {
        setError('f-name', 'err-name', '');
      }

      if (!companyVal) {
        setError('f-company', 'err-company', 'Indique o nome da empresa.');
        valid = false;
        firstInvalid = firstInvalid || document.getElementById('f-company');
      } else {
        setError('f-company', 'err-company', '');
      }

      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
      if (!emailVal || !emailOk) {
        setError('f-email', 'err-email', 'Indique um email profissional válido.');
        valid = false;
        firstInvalid = firstInvalid || document.getElementById('f-email');
      } else {
        setError('f-email', 'err-email', '');
      }

      if (!valid) {
        statusBox.hidden = true;
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var subject = encodeURIComponent('LLT Consulting | Pedido de conversa inicial — ' + companyVal);
      var bodyLines = [
        'Boa tarde Luís,',
        '',
        'Gostaria de agendar uma conversa inicial de 45 minutos (' + formatVal + ').',
        '',
        'Nome: ' + nameVal,
        'Empresa: ' + companyVal,
        'Email: ' + emailVal
      ];
      if (revVal) bodyLines.push('Faturação aproximada: ' + revVal);
      if (msgVal) bodyLines.push('', 'Contexto:', msgVal);

      var body = encodeURIComponent(bodyLines.join('\n'));
      mailtoLink.href = 'mailto:luis@lltconsulting.pt?subject=' + subject + '&body=' + body;

      statusText.textContent =
        'Obrigado, ' + nameVal + '. Clique no botão abaixo para abrir o pedido preenchido no seu programa de email e enviar para luis@lltconsulting.pt.';
      statusBox.hidden = false;
    });
  }
})();
