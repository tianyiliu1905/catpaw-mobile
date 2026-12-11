(() => {
  const asset = 'assets/expert-market/';
  const categories = ['全部', '日常办公', '数据分析', '设计与创作', '技术开发'];
  const types = [{value:'all', label:'全部类型'}, {value:'expert', label:'专家'}, {value:'team', label:'专家团'}];
  const featured = [
    {
      name:'商业分析专家', art:'business-analyst.png', category:'数据分析', version:'v1.2.0',
      description:'商业分析专家，从数据到洞察一站式服务',
      intro:'面向商业分析、策略研究与业务负责人，提供从行业热点追踪、竞争格局拆解到经营指标复盘的一站式分析支持。输入关注行业、竞品或时间周期后，可输出结构化数据摘要、关键变化归因与可落地的业务建议。',
      tags:['行业研究','经营分析'],
      prompt:'帮我调研下本周市场热点信息',
      prompts:[
        '帮我调研下本周市场热点信息',
        '梳理近一个季度新茶饮赛道的门店扩张与价格带变化',
        '结合最新财报，对比两家头部消费品牌的经营效率'
      ],
      question:'你想关注哪个行业和地区？确定范围后，我可以按事件、数据来源和业务影响整理本周热点。'
    },
    {
      name:'UI 设计师', art:'designer.jpg', category:'设计与创作', version:'v1.1.0',
      description:'协助梳理界面布局、组件状态和交互细节',
      intro:'面向产品设计师与前端开发者，协助走查页面信息层级、间距与圆角规范、交互状态覆盖以及移动端可读性。上传页面截图或描述使用场景后，会逐项指出体验问题并给出可直接落地的改版方案。',
      tags:['UI 组件','组件库'],
      prompt:'帮我检查这个页面的布局',
      prompts:[
        '帮我检查这个页面的布局',
        '帮我梳理移动端弹窗与底部抽屉的圆角、阴影和留白规范',
        '检查这个列表页在窄屏下的标签折行与按钮对齐问题'
      ],
      question:'请发一张页面截图，并告诉我用户在这一步要完成什么。我会对照检查布局、操作顺序和组件状态。'
    }
  ];
  const businessExperts = [
    {
      name:'品牌经营洞察专家', art:'location.svg', category:'数据分析', version:'v1.0.0',
      description:'解读连锁品牌门店、客流、客群、留存与复购表现。',
      intro:'面向连锁品牌经营分析和区域运营人员。指定品牌、地域和时间范围，可以聚焦工作日与周末客流差异、门店布局、客群偏好或复购留存等问题，也可以请求综合经营报告。专家基于 Nexus 数据提供与问题强相关的结构化指标、趋势对比与可执行经营建议。',
      tags:['品牌经营洞察','门店与客流','客群与留存'],
      prompt:'做一份瑞幸咖啡近 12 个月的品牌经营洞察轻报告',
      prompts:[
        '做一份瑞幸咖啡近 12 个月的品牌经营洞察轻报告',
        '瑞幸咖啡在杭州的门店客流，工作日和周末有何差异？',
        '瑞幸咖啡在成都的客群画像与消费偏好如何？',
        '瑞幸咖啡近 12 个月的复购与留存表现如何？'
      ],
      question:'请提供品牌、统计周期，以及各期新增顾客和回访顾客人数。我会先核对留存口径。'
    }
  ];
  const enterprise = {
    name:'美团企业版助手', art:'meituan.svg', category:'日常办公', version:'v1.0.0',
    description:'员工管理与消费规则配置、因公差旅查询及预订。',
    intro:'面向企业行政、财务与出差员工，协助查询因公差旅与用餐标准、核对审批流与报销规则，并支持按部门与职级快速配置员工消费权限与额度。',
    tags:['企业服务','企业管理','差旅预订'],
    prompt:'帮我查询因公差旅的预订规则',
    prompts:[
      '帮我查询因公差旅的预订规则',
      '帮我核对一线城市出差的住宿与交通报销上限',
      '如何为新入职员工批量开通企业用餐与打车权限？'
    ],
    question:'你想核对交通、住宿还是审批规则？请提供公司的差旅标准，我可以帮你找出预订条件和需要提前审批的项目。'
  };
  const team = {
    name:'商圈选址专家团', type:'team', art:'../expert-team/location.jpg', category:'数据分析', version:'v1.0.0',
    description:'多位专家协作评估商圈的竞争环境与到访客群。',
    intro:'由选址规划、竞争格局、客群研究与经营分析四位专家协同工作。输入目标商圈与意向业态后，专家团会并行完成点位检索、核心圈层同业态竞品排查、到访客群与消费时段分析，以及租金与盈亏平衡测算，最终汇总为结构化的选址评估报告。',
    tags:['商圈选址','竞品分析','客群画像'],
    members:[
      {name:'选址规划专家', art:'../expert-team/collaboration-planner.jpg', role:'整理选址条件与核验顺序，统筹实地考察方案'},
      {name:'竞争格局专家', art:'../expert-team/data-analyst.jpg', role:'排查核心圈层同业态竞品密度与近邻门店分布'},
      {name:'客群研究专家', art:'../expert-team/strategy-advisor.jpg', role:'分析点位到访人群年龄结构与工作日/周末消费时段'},
      {name:'经营分析专家', art:'../expert-team/business.jpg', role:'结合租金、人力与客流假设，测算收入与盈亏平衡点'}
    ],
    prompt:'分析一下三里屯商圈周边的竞争环境和客群画像',
    prompts:[
      '分析一下三里屯商圈周边的竞争环境和客群画像',
      '对比国贸和望京商圈，哪一处更适合开精品咖啡首店？',
      '评估静安寺商圈 500 米内的休闲娱乐同业态竞争格局'
    ]
  };
  const catalog = [
    ...businessExperts,
    {
      name:'好业财 AI 销售分析专家', art:'haoyecai.svg', logoLabel:'AI销售分析专家', category:'数据分析', version:'v1.0.0',
      description:'连接妙手连接器「用友好业财」，用真实账套分析销售趋势。',
      intro:'连接用友好业财真实经营账套，围绕销售额趋势、核心客户贡献、商品动销与未销订单跟踪提供实时分析。帮助销售负责人快速定位业绩波动原因并识别高价值跟进机会。',
      tags:['销售趋势分析','客户贡献分析','未销订单跟踪'],
      prompt:'帮我分析本月销售趋势',
      prompts:[
        '帮我分析本月销售趋势',
        '列出本季度贡献度前 10 的客户及同比变化',
        '筛查超过 15 天未出库的已签销售订单'
      ],
      question:'请提供本月销售明细和对比周期。我会按日期、商品和客户汇总销售额，再定位变化最大的项目。'
    },
    {
      name:'好业财库存参谋', art:'haoyecai.svg', logoLabel:'AI库存参谋', category:'数据分析', version:'v1.0.0',
      description:'连接妙手连接器「用友好业财」，用授权账套分析库存。',
      intro:'基于授权账套中的实时库存与出入库流水，诊断库存周转率、识别呆滞积压商品，并结合近 30 天动销速度输出安全库存预警与补货优先级建议。',
      tags:['库存周转','呆滞积压','缺货与补货'],
      prompt:'帮我找出库存积压的商品',
      prompts:[
        '帮我找出库存积压的商品',
        '分析本月各品类库存周转天数与资金占用情况',
        '按近 30 天销量给出本周需要优先补货的 SKU 清单'
      ],
      question:'请提供商品库存、最近出库日期和近一个月销量。我会按库龄和周转天数筛出需要优先核查的商品。'
    },
    team, enterprise, ...featured
  ];
  const installed = new Set([enterprise.name]);
  let tab = 'market';
  let category = '全部';
  let type = 'all';
  let previousClock;
  let detailItem = null;

  const page = document.createElement('section');
  page.className = 'expert-market-page';
  page.setAttribute('aria-labelledby', 'expert-market-title');
  page.hidden = true;
  page.innerHTML = `
    <header class="scheduled-header expert-market-header">
      <button type="button" data-back aria-label="返回导航">${icon('schedule-back')}</button>
      <h1 id="expert-market-title">专家</h1>
      <button type="button" data-create aria-label="创建专家">${icon('sidebar-compose')}</button>
    </header>
    <div class="scheduled-tabs expert-market-tabs" role="tablist" aria-label="专家来源">
      <button type="button" role="tab" id="expert-tab-market" data-tab="market" aria-controls="expert-market-results">市场</button>
      <button type="button" role="tab" id="expert-tab-installed" data-tab="installed" aria-controls="expert-market-results">已安装</button>
    </div>
    <label class="expert-market-search">${icon('sidebar-search')}<input type="search" placeholder="搜索专家" aria-label="搜索专家" autocomplete="off" enterkeyhint="search"></label>
    <div class="expert-market-results" id="expert-market-results" role="tabpanel">
      <div class="expert-featured-section">
        <div class="expert-featured" aria-label="精选专家"></div>
      </div>
      <div class="expert-filter-bar">
        <div class="expert-categories" role="group" aria-label="专家分类"></div>
        <div class="expert-type-picker">
          <button type="button" class="expert-type-trigger" aria-label="专家类型：全部类型" aria-haspopup="listbox" aria-expanded="false" aria-controls="expert-type-options"><span>全部类型</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button>
          <div class="scheduled-task-menu expert-type-options" id="expert-type-options" role="listbox" aria-label="专家类型" hidden>${types.map(item => `<button type="button" role="option" aria-selected="${item.value === type}" data-type="${item.value}" tabindex="-1"><span>${item.label}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg></button>`).join('')}</div>
        </div>
      </div>
      <ul class="expert-market-list" aria-label="专家列表"></ul>
      <p class="expert-market-end" role="status"></p>
    </div>`;

  const detailPage = document.createElement('section');
  detailPage.className = 'expert-detail-page';
  detailPage.setAttribute('aria-labelledby', 'expert-detail-title');
  detailPage.hidden = true;
  detailPage.innerHTML = `
    <header class="scheduled-header expert-detail-header">
      <button type="button" data-detail-back aria-label="返回专家列表">${icon('schedule-back')}</button>
      <h1 id="expert-detail-title">专家详情</h1>
      <span></span>
    </header>
    <div class="expert-detail-body"></div>
    <footer class="expert-detail-footer">
      <button type="button" class="expert-detail-cta" data-detail-use>立即使用</button>
    </footer>`;

  $('#app').append(page, detailPage);
  const results = page.querySelector('.expert-market-results');
  const featuredSection = page.querySelector('.expert-featured-section');
  const carousel = page.querySelector('.expert-featured');
  const filters = page.querySelector('.expert-categories');
  const search = page.querySelector('input');
  const list = page.querySelector('ul');
  const end = page.querySelector('[role=status]');
  const tabs = page.querySelectorAll('[role=tab]');
  const typePicker = page.querySelector('.expert-type-picker');
  const typeTrigger = page.querySelector('.expert-type-trigger');
  const typeOptions = page.querySelector('#expert-type-options');
  const options = [...typeOptions.querySelectorAll('[role=option]')];
  const detailTitle = detailPage.querySelector('#expert-detail-title');
  const detailBody = detailPage.querySelector('.expert-detail-body');
  const find = name => catalog.find(item => item.name === name);

  function closeTypePicker(restoreFocus = false) {
    const wasOpen = !typeOptions.hidden;
    typeOptions.hidden = true;
    typeTrigger.setAttribute('aria-expanded', 'false');
    if (wasOpen && restoreFocus) typeTrigger.focus({preventScroll:true});
  }
  function openTypePicker() {
    typeOptions.hidden = false;
    typeTrigger.setAttribute('aria-expanded', 'true');
    typeOptions.querySelector('[aria-selected=true]').focus({preventScroll:true});
  }

  function artwork(item) {
    if (!item.art) return mobileExpertAvatar(item.name, true);
    const isLogo = item.art.endsWith('.svg') && !item.logoLabel;
    return `<span class="expert-art${isLogo ? ' expert-logo' : ''}" aria-hidden="true"><img src="${asset}${item.art}" alt="">${item.logoLabel ? `<small>${item.logoLabel}</small>` : ''}</span>`;
  }
  function tags(item) {
    return `<div class="expert-market-tags">${item.tags.map(tag => `<span>${tag}</span>`).join('')}</div>`;
  }
  function useButton(item, label = '使用') {
    return `<button type="button" class="expert-use" data-use="${escapeChatText(item.name)}" aria-label="${label}${escapeChatText(item.name)}">${label}</button>`;
  }
  function fitTagRow(container) {
    const available = container.clientWidth;
    if (!available) return;
    container.querySelector('.expert-tag-more')?.remove();
    const pills = [...container.children];
    pills.forEach(pill => { pill.hidden = false; });
    if (pills.length <= 1 || container.scrollWidth <= available + 0.5) return;
    const gap = parseFloat(getComputedStyle(container).columnGap || getComputedStyle(container).gap) || 3;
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

  function openDetail(item) {
    if (!item) return;
    closeTypePicker();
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
        <div class="expert-detail-name"><h2>${escapeChatText(item.name)}</h2>${isTeam ? '<span class="expert-team-badge">专家团</span>' : ''}</div>
        <p class="expert-detail-version">${escapeChatText(item.version || 'v1.0.0')}</p>
      </div>
      <section class="expert-detail-section">
        <h3>详细介绍</h3>
        <p class="expert-detail-intro is-clamped">${escapeChatText(introText)}</p>
        <button type="button" class="expert-detail-toggle" data-detail-toggle aria-expanded="false" hidden><span>展开</span>${chevronDown}</button>
      </section>
      ${item.tags?.length ? `<section class="expert-detail-section"><h3>标签</h3><div class="expert-detail-tags">${item.tags.map(tag => `<span>${escapeChatText(tag)}</span>`).join('')}</div></section>` : ''}
      ${isTeam && item.members?.length ? `<section class="expert-detail-section"><h3>专家列表</h3><div class="expert-detail-members">${item.members.map(member => `<div class="expert-detail-member"><img src="${asset}${member.art}" alt=""><div class="expert-detail-member-copy"><strong>${escapeChatText(member.name)}</strong><p>${escapeChatText(member.role)}</p></div></div>`).join('')}</div></section>` : ''}
      ${promptList.length ? `<section class="expert-detail-section"><h3>试试这样问我</h3><div class="expert-detail-prompts">${promptList.map(text => `<button type="button" class="expert-detail-prompt" data-detail-prompt="${escapeChatText(text)}"><span>“${escapeChatText(text)}”</span>${chevronRight}</button>`).join('')}</div></section>` : ''}`;
    detailBody.scrollTop = 0;
    detailPage.hidden = false;
    requestAnimationFrame(() => {
      const introEl = detailBody.querySelector('.expert-detail-intro');
      const toggleBtn = detailBody.querySelector('[data-detail-toggle]');
      if (introEl && toggleBtn) toggleBtn.hidden = introEl.scrollHeight <= introEl.clientHeight + 1;
    });
    detailPage.querySelector('[data-detail-back]').focus({preventScroll:true});
  }
  function closeDetail() {
    if (detailPage.hidden) return;
    detailPage.hidden = true;
    detailItem = null;
  }

  carousel.innerHTML = featured.map(item => `<article class="expert-feature-card" data-open-detail="${escapeChatText(item.name)}">
    <div class="expert-feature-profile">${artwork(item)}<div class="expert-feature-copy">
      <div class="expert-feature-title"><h2>${item.name}</h2><span><img src="${asset}featured-wheat.svg" alt="" aria-hidden="true">精选专家<img src="${asset}featured-wheat.svg" alt="" aria-hidden="true"></span></div>
      <p>${item.description}</p>${tags(item)}</div></div>
    <div class="expert-feature-footer"><img src="${asset}featured-chat.svg" alt=""><q>${item.prompt}</q>${useButton(item, '立即使用')}</div></article>`).join('');
  filters.innerHTML = categories.map(name => `<button type="button" data-category="${name}">${name}</button>`).join('');

  function render() {
    const needle = search.value.trim().toLocaleLowerCase();
    const isMarket = tab === 'market';
    tabs.forEach(button => {
      const selected = button.dataset.tab === tab;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    results.setAttribute('aria-labelledby', 'expert-tab-' + tab);
    featuredSection.hidden = !isMarket || Boolean(needle) || category !== '全部' || type === 'team';
    filters.hidden = !isMarket;
    const typeLabel = types.find(item => item.value === type).label;
    typeTrigger.querySelector('span').textContent = typeLabel;
    typeTrigger.setAttribute('aria-label', '专家类型：' + typeLabel);
    options.forEach(option => option.setAttribute('aria-selected', String(option.dataset.type === type)));
    filters.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(category === button.dataset.category)));
    const entries = catalog.filter(item => {
      if (item === team && !window.CatpawExpertTeam?.available()) return false;
      if (!isMarket && !installed.has(item.name)) return false;
      if (type === 'team' && item.type !== 'team') return false;
      if (type === 'expert' && item.type === 'team') return false;
      if (isMarket && category !== '全部' && item.category !== category) return false;
      if (!featuredSection.hidden && featured.includes(item)) return false;
      return [item.name,item.description,...item.tags].some(text => text.toLocaleLowerCase().includes(needle));
    });
    list.innerHTML = entries.map(item => `<li class="expert-market-row" data-open-detail="${escapeChatText(item.name)}">
      ${artwork(item)}<div class="expert-list-copy"><div class="expert-list-title"><h2>${escapeChatText(item.name)}</h2>${item.type === 'team' ? '<span class="expert-team-badge">专家团</span>' : ''}</div>
      <p>${escapeChatText(item.description)}</p>${tags(item)}</div>${useButton(item)}</li>`).join('');
    end.textContent = entries.length ? '已加载全部' + (type === 'team' ? '专家团' : '专家') : '未找到相关' + (type === 'team' ? '专家团' : '专家');
    results.scrollTop = 0;
    fitAllTags();
  }
  function setTab(value) {
    tab = value;
    category = '全部';
    type = 'all';
    closeTypePicker();
    search.value = '';
    render();
    carousel.scrollLeft = filters.scrollLeft = 0;
  }
  function close() {
    closeDetail();
    closeTypePicker();
    page.hidden = true;
    $('#app-surface').inert = false;
    $('#app').classList.remove('expert-market-open');
    $('.reference-clock').textContent = previousClock;
  }
  function back() {
    close();
    openSidebar();
    $('[data-nav="experts"]').focus({preventScroll:true});
  }
  function use(item, customPrompt) {
    installed.add(item.name);
    close();
    if (item === team) {
      window.CatpawExpertTeam.open();
      return;
    }
    newChat();
    currentExpert = item.name;
    fillPrompt(customPrompt || item.prompt || '');
  }
  function create() {
    showSheet(`<form class="expert-create-form"><h2 class="sheet-title" id="sheet-title">创建专家</h2>
      <label>名称<input name="name" required maxlength="50" autocomplete="off"></label>
      <label>描述<textarea name="description" required maxlength="300" rows="3"></textarea></label>
      <div><button type="button" data-action="close-sheet">取消</button><button type="submit">创建</button></div></form>`, 'expert-create-sheet');
    const form = sheet.querySelector('form');
    const {name, description} = form.elements;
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
      catalog.push({name:title, description:detail, intro:detail, version:'v1.0.0', category:'日常办公', tags:[]});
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
      if (button === typeTrigger) {
        if (typeOptions.hidden) openTypePicker();
        else closeTypePicker();
        return;
      }
      if (button.dataset.type) {
        type = button.dataset.type;
        closeTypePicker(true);
        render();
        return;
      }
      if (button.dataset.tab) return setTab(button.dataset.tab);
      if (button.dataset.use) return use(find(button.dataset.use));
      if (button.dataset.category) {
        category = button.dataset.category;
        render();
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
    if (button.hasAttribute('data-detail-use')) return detailItem && use(detailItem);
    if (button.hasAttribute('data-detail-prompt')) return detailItem && use(detailItem, button.dataset.detailPrompt);
    if (button.hasAttribute('data-detail-toggle')) {
      const introEl = detailBody.querySelector('.expert-detail-intro');
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      button.querySelector('span').textContent = expanded ? '展开' : '收起';
      introEl?.classList.toggle('is-clamped', expanded);
    }
  });
  detailPage.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDetail();
    }
  });
  page.addEventListener('keydown', event => {
    if (typePicker.contains(event.target)) {
      if (event.key === 'Escape' && !typeOptions.hidden) {
        event.preventDefault();
        event.stopPropagation();
        closeTypePicker(true);
        return;
      }
      if (['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
        event.preventDefault();
        if (typeOptions.hidden) openTypePicker();
        else {
          const index = options.indexOf(document.activeElement);
          options[event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length].focus({preventScroll:true});
        }
        return;
      }
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      if (event.target === search && search.value) { search.value = ''; render(); }
      else back();
    } else if (event.target.matches('[role=tab]') && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
      event.preventDefault();
      const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs[1] : [...tabs].find(button => button !== event.target);
      setTab(next.dataset.tab);
      next.focus();
    }
  });
  search.addEventListener('input', render);
  document.addEventListener('pointerdown', event => {
    if (!typePicker.contains(event.target)) closeTypePicker();
  });
  typePicker.addEventListener('focusout', event => {
    if (!typePicker.contains(event.relatedTarget)) closeTypePicker();
  });
  window.addEventListener('resize', () => { closeTypePicker(); fitAllTags(); });
  if (typeof ResizeObserver === 'function') new ResizeObserver(fitAllTags).observe(results);
  document.fonts?.ready?.then(fitAllTags);
  let scrollTimer;
  results.addEventListener('scroll', () => {
    closeTypePicker(true);
    results.classList.add('is-scrolling');
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => results.classList.remove('is-scrolling'), 350);
  }, {passive:true});
  window.CatpawExpertMarket = {
    find,
    avatar(name) {
      const item = find(name);
      return item?.art ? artwork(item).replace('class="expert-art"', 'class="expert-art expert-avatar"') : '';
    },
    open() {
      window.CatpawDemoKeyboard?.dismiss(true);
      previousClock = $('.reference-clock').textContent;
      $('.reference-clock').textContent = '18:48';
      $('#app').classList.add('expert-market-open');
      $('#app-surface').inert = true;
      page.hidden = false;
      setTab('market');
      requestAnimationFrame(fitAllTags);
      page.querySelector('[data-back]').focus({preventScroll:true});
    }
  };
})();
