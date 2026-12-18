/* Local scheduled-task prototype; it does not create system automations. */
(() => {
  const app = document.querySelector('#app');
  const surface = document.querySelector('#app-surface');
  const status = document.querySelector('.status-bar');
  const statusMarkup = `<div class="reference-status"><span class="reference-time"><span class="reference-clock">15:36</span><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M9 3a3 3 0 0 1 5.7-1A7 7 0 0 1 20 9v7l2 3H5l-1-1 2-3V9a7 7 0 0 1 1-3ZM10 21h6a3 3 0 0 1-6 0Z"/><path d="m2 2 20 20" stroke="#f5f5f7" stroke-width="4"/><path d="m2 2 20 20" stroke="currentColor" stroke-width="2"/></svg></span><svg class="reference-indicators" viewBox="0 0 88 18" aria-hidden="true" fill="none" stroke="none"><g fill="#000"><rect x="0" y="6" width="4" height="5" rx="1"/><rect x="6" y="4" width="4" height="7" rx="1"/><rect x="12" y="2" width="4" height="9" rx="1"/><rect x="18" y="0" width="4" height="11" rx="1" fill="#c8c8c8"/><rect y="13" width="4" height="4" rx="1"/><rect x="6" y="13" width="4" height="4" rx="1"/><rect x="12" y="13" width="4" height="4" rx="1"/><rect x="18" y="13" width="4" height="4" rx="1"/></g><path d="M30 5a13 13 0 0 1 18 0M33 9a8.5 8.5 0 0 1 12 0" stroke="#000" stroke-width="2.6"/><path d="m35.5 12 3.5 4 3.5-4a5.5 5.5 0 0 0-7 0" fill="#000"/><rect x="57" y="1" width="27" height="14" rx="4" stroke="#999" stroke-width="1"/><path d="M86 5v6" stroke="#999" stroke-width="1.5"/><rect x="59" y="3" width="17" height="10" rx="2.5" fill="#62bf65"/><path d="m74-1-9 10h6l-2 9 10-12h-6l3-7" fill="#000" stroke="#fff" stroke-width=".8"/></svg></div>`;
  status.insertAdjacentHTML('beforeend', statusMarkup);
  const search = document.querySelector('#side-search');
  search.addEventListener('input', () => window.renderHistory());
  const page = document.createElement('section');
  page.id = 'scheduled-page'; page.className = 'scheduled-page'; page.hidden = true;
  page.setAttribute('aria-labelledby', 'scheduled-title');
  page.innerHTML = `<header class="scheduled-header"><button type="button" id="scheduled-back" aria-label="返回导航"><svg aria-hidden="true"><use href="#schedule-back"/></svg></button><h1 id="scheduled-title">定时任务</h1><button type="button" id="scheduled-create" aria-label="新建定时任务"><svg aria-hidden="true"><use href="#schedule-plus"/></svg></button></header><div class="scheduled-tabs" role="tablist" aria-label="定时任务分类"><button type="button" id="schedule-tab-active" role="tab" data-schedule-tab="active" aria-selected="true" aria-controls="scheduled-list">启用中</button><button type="button" id="schedule-tab-paused" role="tab" data-schedule-tab="paused" aria-selected="false" aria-controls="scheduled-list" tabindex="-1">已暂停</button><button type="button" id="schedule-tab-templates" role="tab" data-schedule-tab="templates" aria-selected="false" aria-controls="scheduled-list" tabindex="-1">模板</button></div><div id="scheduled-list" tabindex="0" role="tabpanel" aria-labelledby="schedule-tab-active"></div>`;
  app.append(page);
  let selectedTab = 'active';
  let tasks = [
    { id:'ai-brief', title:'AI 产品早报', description:'整理过去 24 小时 AI 产品的重要更新，重点关注 Claude、ChatGPT 和 Gemini。每条附原文链接，控制在 5 条以内。', repeat:'工作日', time:'08:30', project:'行业观察', state:'active' },
    { id:'design-followup', title:'检查今天的设计待办', description:'梳理「移动端改版」里今天到期和已逾期的任务，列出负责人、当前进度，以及需要我确认的事项。', repeat:'工作日', time:'17:30', project:'移动端改版', state:'active' },
    { id:'weekly-review', title:'整理本周项目周报', description:'汇总本周完成的设计、评审结论和未解决的问题，按「本周进展 / 风险与阻塞 / 下周计划」生成一份周报草稿。', repeat:'每周五', time:'16:00', project:'移动端改版', state:'active' },
    { id:'competitor-watch', title:'看看竞品有什么新变化', description:'查看 Notion、Linear 和飞书最近的版本更新，挑出与协作体验相关的变化，说明值得参考的地方。', repeat:'每天', time:'14:00', project:'竞品研究', state:'active' },
    { id:'research-digest', title:'用户访谈反馈汇总', description:'整理新增的访谈记录，归纳高频问题和典型原话，并标出还需要进一步验证的结论。', repeat:'工作日', time:'18:00', project:'用户研究', state:'paused' },
    { id:'monday-plan', title:'准备周一的项目同步会', description:'回顾上周遗留事项，整理本周里程碑和需要跨团队协调的问题，生成一份简短的会议提纲。', repeat:'每周一', time:'09:00', project:'项目管理', state:'paused' }
  ];
  const templates = window.CatpawScheduledTemplates.items;
  const svg = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const taskRuns = new Map();
  const runContent = {
    'ai-brief':[
      ['本周开篇早报：Gemini 发布新版多模态视觉理解模型并提升图表数据提取准确率，ChatGPT 推出定时任务（Tasks）测试版，支持按工作日周期推送信息摘要。',['Gemini：新版视觉模型在复杂柱状图、截图 UI 细节和手写白板识别上准确率显著提升。','ChatGPT：Tasks 定时任务进入公测，支持设置每日/工作日提醒并在完成后通过移动端推送通知。']],
      ['今日收录 2 条重要更新：ChatGPT 移动端上线历史对话语义检索，Claude 优化长表格与 Markdown 代码块在窄屏下的横向滚动阅读体验。',['ChatGPT：移动端侧边栏搜索支持按语义和主题回忆旧对话，不再局限于精确关键词匹配。','Claude：优化移动端窄屏下的表格、代码 Diff 与引用折叠样式，提升长回复扫读效率。']],
      ['今日看点：Claude 开放 MCP 工具连接目录并简化移动端授权流程，ChatGPT 搜索模式新增多来源观点对照卡片，Gemini 表格分析支持一键导出结构化图表。',['Claude：MCP 扩展目录上线，移动端可在对话内直接完成第三方工具授权与开关管理。','ChatGPT：联网搜索结果新增多来源观点对照视图，方便快速核验产品发布细节与官方原文。','Gemini：上传 Excel/CSV 后可直接生成交互式趋势图并导出高分辨率图片。']],
      ['过去 24 小时共整理 3 条更新：ChatGPT Canvas 支持行内局部改写与改动高亮 Diff，Claude 桌面端与移动端同步未发送草稿，Gemini 新增 Gmail 与日历联动定时摘要。',['ChatGPT：Canvas 文稿编辑新增行内局部改写与改动高亮 Diff，支持一键回退上一版本。','Claude：未发送的长输入草稿支持桌面与移动端云端同步，切设备可继续编辑。','Gemini：打通 Gmail 与日历的定时摘要触发，可在指定时间自动汇总未读重点邮件。']],
      ['今日更新相对精简：Gemini 推出 PDF 原文高亮定位引用，Claude 优化长对话上下文压缩策略。',['Gemini：上传 PDF 后点击回答中的角标可直接跳转至原文对应页码与高亮段落。','Claude：长对话自动压缩历史上下文时保留关键结论与待办约束，降低多轮迭代跑偏概率。']],
      ['重点关注 3 项更新：ChatGPT Projects 开放自定义指令与共享知识库权限，Claude Code 推出移动端任务进度同步与审批通知，Gemini Live 新增中英文混合口语自动切换能力。',['ChatGPT：Projects 支持为不同工作空间配置独立指令与文件权限，团队成员可按项目复用上下文。','Claude：Claude Code 新增移动端远程查看执行进度与权限确认，适合长耗时任务中途跟进。','Gemini：Gemini Live 优化中英文混合口语识别与多语种无缝切换，响应延迟进一步降低。']],
      ['过去 24 小时共收录 4 条核心更新：Claude 上线 Artifacts 多人协作编辑与版本对比，ChatGPT 移动端支持语音随时打断与实时画面标注，Gemini 扩展 Workspace 跨文档摘要并在移动端开放 Deep Research 快捷入口。',['Claude：Artifacts 新增多人协作评论与历史版本对比，支持在移动端直接预览交互原型并一键复制组件代码。','ChatGPT：iOS/Android 语音模式支持随时插话打断与实时画面标注，复杂问题可在对话中直接切换推理深度。','Gemini：Workspace 跨文档引用正式支持表格与幻灯片联动摘要，移动端首页新增 Deep Research 一键入口。','行业动态：多家头部团队正将「长任务定时执行 + 移动端结果回看」作为高频工作流重点打磨。']]
    ],
    'design-followup':[
      ['已整理本次设计待办，优先处理影响联调的事项。',['输入区：确认多行输入、附件与知识标签的排列规则。','知识选择：补充开启、单独指定及删除标签后的状态说明。','待确认：与研发核对小屏幕下的弹窗高度与滚动边界。']],
      ['本次重点跟进定时任务页面的交互闭环。',['任务列表：确认标题、描述和标签的层级与间距。','操作菜单：补齐暂停、编辑、立即运行和删除的反馈。','评审准备：整理需要产品确认的状态与异常分支。']],
      ['今天的待办已汇总，建议优先确认以下三项。',['任务编辑：检查保存、取消及返回后的数据一致性。','运行记录：核对每次执行的时间和对应回复。','交付检查：补齐空态、暂停态和长文案的展示说明。']]
    ]
  };
  function executionResult(task,index){
    const variants=runContent[task.id];
    if(variants)return variants[index%variants.length];
    return [
      ['本次已按任务要求整理结果，以下是需要跟进的重点。',[`「${task.project}」：回顾当前目标与已完成事项。`,'进展整理：归纳新增记录，区分已确认结论和待核实问题。','后续跟进：保留需要负责人确认的事项，供下一次执行继续对照。']],
      ['本次结果已补充到任务记录中。',['新增进展：整理本轮材料中的变化及相关背景。','待办更新：检查上次遗留事项，标出仍未解决的问题。','建议下一步：优先处理影响当前里程碑的事项。']],
      ['本轮汇总已完成，可结合前两次结果继续查看。',['重点结论：将重复出现的问题合并，保留典型例子。','风险与阻塞：单独列出依赖外部确认的信息。','下次关注：持续跟进已记录的待办，避免遗漏。']]
    ][index%3];
  }
  function runsFor(task){
    if(taskRuns.has(task.id))return taskRuns.get(task.id);
    const sampleCount=runContent[task.id]?.length ?? 3;
    const today=new Date(Date.now()+8*3600000),dates=[];
    for(let offset=0;dates.length<sampleCount&&offset<60;offset++){
      const date=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()-offset));
      const day=date.getUTCDay();
      if(task.repeat==='工作日'&&(day===0||day===6))continue;
      if(task.repeat==='每周一'&&day!==1||task.repeat==='每周五'&&day!==5)continue;
      const at=date.toISOString().slice(0,10)+'T'+task.time+':00+08:00';
      if(new Date(at)>new Date())continue;
      dates.push(at);
    }
    const runs=dates.reverse().map((at,index)=>{const [summary,items]=executionResult(task,index);return {id:task.id+'-'+at,at,prompt:task.description,summary,items,unread:dates.length>=2&&index===dates.length-2};});
    taskRuns.set(task.id,runs);return runs;
  }
  function openTaskConversation(task){
    closeTaskMenu(false);
    page.hidden=true;surface.inert=false;app.classList.remove('scheduled-open');
    window.CatpawTaskConversation.open(task,runsFor(task),()=>{
      surface.inert=true;page.hidden=false;app.classList.add('scheduled-open');app.classList.remove('task-conversation');
      const target = page.querySelector(`[data-scheduled-menu="${task.id}"]`) || page.querySelector('[role=tab][aria-selected=true]');
      target.focus({preventScroll:true});
    });
  }
  function render() {
    page.querySelectorAll('[role=tab]').forEach(tab => {
      const selected = tab.dataset.scheduleTab === selectedTab;
      tab.setAttribute('aria-selected', String(selected));tab.tabIndex = selected ? 0 : -1;
    });
    const list = page.querySelector('#scheduled-list');
    list.setAttribute('aria-labelledby', `schedule-tab-${selectedTab}`);
    const isTemplateList = selectedTab === 'templates';
    list.classList.toggle('scheduled-template-list', isTemplateList);
    if (isTemplateList) {
      list.innerHTML = templates.map(window.CatpawScheduledTemplates.row).join('');
      return;
    }
    const rows = tasks.filter(task => task.state === selectedTab);
    list.innerHTML = rows.length ? rows.map(task => `<article class="scheduled-card" data-edit-task="${task.id}" tabindex="0" aria-label="编辑任务：${escape(task.title)}"><div class="scheduled-card-heading"><h2>${escape(task.title)}</h2><button type="button" class="scheduled-more" data-scheduled-menu="${task.id}" aria-label="管理任务：${escape(task.title)}" aria-haspopup="menu" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><path d="M7 12C7 13.1046 6.10457 14 5 14C3.89543 14 3 13.1046 3 12C3 10.8954 3.89543 10 5 10C6.10457 10 7 10.8954 7 12Z"/><path d="M14 12C14 13.1046 13.1046 14 12 14C10.8954 14 10 13.1046 10 12C10 10.8954 10.8954 10 12 10C13.1046 10 14 10.8954 14 12Z"/><path d="M21 12C21 13.1046 20.1046 14 19 14C17.8954 14 17 13.1046 17 12C17 10.8954 17.8954 10 19 10C20.1046 10 21 10.8954 21 12Z"/></svg></button></div><p class="scheduled-description">${escape(task.description)}</p><div class="scheduled-metadata"><span>${svg('sidebar-clock')}${escape(task.repeat)} ${escape(task.time)}</span><span>${svg('schedule-folder')}${escape(task.project)}</span></div></article>`).join('') : `<p class="scheduled-empty">${selectedTab==='active'?'暂无启用中的定时任务':'暂无已暂停的定时任务'}</p>`;
  }
  function setTab(tab, focus = false) {
    closeTaskMenu(false);
    if (selectedTab !== tab) page.querySelector('#scheduled-list').scrollTop = 0;
    selectedTab = tab;
    render();
    if(focus)page.querySelector(`[data-schedule-tab="${tab}"]`).focus();
  }
  function open() {
    window.CatpawDemoKeyboard?.dismiss(true);
    window.closeSidebar();
    surface.inert = true;
    app.classList.add('scheduled-open');
    page.hidden = false;
    status.querySelector('.reference-clock').textContent = '15:29';
    setTab('active');
    page.querySelector('#scheduled-back').focus({preventScroll:true});
  }
  function back() {
    closeTaskMenu(false);page.hidden = true;app.classList.remove('scheduled-open');surface.inert = false;
    status.querySelector('.reference-clock').textContent = '15:36';
    window.openSidebar();
    document.querySelector('[data-nav=scheduled]').focus({preventScroll:true});
  }
  function editor(task = null, { isTemplate = false, onDone, returnTo = '#scheduled-create' } = {}) {
    closeTaskMenu(false);
    const previousSurfaceInert = surface.inert;
    const previousPageInert = page.inert;
    const previouslyScheduled = app.classList.contains('scheduled-open');
    surface.inert=true;
    page.inert=true;
    app.classList.add('scheduled-open');
    const editPage=document.createElement('section');editPage.className='scheduled-edit-page';
    function closeEditorPage() {
      if (!editPage.isConnected) return;
      editPage.remove();
      surface.inert=previousSurfaceInert;
      page.inert=previousPageInert;
      app.classList.toggle('scheduled-open',previouslyScheduled);
      if (onDone) onDone(task);
      else {
        const trigger = page.querySelector(returnTo) || page.querySelector('#scheduled-create');
        trigger.focus({preventScroll:true});
      }
    }
    editPage.setAttribute('aria-labelledby','scheduled-edit-title');
    const picker=(name,label,options,value)=>{
      const choices=[...new Set([value,...options])];
      return `<div class="task-edit-field"><label id="${name}-label">${label}</label><div class="task-edit-select"><input type="hidden" name="${name}" value="${escape(value)}"><button type="button" class="task-edit-select-trigger" aria-labelledby="${name}-label ${name}-value" aria-haspopup="listbox" aria-expanded="false" aria-controls="${name}-options"><span id="${name}-value"${value==='未选择'?' class="placeholder"':''}>${escape(value)}</span>${svg('chevron')}</button><div class="task-edit-options" id="${name}-options" role="listbox" aria-labelledby="${name}-label" hidden>${choices.map(option=>`<button type="button" role="option" aria-selected="${option===value}" data-value="${escape(option)}" tabindex="-1">${escape(option)}</button>`).join('')}</div></div></div>`;
    };
    editPage.innerHTML=`<header class="scheduled-header task-edit-header"><button type="button" id="task-edit-back" aria-label="返回定时任务">${svg('schedule-back')}</button><h1 id="scheduled-edit-title">${task&&!isTemplate?'编辑定时任务':'新建定时任务'}</h1><span class="task-edit-header-spacer" aria-hidden="true"></span></header><form id="schedule-editor" class="task-edit-form"><div class="task-edit-fields"><div class="task-edit-field"><div class="task-edit-label"><label for="task-edit-name">任务名称</label><span id="task-name-count">${Array.from(task?.title||'').length}/100</span></div><input id="task-edit-name" name="title" required maxlength="100" value="${escape(task?.title||'')}" aria-describedby="task-name-count"></div>${picker('project','工作空间',['默认项目','行业观察','移动端改版','竞品研究','用户研究','项目管理'],task?.project||'默认项目')}${picker('model','模型',['Auto','Claude Sonnet 4.5','GPT-5'],task?.model||'Auto')}<div class="task-edit-field"><label for="task-edit-prompt">提示词</label><textarea id="task-edit-prompt" name="description" required>${escape(task?.description||'')}</textarea></div>${picker('skill','Skill',['未选择','制作 PPT','数据分析','网站开发'],task?.skill||'未选择')}${picker('expert','专家',['未选择','产品顾问','数据开发','前端开发'],task?.expert||'未选择')}<div class="task-edit-field"><label>定时设置</label><div class="task-schedule-group">${picker('repeat','重复',['工作日','每天','每周一','每周五'],task?.repeat||'工作日')}<label class="task-time-row" for="task-edit-time"><span>时间</span><input id="task-edit-time" type="time" name="time" required value="${escape(task?.time||'09:00')}"></label></div></div></div><footer class="task-edit-footer"><button type="button" id="task-edit-cancel">取消</button><button type="submit">保存</button></footer></form>`;
    app.append(editPage);
    const form=editPage.querySelector('form');
    const closePickers=()=>editPage?.querySelectorAll('.task-edit-select').forEach(select=>{select.querySelector('[role=listbox]').hidden=true;select.querySelector('[aria-haspopup]').setAttribute('aria-expanded','false');});
    editPage.querySelector('#task-edit-back').addEventListener('click',closeEditorPage);
    editPage.querySelector('#task-edit-cancel').addEventListener('click',closeEditorPage);
    editPage.addEventListener('click',event=>{
      const trigger=event.target.closest('.task-edit-select-trigger');
      if(trigger){const list=trigger.nextElementSibling,opening=list.hidden;closePickers();if(opening){
        list.hidden=false;list.style.top='';list.style.bottom='';list.style.maxHeight='';trigger.setAttribute('aria-expanded','true');
        const fields=editPage.querySelector('.task-edit-fields'),bounds=fields.getBoundingClientRect(),rect=trigger.getBoundingClientRect(),scale=editPage.getBoundingClientRect().width/editPage.offsetWidth;
        const below=(bounds.bottom-rect.bottom)/scale-8,above=(rect.top-bounds.top)/scale-8;
        if(below<list.offsetHeight&&above>below){list.style.top='auto';list.style.bottom='calc(100% + 4px)';list.style.maxHeight=Math.max(44,Math.min(176,above))+'px';}
        else list.style.maxHeight=Math.max(44,Math.min(176,below))+'px';
        list.querySelector('[aria-selected=true]').focus({preventScroll:true});
      }return;}
      const option=event.target.closest('[role=option]');
      if(option){const select=option.closest('.task-edit-select');select.querySelector('input').value=option.dataset.value;const label=select.querySelector('.task-edit-select-trigger span');label.textContent=option.dataset.value;label.classList.toggle('placeholder',option.dataset.value==='未选择');select.querySelectorAll('[role=option]').forEach(item=>item.setAttribute('aria-selected',String(item===option)));closePickers();select.querySelector('[aria-haspopup]').focus({preventScroll:true});return;}
      closePickers();
    });
    editPage.querySelector('.task-edit-fields').addEventListener('scroll',closePickers,{passive:true});
    editPage.addEventListener('keydown',event=>{
      const list=event.target.closest('[role=listbox]');
      if(list&&['ArrowDown','ArrowUp','Home','End'].includes(event.key)){event.preventDefault();const options=[...list.children],index=options.indexOf(document.activeElement);options[event.key==='Home'?0:event.key==='End'?options.length-1:(index+(event.key==='ArrowDown'?1:-1)+options.length)%options.length].focus({preventScroll:true});return;}
      if(event.key==='Escape'){event.preventDefault();event.stopPropagation();if(list){const trigger=list.previousElementSibling;closePickers();trigger.focus({preventScroll:true});}else closeEditorPage();}
      if(event.key==='Tab'&&list)closePickers();
    });
    form.addEventListener('input',()=>{form.elements.title.setCustomValidity('');form.elements.description.setCustomValidity('');editPage.querySelector('#task-name-count').textContent=Array.from(form.elements.title.value).length+'/100';});
    form.addEventListener('submit',event=>{
      event.preventDefault();const values=new FormData(form),title=values.get('title').trim(),description=values.get('description').trim();
      if(!title||!description){const field=form.elements[!title?'title':'description'];field.setCustomValidity('请输入内容');field.reportValidity();return;}
      const record={id:task&&!isTemplate?task.id:`task-${Date.now()}`,title,description,repeat:values.get('repeat'),time:values.get('time'),project:values.get('project'),model:values.get('model'),skill:values.get('skill'),expert:values.get('expert'),state:task&&!isTemplate?task.state:'active'};
      if(task && !isTemplate) Object.assign(task,record);
      else tasks.push(record);
      if (onDone) render();
      else setTab(record.state);
      closeEditorPage();window.toast('已保存定时任务');
    });
    editPage.querySelector('#task-edit-back').focus({preventScroll:true});
    return closeEditorPage;
  }
  let taskMenu = null;
  let taskMenuTrigger = null;
  const dismissTaskMenu = () => closeTaskMenu(false);
  function closeTaskMenu(restoreFocus = true) {
    if (!taskMenu) return;
    taskMenu.parentElement?.removeEventListener('scroll', dismissTaskMenu, true);
    taskMenu.remove();taskMenu=null;
    taskMenuTrigger?.setAttribute('aria-expanded','false');
    if (restoreFocus && taskMenuTrigger?.isConnected) taskMenuTrigger.focus({preventScroll:true});
    taskMenuTrigger=null;
  }
  function menu(id, trigger, host = page, historyActions = null) {
    const task=tasks.find(item=>item.id===id);
    if(!task || !trigger?.isConnected || !host?.isConnected)return;
    if(taskMenuTrigger===trigger){closeTaskMenu();return;}
    closeTaskMenu(false);
    taskMenuTrigger=trigger;
    trigger.setAttribute('aria-expanded','true');
    taskMenu=document.createElement('div');
    taskMenu.className='scheduled-task-menu';taskMenu.setAttribute('role','menu');
    taskMenu.title='保持ios/安卓原生';
    taskMenu.setAttribute('aria-label',task.title+'的操作');
    const menuIcon=name=>`<img class="task-menu-asset" src="assets/figma/task-menu/${name}.svg" alt="">`;
    const actions = [
      ['run', '立即运行', menuIcon('run-now')],
      ['toggle', task.state === 'active' ? '暂停' : '启用', menuIcon(task.state === 'active' ? 'pause' : 'run')],
      ['edit', '编辑', menuIcon('edit')],
      ['delete', '删除', menuIcon('delete')]
    ];
    if (!historyActions) actions.unshift(['conversation', '打开任务对话', menuIcon('conversation')]);
    taskMenu.innerHTML = actions.map(([action, label, icon]) =>
      `<button type="button" role="menuitem" data-task-action="${action}"${action === 'delete' ? ' class="delete"' : ''}>${icon}<span>${label}</span></button>`
    ).join('');
    taskMenu.querySelector('[data-task-action="conversation"]')?.after(document.createElement('hr'));
    host.append(taskMenu);
    const rect=trigger.getBoundingClientRect(),bounds=host.getBoundingClientRect();
    const scale=bounds.width/host.offsetWidth;
    const width=taskMenu.offsetWidth,height=taskMenu.offsetHeight;
    const left=Math.max(16,Math.min(host.clientWidth-width-16,(rect.right-bounds.left)/scale-width));
    const anchorTop = historyActions ? (rect.bottom - bounds.top) / scale + 4 : (rect.top - bounds.top) / scale;
    const top = Math.max(8, Math.min(anchorTop, host.clientHeight-height-12));
    taskMenu.style.left=(left+host.scrollLeft)+'px';taskMenu.style.top=(top+host.scrollTop)+'px';
    taskMenu.querySelector('button').focus({preventScroll:true});
    host.addEventListener('scroll', dismissTaskMenu, true);
    taskMenu.addEventListener('click',event=>{
      event.stopPropagation();
      const button=event.target.closest('[data-task-action]');if(!button)return;
      const action=button.dataset.taskAction;
      closeTaskMenu(false);
      if(action==='conversation'){openTaskConversation(task);return;}
      if(action==='edit'){
        if (historyActions) {
          const startEdit = (onDone = () => trigger.focus({preventScroll:true})) => editor(task, {onDone});
          if (historyActions.onEdit) historyActions.onEdit(startEdit);
          else startEdit();
        } else editor(task, {returnTo: `[data-scheduled-menu="${id}"]`});
        return;
      }
      if(action==='run'){
        const runs=runsFor(task),[summary,items]=executionResult(task,runs.length);
        const run={id:task.id+'-manual-'+Date.now(),at:new Date().toISOString(),prompt:task.description,summary,items,manual:true,unread:true};
        runs.push(run);
        window.toast('已模拟运行，可在运行记录中查看');
        trigger.focus({preventScroll:true});
        historyActions?.onRun?.(task, run);
        return;
      }
      if(action==='toggle')task.state=task.state==='active'?'paused':'active';
      if(action==='delete')tasks=tasks.filter(item=>item.id!==id);
      render();
      if (historyActions) {
        trigger.focus({preventScroll:true});
        if (action==='toggle') historyActions.onToggle?.(task);
        if (action==='delete') historyActions.onDelete?.(task);
      } else page.querySelector(`[data-schedule-tab="${selectedTab}"]`).focus({preventScroll:true});
    });
    taskMenu.addEventListener('keydown',event=>{
      const buttons=[...taskMenu.querySelectorAll('button')],index=buttons.indexOf(document.activeElement);
      if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
        event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[next].focus();
      }
      if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeTaskMenu();}
      if(event.key==='Tab')closeTaskMenu();
    });
  }
  document.addEventListener('pointerdown',event=>{
    if(taskMenu&&!taskMenu.contains(event.target)&&!taskMenuTrigger?.contains(event.target))closeTaskMenu(false);
  },true);
  window.addEventListener('resize',dismissTaskMenu);
  page.querySelector('#scheduled-back').addEventListener('click',back);
  page.querySelector('#scheduled-create').addEventListener('click',()=>editor());
  page.addEventListener('click', event => {
    const tab=event.target.closest('[data-schedule-tab]');if(tab)setTab(tab.dataset.scheduleTab);
    const template=event.target.closest('[data-template]');if(template){editor(templates.find(item=>item.id===template.dataset.template),{isTemplate: true, returnTo: `[data-template="${template.dataset.template}"]`});return;}
    const more=event.target.closest('[data-scheduled-menu]');if(more){menu(more.dataset.scheduledMenu,more);return;}
    const card = event.target.closest('[data-edit-task]');
    if (card) {
      const task = tasks.find(item => item.id === card.dataset.editTask);
      editor(task, {returnTo: `[data-edit-task="${task.id}"]`});
    }
  });
  page.querySelector('#scheduled-list').addEventListener('keydown',event=>{
    if(event.target.matches('.scheduled-card')&&['Enter',' '].includes(event.key)){event.preventDefault();event.target.click();}
  });
  page.querySelector('.scheduled-tabs').addEventListener('keydown',event=>{
    const tabs=['active','paused','templates'];const current=tabs.indexOf(selectedTab);
    if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
      event.preventDefault();setTab(tabs[event.key==='Home'?0:event.key==='End'?2:(current+(event.key==='ArrowRight'?1:2))%3],true);
    }
  });
  document.addEventListener('keydown', event=>{
    if(event.key==='Escape'&&!page.hidden&&document.querySelector('#modal-layer').hidden)back();
  });
  window.CatpawScheduled={
    open, back,
    openConversationPreview() {
      app.querySelector('.scheduled-edit-page #task-edit-back')?.click();
      open();
      const task = tasks.find(item => item.state === 'active') || tasks[0];
      if (!task) return false;
      if (task.state !== selectedTab) setTab(task.state);
      openTaskConversation(task);
      return true;
    },
    hasTask: id => tasks.some(task => task.id === id),
    runTask(id) {
      const task = tasks.find(item => item.id === id);
      if (!task) return null;
      const runs = runsFor(task), [summary, items] = executionResult(task, runs.length);
      const run = { id: task.id + '-manual-' + Date.now(), at: new Date().toISOString(), prompt: task.description, summary, items, manual: true, unread: true };
      runs.push(run);
      return { task, run };
    },
    toggleTask(id) {
      const task = tasks.find(item => item.id === id);
      if (!task) return null;
      task.state = task.state === 'active' ? 'paused' : 'active';
      render();
      return task;
    },
    editTask(id, onDone) {
      const task = tasks.find(item => item.id === id);
      if (!task) return false;
      editor(task, { onDone });
      return true;
    },
    deleteTask(id) {
      const exists = tasks.some(item => item.id === id);
      if (!exists) return false;
      tasks = tasks.filter(item => item.id !== id);
      taskRuns.delete(id);
      render();
      return true;
    },
    showHistoryMenu: (id, trigger, host, actions = {}) => menu(id, trigger, host, actions),
    closeMenu: dismissTaskMenu
  };
  if (document.body.dataset.page === 'design-demo' || new URLSearchParams(location.search).get('task') === 'scheduled') {
    const brief = tasks.find(task => task.id === 'ai-brief');
    window.CatpawTaskConversation.addToHistory(brief, runsFor(brief), open);
    const followup = tasks.find(task => task.id === 'design-followup');
    window.CatpawTaskConversation.addToHistory(followup, runsFor(followup), open,
      '检查今天的设计待办，汇总「移动端改版」的到期和逾期事项');
  }
})();
