/* Scheduled-task review uses the same numbered gallery conventions as the knowledge flow. */
(() => {
  const params=new URLSearchParams(location.search);
  if(document.body.dataset.page!=='interaction-tasks'||params.get('task')!=='scheduled'||params.has('design-capture'))return;
  const phone=document.querySelector('#app');
  document.documentElement.classList.add('has-design-review');
  const toolbar=document.createElement('div');toolbar.className='review-toolbar';
  toolbar.innerHTML='<div class="review-task-heading"><a class="task-back" href="interaction-requirements.html">‹ 任务列表</a><span class="review-product">定时任务入口调整</span></div><div class="review-toolbar-actions"><div class="review-tabs" role="tablist" aria-label="预览方式"><button type="button" role="tab" id="scheduled-review-interactive" aria-controls="app" aria-selected="false" tabindex="-1">交互演示</button><button type="button" role="tab" id="scheduled-review-design" aria-controls="scheduled-review-gallery" aria-selected="true">设计稿</button></div></div>';
  if(window.CatpawAppearance?.createThemeToggle){toolbar.querySelector('.review-toolbar-actions').prepend(window.CatpawAppearance.createThemeToggle());}
  const gallery=document.createElement('section');gallery.className='review-gallery scheduled-review-gallery';gallery.id='scheduled-review-gallery';gallery.setAttribute('role','tabpanel');gallery.setAttribute('aria-labelledby','scheduled-review-design');
  gallery.innerHTML='<header class="review-heading"><h1>定时任务入口调整</h1></header><div class="scheduled-review-summary"><section><h2>改前</h2><p>点击任务卡片进入任务对话，编辑入口在三点菜单中。</p></section><section><h2>改后</h2><p>点击卡片直接编辑任务。要查看最近一次运行，可在卡片的三点菜单中选择“打开任务对话”。</p></section><section><h2>运行记录</h2><p>在任务对话右上角的菜单中选择“运行记录”，可查看其他运行的指令和回复。</p></section></div><div class="review-steps"></div>';
  const steps = [
    { title: '定时任务列表', description: '点击要修改的任务卡片。', capture: 1 },
    { title: '编辑定时任务', description: '修改任务内容或执行时间，点击“保存”更新任务。点击“取消”或返回可放弃修改。', capture: 4 },
    { title: '三点菜单', description: '在任务列表中，点击卡片右上角的三点按钮，选择“打开任务对话”。', capture: 3, imageVersion: '20261208-run-now-icon' },
    { title: '进入任务对话', description: '默认显示最近一次运行的指令和回复。通过右上角菜单中的“运行记录”可查看其他运行。', capture: 2, imageVersion: '20261208-single-turn' }
  ];
  const frames=steps.map(({title, description, capture, imageVersion = '20261208-task-header-alignment'},index)=>{
    const figure=document.createElement('figure');figure.className='review-step';
    const step = index + 1;
    figure.innerHTML = `
      <button type="button" class="review-step-image" aria-label="查看步骤 ${step}：${title}">
        <img src="assets/design-review-scheduled/step-${capture}.png?v=${imageVersion}" alt="${title}：${description}">
      </button>
      <figcaption><div class="review-step-label"><span>${String(step).padStart(2,'0')} · ${title}</span></div><p>${description}</p></figcaption>`;
    if(capture===3){const note=document.createElement('span');note.className='review-native-note';note.textContent='注：菜单组件保持ios/安卓原生。';figure.querySelector('figcaption>p').append(note);}
    figure.querySelector('button').addEventListener('click',()=>openImage(index));gallery.querySelector('.review-steps').append(figure);return figure;
  });
  document.body.prepend(toolbar);document.body.append(gallery);
  function openImage(index){
    const box=document.createElement('div');box.className='review-lightbox';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',steps[index].title);
    const image=frames[index].querySelector('img').cloneNode();
    const close=document.createElement('button');close.type='button';close.textContent='关闭';
    const originalInert=phone.inert;
    const dismiss=()=>{box.remove();document.removeEventListener('keydown',keydown,true);gallery.inert=false;toolbar.inert=false;phone.inert=originalInert;document.querySelector('.presentation-nav').inert=false;frames[index].querySelector('button').focus({preventScroll:true});};
    const keydown=event=>{if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();dismiss();}if(event.key==='Tab'){event.preventDefault();event.stopImmediatePropagation();close.focus();}};
    box.addEventListener('click',event=>{if(event.target===box)dismiss();});close.addEventListener('click',dismiss);box.append(image,close);document.body.append(box);gallery.inert=true;toolbar.inert=true;phone.inert=true;document.querySelector('.presentation-nav').inert=true;document.addEventListener('keydown',keydown,true);close.focus();
  }
  function setMode(mode){
    const design=mode==='design';phone.hidden=design;phone.inert=design;gallery.hidden=!design;document.body.classList.toggle('design-review-mode',design);
    toolbar.querySelectorAll('[role=tab]').forEach(button=>{const selected=button.id==='scheduled-review-'+mode;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;});
    const url=new URL(location.href);url.searchParams.set('view',mode);window.history.replaceState(null,'',url);window.dispatchEvent(new Event('resize'));
  }
  toolbar.querySelector('#scheduled-review-design').onclick=()=>setMode('design');
  toolbar.querySelector('#scheduled-review-interactive').onclick=()=>setMode('interactive');
  toolbar.querySelector('[role=tablist]').addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const mode=['ArrowLeft','Home'].includes(event.key)?'interactive':'design';setMode(mode);toolbar.querySelector('#scheduled-review-'+mode).focus();}});
  window.CatpawScheduled.open();setMode(params.get('view')==='interactive'?'interactive':'design');
})();
