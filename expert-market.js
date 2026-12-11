(() => {
  const asset = 'assets/expert-market/';
  const categories = ['全部', '日常办公', '数据分析', '设计与创作', '技术开发'];
  const types = [{value:'all', label:'全部'}, {value:'expert', label:'专家'}, {value:'team', label:'专家团'}];
  const featured = [
    {name:'商业分析专家', art:'business-analyst.png', category:'数据分析', description:'商业分析专家，从数据到洞察一站式服务', tags:['行业研究','经营分析'], prompt:'帮我调研下本周市场热点信息', question:'你想关注哪个行业和地区？确定范围后，我可以按事件、数据来源和业务影响整理本周热点。'},
    {name:'UI 设计师', art:'designer.jpg', category:'设计与创作', description:'协助梳理界面布局、组件状态和交互细节', tags:['UI 组件','组件库'], prompt:'帮我检查这个页面的布局', question:'请发一张页面截图，并告诉我用户在这一步要完成什么。我会对照检查布局、操作顺序和组件状态。'}
  ];
  const businessExperts = [
    ['开店选址评估','结合商圈、人流、客群、竞品、租金与交通，评估候选点位。',['商业选址','商圈分析','点位评估'],'帮我评估一个候选开店点位','候选铺位在哪里，计划开什么类型的店？如果有面积和月租，也请一起提供，我会据此梳理客群、周边竞品和成本。'],
    ['竞品对标专家','比较门店、客流、客群、流失去向、开关店情况。',['竞品对标','竞品客流与客群','竞品门店与区域'],'帮我对比两家门店的客群和客流','请提供要对比的门店、所在商圈和时间范围。我会先统一统计口径，再比较客流与客群构成。'],
    ['品牌经营与资本市场分析','结合品牌经营、财务披露与股票行情，分析经营表现。',['品牌经营','资本市场','经营与股价对照'],'帮我对照品牌经营数据与财务披露','你希望分析哪家品牌、哪个财季？请提供对应的经营数据或财报，我会对照门店变化、收入和利润。'],
    ['品牌经营洞察专家','解读连锁品牌门店、客流、客群、留存与复购表现。',['品牌经营洞察','门店与客流','客群与留存'],'帮我分析品牌的客群留存情况','请提供品牌、统计周期，以及各期新增顾客和回访顾客人数。我会先核对留存口径。']
  ].map(([name,description,tags,prompt,question]) => ({name,description,tags,prompt,question,category:'数据分析',art:'location.svg'}));
  const enterprise = {name:'美团企业版助手', art:'meituan.svg', category:'日常办公', description:'员工管理与消费规则配置、因公差旅查询及预订。', tags:['企业服务','企业管理','差旅预订'], prompt:'帮我查询因公差旅的预订规则', question:'你想核对交通、住宿还是审批规则？请提供公司的差旅标准，我可以帮你找出预订条件和需要提前审批的项目。'};
  const team = {name:'商圈选址专家团', type:'team', art:'../expert-team/location.jpg', category:'数据分析', description:'多位专家协作评估商圈的竞争环境与到访客群。', tags:['商圈选址','竞品分析','客群画像']};
  const catalog = [
    ...businessExperts,
    {name:'好业财 AI 销售分析专家', art:'haoyecai.svg', logoLabel:'AI销售分析专家', category:'数据分析', description:'连接妙手连接器「用友好业财」，用真实账套分析销售趋势。', tags:['销售趋势分析','客户贡献分析','未销订单跟踪'], prompt:'帮我分析本月销售趋势', question:'请提供本月销售明细和对比周期。我会按日期、商品和客户汇总销售额，再定位变化最大的项目。'},
    {name:'好业财库存参谋', art:'haoyecai.svg', logoLabel:'AI库存参谋', category:'数据分析', description:'连接妙手连接器「用友好业财」，用授权账套分析库存。', tags:['库存周转','呆滞积压','缺货与补货'], prompt:'帮我找出库存积压的商品', question:'请提供商品库存、最近出库日期和近一个月销量。我会按库龄和周转天数筛出需要优先核查的商品。'},
    team, enterprise, ...featured,
    {...mobileExperts.find(item => item.name === '前端工程师'), category:'技术开发', tags:['前端开发','页面交互'], prompt:'帮我实现这个页面的交互', question:'请发来页面设计或现有代码，并说明触发条件和预期状态。'}
  ];
  const installed = new Set([enterprise.name]);
  let tab = 'market';
  let category = '全部';
  let type = 'all';
  let previousClock;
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
      <div class="expert-featured" aria-label="精选专家"></div>
      <div class="expert-filter-bar">
        <div class="expert-categories" role="group" aria-label="专家分类"></div>
        <div class="expert-type-picker">
          <button type="button" class="expert-type-trigger" aria-label="专家类型：全部" aria-haspopup="listbox" aria-expanded="false" aria-controls="expert-type-options"><span>全部</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button>
          <div class="scheduled-task-menu expert-type-options" id="expert-type-options" role="listbox" aria-label="专家类型" hidden>${types.map(item => `<button type="button" role="option" aria-selected="${item.value === type}" data-type="${item.value}" tabindex="-1"><span>${item.label}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg></button>`).join('')}</div>
        </div>
      </div>
      <ul class="expert-market-list" aria-label="专家列表"></ul>
      <p class="expert-market-end" role="status"></p>
    </div>`;
  $('#app').append(page);
  const results = page.querySelector('.expert-market-results');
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
    return `<span class="expert-art" aria-hidden="true"><img src="${asset}${item.art}" alt="">${item.logoLabel ? `<small>${item.logoLabel}</small>` : ''}</span>`;
  }
  function tags(item) {
    return `<div class="expert-market-tags">${item.tags.map(tag => `<span>${tag}</span>`).join('')}</div>`;
  }
  function useButton(item) {
    return `<button type="button" class="expert-use" data-use="${escapeChatText(item.name)}" aria-label="立即使用${escapeChatText(item.name)}">立即使用</button>`;
  }
  const flame = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" stroke="none" d="M6 1c4 1 7 4.6 7 8.4a5 5 0 0 1-5 5.1 3.6 3.6 0 0 0 .1-4.9c-.1 1.5-.8 2.3-1.8 2.5a4.6 4.6 0 0 0-.7-4.6c0 1.4-.6 2.6-1.6 3.6C1.7 6.9 8.5 5.8 6 1Z"/></svg>';
  carousel.innerHTML = featured.map(item => `<article class="expert-feature-card">
    <div class="expert-feature-profile">${artwork(item)}<div class="expert-feature-copy">
      <div class="expert-feature-title"><h2>${item.name}</h2><span>${flame}精选</span></div>
      <p>${item.description}</p>${tags(item)}</div></div>
    <div class="expert-feature-footer"><img src="${asset}featured-chat.svg" alt=""><q>${item.prompt}</q>${useButton(item)}</div></article>`).join('');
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
    carousel.hidden = !isMarket || Boolean(needle) || category !== '全部' || type === 'team';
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
      if (!carousel.hidden && featured.includes(item)) return false;
      return [item.name,item.description,...item.tags].some(text => text.toLocaleLowerCase().includes(needle));
    });
    list.innerHTML = entries.map(item => `<li class="expert-market-row">
      ${artwork(item)}<div class="expert-list-copy"><div class="expert-list-title"><h2>${escapeChatText(item.name)}</h2>${item.type === 'team' ? '<span class="expert-team-badge">专家团</span>' : ''}</div>
      <p>${escapeChatText(item.description)}</p>${tags(item)}</div>${useButton(item)}</li>`).join('');
    end.textContent = entries.length ? '已加载全部' + (type === 'team' ? '专家团' : '专家') : '未找到相关' + (type === 'team' ? '专家团' : '专家');
    results.scrollTop = 0;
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
  function use(item) {
    installed.add(item.name);
    close();
    if (item === team) {
      window.CatpawExpertTeam.open();
      return;
    }
    newChat();
    currentExpert = item.name;
    fillPrompt(item.prompt || '');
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
      catalog.push({name:title, description:detail, category:'日常办公', tags:[]});
      installed.add(title);
      setTab('installed');
      closeSheet();
    });
  }
  page.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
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
  window.addEventListener('resize', () => closeTypePicker());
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
      page.querySelector('[data-back]').focus({preventScroll:true});
    }
  };
})();
