// The exported Framer bundle rebuilds the server markup on load and at breakpoints.
// Keep its hero, menu and scroll effects. Mount the local work outside its CMS list.
(() => {
  const page = document.currentScript.dataset.portfolioPage;
  const other = '[data-framer-name="other"]';
  const experience = '[data-framer-name="clients"]';
  const supplement = document.getElementById('work-supplement');
  const timeline = document.getElementById('work-experience');

  const { labels, t, translateNode } = window.HassanLanguage;
  const titles = {
    home: ['Hassan — Portfolio', 'Hassan 个人站'],
    about: ['About me — Hassan', '关于我 — Hassan'],
    projects: ['My Projects — Hassan', '我的作品 — Hassan'],
    aquaflow: ['Sina News — Hassan', '新浪新闻 — Hassan'],
    snackify: ['Momentlog — Hassan', 'Momentlog — Hassan'],
    '404': ['Page not found — Hassan', '找不到页面 — Hassan']
  };
  Object.assign(labels, {
    Designer: '设计师', Available: '可合作', "Hey, I'm Hassan": '你好，我是 Hassan',
    'Updating…………': '更新中……', '[now]': '[至今]',
    'My Projects': '我的作品', Concept: '设计理念', Time: '时间',
    'About me': '关于我', 'Design Systems & AI Workflow Designer': '设计系统与 AI 工作流设计师',
    '.ability': '.专业方向', '.experience': '.工作经验', '.location': '.所在地',
    'Product designer': '产品设计师',
    '4 years': '4 年', Shenzhen: '深圳', 'Shenzhen, China': '中国深圳',
    'UIUX Design': '界面与体验设计', 'Design System': '设计系统',
    '4 Years Experience': '4 年经验', 'Post-2000s': '00 后', 'AI Alchemist': 'AI 炼金术士',
    'Detail-Oriented': '注重细节', Photographer: '摄影爱好者', 'Pet Owner': '养宠人',
    '.work experience': '.工作经历', '.my workflow': '.我的工作流', 'Designing with AI': '用 AI 辅助设计',
    '.education': '.教育背景', 'Visual Communication Design · Bachelor’s degree': '视觉传达设计 · 学士学位',
    '.stack': '.常用工具', 'product design': '产品设计', 'web design': '网页设计',
    'vibe-coding': 'AI 辅助编程', 'vibe-coging': 'AI 辅助编程', Communication: '团队沟通',
    'Code Repository': '代码托管', 'Design for': '设计项目', Company: '公司',
    'The Beginning of My Design Journey': '我的设计之路从这里开始',
    'A lightweight journaling tool that turns everyday moments into meaningful AI-powered reflections.':
      '一款轻量日记工具，用 AI 帮你从日常记录中发现值得回顾的事。',
    '3 Days': '3 天', 'Other things I build': '我做的其他项目'
  });

  // Long-form copy in the CMS export has no stable content IDs. Match its
  // opening words so the same text works across the desktop and phone variants.
  const stories = [
    ['In 2022, during my junior year', '2022 年读大三时，我在新浪新闻实习，负责军事板块的界面、开屏视觉、活动页和宣传海报设计。多次上线的设计在点击率上超过了同类产品，也让热议话题持续受到关注。\n\n我独立设计并上线了九套直播连麦视窗，还参与制定了原创栏目的视觉规范，让后续内容更统一、更容易辨认，也缩短了制作时间。'],
    ['Momentlog is a lightweight', '我通过 Vibe Coding 独立开发了 Momentlog，一款用 AI 辅助回顾的轻量日记工具。工作、学习、日常活动和一闪而过的灵感都能随手记下，再把零散记录整理成可以回顾的个人洞察。\n→  https://momentlog.vercel.app'],
    ['Users can quickly create entries', '用户可以快速记录、添加标签和填写耗时，在时间线和活跃度热力图上回看自己的活动。AI 根据这些记录生成日报、周报、月报和年报，找出反复出现的主题和行为习惯，并给出相关建议。每周的回顾也可以自动发送到邮箱。'],
    ['For this project, I independently', '从产品定义、信息架构到界面设计、功能开发和迭代，我独立完成了整个项目。设计 Momentlog 时，我最关心的是记录之后的事。借助 AI，用户可以了解时间花在哪里、自己长期关注什么，以及习惯和优先事项怎样随时间变化。']
  ];

  const intros = {
    home: '我是一名设计系统设计师，擅长用系统思维梳理设计规范，推动跨团队协作。我常用 Figma 和 Framer 搭建易于扩展的组件库，编写设计规范，梳理团队的协作流程。我也熟悉 Apple 人机界面指南和 Google Material Design。最近，我在用 Cursor、Codex 和 Claude 自动处理重复工作，让不同界面的设计更一致，减少从设计到交付的重复劳动。我希望设计系统既能帮团队做好设计，也能让大家每天的工作更轻松。',
    about: '我专注于设计系统的建设，习惯从整体看问题，也喜欢和不同团队一起推进设计。我熟悉 Apple 和 Google 等平台的设计指南，常用 Figma 和 Framer 搭建组件库、编写规范文档。我也在用 Cursor、Codex 和 Claude 改进日常工作流程，结合调研、设计评审和项目实践，持续提升设计质量和交付效率。'
  };
  const originalWords = new WeakMap();
  function localizeIntro(root) {
    if (!intros[page]) return;
    for (const heading of root.querySelectorAll('h1[style*="sticky"]')) {
      const words = [...heading.children];
      if (!words.length) continue;
      heading.classList.add('translated-intro');
      // Retain Framer's scroll-driven highlight on every original word.
      const parts = intros[page].match(/[a-zA-Z]+|./gu);
      const index = i => Math.round(i * parts.length / words.length);
      words.forEach((span, i) => {
        if (!originalWords.has(span)) originalWords.set(span, span.textContent);
        const text = t(originalWords.get(span), parts.slice(index(i), index(i + 1)).join(''));
        if (span.textContent !== text) span.textContent = text;
      });
    }
  }

  // The animated copy is rendered twice, once for measurement and once as
  // a growing string. Keep its cursor and progress when the language changes.
  const typing = {
    home: [
      "Hey！welcome to my personal website. I'm really happy to share my recent work insights and life experiences with you.",
      '欢迎来到我的个人网站！很高兴在这里与你分享最近的设计心得和生活见闻。'
    ],
    projects: [
      'For me, design starts with observing a problem and keeps changing as I learn more about it. Each project gives me a chance to test a new approach. Feedback from users, business needs and changes in the industry shape what I work on. Looking back at the details of each experience helps me build my own way of making design decisions.',
      '我始终相信，创作不是一次性的灵感表达，而是对问题持续观察、思考与回应的过程。我不断产出作品，并不是为了追求数量或形式上的新鲜感，而是希望通过一次次实践，验证新的设计方法，拓展解决问题的边界。真实的用户反馈、业务需求和行业变化，是我持续创作的依据。对体验细节、系统一致性与设计价值的坚持，则推动我不断复盘和迭代。对我而言，每一个作品都是一次认知积累，也是我逐步建立个人设计方法与判断标准的过程。'
    ]
  };
  const writers = new WeakMap();
  function localizeWriter(placeholder) {
    const display = placeholder.nextElementSibling?.firstElementChild;
    if (!display) return;
    const copy = t(...typing[page]);
    if (placeholder.firstChild?.nodeType === Node.TEXT_NODE && placeholder.firstChild.data !== copy) {
      placeholder.firstChild.data = copy;
    }
    if (!writers.has(display)) {
      const original = page === 'home' ? typing.home[0] : typing.projects[1];
      let last, progress = 0;
      function sync() {
        const text = display.firstChild?.nodeType === Node.TEXT_NODE
          ? display.firstChild : display.querySelector('span:not([aria-hidden])')?.firstChild;
        if (text?.nodeType !== Node.TEXT_NODE) return;
        if (last !== text.data) progress = Math.min(1, text.data.length / original.length);
        const target = t(...typing[page]);
        last = target.slice(0, Math.round(progress * target.length));
        if (text.data !== last) text.data = last;
      }
      new MutationObserver(sync).observe(display, { subtree: true, characterData: true, childList: true });
      writers.set(display, sync);
    }
    writers.get(display)();
  }

  function prepareCopy(root) {
    if (page === 'about') {
      for (const heading of root.querySelectorAll('h3.framer-text')) {
        if (heading.textContent === 'UI/UX (Design System)') {
          // Framer puts the desktop role in a larger span and the suffix outside it.
          const role = heading.querySelector('span') || heading;
          role.firstChild.data = 'Product designer';
          if (role !== heading) heading.lastChild.data = '';
        }
        if (heading.textContent === '深圳') heading.firstChild.data = 'Shenzhen';
        if (heading.textContent === '深圳（China）') heading.firstChild.data = 'Shenzhen, China';
      }
    }
    if (page === 'snackify' || page === 'aquaflow') {
      for (const p of root.querySelectorAll('p.framer-text')) {
        const story = stories.find(([start]) => p.textContent.startsWith(start));
        if (story) p.dataset.zh = story[1];
      }
    }
  }
  function localizeExport() {
    const root = document.getElementById('main');
    if (!root || root.hasAttribute('data-home-prerender')) return;
    const title = t(...titles[page]);
    if (document.title !== title) document.title = title;
    localizeIntro(root);
    if (typing[page]) {
      for (const el of root.querySelectorAll('div[style*="pre-wrap"][style*="visibility"]')) {
        if (el.style.visibility === 'hidden') localizeWriter(el);
      }
    }
  }
  window.addEventListener('portfolio-language', localizeExport);

  function connect() {
    const root = document.getElementById('main');
    if (!root) return;
    const related = root.querySelector(other);
    if (related) related.id = 'work';
    if (related && !related.querySelector('[data-work-list]')) {
      const list = document.createElement('div');
      list.dataset.workList = '';
      related.append(list);
    }
    if (timeline) {
      const jobs = root.querySelector(experience);
      if (jobs && !jobs.querySelector('.work-experience')) {
        jobs.prepend(timeline.content.cloneNode(true));
        jobs.classList.add('portfolio-jobs');
      }
    }
    if (supplement && !root.querySelector('.work-addon')) {
      const before = page === 'about' ? root.querySelectorAll(experience)[1] : related;
      before?.before(supplement.content.cloneNode(true));
    }
    if (page === 'projects') {
      for (const text of root.querySelectorAll('p.framer-text')) {
        if (text.textContent.trim() === '2025—2026') text.textContent = '2022—2026';
      }
    }
    for (const a of root.querySelectorAll('[data-framer-name="navbar"] a, [data-framer-name="about"] a')) {
      const href = a.getAttribute('href') || '';
      const match = href.match(/^(?:\.{1,2}\/)+(about|projects)?\/?(?:index\.html)?$/);
      if (match) a.setAttribute('href', match[1] ? '/' + match[1] + '/' : '/');
    }
    prepareCopy(root);
    window.HassanPortfolio.mount(root, page);
    localizeExport();
  }

  // Use full document navigation so the exported router can't load its old case pages.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (link && link.origin === location.origin &&
        /^\/(?:index\.html|(?:about|projects)\/?|work\/[^/]+\/?)?$/.test(link.pathname)) {
      event.stopPropagation();
    }
  }, true);

  function startHome(bundle) {
    const root = document.getElementById('main');
    const ready = () => {
      root.removeAttribute('data-home-prerender');
      connect();
    };
    document.addEventListener('home-mounted', () => {
      // Nested Framer sections finish mounting after their parent.
      requestAnimationFrame(() => {
        if (window.requestIdleCallback) requestIdleCallback(ready, { timeout: 250 });
        else requestAnimationFrame(ready);
      });
    }, { once: true });

    // The portrait's scroll range is "start end" to "end end". Match that
    // first frame before the original Framer motion code takes over.
    requestAnimationFrame(() => {
      const photo = [...root.querySelectorAll('[data-framer-name="Image"]')].find(el => el.offsetHeight);
      if (photo) {
        let top = 0;
        for (let el = photo; el; el = el.offsetParent) top += el.offsetTop;
        const visible = scrollY + document.documentElement.clientHeight - top;
        const progress = Math.min(1, Math.max(0, visible / photo.offsetHeight));
        photo.style.opacity = .7 * progress;
        photo.style.transform = 'perspective(1200px) scale(' + (.7 + .3 * progress) + ')';
      }
      import(bundle).catch(error => {
        ready();
        console.error('Home interactions failed to load', error);
      });
    });
  }
  const homeBundle = document.currentScript.dataset.homeBundle;
  if (homeBundle) startHome(homeBundle);
  connect();
  const updates = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') {
        if (record.target.parentElement?.matches('.framer-text')) translateNode(record.target);
        continue;
      }
      for (const node of record.addedNodes) {
        if (node.nodeType === Node.TEXT_NODE && node.parentElement?.matches('.framer-text')) translateNode(node);
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        const targets = '#main, [data-framer-name="navbar"], .framer-1ukyk27, a, h1, .framer-text, div[style*="pre-wrap"], ' + other + ', ' + experience;
        if (node.matches(targets) || node.querySelector(targets)) {
          connect();
          return;
        }
      }
    }
  });
  updates.observe(document.getElementById('main'), { childList: true, subtree: true, characterData: true });
})();
