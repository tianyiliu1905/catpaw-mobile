const $ = (selector) => document.querySelector(selector);
const icon = (name) => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const skills = [
  ['catpaw-pptx', '使用 catdeck 创建与编辑 PowerPoint 演示文稿，支持视觉风格定制', 'palette'],
  ['docx', '文档创建、编辑与分析，支持修订、批注和格式保留', 'document'],
  ['expert-manager', '创建、管理和更新专家 (Expert)，扩展 AI 能力', 'palette'],
  ['pdf', 'PDF 处理工具：文本提取、合并拆分、表单填写', 'document'],
  ['pptx', '读取、编辑及合并拆分已有 PPT 演示文稿；创建或生成演示文稿', 'document'],
  ['skill-creator', '创建和更新技能，让 Catpaw 更懂你的工作方式', 'document'],
  ['xlsx', '创建和分析电子表格，处理数据、公式与图表', 'document'],
];

// Expert identities and avatars are reused from catpaw-desktop-ui/app.js.
const mobileExperts = [
  {name:'数据开发', description:'搭建数据流程，处理复杂数据任务', palette:'data'},
  {name:'产品顾问', description:'梳理用户需求，完善产品方案', palette:'product'},
  {name:'数据分析师', description:'洞察数据变化，提炼业务结论', palette:'analysis'},
  {name:'前端工程师', description:'实现页面交互，优化使用体验', palette:'frontend'}
];
let currentExpert = '';
  function mobileExpertAvatar(name, rounded = false) {
    const marketArt = window.CatpawExpertMarket?.avatar(name);
    if (marketArt) return marketArt;
    const palette = mobileExperts.find(expert => expert.name === name)?.palette || 'data';
    return `<svg class="expert-avatar${rounded ? ' expert-avatar-rounded' : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${rounded ? `<rect width="24" height="24" rx="6" fill="var(--expert-${palette}-background)"/>` : `<circle cx="12" cy="12" r="12" fill="var(--expert-${palette}-background)"/>`}<path d="M4.2 24V12.3c0-3.4 1-6.5 2.8-8.9l2 3.4a8.5 8.5 0 0 1 6.4-.5l1.3-2.9c2 2.8 3.3 5.6 3.3 8.9 0 3.2-1.2 5.3-3.2 6.1-.5.2-.6.5-.6 1V24Z" fill="var(--expert-${palette}-face)"/><circle cx="10.6" cy="11.7" r="1" fill="var(--expert-${palette}-accent)"/><circle cx="15.8" cy="11.4" r="1" fill="var(--expert-${palette}-accent)"/></svg>`;
  }
function pickerSheetHeader(title, fromAdd = false) {
  const back = fromAdd ? '<button type="button" class="picker-sheet-back" data-action="back-to-add" aria-label="返回添加面板"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m14 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' : '<span></span>';
  return `<div class="picker-sheet-heading">${back}<h2 class="sheet-title" id="sheet-title">${title}</h2><span aria-hidden="true"></span></div>`;
}
function openExperts({ fromAdd = false } = {}) {
  const selected = window.CatpawExpertMarket?.find(currentExpert);
  const choices = selected && !mobileExperts.some(expert => expert.name === selected.name) ? [selected, ...mobileExperts] : mobileExperts;
  showSheet(`${pickerSheetHeader('我的专家', fromAdd)}<div class="mobile-expert-list" role="group" aria-label="选择专家">${choices.map(expert => `<button type="button" class="mobile-expert-row" data-expert="${escapeChatText(expert.name)}" aria-pressed="${expert.name === currentExpert}">${mobileExpertAvatar(expert.name,true)}<span class="mobile-expert-copy"><strong>${escapeChatText(expert.name)}</strong><small>${escapeChatText(expert.description)}</small></span><span class="mobile-expert-state">${expert.name===currentExpert?'已选':''}</span></button>`).join('')}</div>`, 'experts-sheet');
}
let currentSkill = '';
let model = 'Auto';
let lastFocus;
let closeTimer;
let toastTimer;
const history = ['搜索关键词信息并整理要点'];
const savedChats = new Map();
const scheduledConversations = new Map();
const chatTitles = new Map();
const pinnedChats = new Set();
const chatFiles = new Map();
let activeChat = '搜索关键词信息并整理要点';
function newConversationKey(title) {
  let key = title;
  for (let suffix = 2; history.includes(key); suffix++) key = title + ' (' + suffix + ')';
  return key;
}
let replyTimer;
let generating = false;
const layer = $('#modal-layer');
const sheet = $('#sheet');
const content = $('#sheet-content');

function showSheet(html, type = '') {
  clearTimeout(closeTimer);
  if (layer.hidden) lastFocus = document.activeElement;
  layer.classList.remove('closing');
  layer.hidden = false;
  sheet.className = `sheet ${type}`;
  const isAlert = type.split(' ').includes('native-alert-dialog');
  sheet.setAttribute('role', isAlert ? 'alertdialog' : 'dialog');
  sheet.title = isAlert ? '保持ios/安卓原生' : '';
  const hasReviewControls = type.startsWith('team-sheet') && document.body.classList.contains('team-review-page');
  sheet.setAttribute('aria-modal', String(!hasReviewControls));
  if (!type.split(' ').includes('knowledge-sheet')) $('#knowledge-trigger').setAttribute('aria-expanded', 'false');
  $('#sheet-handle').hidden = ['knowledge-sheet','skills-sheet','experts-sheet','commands-sheet','add-sheet','native-alert-dialog'].includes(type.split(' ')[0]);
  content.innerHTML = html;
  $('#app-surface').inert = true;
  document.querySelectorAll('#scheduled-page:not([hidden]), .expert-market-page:not([hidden])').forEach(page => page.inert = true);
  // Focusing the entering sheet must not scroll the phone underneath it.
  sheet.focus({ preventScroll: true });
}
function closeSheet() {
  if (layer.hidden || layer.classList.contains('closing')) return;
  if (sheet.classList.contains('team-sheet')) window.CatpawExpertTeam?.dismissSheet();
  layer.classList.add('closing');
  $('#app-surface').inert = $('#app').matches('.scheduled-open, .expert-market-open');
  document.querySelectorAll('#scheduled-page, .expert-market-page').forEach(page => page.inert = false);
  closeTimer = setTimeout(() => {
    layer.hidden = true;
    layer.classList.remove('closing');
    $('#app-surface').inert = $('#app').matches('.scheduled-open, .expert-market-open');
    document.querySelectorAll('#scheduled-page, .expert-market-page').forEach(page => page.inert = false);
    if (sheet.contains(document.activeElement) || document.activeElement === document.body) lastFocus?.focus({ preventScroll: true });
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180);
}
function showConfirmDialog({ title, message = '', confirmLabel = '删除', cancelLabel = '取消', onConfirm }) {
  showSheet(
    `<div class="native-action-group">` +
      `<div class="native-alert-body">` +
        `<h2 class="native-alert-title" id="sheet-title">${escapeChatText(title)}</h2>` +
        (message ? `<p class="native-alert-message">${escapeChatText(message)}</p>` : '') +
      `</div>` +
      `<button type="button" class="native-alert-btn destructive" id="confirm-dialog-confirm">${escapeChatText(confirmLabel)}</button>` +
    `</div>` +
    `<div class="native-action-cancel-group">` +
      `<button type="button" class="native-alert-btn cancel" id="confirm-dialog-cancel">${escapeChatText(cancelLabel)}</button>` +
    `</div>`,
    'native-alert-dialog'
  );
  $('#confirm-dialog-cancel').onclick = closeSheet;
  $('#confirm-dialog-confirm').onclick = () => onConfirm?.();
}
window.showConfirmDialog = showConfirmDialog;
function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').hidden = false;
  toastTimer = setTimeout(() => $('#toast').hidden = true, 2400);
}
function openAdd() {
  showSheet(`<h2 id="sheet-title" hidden>添加到对话</h2><div class="attachment-grid">${[['camera','拍照'],['image','相册'],['file','文件'],['book','资料库']].map(([name,label]) => `<button class="attachment-tile" data-attachment="${name}">${icon(name)}<span>${label}</span></button>`).join('')}</div>${[['brain','专家','experts'],['book','知识库','knowledge'],['skills','技能','skills'],['terminal','自定义命令','commands']].map(([name,label,action])=>`<button class="action-row" data-action="${action}"><span class="row-icon">${icon(name)}</span><strong>${label}</strong></button>`).join('')}`, 'add-sheet');
}
function openSkills({ fromAdd = false } = {}) {
  showSheet(`${pickerSheetHeader('我的技能', fromAdd)}<div class="skill-list">${skills.map(([name,description,type],i)=>`<button class="skill-row" data-skill="${i}"><span class="skill-art ${type}">${type==='palette'?'<img src="assets/logo.png" alt="">':`<img src="assets/${{docx:'artifact-doc',pdf:'artifact-pdf',pptx:'artifact-ppt','skill-creator':'artifact-markdown',xlsx:'artifact-excel'}[name]}.svg" alt="">`}</span><span class="skill-copy"><span class="skill-name">${name}<span class="badge">内置</span></span><span class="skill-description">${description}</span></span></button>`).join('')}</div>`, 'skills-sheet');
}
function selectSkill(index) {
  currentSkill = skills[index][0];
  $('#selected-skill').innerHTML = `${icon('skills')}<span>${currentSkill}</span><button type="button" id="remove-skill" aria-label="移除技能">${icon('close')}</button>`;
  $('#selected-skill').hidden = false;
  updateInput();
  closeSheet();
}
function fillPrompt(text) {
  $('#message').value = text;
  updateInput();
  $('#message').focus();
}
function syncExpertTag() {
  $('#expert-context').hidden=!currentExpert;
  $('#expert-trigger').innerHTML=currentExpert?`${mobileExpertAvatar(currentExpert)}<span>${escapeChatText(currentExpert)}</span>`:'';
  $('#composer-contexts').hidden=!currentExpert && !$('#message').knowledgeEnabled && $('#selected-skill').hidden;
}
function updateInput() {
  syncExpertTag();
  const input = $('#message');
  const form = $('#chat-form');
  const hasText = Boolean(input.value.trim());
  const hasContext = !$('#selected-skill').hidden || !$('#attachment-preview').hidden;
  const editing = form.contains(document.activeElement) || $('#app').classList.contains('keyboard-open');
  form.classList.remove('is-multiline');
  input.style.height = '24px';
  const multiline = editing || hasContext || (hasText && (input.value.includes('\n') || input.scrollHeight > 25));
  form.classList.toggle('is-multiline', multiline);
  form.classList.toggle('has-message', hasText);
  if (multiline) {
    input.style.height = '0px';
    input.style.height = Math.min(168, Math.max(48, input.scrollHeight)) + 'px';
  }
  input.style.overflowY = input.scrollHeight > 168 ? 'auto' : 'hidden';
  $('#expand-input').hidden = !multiline;
  $('#app').style.setProperty('--context-extra-height',Math.max(0,$('#composer-contexts').offsetHeight-28)+'px');
  $('#voice-button').hidden = generating || (hasText && !multiline);
  $('#send-button').hidden = !hasText || generating;
  $('#stop-button').hidden = !generating;
}
$('#add-button').addEventListener('click', openAdd);
$('#backdrop').addEventListener('click', closeSheet);
$('#sheet-handle').addEventListener('click', closeSheet);
document.addEventListener('keydown', event => {
  if ($('#app').classList.contains('sidebar-open')) {
    if (event.key === 'Escape') closeSidebar();
    if (event.key === 'Tab') {
      const buttons = [...$('#side-nav').querySelectorAll('button,input')].filter(el => el.getClientRects().length);
      if (event.shiftKey && document.activeElement === buttons[0]) {event.preventDefault();buttons.at(-1).focus({preventScroll:true});}
      else if (!event.shiftKey && document.activeElement === buttons.at(-1)) {event.preventDefault();buttons[0].focus({preventScroll:true});}
    }
    return;
  }
  if (layer.hidden) return;
  if (event.key === 'Escape') closeSheet();
  if (sheet.getAttribute('aria-modal') === 'false') return;
  if (event.key === 'Tab') {
    const items = [...sheet.querySelectorAll('button:not(:disabled),input,textarea,a[href],summary')].filter(el => el.getClientRects().length);
    const first = items[0], last = items.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === sheet)) {event.preventDefault();last?.focus({ preventScroll: true });}
    else if (!event.shiftKey && document.activeElement === last) {event.preventDefault();first?.focus({ preventScroll: true });}
  }
});
content.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.skill !== undefined) return selectSkill(Number(button.dataset.skill));
  const action = button.dataset.action;
  if (action === 'close-sheet') return closeSheet();
  if (action === 'back-to-add') return openAdd();
  const fromAdd = sheet.classList.contains('add-sheet');
  if (action === 'knowledge') return window.CatpawKnowledge.open({ fromAdd });
  if (action === 'skills') return openSkills({ fromAdd });
  if (action === 'experts') return openExperts({ fromAdd });
  if (action === 'commands') return showSheet(`${pickerSheetHeader('自定义命令', fromAdd)}<div class="simple-list">${['总结这段内容','润色这段文字','翻译成英文'].map(name=>`<button class="action-row" data-command="${name}"><span class="row-icon">${icon('terminal')}</span>${name}</button>`).join('')}</div>`, 'commands-sheet');
  if (button.dataset.expert) {currentExpert=button.dataset.expert;updateInput();closeSheet();$('#message').focus({preventScroll:true});return;}
  if (button.dataset.command) {closeSheet();fillPrompt(`${button.dataset.command}：`);return;}
  if (button.dataset.model) {model=button.dataset.model;$('#model-button').textContent=model;closeSheet();return;}
  if (button.dataset.project) {$('#current-project').textContent=button.dataset.project;$('#side-project-name').textContent=button.dataset.project;closeSheet();return;}
  if (button.dataset.history !== undefined) {closeSheet();openHistory(Number(button.dataset.history));return;}
  if (action === 'new') {newChat();closeSheet();return;}
  const attachment = button.dataset.attachment;
  if (attachment === 'book') {showSheet('<h2 class="sheet-title" id="sheet-title">资料库</h2><p class="sheet-note">把常用资料放在这里，随时带入对话。</p><button class="action-row" data-attachment="file"><span class="row-icon">'+icon('plus')+'</span>添加本地资料</button>');return;}
  const input = {camera:'#camera-input',image:'#photo-input',file:'#file-input'}[attachment];
  if (input) {$(input).click();closeSheet();}
});
$('#expert-trigger').addEventListener('click',()=>openExperts());
$('#remove-expert').addEventListener('click',()=>{currentExpert='';updateInput();});
$('#selected-skill').addEventListener('click', event => {if(event.target.closest('#remove-skill')) {currentSkill='';$('#selected-skill').hidden=true;updateInput();}});
document.querySelectorAll('[data-prompt]').forEach(button=>button.addEventListener('click',()=>fillPrompt(button.dataset.prompt)));
document.querySelectorAll('input[type=file]').forEach(input=>input.addEventListener('change',()=>{if(!input.files.length)return;$('#attachment-preview').textContent='附件：'+[...input.files].map(file=>file.name).join('、');$('#attachment-preview').hidden=false;updateInput();toast(`已添加 ${input.files.length} 个附件`);}));
$('#model-button').addEventListener('click',()=>showSheet(`<h2 class="sheet-title" id="sheet-title">选择模式</h2><div class="simple-list">${['Auto','快速','深度思考'].map(name=>`<button class="action-row" data-model="${name}">${name}${name===model?icon('check'):''}</button>`).join('')}</div>`));
$('#project-button').addEventListener('click',()=>showSheet(`<h2 class="sheet-title" id="sheet-title">选择项目</h2><div class="simple-list">${['默认项目','日常灵感','工作空间'].map(name=>`<button class="action-row" data-project="${name}">${name}${name===$('#current-project').textContent?icon('check'):''}</button>`).join('')}</div>`));
$('#cloud-button').addEventListener('click',()=>toast('云端模式 · 设计演示'));
$('#more-button').addEventListener('click', openConversationMenu);
$('#menu-button').addEventListener('click', openSidebar);
$('#message').addEventListener('input',updateInput);
$('#message').addEventListener('focus',() => {
  // Desktop keyboard coordinates expansion and movement in one layout update.
  if (!window.CatpawDemoKeyboard) updateInput();
});
$('#message').addEventListener('blur',() => requestAnimationFrame(updateInput));
// Empty drafts collapse on an outside tap, including after selecting knowledge.
document.addEventListener('pointerdown', event => {
  if (event.target.closest('#chat-form,#demo-keyboard,#editor-layer')) return;
  if ($('#message').value.trim()) return;
  if ($('#chat-form').contains(document.activeElement)) document.activeElement.blur();
  updateInput();
}, true);

$('#message').addEventListener('keydown',event=>{if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)&&!event.isComposing){event.preventDefault();$('#chat-form').requestSubmit();}});
$('#chat-form').addEventListener('submit',event=>{
  event.preventDefault();
  const text=$('#message').value.trim();
  if(!text)return;
  if (generating) finishReply();
  if ($('#conversation').hidden || scheduledConversations.has(activeChat)) {
    activeChat = newConversationKey(text);
    if (activeChat !== text) chatTitles.set(activeChat, text);
    $('#conversation').replaceChildren();
  }
  if (!history.includes(activeChat)) history.unshift(activeChat);
  const attachments=[...document.querySelectorAll('input[type=file]')].flatMap(input=>[...input.files].map(file=>file.name));
  if(attachments.length)chatFiles.set(activeChat,[...new Set([...(chatFiles.get(activeChat)||[]),...attachments])]);
  enterConversation();
  const user=document.createElement('div');user.className='message user';user.textContent=text;
  const knowledge = $('#message').knowledgeBases || [];
  if (knowledge.length) {
    const references = document.createElement('div');references.className='message-knowledge';
    references.textContent='知识库：'+knowledge.join('、');user.append(references);
  }
  if (window.CatpawExpertTeam?.send(activeChat, user)) {
    window.CatpawKnowledge?.clear();
    $('#message').value='';
    $('#attachment-preview').hidden=true;
    document.querySelectorAll('input[type=file]').forEach(input=>input.value='');
    updateInput();
    return;
  }
  $('#conversation').append(user);
  const reply=document.createElement('div');reply.className='message assistant';
  reply.innerHTML = answerMarkup(text);
  $('#conversation').append(reply);
  const status=document.createElement('div');status.className='reply-status';status.textContent='正在整理回复';reply.append(status);
  generating = true;
  window.CatpawKnowledge?.clear();
  $('#message').value='';$('#attachment-preview').hidden=true;document.querySelectorAll('input[type=file]').forEach(input=>input.value='');updateInput();
  $('#conversation').scrollTop=$('#conversation').scrollHeight;
  replyTimer=setTimeout(finishReply,4000);
});
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
$('#voice-button').addEventListener('click',()=>{
  if(!SpeechRecognition){toast('当前浏览器不支持语音输入，请使用键盘输入');return;}
  const recognition=new SpeechRecognition();recognition.lang='zh-CN';recognition.interimResults=false;
  recognition.onstart=()=>{$('#voice-button').classList.add('recording');toast('正在聆听，请说话…');};
  recognition.onresult=event=>fillPrompt(event.results[0][0].transcript);
  recognition.onend=()=>$('#voice-button').classList.remove('recording');
  recognition.onerror=()=>toast('未能使用麦克风，请检查浏览器权限');recognition.start();
});

// Preserve a conventional 390 × 844 phone viewport in desktop previews.
function fitPhonePreview() {
  const framePadding = document.documentElement.classList.contains('has-design-review') ? 160 : document.documentElement.classList.contains('has-presentation-nav') ? 104 : 48;
  const scale = Math.min(1, (window.innerHeight - framePadding) / 844, (window.innerWidth - 48) / 390);
  const previewScale = Math.max(0.1, scale);
  document.documentElement.style.setProperty('--preview-scale', String(previewScale));
  // Native control dimensions scale with the phone instead of counter-scaling the preview.
  document.documentElement.style.setProperty('--composer-action-size', 'var(--cp-composer-visual)');
}
const composerAreaObserver = new ResizeObserver(() => {
  $('#app').style.setProperty('--composer-area-height', `${$('.composer-area').offsetHeight}px`);
});
composerAreaObserver.observe($('.composer-area'));
window.addEventListener('resize', fitPhonePreview);
fitPhonePreview();


function answerMarkup(prompt = '') {
  const expert = window.CatpawExpertMarket?.find(currentExpert);
  if (expert) {
    const question = expert.question || '请提供这项任务的背景、已有资料，以及你期望的结果。';
    return `<article class="answer-body"><p><strong>${escapeChatText(expert.name)}</strong></p><p>${escapeChatText(question)}</p></article>${replyActions()}`;
  }
  if (/登录|表单/.test(prompt)) return `<article class="answer-body">
    <p>已完成登录页改造，并同步补齐基础交互与样式细节。</p>
    <h3>本次更新包括：</h3>
    <ol><li>重构登录表单布局，提升信息层级与可读性</li><li>增加邮箱格式校验与必填提示</li><li>补充提交中、成功、失败三种状态反馈</li><li>优化移动端适配，确保在小屏设备上正常展示</li></ol>
    <h3>变更文件：</h3>
    <ul><li><code>src/pages/Login.tsx</code></li><li><code>src/components/FormInput.tsx</code></li><li><code>src/styles/login.css</code></li></ul>
  </article>${replyActions()}`;
  return `<article class="answer-body">
    <p>可以。这个手机端 Demo 可以围绕<strong>开始任务、选择能力、查看结果</strong>三个环节组织，让操作保持简单、内容更容易阅读。</p>
    <h2>核心设计</h2>
    <ul><li><strong>首页：</strong>保留问候语和项目入口，常用任务紧贴输入区，方便快速开始。</li><li><strong>能力选择：</strong>附件、专家与技能通过底部面板展开；所有面板保持相同高度，内容在内部滚动。</li><li><strong>对话阅读：</strong>正文采用 16px 字号与舒适的行距，通过标题、列表和加粗区分信息层级。</li></ul>
    <h2>导航与项目</h2>
    <p>点击左上角图标展开导航，当前页面向右移动，保留一部分对话作为上下文。新任务、专家、技能和资料库放在上方；项目与历史对话集中在下方。</p>
    <p>选择历史对话可以返回已保存的内容；新建任务则回到首页，开始新的对话。</p>
    <h2>需要留意的交互细节</h2>
    <p>输入区固定在底部。打开面板时保持底层页面的位置，关闭后继续原来的操作。对话内容可以独立滚动，顶部导航始终可见。</p>
    <p>回复整理过程中，右侧显示停止按钮；结束后恢复发送或语音入口。长内容通过段落间距、短标题和重点加粗来提高可读性。</p>
    <p class="answer-sources"><strong>参考：</strong><a href="https://developer.apple.com/design/human-interface-guidelines/layout" target="_blank" rel="noopener noreferrer">Apple 布局指南 ↗</a>、<a href="https://webkit.org/blog/7929/designing-websites-for-iphone-x/" target="_blank" rel="noopener noreferrer">WebKit 安全区域 ↗</a></p>
    <p>你可以继续选择技能、添加附件，或从左侧导航创建一个新任务。</p>
  </article>${replyActions()}`;
}
function enterConversation() {
  $('#app').classList.add('in-conversation');
  $('#welcome').hidden=true;
  $('#conversation').hidden=false;
  $('#new-chat-button').hidden=false;
  $('.app-header h1').textContent=activeChat === 'New Chat' ? '移动端交互设计与界面细节' : activeChat;
  const scheduled=scheduledConversations.get(activeChat);
  $('#app').classList.toggle('task-conversation',!!scheduled);
  $('#menu-button').setAttribute('aria-label',scheduled?'返回定时任务':'打开导航');
  $('#menu-button .conversation-back-icon use').setAttribute('href',scheduled?'#schedule-back':'#native-sidebar-toggle');
  if(scheduled)$('.app-header h1').textContent=scheduled.task.title;
  $('.app-header h1').textContent=chatTitles.get(activeChat)||$('.app-header h1').textContent;
  $('.app-header h1').title=$('.app-header h1').textContent;
  $('#message').rows=1;
  window.CatpawExpertTeam?.syncControls();
}
function finishReply() {
  clearTimeout(replyTimer);
  generating=false;
  document.querySelectorAll('.reply-status').forEach(el=>el.remove());
  if (!$('#conversation').hidden && !scheduledConversations.has(activeChat)) savedChats.set(activeChat, $('#conversation').innerHTML);
  updateInput();
}
function newChat() {
  currentExpert='';
  finishReply();
  window.CatpawKnowledge?.clear();
  closeSidebar();
  $('#app').classList.remove('in-conversation','task-conversation');
  $('#menu-button').setAttribute('aria-label','打开导航');
  $('#conversation').replaceChildren();
  $('#conversation').hidden=true;
  $('#welcome').hidden=false;
  $('#new-chat-button').hidden=true;
  $('.app-header h1').textContent='新对话';
  $('#message').value='';$('#message').rows=1;
  currentSkill='';$('#selected-skill').hidden=true;updateInput();
  $('#attachment-preview').hidden=true;
  document.querySelectorAll('input[type=file]').forEach(input=>input.value='');
  activeChat='';updateInput();
  window.CatpawExpertTeam?.syncControls();
}
function openHistory(index) {
  currentExpert='';
  finishReply();
  window.CatpawKnowledge?.clear();
  closeSidebar();
  activeChat=history[index];
  enterConversation();
  if (window.CatpawExpertTeam?.restore(activeChat)) return;
  const scheduled = scheduledConversations.get(activeChat);
  if (scheduled) {
    window.CatpawTaskConversation.selectRun(scheduled.selectedRunId);
    return;
  }
  $('#conversation').innerHTML=savedChats.get(activeChat)||`<div class="message user">帮我整理手机端的设计方案，补齐界面细节与多行输入交互。</div><div class="message assistant">${answerMarkup()}</div>`;
  $('#conversation').scrollTop=0;
}
function renderHistory() {
  const list=$('#side-history');list.replaceChildren();
  const query = $('#side-search')?.value.trim() || '';
  history.sort((a,b)=>Number(pinnedChats.has(b))-Number(pinnedChats.has(a)));
  history.forEach((key,index)=>{
    const scheduled = scheduledConversations.get(key);
    const title = chatTitles.get(key) || scheduled?.task.title || key;
    const button=document.createElement('button');button.className='side-history-item'+(key===activeChat?' active':'');
    button.dataset.chat=String(index);
    button.innerHTML='<span class="history-title"></span>';
    const searchTitle = scheduled ? '定时任务 · '+scheduled.task.title : key;
    button.hidden = !title.includes(query) && !searchTitle.includes(query);
    button.querySelector('.history-title').textContent=(pinnedChats.has(key)?'置顶 · ':'')+title;
    if (window.CatpawExpertTeam?.awaitsChoice(key)) {
      const status = document.createElement('small');
      status.className = 'team-history-status';
      status.textContent = '等待批准';
      button.append(status);
    }
    if (scheduled) {
      const clock = document.createElement('img');
      clock.className = 'scheduled-history-marker';
      clock.src = 'assets/figma/alarm-clock.svg';
      clock.alt = '';
      button.append(clock);
      button.setAttribute('aria-description', '定时任务');
    }
    list.append(button);
  });
}
function openSidebar() {
  renderHistory();
  $('#app').classList.add('sidebar-open');
  $('#side-nav').inert=false;$('#side-nav').setAttribute('aria-hidden','false');
  $('#menu-button').setAttribute('aria-expanded','true');
  $('#sidebar-dismiss').hidden=false;
  $('#app-surface').querySelectorAll('header,section,.composer-area').forEach(el=>el.inert=true);
  $('#side-nav button').focus({preventScroll:true});
}
function closeSidebar() {
  if(!$('#app').classList.contains('sidebar-open'))return;
  $('#app').classList.remove('sidebar-open');
  $('#side-nav').inert=true;$('#side-nav').setAttribute('aria-hidden','true');
  $('#menu-button').setAttribute('aria-expanded','false');
  $('#sidebar-dismiss').hidden=true;
  $('#app-surface').querySelectorAll('[inert]').forEach(el=>el.inert=false);
  $('#menu-button').focus({preventScroll:true});
}
$('#sidebar-dismiss').addEventListener('click',closeSidebar);
$('#new-chat-button').addEventListener('click',newChat);
$('#stop-button').addEventListener('click',finishReply);
$('#toggle-project').addEventListener('click',()=>{
  const expanded=$('#toggle-project').getAttribute('aria-expanded')==='true';
  $('#toggle-project').setAttribute('aria-expanded',String(!expanded));
  $('#side-project-content').hidden=expanded;
});
$('#side-nav').addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.dataset.chat!==undefined){openHistory(Number(button.dataset.chat));return;}
  const nav=button.dataset.nav;if(!nav)return;
  if(nav==='new'){newChat();return;}
  closeSidebar();
  if(nav==='skills'){openSkills();return;}
  if(nav==='experts'){window.CatpawExpertMarket.open();return;}
  if(nav==='library'){openAdd();content.querySelector('[data-attachment="book"]').click();return;}
  if(nav==='add-project'){$('#project-button').click();return;}
  if(nav==='cloud'){toast('云端模式 · 设计演示');return;}
  if(nav==='device'){showSheet('<h2 class="sheet-title" id="sheet-title">我的设备</h2><p class="sheet-note">当前使用云端工作空间</p>');return;}
  if(nav==='sites'){fillPrompt('帮我创建一个网站');return;}
  if(nav==='connectors'){showSheet('<h2 class="sheet-title" id="sheet-title">连接器</h2><p class="sheet-note">连接常用工具，将资料带入对话。</p><p class="sheet-note">当前 Demo 尚未连接外部服务</p>');return;}
  if(nav==='scheduled'){window.CatpawScheduled.open();return;}
  if(nav==='settings') window.CatpawAppearance.open();
});
$('#app').addEventListener('click',async event=>{
  const button=event.target.closest('[data-copy-reply]');if(!button)return;
  const text=button.closest('.message, [data-member-path]').querySelector('.answer-body').innerText;
  try{await navigator.clipboard.writeText(text);toast('已复制回复');}catch{toast('当前浏览器无法访问剪贴板');}
});
renderHistory();


function replyActions(feedback) {
  const feedbackButton = (type, label) => `<button data-feedback="${type}" aria-label="${label}" aria-pressed="${feedback === type}"><img src="assets/figma/reply-${type}-${feedback === type ? 'filled' : 'outline'}.svg" alt=""></button>`;
  return `<div class="reply-actions"><button data-copy-reply aria-label="复制回复"><img src="assets/figma/reply-copy-outline.svg" alt=""></button>${feedbackButton('like','赞同回复')}${feedbackButton('dislike','不赞同回复')}</div>`;
}
// Keep keyboard activation in the user's original pointer event on a real textarea.
$('#chat-form').addEventListener('click', event => {
  if (event.target.closest('button, textarea, .selected-skill, .attachment-preview')) return;
  $('#message').focus({preventScroll:true});
});
$('#expand-input').addEventListener('click', () => {
  $('#expanded-message').value = $('#message').value;
  $('#editor-layer').hidden = false;
  $('#app-surface').inert = true;
  $('#expanded-message').focus({preventScroll:true});
});
function closeEditor(apply) {
  if (apply) $('#message').value = $('#expanded-message').value;
  $('#editor-layer').hidden = true;
  $('#app-surface').inert = false;
  updateInput();
  $('#message').focus({preventScroll:true});
}
$('#editor-done').addEventListener('click', () => closeEditor(true));
$('#editor-cancel').addEventListener('click', () => closeEditor(false));
$('#editor-layer').addEventListener('keydown', event => {
  if (event.key === 'Escape') {event.preventDefault();closeEditor(false);}
  if (event.key === 'Tab') {
    const items=[$('#editor-cancel'),$('#editor-done'),$('#expanded-message')];
    if(event.shiftKey&&document.activeElement===items[0]){event.preventDefault();items.at(-1).focus({preventScroll:true});}
    else if(!event.shiftKey&&document.activeElement===items.at(-1)){event.preventDefault();items[0].focus({preventScroll:true});}
  }
});
$('#app').addEventListener('click', event => {
  const button=event.target.closest('[data-feedback]');if(!button)return;
  const wasPressed=button.getAttribute('aria-pressed')==='true';
  button.closest('.reply-actions').querySelectorAll('[data-feedback]').forEach(el=>el.setAttribute('aria-pressed','false'));
  button.setAttribute('aria-pressed',String(!wasPressed));
  button.closest('.reply-actions').querySelectorAll('[data-feedback]').forEach(el=>{
    el.querySelector('img').src=`assets/figma/reply-${el.dataset.feedback}-${el.getAttribute('aria-pressed')==='true'?'filled':'outline'}.svg`;
  });
  if(!wasPressed)toast('已记录反馈');
  const scheduled = scheduledConversations.get(activeChat);
  if (scheduled) {
    if (wasPressed) scheduled.feedback.delete(scheduled.selectedRunId);
    else scheduled.feedback.set(scheduled.selectedRunId, button.dataset.feedback);
  } else if (button.closest('[data-team-round]')) {
    window.CatpawExpertTeam?.setFeedback(button, wasPressed ? '' : button.dataset.feedback);
  } else savedChats.set(activeChat,$('#conversation').innerHTML);
});
new ResizeObserver(() => updateInput()).observe($('#app'));
updateInput();

// A reproducible conversation fixture for reviewing the Figma content against native styling.
if (new URLSearchParams(location.search).get('conversation') === 'login') {
  activeChat = '优化登录页体验';
  if (!history.includes(activeChat)) history.unshift(activeChat);
  enterConversation();
  const user = document.createElement('div');
  user.className = 'message user';
  user.textContent = '帮我优化登录页体验，补上表单校验、状态反馈和移动端适配，直接改代码。';
  const reply = document.createElement('div');
  reply.className = 'message assistant';
  reply.innerHTML = answerMarkup('登录');
  $('#conversation').replaceChildren(user, reply);
  savedChats.set(activeChat, $('#conversation').innerHTML);
  renderHistory();
}

// The header material reflects the transcript's own scroll position, including restored chats.
function updateConversationHeader() {
  $('#app').classList.toggle('conversation-scrolled', !$('#conversation').hidden && $('#conversation').scrollTop > 1);
}
$('#conversation').addEventListener('scroll', updateConversationHeader, {passive:true});
new MutationObserver(updateConversationHeader).observe($('#conversation'), {attributes:true, attributeFilter:['hidden'], childList:true});
updateConversationHeader();

const scheduledRunTime = new Intl.DateTimeFormat('zh-CN', {
  timeZone:'Asia/Shanghai', month:'long', day:'numeric', hour:'2-digit', minute:'2-digit', hour12:false
});
function formatScheduledRunTime(at) { return scheduledRunTime.format(new Date(at)); }
function scheduledRunItemMarkup(item) {
  const match = String(item).match(/^([^：:]+)[：:]\s*(.+)$/);
  if (!match) return `<p>${escapeChatText(item)}</p>`;
  return `<div class="scheduled-run-item"><h4>${escapeChatText(match[1])}</h4><p>${escapeChatText(match[2])}</p></div>`;
}
function scheduledRunMarkup(task, run, feedback) {
  return `<section class="scheduled-run" data-run-id="${escapeChatText(run.id)}"><div class="scheduled-run-divider"><time datetime="${escapeChatText(run.at)}">${formatScheduledRunTime(run.at)}</time></div><div class="message user">${escapeChatText(run.prompt || task.description)}</div><div class="message assistant"><article class="answer-body"><p>${escapeChatText(run.summary)}</p>${run.items.map(scheduledRunItemMarkup).join('')}</article>${replyActions(feedback)}</div></section>`;
}
function registerTaskConversation(task, runs, onBack) {
  const existing = [...scheduledConversations.values()].find(record => record.task.id === task.id);
  if (existing) {
    Object.assign(existing, { task, runs, onBack });
    return existing.key;
  }
  const key = newConversationKey('定时任务 · ' + task.title);
  scheduledConversations.set(key, { key, task, runs, onBack, selectedRunId:runs.at(-1)?.id, feedback:new Map() });
  return key;
}
window.CatpawTaskConversation={
  addToHistory(task, runs, onBack, conversationTitle) {
    const key = registerTaskConversation(task, runs, onBack);
    if (conversationTitle) chatTitles.set(key, conversationTitle);
    if (!history.includes(key)) history.push(key);
    renderHistory();
  },
  open(task,runs,onBack){
    finishReply();
    const key=registerTaskConversation(task,runs,onBack);
    activeChat=key;
    if(!history.includes(key))history.unshift(key);
    closeSidebar();enterConversation();
    this.selectRun(runs.at(-1)?.id);
    updateInput();renderHistory();
  },
  runs(){
    return (scheduledConversations.get(activeChat)?.runs || []).slice().reverse();
  },
  get currentTask(){
    return scheduledConversations.get(activeChat)?.task;
  },
  get currentTaskId(){
    return scheduledConversations.get(activeChat)?.task.id;
  },
  get currentRunId(){
    return scheduledConversations.get(activeChat)?.selectedRunId;
  },
  deleteRun(id){
    const record=scheduledConversations.get(activeChat);
    if(!record)return false;
    const index=record.runs.findIndex(item=>item.id===id);
    if(index===-1)return false;
    record.runs.splice(index,1);
    record.feedback.delete(id);
    if(record.selectedRunId===id)this.selectRun(record.runs.at(-1)?.id);
    return true;
  },
  selectRun(id){
    const record=scheduledConversations.get(activeChat);
    if (!record) return;
    const run=record.runs.find(item=>item.id===id);
    if (run) run.unread=false;
    record.selectedRunId=run?.id;
    const conversation=$('#conversation');
    conversation.innerHTML=run ? scheduledRunMarkup(record.task,run,record.feedback.get(id)) : '<p class="sheet-note">暂无运行记录</p>';
    conversation.scrollTop=0;
    updateConversationHeader();
  },
  renderRunHistoryRows(items, { currentRunId = this.currentRunId, showSummary = false, showCurrentLabel = true, summaryFor } = {}) {
    return items.map((run, index) => {
      const current = run.id === currentRunId;
      const summary = showSummary
        ? `<small>${escapeChatText(summaryFor ? summaryFor(run) : (run.summary || '查看运行结果'))}</small>`
        : '';
      const trailing = current && showCurrentLabel
        ? '<small class="run-history-current" aria-hidden="true">当前</small>'
        : !current && run.unread
          ? '<span class="run-history-unread" role="img" aria-label="未读"></span>'
          : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
      if (showSummary) {
        const summaryText = escapeChatText(summaryFor ? summaryFor(run) : (run.summary || '查看运行结果'));
        const chevronDown = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg>';
        const dots = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><path d="M7 12C7 13.1046 6.10457 14 5 14C3.89543 14 3 13.1046 3 12C3 10.8954 3.89543 10 5 10C6.10457 10 7 10.8954 7 12Z"/><path d="M14 12C14 13.1046 13.1046 14 12 14C10.8954 14 10 13.1046 10 12C10 10.8954 10.8954 10 12 10C13.1046 10 14 10.8954 14 12Z"/><path d="M21 12C21 13.1046 20.1046 14 19 14C17.8954 14 17 13.1046 17 12C17 10.8954 17.8954 10 19 10C20.1046 10 21 10.8954 21 12Z"/></svg>';
        const unreadDot = !current && run.unread ? '<span class="run-history-unread" role="img" aria-label="未读"></span>' : '';
        return `<article class="run-history-row" data-history-run="${index}" tabindex="0" role="button"${current ? ' aria-current="true"' : ''}>
          <span class="run-history-row-head"><time datetime="${escapeChatText(run.at)}">${escapeChatText(formatScheduledRunTime(run.at))}</time><span class="run-history-row-actions">${unreadDot}<button type="button" class="run-history-row-more" data-run-more="${index}" aria-label="更多操作" aria-haspopup="menu" aria-expanded="false">${dots}</button></span></span>
          <div class="run-history-expandable">
            <p class="run-history-summary is-clamped">${summaryText}</p>
            <button type="button" class="run-history-toggle" data-run-toggle aria-expanded="false" hidden><span>展开</span>${chevronDown}</button>
          </div>
        </article>`;
      }
      return `<button type="button" class="run-history-row" data-history-run="${index}"${current ? ' aria-current="true"' : ''}>
        <span><time datetime="${escapeChatText(run.at)}">${escapeChatText(formatScheduledRunTime(run.at))}</time>${summary}</span>
        ${trailing}
      </button>`;
    }).join('') || '<p class="sheet-note">暂无运行记录</p>';
  },
  formatFullDateTime(iso){
    const d=iso?new Date(iso):new Date();
    const pad=n=>String(n).padStart(2,'0');
    return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  },
  sessionIdFor(seed){
    let h1=0x811c9dc5,h2=0x9e3779b9;
    const str=String(seed||'default');
    for(let i=0;i<str.length;i++){
      const c=str.charCodeAt(i);
      h1=Math.imul(h1^c,0x01000193)>>>0;
      h2=Math.imul(h2^(c+i*31),0x85ebca6b)>>>0;
    }
    const hex=(n,len)=>n.toString(16).padStart(len,'0').slice(0,len);
    const h3=Math.imul(h1^0xa5a5a5a5,0x27d4eb2d)>>>0;
    const h4=Math.imul(h2^0x5a5a5a5a,0x165667b1)>>>0;
    return `${hex(h1,8)}-${hex(h2>>>16,4)}-4${hex(h2&0x0fff,3)}-${((8+(h3>>>30))&0xf).toString(16)}${hex(h3&0x0fff,3)}-${hex(h3>>>4,4)}${hex(h4,8)}`;
  },
  openDetailSheet({ project, createdAt, sessionId } = {}){
    const id=sessionId||this.sessionIdFor(activeChat);
    const timeText=this.formatFullDateTime(createdAt);
    showSheet(
      `<h2 class="sheet-title" id="sheet-title">会话详情</h2><dl class="conversation-details"><dt>项目</dt><dd>${escapeChatText(project||'默认项目')}</dd><dt>创建时间</dt><dd>${escapeChatText(timeText)}</dd><dt>会话 ID</dt><dd><span class="conversation-id-cell"><span class="conversation-id-text">${escapeChatText(id)}</span><button type="button" class="conversation-id-copy" id="copy-session-id" aria-label="复制会话 ID"><img src="assets/figma/reply-copy-outline.svg" alt=""></button></span></dd></dl>`,
      'conversation-options-sheet conversation-detail-sheet'
    );
    $('#copy-session-id')?.addEventListener('click',event=>{
      event.stopPropagation();
      navigator.clipboard?.writeText(id).catch(()=>{});
      toast('已复制会话 ID');
    });
  },
  openRunHistorySheet() {
    const runs = this.runs();
    showSheet(
      `<h2 class="sheet-title" id="sheet-title">运行记录</h2><div class="run-history-list">${this.renderRunHistoryRows(runs, { currentRunId: this.currentRunId })}</div>`,
      'conversation-options-sheet run-history-sheet'
    );
    content.querySelectorAll('[data-history-run]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      const run = runs[Number(button.dataset.historyRun)];
      closeSheet();
      closeConversationMenu(false);
      this.selectRun(run.id);
    }));
  }
};
$('#menu-button').addEventListener('click',event=>{
  const record=scheduledConversations.get(activeChat);
  if(!$('#app').classList.contains('task-conversation')||!record)return;
  event.preventDefault();event.stopImmediatePropagation();finishReply();record.onBack();
},true);

// Conversation actions share the task menu's native-style material and row metrics.
let conversationMenu;
const escapeChatText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function closeConversationMenu(restore=true){
  conversationMenu?.remove();conversationMenu=null;
  $('#more-button').setAttribute('aria-expanded','false');
  if(restore)$('#more-button').focus({preventScroll:true});
}
function conversationMenuIcon(name){
  const paths={
    pin:'M15 3l6 6-4 2-2 5-3 1-5-5 1-3 5-2zM10 14l-6 6',
    rename:'M4 4h7M4 8h4M6 20l1-5L17 5a2.1 2.1 0 0 1 3 3L10 18z',
    info:'M12 11v6M12 7h.01'
  };
  if(name==='records')return '<img class="task-menu-asset run-history-icon" src="assets/figma/run-history.svg" alt="">';
  if(name==='run-task')return '<img class="task-menu-asset" src="assets/figma/task-menu/run-now.svg" alt="">';
  if(name==='pause-task')return '<img class="task-menu-asset" src="assets/figma/task-menu/pause.svg" alt="">';
  if(name==='resume-task')return '<img class="task-menu-asset" src="assets/figma/task-menu/run.svg" alt="">';
  if(name==='edit-task')return '<img class="task-menu-asset" src="assets/figma/task-menu/edit.svg" alt="">';
  if(name==='delete'||name==='delete-run'||name==='delete-task')return '<img class="task-menu-asset" src="assets/figma/task-menu/delete.svg" alt="">';
  if(name==='files')return `<svg aria-hidden="true"><use href="#file" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" style="stroke:currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${name==='info'?'<circle cx="12" cy="12" r="9"/>':''}<path d="${paths[name]}"/></svg>`;
}
function openConversationMenu(){
  if(conversationMenu){closeConversationMenu();return;}
  const trigger=$('#more-button'),host=$('#app-surface');
  const scheduled=scheduledConversations.get(activeChat);
  const isScheduledConversation=Boolean(scheduled);
  const hasScheduledTask=Boolean(scheduled&&window.CatpawScheduled?.hasTask(scheduled.task.id));
  const isStandalonePage=window.CatpawRunHistoryReview?.variant?.()==='page';
  const showTaskActionsInMenu=hasScheduledTask&&!isStandalonePage;
  const items=isScheduledConversation
    ? (isStandalonePage
        ? [
            ['records','定时任务详情'],
            ['pin',pinnedChats.has(activeChat)?'取消置顶':'置顶'],
            ['files','文件'],
            ['info','详情'],
            ['delete-run','删除']
          ]
        : [
            ['pin',pinnedChats.has(activeChat)?'取消置顶':'置顶'],
            ['files','文件'],
            ['info','详情'],
            ['records','运行记录'],
            ['delete-run','删除本次记录'],
            ...(showTaskActionsInMenu?[
              ['run-task','立即运行'],
              [scheduled.task.state==='active'?'pause-task':'resume-task',scheduled.task.state==='active'?'暂停':'启用'],
              ['edit-task','编辑定时任务'],
              ['delete-task','删除定时任务']
            ]:[])
          ])
    : [['pin',pinnedChats.has(activeChat)?'取消置顶':'置顶'],['rename','重命名'],['files','文件'],['info','详情'],['delete','删除']];
  conversationMenu=document.createElement('div');
  conversationMenu.className='scheduled-task-menu conversation-menu';
  conversationMenu.setAttribute('role','menu');conversationMenu.setAttribute('aria-label','对话选项');
  conversationMenu.title='保持ios/安卓原生';
  conversationMenu.innerHTML=items.map(([action,label])=>`<button type="button" role="menuitem" data-chat-action="${action}" class="${action==='delete'||action==='delete-task'||action==='delete-run'?'delete':''}">${conversationMenuIcon(action)}<span>${label}</span></button>`).join('');
  if(isScheduledConversation){
    if(isStandalonePage){
      conversationMenu.querySelector('[data-chat-action="records"]')?.after(document.createElement('hr'));
    }else{
      conversationMenu.querySelector('[data-chat-action="info"]')?.after(document.createElement('hr'));
      if(showTaskActionsInMenu)conversationMenu.querySelector('[data-chat-action="delete-run"]')?.after(document.createElement('hr'));
    }
  }
  window.CatpawRunHistoryReview?.configureMenu(conversationMenu);
  host.append(conversationMenu);
  trigger.setAttribute('aria-haspopup','menu');trigger.setAttribute('aria-expanded','true');
  const bounds=host.getBoundingClientRect(),rect=trigger.getBoundingClientRect(),scale=bounds.width/host.offsetWidth;
  conversationMenu.style.left=Math.max(12,Math.min(host.clientWidth-conversationMenu.offsetWidth-12,(rect.right-bounds.left)/scale-conversationMenu.offsetWidth))+'px';
  conversationMenu.style.top=Math.max(8,Math.min(host.clientHeight-conversationMenu.offsetHeight-12,(rect.bottom-bounds.top)/scale+8))+'px';
  const controls = [...conversationMenu.querySelectorAll('button')];
  controls[0].focus({preventScroll:true});
  conversationMenu.addEventListener('click',event=>{
    const action=event.target.closest('[data-chat-action]')?.dataset.chatAction;if(!action)return;
    closeConversationMenu();handleConversationAction(action);
  });
  conversationMenu.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();closeConversationMenu();return;}
    if(event.key==='Tab'){closeConversationMenu(false);return;}
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
    event.preventDefault();const index=controls.indexOf(document.activeElement);
    controls[event.key==='Home'?0:event.key==='End'?controls.length-1:(index+(event.key==='ArrowDown'?1:-1)+controls.length)%controls.length].focus();
  });
}
function handleConversationAction(action){
  const key=activeChat,title=chatTitles.get(key)||$('.app-header h1').textContent;
  const heading=text=>`<h2 class="sheet-title" id="sheet-title">${text}</h2>`;
  const scheduled=scheduledConversations.get(key);
  if(action==='run-task'&&scheduled){
    if(window.CatpawScheduled?.runTask(scheduled.task.id))toast('已模拟运行，可在运行记录中查看');
    return;
  }
  if((action==='pause-task'||action==='resume-task')&&scheduled){
    const task=window.CatpawScheduled?.toggleTask(scheduled.task.id);
    if(task)toast(task.state==='paused'?'已暂停定时任务':'已启用定时任务');
    return;
  }
  if(action==='edit-task'&&scheduled){
    window.CatpawScheduled?.editTask(scheduled.task.id,()=>{
      if(activeChat===key)enterConversation();
      renderHistory();
      $('#more-button').focus({preventScroll:true});
    });
    return;
  }
  if(action==='delete-run'&&scheduled){
    const runId=scheduled.selectedRunId;
    if(!runId){toast('暂无可删除的运行记录');return;}
    showConfirmDialog({
      title:'删除本次记录',
      message:'删除这条运行记录？定时任务和其他运行记录将保留。',
      onConfirm:()=>{
        const index=scheduled.runs.findIndex(item=>item.id===runId);
        if(index!==-1)scheduled.runs.splice(index,1);
        scheduled.feedback.delete(runId);
        window.CatpawTaskConversation.selectRun(scheduled.runs.at(-1)?.id);
        closeSheet();
        toast('已删除记录');
      }
    });
    return;
  }
  if(action==='delete-task'&&scheduled){
    showConfirmDialog({
      title:'删除定时任务',
      message:`删除“${scheduled.task.title}”？删除后将不再定时执行。`,
      onConfirm:()=>{
        window.CatpawScheduled?.deleteTask(scheduled.task.id);
        newChat();
        window.CatpawExpertTeam?.forget(key);
        savedChats.delete(key);
        scheduledConversations.delete(key);
        chatTitles.delete(key);
        chatFiles.delete(key);
        pinnedChats.delete(key);
        const index=history.indexOf(key);
        if(index!==-1)history.splice(index,1);
        renderHistory();
        closeSheet();
        window.CatpawScheduled?.open();
        toast('已删除定时任务');
      }
    });
    return;
  }
  if(action==='pin'){
    if(!history.includes(key)&&key)history.unshift(key);
    pinnedChats.has(key)?pinnedChats.delete(key):pinnedChats.add(key);renderHistory();toast(pinnedChats.has(key)?'已置顶对话':'已取消置顶');return;
  }
  if(action==='records'){
    window.CatpawTaskConversation.openRunHistorySheet();
    return;
  }
  if(action==='rename'){
    showSheet(heading('重命名')+`<form id="rename-chat-form"><input class="conversation-name-input" aria-label="对话名称" maxlength="100" required value="${escapeChatText(title)}"><button class="action-row" type="submit">保存</button></form>`,'conversation-options-sheet');
    const input=content.querySelector('input');input.focus({preventScroll:true});input.select();
    content.querySelector('form').addEventListener('submit',event=>{event.preventDefault();const name=input.value.trim();if(!name){input.setCustomValidity('请输入对话名称');input.reportValidity();return;}chatTitles.set(key,name);enterConversation();renderHistory();closeSheet();});input.addEventListener('input',()=>input.setCustomValidity(''));return;
  }
  if(action==='files'){
    const files=chatFiles.get(key)||[];
    showSheet(heading('文件')+(files.length?files.map(name=>`<div class="action-row">${icon('file')}<span>${escapeChatText(name)}</span></div>`).join(''):'<p class="sheet-note">此对话暂无文件</p>'),'conversation-options-sheet');return;
  }
  if(action==='info'){
    const task=scheduledConversations.get(key);
    const run=task?.runs.find(item=>item.id===task.selectedRunId)||task?.runs.at(-1);
    window.CatpawTaskConversation.openDetailSheet({
      project:task?.task.project||$('#current-project').textContent,
      createdAt:run?.at,
      sessionId:window.CatpawTaskConversation.sessionIdFor(run?.id||key)
    });
    return;
  }
  if(action==='delete'){
    showConfirmDialog({
      title:'删除对话',
      message:`删除“${title}”的对话记录？${scheduledConversations.has(key)?'定时任务将保留。':''}`,
      onConfirm:()=>{newChat();window.CatpawExpertTeam?.forget(key);savedChats.delete(key);scheduledConversations.delete(key);chatTitles.delete(key);chatFiles.delete(key);pinnedChats.delete(key);const index=history.indexOf(key);if(index!==-1)history.splice(index,1);renderHistory();closeSheet();toast('已删除对话');}
    });
  }
}
document.addEventListener('pointerdown',event=>{if(conversationMenu&&!conversationMenu.contains(event.target)&&!$('#more-button').contains(event.target))closeConversationMenu(false);},true);
$('#conversation').addEventListener('scroll',()=>{if(conversationMenu)closeConversationMenu(false);},{passive:true});
window.addEventListener('resize',()=>{if(conversationMenu)closeConversationMenu(false);});
