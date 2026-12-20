// Shared by the static case studies and the Framer export. Keep the English
// document as the fallback even when browser language or storage is unavailable.
(() => {
  const key = 'hassan-language';
  function preferredLanguage() {
    try { return localStorage.getItem(key) === 'zh' ? 'zh' : 'en'; }
    catch { return 'en'; }
  }
  let language = preferredLanguage();
  const labels = {
    about: '关于我', projects: '作品', menu: '菜单', close: '关闭',
    'about me': '关于我', 'see also': '更多作品', 'back to homepage': '返回首页',
    'oops…': '找不到页面…', 'Main': '主导航', 'Project chapters': '项目目录',
    'Photography on Unsplash': '在 Unsplash 查看我的摄影作品',
    '2026 — Now GMGN': '2026 至今 · GMGN', '2022–2023 Sina News': '2022–2023 新浪新闻',
    'Product design': '产品设计', 'Design system': '设计系统', 'Teacher workspace': '教师工作台',
    'UI Design': '界面设计', 'Vibe Coding': 'AI 辅助编程', 'Sina News': '新浪新闻',
    '2026 — Now': '2026 至今', '2026 — Present': '2026 至今',
    'Product designer': '产品设计师', 'UI/UX Designer': 'UI/UX 设计师', 'Design System Designer': '设计系统设计师',
    'UI Designer · Intern': 'UI 设计实习生', 'Figma, AI workflows': 'Figma、AI 工作流',
    'Figma, Framer, Codex': 'Figma、Framer、Codex', Web: '网页端',
    timeframe: '项目时间', role: '我的角色', tools: '使用工具', platform: '平台',
    'in this project': '项目目录', 'back to top ↑': '回到顶部 ↑', Introduction: '项目介绍',
    'Live callouts': '实时喊单', 'Clans & markets': '战队与行情', 'Trade sharing': '交易分享',
    'GGC competition': 'GGC 赛事', 'AI asset production': 'AI 素材生产',
    Foundations: '基础规范', Components: '组件库', 'Component motion': '组件动效',
    'AI workflows': 'AI 工作流', 'Tools & guidelines': '工具与规范', 'Quality reviews': '设计走查',
    'Product collaboration': '业务协作', Onboarding: '教师入驻', 'Course creation': '课程创建',
    Scheduling: '排课管理', 'Daily operations': '日常运营',
    'GMGN Global Championship · Road to London · Win Aston Martin': 'GMGN 全球锦标赛 · 通往伦敦，赢取阿斯顿·马丁',
    'GMGN Global Championship event cover': 'GMGN 全球锦标赛活动封面',
    'MEXC desktop trading experience': 'MEXC 桌面端交易界面',
    'A student joining an online lesson from home': '学生在家参加线上课程',
    'Personal AI workflow': '我的 AI 工作流', 'Personal projects': '个人项目',
    'Previous image': '上一张', 'Next image': '下一张', 'Project artwork': '项目设计稿',
    'Zoom in': '放大', 'Zoom out': '缩小', 'Close viewer': '关闭大图'
  };
  const t = (en, zh = labels[en]) => language === 'zh' ? (zh || en) : en;

  function mountSwitch(bar, menu = null) {
    const row = menu ? menu.parentElement : bar;
    const group = bar.querySelector('.site-language') || document.createElement('div');
    if (!group.childElementCount) {
      group.className = 'site-language';
      group.setAttribute('role', 'group');
      group.innerHTML = `
        <button type="button" data-lang="en" lang="en" aria-label="English">EN</button>
        <span aria-hidden="true">/</span>
        <button type="button" data-lang="zh" lang="zh-CN" aria-label="中文">中文</button>`;
      group.addEventListener('click', event => {
        event.stopPropagation();
        const button = event.target.closest('button');
        if (!button) return;
        const next = button.dataset.lang;
        try { localStorage.setItem(key, next); } catch { /* Use the in-page choice. */ }
        setLanguage(next);
      });
    }
    // Framer may keep the toolbar and replace only its links on resize.
    if (group.parentElement !== row || group.nextElementSibling !== menu) {
      row.insertBefore(group, menu);
    }
    group.setAttribute('aria-label', t('Language', '语言'));
    for (const button of group.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    }
  }

  // Preserve the original text nodes. Framer animates individual words and
  // updates the mobile menu label in place, while chapters contain number spans.
  const translations = new WeakMap();
  function translateNode(node) {
    if (node.nodeType !== Node.TEXT_NODE || !node.data.trim()) return;
    // Keep the prerendered text in sync with React until the first commit.
    if (node.parentElement.closest('[data-home-prerender] .framer-text')) return;
    let pair = translations.get(node);
    if (!pair || (node.data !== pair.en && node.data !== pair.zh)) {
      const value = node.data.trim();
      const label = value.replace(/^\d{2}\s+/, '');
      const zh = node.parentElement.dataset.zh || labels[label.replace(/\s+/g, ' ')];
      if (!zh) return;
      pair = { en: node.data, zh: node.data.replace(label, zh) };
      translations.set(node, pair);
    }
    if (node.data !== pair[language]) node.data = pair[language];
  }

  const attributes = new WeakMap();
  function translateAttribute(el, name) {
    const en = attributes.get(el) || el.getAttribute(name);
    attributes.set(el, en);
    const value = en.startsWith('Enlarge ') ? t(en, '放大查看' + t(en.slice(8))) : t(en);
    if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  }

  function translateGallery(gallery) {
    const buttons = gallery.querySelectorAll('.work-strip button');
    gallery.querySelectorAll('figure').forEach((figure, i) => {
      const caption = figure.querySelector('figcaption').textContent;
      const link = figure.querySelector('.work-image');
      link.querySelector('img').alt = caption;
      link.setAttribute('aria-label', t('Enlarge ', '放大查看') + caption);
      if (buttons[i]) {
        buttons[i].title = caption;
        buttons[i].setAttribute('aria-label', t('Show ', '查看') + caption);
      }
    });
  }

  function apply(root) {
    document.documentElement.lang = t('en', 'zh-CN');
    const bar = root.querySelector('.site-bar');
    if (bar) mountSwitch(bar);
    for (const row of root.querySelectorAll('[data-framer-name="navbar"] .framer-1ukyk27')) {
      mountSwitch(row.parentElement, row.querySelector('.framer-ic0eg3'));
    }
    const selector = [
      '[data-zh]', '.work-rule', '.work-row span', '.work-row small', '.case-page a',
      '.site-toggle', '.case-meta dd', '.case-intro h2', '.work-experience span',
      '.work-experience small', '.work-feature h2', '.framer-text'
    ].join(',');
    for (const el of root.querySelectorAll(selector)) {
      for (const node of el.childNodes) translateNode(node);
    }
    for (const el of root.querySelectorAll('nav[aria-label], .case-footer [aria-label], .case-summary .work-image, .work-gallery[aria-label], [data-prev], [data-next]')) {
      translateAttribute(el, 'aria-label');
    }
    const cover = root.querySelector('.case-summary img');
    if (cover) translateAttribute(cover, 'alt');
    for (const gallery of root.querySelectorAll('.work-gallery')) translateGallery(gallery);
    const head = root.querySelector('.case-head');
    if (head) {
      document.title = head.querySelector('h1').textContent + ' · ' + head.querySelector('p').textContent + ' — Hassan';
      document.querySelector('meta[name="description"]').content = root.querySelector('.case-intro p').textContent;
    }
  }

  function setLanguage(next) {
    if (language === next) return;
    language = next;
    apply(document.getElementById('main') || document);
    window.dispatchEvent(new Event('portfolio-language'));
  }

  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) setLanguage(preferredLanguage());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) setLanguage(preferredLanguage());
  });
  window.HassanLanguage = { labels, t, apply, translateNode };
})();
