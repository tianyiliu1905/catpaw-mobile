(() => {
  const asset = 'assets/expert-market/';
  const categories = ['全部', '生活服务', '开发工具', '网站部署', '内容创作', '投资理财', '信息资讯'];

  const featuredExperts = [
    {
      name: 'UI 设计师',
      art: 'ui-designer-cat.png',
      category: '内容创作',
      version: 'v1.2.0',
      description: '协助梳理界面布局、组件状态与交互规范，快速定位视觉层级与排版细节问题。',
      intro: '面向产品设计师与前端开发者，协助走查页面信息层级、间距与圆角规范、交互状态覆盖以及移动端可读性。上传页面截图或描述使用场景后，会逐项指出体验问题并给出可直接落地的改版方案。',
      pricing: 'free-limited',
      tags: ['UI 组件', '组件库', '界面规范'],
      prompt: '帮我检查这个页面的布局与组件规范',
      prompts: [
        '帮我检查这个页面的布局与组件规范',
        '帮我梳理移动端弹窗与底部抽屉的圆角、阴影和留白规范',
        '检查这个列表页在窄屏下的标签折行与按钮对齐问题'
      ],
      question: '请发一张页面截图，并告诉我用户在这一步要完成什么。我会对照检查布局、操作顺序和组件状态。'
    },
    {
      name: '商业分析专家',
      art: 'business-analyst.png',
      category: '投资理财',
      version: 'v1.2.0',
      description: '从行业热点追踪、竞争格局拆解到经营指标复盘，提供数据到洞察一站式服务。',
      intro: '面向商业分析、策略研究与业务负责人，提供从行业热点追踪、竞争格局拆解到经营指标复盘的一站式分析支持。输入关注行业、竞品或时间周期后，可输出结构化数据摘要、关键变化归因与可落地的业务建议。',
      pricing: 'free-limited',
      tags: ['行业研究', '经营分析', '竞品拆解'],
      prompt: '帮我调研下本周市场热点信息',
      prompts: [
        '帮我调研下本周市场热点信息',
        '梳理近一个季度新茶饮赛道的门店扩张与价格带变化',
        '结合最新财报，对比两家头部消费品牌的经营效率'
      ],
      question: '你想关注哪个行业和地区？确定范围后，我可以按事件、数据来源和业务影响整理本周热点。'
    }
  ];

  const team = {
    name: '商圈选址专家团',
    type: 'team',
    art: '../expert-team/location.jpg',
    category: '生活服务',
    version: 'v1.0.0',
    description: '多位专家协作评估商圈的竞争环境与到访客群。',
    intro: '由选址规划、竞争格局、客群研究与经营分析四位专家协同工作。输入目标商圈与意向业态后，专家团会并行完成点位检索、核心圈层同业态竞品排查、到访客群与消费时段分析，以及租金与盈亏平衡测算，最终汇总为结构化的选址评估报告。',
    pricing: 'free-limited',
    tags: ['商圈选址', '竞品分析', '客群画像'],
    members: [
      { name: '协作规划专家', lead: true, art: '../expert-team/collaboration-planner.jpg', role: '负责拆解商圈选址评估任务与分析清单，统筹协调各专家并行推进，把控调研节奏与最终报告交付质量。' },
      { name: '数据分析专家', art: '../expert-team/data-analyst.jpg', role: '负责汇总商圈人流热力、周边竞品密度、客单价区间与消费时段分布等多维数据，通过横向对比同城核心商圈与历史开店表现，定位客群转化瓶颈、租金坪效风险及营收波动原因，并输出结构化指标清单与可验证的量化分析结论。' },
      { name: '策略建议专家', art: '../expert-team/strategy-advisor.jpg', role: '基于客群画像、竞品格局与租金测算结果，制定差异化选址定位与开店落地方案，输出优先级建议与风险预案。' }
    ],
    prompt: '分析一下三里屯商圈周边的竞争环境和客群画像',
    prompts: [
      '分析一下三里屯商圈周边的竞争环境和客群画像',
      '对比国贸和望京商圈，哪一处更适合开精品咖啡首店？',
      '评估静安寺商圈 500 米内的休闲娱乐同业态竞争格局'
    ]
  };

  const featuredTeamLong = {
    ...team,
    name: '商圈选址与客群评估专家团'
  };

  const catalog = [
    {
      name: '美团本地生活',
      art: 'meituan-mascot',
      category: '生活服务',
      version: 'v1.3.0',
      pricing: 'free-limited',
      needsAuth: true,
      description: '帮您一键领取美团优惠券，搜索附近团购美食并下单，探索今日活动。',
      intro: '连接美团本地生活服务能力，支持按位置和预算筛选附近高分美食、一键查询可领优惠券、对比套餐性价比并直达下单，同时汇总当日限时特惠活动。',
      tags: ['UI 组件'],
      prompt: '帮我领美团优惠券并推荐附近评分最高的川菜馆',
      prompts: [
        '帮我领美团优惠券并推荐附近评分最高的川菜馆',
        '查一下今晚三里屯附近人均 120 以内的热门团购',
        '整理我今天可用的外卖满减和到店神券'
      ],
      question: '请告诉我你所在商圈、想吃的菜系和预算，我先帮你检索附近热门团购与可用优惠券。'
    },
    {
      name: '流量策划专家',
      art: 'meituan-mascot',
      category: '内容创作',
      version: 'v1.1.0',
      pricing: 'paid',
      needsAuth: true,
      description: '拆解爆款流量结构与投放节奏，生成可落地的增长拉新与转化方案。',
      intro: '聚焦私域与公域协同增长，结合行业大盘与近期爆款案例，提供从活动钩子设计、渠道分发节奏到核心转化漏斗诊断的全链路流量策划支持。',
      tags: ['UI 组件', '界面规范'],
      prompt: '帮我策划一套新品首月冷启动的流量拉新方案',
      prompts: [
        '帮我策划一套新品首月冷启动的流量拉新方案',
        '分析当前餐饮门店抖音团购与点评榜单的组合打法',
        '给出一份周末大促的裂变海报文案与分层触达节奏'
      ],
      question: '请补充你的产品类型、目标人群和预算上限，我会按获客渠道和节奏拆分执行方案。'
    },
    {
      name: '小红书运营专家',
      art: 'meituan-mascot',
      category: '内容创作',
      version: 'v1.4.0',
      pricing: 'purchased',
      description: '从人设定位、封面标题到笔记排期与评论区互动，一站式提升自然流曝光。',
      intro: '深耕小红书社区推荐机制，擅长围绕细分垂类提炼高点击标题与首图结构、优化搜索关键词布局，并结合历史笔记数据持续复盘互动率与收藏转化。',
      tags: ['UI 组件', '界面规范'],
      prompt: '帮我写 5 组高点击率的小红书探店封面标题',
      prompts: [
        '帮我写 5 组高点击率的小红书探店封面标题',
        '复盘我近 7 篇笔记的低曝光原因并给出改写建议',
        '规划一个新消费品牌账号首月 12 篇内容日历'
      ],
      question: '请告诉我你的账号定位和本期主题，我会先给出 3 套差异化切入角度与标题方案。'
    },
    {
      name: '爆款选题策划专家',
      art: 'meituan-mascot',
      category: '内容创作',
      version: 'v1.0.2',
      pricing: 'expiring',
      expiringText: '订阅将到期12.15',
      needsAuth: true,
      description: '追踪全网热榜趋势与情绪切口，批量产出高传播潜力选题与内容提纲。',
      intro: '实时聚合多平台热点讨论与高频用户痛点，按受众画像快速提炼反常识观点、对比清单与实操教程等高转发选题，并自动附带开头黄金三秒脚本。',
      tags: ['UI 组件'],
      prompt: '结合本周热点给我 10 个职场效率类爆款选题',
      prompts: [
        '结合本周热点给我 10 个职场效率类爆款选题',
        '把这份产品更新日志改写成 3 个不同受众的传播选题',
        '拆解近期 AI 办公赛道高赞视频的共同结构'
      ],
      question: '请告诉我目标平台和内容赛道，我先为你筛选本周热度上升最快的话题方向。'
    },
    {
      name: '前端研发助手',
      art: 'location.svg',
      category: '开发工具',
      version: 'v1.2.0',
      pricing: 'free-limited',
      description: '协助排查页面布局、样式兼容与交互状态，快速输出可复用的轻量代码实现。',
      intro: '覆盖 HTML/CSS/JavaScript 与主流组件架构，支持响应式适配走查、无障碍语义补全以及性能瓶颈定位，输出结构清晰、可直接合入的修改建议。',
      tags: ['组件封装', '性能排查'],
      prompt: '帮我检查这个移动端列表页的滚动卡顿原因',
      prompts: [
        '帮我检查这个移动端列表页的滚动卡顿原因',
        '把这套 CSS 变量改造成支持深浅色自动切换的主题方案',
        '帮我补全这个下拉菜单的键盘方向键与 Escape 交互'
      ],
      question: '请贴出相关代码片段或描述现象，我会先定位关键样式或事件链路问题。'
    },
    {
      name: '站点发布部署专家',
      art: 'haoyecai.svg',
      logoLabel: '部署专家',
      category: '网站部署',
      version: 'v1.0.0',
      pricing: 'free-limited',
      needsAuth: true,
      description: '一键检查静态站点构建产物、缓存策略与域名 HTTPS 配置，降低上线风险。',
      intro: '面向静态页面与轻量 Web 应用的发布流程，协助核对资源路径、缓存版本、HTTPS 证书与回滚方案，快速生成发布前检查清单。',
      tags: ['静态发布', '缓存策略'],
      prompt: '帮我核对这次官网静态资源上线前的检查项',
      prompts: [
        '帮我核对这次官网静态资源上线前的检查项',
        '为单页原型设计一套低成本的缓存失效与灰度发布方案'
      ],
      question: '请告诉我你的部署平台和目录结构，我会按构建、资源和回滚三部分生成清单。'
    },
    {
      name: '好业财 AI 销售分析专家',
      art: 'haoyecai.svg',
      logoLabel: 'AI销售分析专家',
      category: '信息资讯',
      version: 'v1.0.0',
      pricing: 'purchased',
      description: '连接妙手连接器「用友好业财」，用真实账套分析销售趋势与客户贡献。',
      intro: '连接用友好业财真实经营账套，围绕销售额趋势、核心客户贡献、商品动销与未销订单跟踪提供实时分析。帮助销售负责人快速定位业绩波动原因并识别高价值跟进机会。',
      tags: ['销售趋势', '客户贡献'],
      prompt: '帮我分析本月销售趋势',
      prompts: [
        '帮我分析本月销售趋势',
        '列出本季度贡献度前 10 的客户及同比变化',
        '筛查超过 15 天未出库的已签销售订单'
      ],
      question: '请提供本月销售明细和对比周期。我会按日期、商品和客户汇总销售额，再定位变化最大的项目。'
    },
    team,
    featuredTeamLong,
    ...featuredExperts
  ];

  // 精选位：UI 设计师 + 商圈选址专家团 + 12字标题精选专家团（专家团未注册时回退为商业分析专家）
  const featured = window.CatpawExpertTeam?.available?.()
    ? [featuredExperts[0], team, featuredTeamLong]
    : featuredExperts.slice();

  const installed = new Set(['小红书运营专家', '好业财 AI 销售分析专家', '商圈选址专家团']);
  const purchased = new Set(['小红书运营专家', '好业财 AI 销售分析专家']);
  const disabled = new Set();

  let tab = 'market';
  let typeFilter = 'all';
  let category = '全部';
  let searchOpen = false;
  let previousClock;
  let detailItem = null;
  let detailMenu = null;

  const page = document.createElement('section');
  page.className = 'expert-market-page';
  page.setAttribute('aria-labelledby', 'expert-market-title');
  page.hidden = true;
  page.innerHTML = `
    <header class="expert-market-header">
      <button type="button" class="expert-nav-back" data-back aria-label="返回导航">
        <img src="${asset}nav-back.svg" alt="" width="20" height="20">
      </button>
      <h1 id="expert-market-title">专家</h1>
      <div class="header-actions expert-nav-actions" role="group" aria-label="专家操作">
        <button type="button" class="icon-button expert-nav-icon" data-search-toggle aria-label="搜索专家" aria-expanded="false">
          <img src="${asset}nav-search.svg" alt="" width="20" height="20">
        </button>
        <button type="button" class="icon-button expert-nav-icon" data-create aria-label="创建专家">
          <img src="${asset}nav-add.svg" alt="" width="20" height="20">
        </button>
      </div>
    </header>
    <div class="scheduled-tabs expert-market-tabs" role="tablist" aria-label="专家来源">
      <button type="button" role="tab" id="expert-tab-market" data-tab="market" aria-controls="expert-market-results">市场</button>
      <button type="button" role="tab" id="expert-tab-installed" data-tab="installed" aria-controls="expert-market-results">我的</button>
    </div>
    <div class="expert-market-search-bar" hidden>
      <div class="expert-market-search">
        <img src="${asset}nav-search.svg" alt="" width="18" height="18">
        <input type="search" placeholder="搜索专家" aria-label="搜索专家" autocomplete="off" enterkeyhint="search">
        <button type="button" class="expert-search-clear" data-search-clear aria-label="清空搜索" hidden>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M18.4697 19.5303C18.7626 19.8232 19.2374 19.8232 19.5303 19.5303C19.8232 19.2374 19.8232 18.7626 19.5303 18.4697L13.0607 12L19.5303 5.53033C19.8232 5.23744 19.8232 4.76256 19.5303 4.46967C19.2374 4.17678 18.7626 4.17678 18.4697 4.46967L12 10.9393L5.53033 4.46967C5.23744 4.17678 4.76256 4.17678 4.46967 4.46967C4.17678 4.76256 4.17678 5.23744 4.46967 5.53033L10.9393 12L4.46967 18.4697C4.17678 18.7626 4.17678 19.2374 4.46967 19.5303C4.76256 19.8232 5.23744 19.8232 5.53033 19.5303L12 13.0607L18.4697 19.5303Z" fill="currentColor"/>
          </svg>
        </button>
      </div>
      <button type="button" class="expert-search-cancel" data-search-cancel>取消</button>
    </div>
    <div class="expert-market-results" id="expert-market-results" role="tabpanel">
      <div class="expert-featured-section">
        <div class="expert-featured" aria-label="精选专家"></div>
      </div>
      <div class="expert-type-tabs" role="tablist" aria-label="专家类型">
        <button type="button" role="tab" data-type-filter="all" aria-selected="true">全部</button>
        <button type="button" role="tab" data-type-filter="expert" aria-selected="false" tabindex="-1">专家</button>
        <button type="button" role="tab" data-type-filter="team" aria-selected="false" tabindex="-1">专家团</button>
      </div>
      <div class="expert-filter-bar">
        <div class="expert-categories" role="group" aria-label="专家分类"></div>
        <div class="expert-categories-fade" aria-hidden="true"></div>
      </div>
      <div class="expert-market-card-group">
        <ul class="expert-market-list" aria-label="专家列表"></ul>
      </div>
      <p class="expert-market-end" role="status"></p>
    </div>`;

  const detailPage = document.createElement('section');
  detailPage.className = 'expert-detail-page';
  detailPage.setAttribute('aria-labelledby', 'expert-detail-title');
  detailPage.hidden = true;
  detailPage.innerHTML = `
    <header class="scheduled-header expert-detail-header">
      <button type="button" data-detail-back aria-label="返回专家列表">
        <img src="${asset}nav-back.svg" alt="" width="20" height="20">
      </button>
      <h1 id="expert-detail-title">专家详情</h1>
      <button type="button" data-detail-more aria-label="更多操作" aria-haspopup="menu" aria-expanded="false">
        <img src="assets/figma/more.svg" alt="" width="20" height="20">
      </button>
    </header>
    <div class="expert-detail-body"></div>
    <footer class="expert-detail-footer">
      <button type="button" class="expert-detail-cta" data-detail-use>立即使用</button>
    </footer>`;

  $('#app').append(page, detailPage);

  const results = page.querySelector('.expert-market-results');
  const featuredSection = page.querySelector('.expert-featured-section');
  const carousel = page.querySelector('.expert-featured');
  const filterBar = page.querySelector('.expert-filter-bar');
  const filters = page.querySelector('.expert-categories');
  const searchBar = page.querySelector('.expert-market-search-bar');
  const searchToggle = page.querySelector('[data-search-toggle]');
  const search = page.querySelector('input[type="search"]');
  const searchClear = page.querySelector('[data-search-clear]');
  const cardGroup = page.querySelector('.expert-market-card-group');
  const list = page.querySelector('.expert-market-list');
  const end = page.querySelector('[role=status]');
  const tabs = page.querySelectorAll('.expert-market-tabs [role=tab]');
  const typeTabs = page.querySelectorAll('[data-type-filter]');
  const detailTitle = detailPage.querySelector('#expert-detail-title');
  const detailMore = detailPage.querySelector('[data-detail-more]');
  const detailBody = detailPage.querySelector('.expert-detail-body');
  const detailCta = detailPage.querySelector('[data-detail-use]');

  const find = name => catalog.find(item => item.name === name);

  function mascotArtwork(extraClass = '') {
    return `<span class="expert-art expert-mascot${extraClass}" aria-hidden="true">
      <span class="expert-mascot-frame">
        <span class="expert-mascot-ear">
          <img src="${asset}meituan-ear-fill.svg" alt="">
        </span>
        <span class="expert-mascot-body">
          <img src="${asset}meituan-body-fill.svg" alt="">
        </span>
      </span>
    </span>`;
  }

  function artwork(item) {
    if (!item.art) return mobileExpertAvatar(item.name, true);
    if (item.art === 'meituan-mascot') return mascotArtwork();
    const isLogo = item.art.endsWith('.svg') && !item.logoLabel;
    return `<span class="expert-art${isLogo ? ' expert-logo' : ''}" aria-hidden="true"><img src="${asset}${item.art}" alt="">${item.logoLabel ? `<small>${item.logoLabel}</small>` : ''}</span>`;
  }

  function statusBadges(item) {
    const parts = [];
    if (item.pricing === 'free-limited') {
      parts.push(`<span class="expert-status-badge is-free"><img src="${asset}badge-lightning.svg" alt="" width="10" height="10">限免</span>`);
    } else if (item.pricing === 'paid' && !purchased.has(item.name)) {
      parts.push('<span class="expert-status-badge is-paid">付费使用</span>');
    } else if (item.pricing === 'purchased' || purchased.has(item.name)) {
      parts.push('<span class="expert-status-badge is-neutral">已付费</span>');
    } else if (item.pricing === 'expiring') {
      parts.push(`<span class="expert-status-badge is-expiring">${escapeChatText(item.expiringText || '订阅将到期12.15')}</span>`);
    }
    if (item.needsAuth) {
      parts.push(`<span class="expert-status-badge is-auth"><img src="${asset}badge-shield.svg" alt="" width="10" height="10">需授权</span>`);
    }
    if (disabled.has(item.name)) {
      parts.push('<span class="expert-status-badge is-disabled">已禁用</span>');
    }
    return parts.join('');
  }

  function metaRow(item) {
    const badgesHtml = statusBadges(item);
    const hasTags = item.tags && item.tags.length > 0;
    if (!badgesHtml && !hasTags) return '';
    return `<div class="expert-meta-row">
      ${badgesHtml ? `<div class="expert-status-group">${badgesHtml}</div>` : ''}
      ${badgesHtml && hasTags ? '<span class="expert-meta-divider" aria-hidden="true"></span>' : ''}
      ${hasTags ? `<div class="expert-market-tags">${item.tags.map(tag => `<span>${escapeChatText(tag)}</span>`).join('')}</div>` : ''}
    </div>`;
  }

  function actionState(item) {
    if (installed.has(item.name)) return { action: 'use', label: '使用' };
    if (item.pricing === 'paid' && !purchased.has(item.name)) return { action: 'buy', label: '购买' };
    return { action: 'install', label: '安装' };
  }

  function actionButton(item) {
    const state = actionState(item);
    return `<button type="button" class="expert-use" data-card-action="${state.action}" data-expert="${escapeChatText(item.name)}" aria-label="${state.label}${escapeChatText(item.name)}">${state.label}</button>`;
  }

  function fitTagRow(container) {
    const available = container.clientWidth;
    if (!available) return;
    container.querySelector('.expert-tag-more')?.remove();
    const pills = [...container.children];
    pills.forEach(pill => { pill.hidden = false; });
    if (pills.length <= 1 || container.scrollWidth <= available + 0.5) return;
    const gap = parseFloat(getComputedStyle(container).columnGap || getComputedStyle(container).gap) || 4;
    const widths = pills.map(pill => pill.getBoundingClientRect().width);
    const more = document.createElement('span');
    more.className = 'expert-tag-more';
    container.append(more);
    let visibleCount = pills.length;
    while (visibleCount > 1) {
      visibleCount -= 1;
      more.textContent = `+${pills.length - visibleCount}`;
      const moreWidth = more.getBoundingClientRect().width;
      let total = moreWidth;
      for (let i = 0; i < visibleCount; i++) total += widths[i] + gap;
      if (total <= available + 0.5) break;
    }
    pills.forEach((pill, index) => { pill.hidden = index >= visibleCount; });
    more.textContent = `+${pills.length - visibleCount}`;
  }

  function fitAllTags() {
    if (page.hidden) return;
    page.querySelectorAll('.expert-market-tags').forEach(fitTagRow);
  }

  function setSearchOpen(open, focusInput = false) {
    searchOpen = open;
    page.classList.toggle('is-searching', open);
    searchBar.hidden = !open;
    searchToggle.setAttribute('aria-expanded', String(open));
    if (!open) {
      window.CatpawDemoKeyboard?.dismiss?.();
      search.value = '';
      render();
    } else {
      render();
      if (focusInput) {
        requestAnimationFrame(() => {
          search.focus({ preventScroll: true });
          window.CatpawDemoKeyboard?.setOpen?.(true);
        });
      }
    }
  }

  function renderFeatured() {
    carousel.innerHTML = featured.map(item => `
      <article class="expert-feature-card" data-open-detail="${escapeChatText(item.name)}">
        <div class="expert-feature-profile">
          ${artwork(item)}
          <div class="expert-feature-copy">
            <div class="expert-feature-title">
              <h2>${escapeChatText(item.name)}</h2>
              ${item.type === 'team' ? `<img class="expert-team-icon" src="${asset}team-group.svg" alt="专家团" width="16" height="16">` : ''}
              <span class="expert-featured-badge">
                <img class="wheat-left" src="${asset}wheat-left.svg" alt="" width="7.32" height="12.44">
                <span>精选</span>
                <img class="wheat-right" src="${asset}wheat-right.svg" alt="" width="7.32" height="12.44">
              </span>
            </div>
            <p>${escapeChatText(item.description)}</p>
          </div>
        </div>
        ${metaRow(item)}
        <div class="expert-feature-divider" aria-hidden="true"></div>
        <button type="button" class="expert-feature-prompt" data-use="${escapeChatText(item.name)}" data-prompt="${escapeChatText(item.prompt || '')}">
          <span class="expert-feature-prompt-main">
            <img class="prompt-icon" src="${asset}prompt-conversations.svg" alt="" width="16" height="16">
            <span class="prompt-text">试试这样问：“${escapeChatText(item.prompt || '')}”</span>
          </span>
          <img class="prompt-arrow" src="${asset}prompt-chevron-right.svg" alt="" width="16" height="16">
        </button>
      </article>`).join('');
  }

  function updateDetailState() {
    if (!detailItem) return;
    const isDisabled = disabled.has(detailItem.name);
    const state = actionState(detailItem);
    detailCta.textContent = isDisabled
      ? '启用并使用'
      : (state.action === 'use' ? '立即使用' : (state.action === 'buy' ? '立即购买' : '安装并使用'));
    const statusRow = detailBody.querySelector('[data-detail-status]');
    if (statusRow) {
      const badgesHtml = statusBadges(detailItem);
      statusRow.innerHTML = badgesHtml;
      statusRow.hidden = !badgesHtml;
    }
  }

  function closeDetailMenu(restore = true) {
    if (!detailMenu) return;
    detailMenu.remove();
    detailMenu = null;
    detailMore.setAttribute('aria-expanded', 'false');
    if (restore && !detailPage.hidden) detailMore.focus({ preventScroll: true });
  }

  function detailMenuIcon(action) {
    if (action === 'uninstall') return icon('task-delete');
    if (action === 'enable') {
      return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" style="stroke:currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.4 2.4 4.8-4.8"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" style="stroke:currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/></svg>';
  }

  function handleDetailMenuAction(action) {
    if (!detailItem) return;
    const item = detailItem;
    if (action === 'disable' || action === 'enable') {
      if (disabled.has(item.name)) {
        disabled.delete(item.name);
        if (typeof toast === 'function') toast(`已启用「${item.name}」`);
      } else {
        disabled.add(item.name);
        if (typeof toast === 'function') toast(`已禁用「${item.name}」`);
      }
      updateDetailState();
      render();
      return;
    }
    if (action === 'uninstall') {
      const kind = item.type === 'team' ? '专家团' : '专家';
      showSheet(
        `<h2 class="sheet-title" id="sheet-title">卸载${kind}</h2>` +
        `<p class="sheet-note">卸载“${escapeChatText(item.name)}”后将从「我的」移除，可随时重新安装。</p>` +
        `<button type="button" class="action-row delete" id="confirm-uninstall-expert">卸载</button>` +
        `<button type="button" class="action-row" id="cancel-uninstall-expert">取消</button>`,
        'conversation-options-sheet'
      );
      $('#cancel-uninstall-expert').onclick = closeSheet;
      $('#confirm-uninstall-expert').onclick = () => {
        installed.delete(item.name);
        disabled.delete(item.name);
        render();
        closeSheet();
        closeDetail();
        if (typeof toast === 'function') toast(`已卸载「${item.name}」`);
      };
    }
  }

  function openDetailMenu() {
    if (!detailItem) return;
    if (detailMenu) {
      closeDetailMenu();
      return;
    }
    const isDisabled = disabled.has(detailItem.name);
    const items = [
      [isDisabled ? 'enable' : 'disable', isDisabled ? '启用' : '禁用'],
      ['uninstall', '卸载']
    ];
    detailMenu = document.createElement('div');
    detailMenu.className = 'scheduled-task-menu expert-detail-menu';
    detailMenu.setAttribute('role', 'menu');
    detailMenu.setAttribute('aria-label', '专家操作');
    detailMenu.innerHTML = items.map(([action, label]) =>
      `<button type="button" role="menuitem" data-detail-menu-action="${action}" class="${action === 'uninstall' ? 'delete' : ''}">${detailMenuIcon(action)}<span>${label}</span></button>`
    ).join('');
    detailPage.append(detailMenu);
    detailMore.setAttribute('aria-expanded', 'true');
    const bounds = detailPage.getBoundingClientRect();
    const rect = detailMore.getBoundingClientRect();
    const scale = bounds.width / detailPage.offsetWidth || 1;
    detailMenu.style.left = Math.max(12, Math.min(detailPage.clientWidth - detailMenu.offsetWidth - 12, (rect.right - bounds.left) / scale - detailMenu.offsetWidth)) + 'px';
    detailMenu.style.top = Math.max(8, Math.min(detailPage.clientHeight - detailMenu.offsetHeight - 12, (rect.bottom - bounds.top) / scale + 8)) + 'px';
    const controls = [...detailMenu.querySelectorAll('button')];
    controls[0]?.focus({ preventScroll: true });
    detailMenu.addEventListener('click', event => {
      const action = event.target.closest('[data-detail-menu-action]')?.dataset.detailMenuAction;
      if (!action) return;
      closeDetailMenu(false);
      handleDetailMenuAction(action);
    });
    detailMenu.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeDetailMenu();
        return;
      }
      if (event.key === 'Tab') {
        closeDetailMenu(false);
        return;
      }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const index = controls.indexOf(document.activeElement);
      controls[event.key === 'Home' ? 0 : event.key === 'End' ? controls.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + controls.length) % controls.length].focus();
    });
  }

  function openDetail(item) {
    if (!item) return;
    window.CatpawDemoKeyboard?.dismiss?.(true);
    closeDetailMenu(false);
    detailItem = item;
    const isTeam = item.type === 'team';
    detailTitle.textContent = isTeam ? '专家团详情' : '专家详情';
    const introText = item.intro || item.description || '';
    const promptList = item.prompts?.length ? item.prompts : (item.prompt ? [item.prompt] : []);
    const chevronRight = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg>';
    const chevronDown = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>';
    detailBody.innerHTML = `
      <div class="expert-detail-hero">
        ${artwork(item)}
        <div class="expert-detail-name"><h2>${escapeChatText(item.name)}</h2>${isTeam ? `<img class="expert-team-icon is-detail" src="${asset}team-group.svg" alt="专家团" width="18" height="18">` : ''}</div>
        <div class="expert-detail-meta">
          <span class="expert-detail-version">${escapeChatText(item.version || 'v1.0.0')}</span>
          <div class="expert-status-group" data-detail-status hidden></div>
        </div>
      </div>
      <section class="expert-detail-section">
        <h3>详细介绍</h3>
        <div class="expert-detail-expandable">
          <p class="expert-detail-intro is-clamped">${escapeChatText(introText)}</p>
          <button type="button" class="expert-detail-toggle" data-detail-toggle aria-expanded="false" hidden><span>展开</span>${chevronDown}</button>
        </div>
      </section>
      ${item.tags?.length ? `<section class="expert-detail-section"><h3>标签</h3><div class="expert-detail-tags">${item.tags.map(tag => `<span>${escapeChatText(tag)}</span>`).join('')}</div></section>` : ''}
      ${isTeam && item.members?.length ? `<section class="expert-detail-section"><h3>专家列表</h3><div class="expert-detail-members">${item.members.map(member => `<div class="expert-detail-member"><img src="${asset}${member.art}" alt=""><div class="expert-detail-member-copy"><div class="expert-detail-member-name"><strong>${escapeChatText(member.name)}</strong>${member.lead ? '<span class="expert-status-badge is-lead">负责人</span>' : ''}</div><div class="expert-detail-expandable"><p class="expert-detail-member-desc is-clamped">${escapeChatText(member.role)}</p><button type="button" class="expert-detail-toggle" data-member-toggle aria-expanded="false" hidden><span>展开</span>${chevronDown}</button></div></div></div>`).join('')}</div></section>` : ''}
      ${promptList.length ? `<section class="expert-detail-section"><h3>试试这样问我</h3><div class="expert-detail-prompts">${promptList.map(text => `<button type="button" class="expert-detail-prompt" data-detail-prompt="${escapeChatText(text)}"><span>“${escapeChatText(text)}”</span>${chevronRight}</button>`).join('')}</div></section>` : ''}`;
    updateDetailState();
    detailBody.scrollTop = 0;
    detailPage.hidden = false;
    requestAnimationFrame(() => {
      const introEl = detailBody.querySelector('.expert-detail-intro');
      const toggleBtn = detailBody.querySelector('[data-detail-toggle]');
      if (introEl && toggleBtn) toggleBtn.hidden = introEl.scrollHeight <= introEl.clientHeight + 1;
      detailBody.querySelectorAll('.expert-detail-member-copy').forEach(copy => {
        const descEl = copy.querySelector('.expert-detail-member-desc');
        const memberToggle = copy.querySelector('[data-member-toggle]');
        if (descEl && memberToggle) memberToggle.hidden = descEl.scrollHeight <= descEl.clientHeight + 1;
      });
    });
    detailPage.querySelector('[data-detail-back]').focus({ preventScroll: true });
  }

  function closeDetail() {
    closeDetailMenu(false);
    if (detailPage.hidden) return;
    detailPage.hidden = true;
    detailItem = null;
  }

  renderFeatured();
  filters.innerHTML = categories.map(name => `<button type="button" data-category="${name}">${name}</button>`).join('');

  function render() {
    const needle = search.value.trim().toLocaleLowerCase();
    searchClear.hidden = !search.value;
    const isMarket = tab === 'market';
    tabs.forEach(button => {
      const selected = button.dataset.tab === tab;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    typeTabs.forEach(button => {
      const selected = button.dataset.typeFilter === typeFilter;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    results.setAttribute('aria-labelledby', 'expert-tab-' + tab);
    featuredSection.hidden = searchOpen || !isMarket || Boolean(needle) || category !== '全部';
    filterBar.hidden = searchOpen || !isMarket;
    filters.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(category === button.dataset.category));
    });

    if (searchOpen && !needle) {
      cardGroup.hidden = true;
      list.innerHTML = '';
      end.hidden = true;
      end.textContent = '';
      return;
    }

    const entries = catalog.filter(item => {
      if (item.type === 'team' && !window.CatpawExpertTeam?.available()) return false;
      if (!isMarket && !installed.has(item.name)) return false;
      if (!searchOpen) {
        if (typeFilter === 'expert' && item.type === 'team') return false;
        if (typeFilter === 'team' && item.type !== 'team') return false;
        if (isMarket && category !== '全部' && item.category !== category) return false;
        if (!featuredSection.hidden && typeFilter === 'all' && featured.includes(item)) return false;
      }
      if (!needle) return true;
      return [item.name, item.description, ...(item.tags || [])].some(text => text.toLocaleLowerCase().includes(needle));
    });

    cardGroup.hidden = entries.length === 0;
    end.hidden = false;
    list.innerHTML = entries.map(item => `
      <li class="expert-market-row" data-open-detail="${escapeChatText(item.name)}">
        <div class="expert-row-head">
          ${artwork(item)}
          <div class="expert-row-main">
            <div class="expert-row-title">
              <h2>${escapeChatText(item.name)}</h2>
              ${item.type === 'team' ? `<img class="expert-team-icon" src="${asset}team-group.svg" alt="专家团" width="16" height="16">` : ''}
            </div>
            ${metaRow(item)}
          </div>
          ${actionButton(item)}
        </div>
        <p class="expert-row-desc">${escapeChatText(item.description)}</p>
      </li>`).join('');

    const loadedLabel = typeFilter === 'team' ? '已加载全部专家团' : '已加载全部专家';
    const emptyLabel = isMarket
      ? (typeFilter === 'team' ? '未找到相关专家团' : '未找到相关专家')
      : (typeFilter === 'team' ? '还没有添加专家团，去市场看看吧' : '还没有添加专家，去市场看看吧');
    end.textContent = entries.length ? loadedLabel : emptyLabel;
    results.scrollTop = 0;
    requestAnimationFrame(fitAllTags);
  }

  function setTab(value) {
    tab = value;
    typeFilter = 'all';
    category = '全部';
    setSearchOpen(false);
    render();
    carousel.scrollLeft = filters.scrollLeft = 0;
  }

  function close() {
    closeDetail();
    setSearchOpen(false);
    page.hidden = true;
    $('#app-surface').inert = false;
    $('#app').classList.remove('expert-market-open');
    $('.reference-clock').textContent = previousClock;
  }

  function back() {
    close();
    openSidebar();
    $('[data-nav="experts"]').focus({ preventScroll: true });
  }

  function use(item, customPrompt) {
    if (!item) return;
    installed.add(item.name);
    disabled.delete(item.name);
    if (item.pricing === 'paid') purchased.add(item.name);
    close();
    if (item.type === 'team') {
      window.CatpawExpertTeam.open();
      return;
    }
    newChat();
    currentExpert = item.name;
    fillPrompt(customPrompt || item.prompt || '');
  }

  function handleCardAction(item, action) {
    if (!item) return;
    if (action === 'use') {
      use(item);
      return;
    }
    if (action === 'buy') {
      purchased.add(item.name);
      installed.add(item.name);
      render();
      if (typeof toast === 'function') toast(`已购买并安装「${item.name}」`);
      return;
    }
    if (action === 'install') {
      installed.add(item.name);
      render();
      if (typeof toast === 'function') toast(`已安装「${item.name}」`);
    }
  }

  function create() {
    showSheet(`<form class="expert-create-form"><h2 class="sheet-title" id="sheet-title">创建专家</h2>
      <label>名称<input name="name" required maxlength="50" autocomplete="off"></label>
      <label>描述<textarea name="description" required maxlength="300" rows="3"></textarea></label>
      <div><button type="button" data-action="close-sheet">取消</button><button type="submit">创建</button></div></form>`, 'expert-create-sheet');
    const form = sheet.querySelector('form');
    const { name, description } = form.elements;
    form.addEventListener('input', event => event.target.setCustomValidity(''));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const title = name.value.trim();
      const detail = description.value.trim();
      if (!title || !detail || find(title) || mobileExperts.some(expert => expert.name === title)) {
        const field = title && !detail ? description : name;
        field.setCustomValidity(title && detail ? '该名称已存在' : '请填写此字段');
        field.reportValidity();
        return;
      }
      catalog.unshift({
        name: title,
        description: detail,
        intro: detail,
        version: 'v1.0.0',
        category: '生活服务',
        pricing: 'free-limited',
        tags: ['自定义']
      });
      installed.add(title);
      setTab('installed');
      closeSheet();
    });
  }

  page.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) {
      if (button.hasAttribute('data-back')) return back();
      if (button.hasAttribute('data-create')) return create();
      if (button.hasAttribute('data-search-toggle')) return setSearchOpen(!searchOpen, !searchOpen);
      if (button.hasAttribute('data-search-clear')) {
        search.value = '';
        render();
        search.focus({ preventScroll: true });
        return;
      }
      if (button.hasAttribute('data-search-cancel')) return setSearchOpen(false);
      if (button.dataset.tab) return setTab(button.dataset.tab);
      if (button.dataset.typeFilter) {
        typeFilter = button.dataset.typeFilter;
        render();
        return;
      }
      if (button.dataset.cardAction) return handleCardAction(find(button.dataset.expert), button.dataset.cardAction);
      if (button.dataset.use) return use(find(button.dataset.use), button.dataset.prompt || '');
      if (button.dataset.category) {
        category = button.dataset.category;
        render();
        button.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
      return;
    }
    const card = event.target.closest('[data-open-detail]');
    if (card) openDetail(find(card.dataset.openDetail));
  });

  detailPage.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-detail-back')) return closeDetail();
    if (button.hasAttribute('data-detail-more')) return openDetailMenu();
    if (button.hasAttribute('data-detail-use')) return detailItem && use(detailItem);
    if (button.hasAttribute('data-detail-prompt')) return detailItem && use(detailItem, button.dataset.detailPrompt);
    if (button.hasAttribute('data-detail-toggle')) {
      const introEl = detailBody.querySelector('.expert-detail-intro');
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      button.querySelector('span').textContent = expanded ? '展开' : '收起';
      introEl?.classList.toggle('is-clamped', expanded);
      return;
    }
    if (button.hasAttribute('data-member-toggle')) {
      const descEl = button.closest('.expert-detail-member-copy')?.querySelector('.expert-detail-member-desc');
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      button.querySelector('span').textContent = expanded ? '展开' : '收起';
      descEl?.classList.toggle('is-clamped', expanded);
    }
  });

  document.addEventListener('pointerdown', event => {
    if (detailMenu && !detailMenu.contains(event.target) && !detailMore.contains(event.target)) {
      closeDetailMenu(false);
    }
  }, true);
  detailBody.addEventListener('scroll', () => {
    if (detailMenu) closeDetailMenu(false);
  }, { passive: true });
  window.addEventListener('resize', () => {
    if (detailMenu) closeDetailMenu(false);
  });

  detailPage.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (detailMenu) closeDetailMenu();
      else closeDetail();
    }
  });

  page.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (searchOpen) setSearchOpen(false);
      else back();
    } else if (event.target.matches('[role=tab]') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      if (event.target.dataset.typeFilter) {
        const listTabs = [...typeTabs];
        const index = listTabs.indexOf(event.target);
        const next = event.key === 'Home' ? listTabs[0] : event.key === 'End' ? listTabs[listTabs.length - 1] : listTabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + listTabs.length) % listTabs.length];
        typeFilter = next.dataset.typeFilter;
        render();
        next.focus();
      } else {
        const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs[1] : [...tabs].find(button => button !== event.target);
        setTab(next.dataset.tab);
        next.focus();
      }
    }
  });

  function enableHorizontalDrag(el, { wheelVertical = false } = {}) {
    let pointerId = null;
    let startX = 0;
    let startScroll = 0;
    let dragged = false;
    let suppressClick = false;

    el.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startScroll = el.scrollLeft;
      dragged = false;
    });

    el.addEventListener('pointermove', event => {
      if (pointerId !== event.pointerId) return;
      const dx = event.clientX - startX;
      if (!dragged && Math.abs(dx) > 4) {
        dragged = true;
        el.classList.add('is-dragging');
        el.setPointerCapture?.(pointerId);
      }
      if (dragged) {
        el.scrollLeft = startScroll - dx;
      }
    });

    function endDrag(event) {
      if (pointerId !== event.pointerId) return;
      if (dragged) {
        suppressClick = true;
        requestAnimationFrame(() => { suppressClick = false; });
      }
      pointerId = null;
      dragged = false;
      el.classList.remove('is-dragging');
    }

    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
    el.addEventListener('click', event => {
      if (suppressClick) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);

    if (wheelVertical) {
      el.addEventListener('wheel', event => {
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX) && el.scrollWidth > el.clientWidth) {
          event.preventDefault();
          el.scrollLeft += event.deltaY;
        }
      }, { passive: false });
    }
  }

  enableHorizontalDrag(filters, { wheelVertical: true });
  enableHorizontalDrag(carousel);

  window.CatpawDemoKeyboard?.registerInput?.(search);
  search.addEventListener('input', render);
  window.addEventListener('resize', fitAllTags);
  if (typeof ResizeObserver === 'function') new ResizeObserver(fitAllTags).observe(results);
  document.fonts?.ready?.then(fitAllTags);

  window.CatpawExpertMarket = {
    find,
    avatar(name) {
      const item = find(name);
      if (!item?.art) return '';
      if (item.art === 'meituan-mascot') return mascotArtwork(' expert-avatar');
      return artwork(item).replace('class="expert-art"', 'class="expert-art expert-avatar"');
    },
    open() {
      window.CatpawDemoKeyboard?.dismiss(true);
      previousClock = $('.reference-clock').textContent;
      $('.reference-clock').textContent = '9:41';
      $('#app').classList.add('expert-market-open');
      $('#app-surface').inert = true;
      page.hidden = false;
      setTab('market');
      requestAnimationFrame(fitAllTags);
      page.querySelector('[data-back]').focus({ preventScroll: true });
    }
  };
})();
