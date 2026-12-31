/* Teodor Tzvetkov - portfolio behaviour.
   Four small things: scroll reveal, image lightbox, click-to-load video, copy email.
   Everything degrades to fully readable content with JS disabled. */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Scroll reveal ----------
     The hiding styles live behind .reveal-ready, which is only added here.
     Without JS (or with reduced motion) nothing is ever hidden. */

  function initReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length || reduceMotion || !('IntersectionObserver' in window)) return;

    document.documentElement.classList.add('reveal-ready');

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Lightbox ----------
     Drawings and data tables are unreadable at grid size, so they open full
     size in a native <dialog>, which gives focus trapping and Esc for free. */

  function initLightbox() {
    var zoomables = document.querySelectorAll('.zoomable');
    if (!zoomables.length) return;

    var dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.innerHTML =
      '<button type="button" class="lightbox-close">Close</button>' +
      '<img alt="">';
    document.body.appendChild(dialog);

    var img = dialog.querySelector('img');
    var closeBtn = dialog.querySelector('.lightbox-close');

    function open(src, alt) {
      img.src = src;
      img.alt = alt || '';
      if (typeof dialog.showModal === 'function') dialog.showModal();
    }

    zoomables.forEach(function (el) {
      var target = el.tagName === 'IMG' ? el : el.querySelector('img');
      if (!target) return;

      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', 'Enlarge: ' + (target.alt || 'image'));

      function activate() {
        open(target.getAttribute('data-full') || target.src, target.alt);
      }

      el.addEventListener('click', activate);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
      });
    });

    closeBtn.addEventListener('click', function () { dialog.close(); });

    // Click on the backdrop area (not the image) closes it.
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });

    dialog.addEventListener('close', function () { img.removeAttribute('src'); });
  }

  /* ---------- Video facade ----------
     No YouTube request is made until the visitor asks for it, so the page
     stays free of third-party calls on load. */

  function initVideos() {
    document.querySelectorAll('.video-frame[data-video-id]').forEach(function (frame) {
      var id = frame.getAttribute('data-video-id');
      var title = frame.getAttribute('data-video-title') || 'Video';

      var poster = document.createElement('button');
      poster.type = 'button';
      poster.className = 'video-poster';
      poster.setAttribute('aria-label', 'Play video: ' + title);

      // Local still of the clip, so the page shows something before YouTube loads.
      var still = frame.getAttribute('data-video-poster');
      if (still) {
        var pic = document.createElement('img');
        pic.src = still;
        pic.alt = '';
        pic.loading = 'lazy';
        poster.classList.add('has-still');
        poster.appendChild(pic);
      }

      var mark = document.createElement('span');
      mark.className = 'play-mark';
      poster.appendChild(mark);

      var label = document.createElement('span');
      label.textContent = title;
      poster.appendChild(label);

      frame.appendChild(poster);

      poster.addEventListener('click', function () {
        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
        iframe.title = title;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('loading', 'lazy');
        frame.replaceChild(iframe, poster);
      });
    });
  }

  /* ---------- Copy email ----------
     Email links do nothing on a machine with no mail app, so the address can
     also be copied. The button stays hidden without JS. */

  function initCopyEmail() {
    var button = document.querySelector('[data-email]');
    if (!button) return;

    var label = button.textContent;
    var timer;
    button.hidden = false;
    button.setAttribute('aria-live', 'polite');

    function show(text) {
      button.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(function () { button.textContent = label; }, 2000);
    }

    function fallback() {
      var field = document.createElement('textarea');
      field.value = button.getAttribute('data-email');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(field);
      button.focus();
      show(ok ? 'Copied' : 'Copy failed');
    }

    button.addEventListener('click', function () {
      if (!navigator.clipboard) { fallback(); return; }
      navigator.clipboard.writeText(button.getAttribute('data-email'))
        .then(function () { show('Copied'); }, fallback);
    });
  }

  function init() {
    initReveal();
    initLightbox();
    initVideos();
    initCopyEmail();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
