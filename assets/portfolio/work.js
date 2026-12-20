(() => {
  const { t } = window.HassanLanguage;
  const projects = [
    ['gmgn', '2026 — Now GMGN', 'Product design', '<span class="gmgn-mark"><img src="/assets/portfolio/gmgn/logo.svg" alt="">GMGN</span>'],
    ['bizzbuzz', '2023–2026 MEXC', 'Design system', '<img src="/assets/portfolio/common/mexc.webp" alt="">'],
    ['allschool', 'Allschool', 'Teacher workspace', '<span class="school-mark">Allschool</span>'],
    ['aquaflow', '2022–2023 Sina News', 'UI Design', '<img src="/assets/portfolio/common/sina.webp" alt="">'],
    ['snackify', 'Vibe Coding', 'Momentlog', '<img src="/assets/portfolio/common/momentlog.webp" alt="">']
  ];

  function showProjects(list, current) {
    list.innerHTML = projects.filter(([id]) => id !== current).map(([id, label, title, logo]) => `
      <a class="work-row" href="/work/${id}/">
        <span class="work-thumb" aria-hidden="true">${logo}</span>
        <span><small>${label}</small>${title}</span>
        <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3">
          <path d="M4 16h22m-10-11 11 11-11 11"/>
        </svg>
      </a>`).join('');
  }

  function arrowKeys(event, move) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  function swipe(area, move) {
    let start;
    area.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    area.addEventListener('touchend', event => {
      if (!start || area.classList.contains('zoomed')) return;
      const x = event.changedTouches[0].clientX - start.clientX;
      const y = event.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.5) move(x > 0 ? -1 : 1);
    }, { passive: true });
  }

  const pad = n => String(n).padStart(2, '0');
  const previousNext = '<button type="button" data-prev aria-label="Previous image">←</button><button type="button" data-next aria-label="Next image">→</button>';
  const galleries = new WeakMap();

  function enableGalleries(scope) {
    scope.querySelectorAll('.work-gallery:not([data-ready])').forEach(gallery => {
      const figures = [...gallery.querySelectorAll('figure')];
      gallery.dataset.ready = '';
      if (figures.length < 2) return;
      gallery.dataset.multiple = '';
      const lead = figures[0].querySelector('img');
      gallery.style.setProperty('--art-ratio', lead.getAttribute('width') + ' / ' + lead.getAttribute('height'));
      gallery.insertAdjacentHTML('beforeend', `
        <div class="work-controls"><span aria-live="polite"></span>${previousNext}</div>
        <div class="work-strip"></div>`);
      const count = gallery.querySelector('.work-controls span');
      const strip = gallery.querySelector('.work-strip');
      const buttons = figures.map((figure, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        const source = figure.querySelector('img');
        const thumb = new Image();
        thumb.alt = '';
        thumb.loading = 'lazy';
        thumb.src = source.src.replace(/\.webp$/, '-sm.webp');
        button.append(thumb);
        button.addEventListener('click', () => select(i));
        strip.append(button);
        return button;
      });

      let current = 0;
      function select(index) {
        current = (index + figures.length) % figures.length;
        figures.forEach((figure, i) => {
          figure.hidden = i !== current;
          if (i === current) buttons[i].setAttribute('aria-current', 'true');
          else buttons[i].removeAttribute('aria-current');
        });
        count.textContent = pad(current + 1) + ' / ' + pad(figures.length);
      }
      function move(by) { select(current + by); }
      gallery.querySelector('[data-prev]').addEventListener('click', () => move(-1));
      gallery.querySelector('[data-next]').addEventListener('click', () => move(1));
      gallery.addEventListener('keydown', event => arrowKeys(event, by => {
        move(by);
        buttons[current].focus({ preventScroll: true });
      }));
      swipe(gallery, move);
      galleries.set(gallery, select);
      select(0);
    });
  }

  // A link to the full image also works when the native dialog is unavailable.
  function openImage(link) {
    const group = link.closest('.work-gallery');
    const links = group ? [...group.querySelectorAll('.work-image')] : [link];
    let current = links.indexOf(link);
    const viewer = document.createElement('dialog');
    viewer.className = 'work-viewer';
    viewer.setAttribute('aria-label', t('Project artwork'));
    viewer.setAttribute('data-lenis-prevent', '');
    viewer.innerHTML = `
      <div class="work-screen" tabindex="0"><img alt="" draggable="false"></div>
      <div class="work-actions">
        <output aria-live="polite"></output>
        <button type="button" data-zoom></button>
        ${links.length > 1 ? previousNext : ''}
        <button type="button" data-close autofocus aria-label="${t('Close viewer')}">×</button>
      </div>`;
    for (const button of viewer.querySelectorAll('[data-prev], [data-next]')) {
      button.setAttribute('aria-label', t(button.getAttribute('aria-label')));
    }
    document.body.append(viewer);
    const screen = viewer.querySelector('.work-screen');
    const image = screen.querySelector('img');
    const zoom = viewer.querySelector('[data-zoom]');
    function changeZoom(on, x = .5, y = .5) {
      screen.classList.toggle('zoomed', on);
      zoom.textContent = t(on ? 'Zoom out' : 'Zoom in');
      screen.scrollLeft = on ? x * image.clientWidth - screen.clientWidth / 2 : 0;
      screen.scrollTop = on ? y * image.clientHeight - screen.clientHeight / 2 : 0;
    }
    function move(by) {
      current = (current + by + links.length) % links.length;
      const selected = links[current];
      changeZoom(false);
      image.alt = selected.querySelector('img').alt;
      image.src = selected.href;
      const prefix = links.length > 1 ? pad(current + 1) + ' / ' + pad(links.length) + '　' : '';
      viewer.querySelector('output').textContent = prefix + image.alt;
    }
    image.addEventListener('click', event => {
      // Account for the letterboxing of object-fit: contain when choosing a zoom center.
      const rect = image.getBoundingClientRect();
      const scale = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
      const x = .5 + (event.clientX - rect.left - rect.width / 2) / (image.naturalWidth * scale);
      const y = .5 + (event.clientY - rect.top - rect.height / 2) / (image.naturalHeight * scale);
      changeZoom(!screen.classList.contains('zoomed'), x, y);
    });
    zoom.addEventListener('click', () => changeZoom(!screen.classList.contains('zoomed')));
    viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
    if (links.length > 1) {
      viewer.querySelector('[data-prev]').addEventListener('click', () => move(-1));
      viewer.querySelector('[data-next]').addEventListener('click', () => move(1));
      viewer.addEventListener('keydown', event => {
        if (!screen.classList.contains('zoomed')) arrowKeys(event, move);
      });
      swipe(screen, move);
    }
    viewer.addEventListener('close', () => {
      galleries.get(group)?.(current);
      viewer.remove();
      links[current].focus({ preventScroll: true });
    });
    move(0);
    viewer.showModal();
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a.work-image');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !window.HTMLDialogElement) return;
    event.preventDefault();
    openImage(link);
  });

  function enableCasePage() {
    const toggle = document.querySelector('.site-toggle');
    function setMenu(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'close' : 'menu';
      window.HassanLanguage.translateNode(toggle.firstChild);
    }
    document.addEventListener('click', event => {
      if (toggle.contains(event.target)) {
        setMenu(toggle.getAttribute('aria-expanded') !== 'true');
      } else if (toggle.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
    const header = document.querySelector('.site-bar');
    const chapters = [...document.querySelectorAll('.case-index a:not(.case-top)')];
    const sections = chapters.map(link => document.querySelector(link.hash));
    let active;
    function syncScroll() {
      const max = document.documentElement.scrollHeight - innerHeight;
      header.style.setProperty('--read', Math.min(1, Math.max(0, scrollY / (max || 1))));
      const i = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .35);
      if (active === i) return;
      chapters[active]?.removeAttribute('aria-current');
      active = i;
      chapters[i]?.setAttribute('aria-current', 'location');
    }
    addEventListener('scroll', syncScroll, { passive: true });
    addEventListener('resize', syncScroll);
    addEventListener('portfolio-language', syncScroll);
    syncScroll();
  }

  function mount(scope, current) {
    for (const list of scope.querySelectorAll('[data-work-list]:empty')) showProjects(list, current);
    enableGalleries(scope);
    window.HassanLanguage.apply(scope);
  }
  window.HassanPortfolio = { mount };
  if (document.body.classList.contains('case-page')) {
    mount(document, document.body.dataset.project);
    enableCasePage();
  }
})();
