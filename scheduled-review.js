/* Scheduled-task review uses the same numbered gallery conventions as the knowledge flow. */
(() => {
  const params=new URLSearchParams(location.search);
  if(document.body.dataset.page!=='interaction-tasks'||params.get('task')!=='scheduled'||params.has('design-capture'))return;
  const phone=document.querySelector('#app');
  document.documentElement.classList.add('has-design-review');
  const toolbar=document.createElement('div');toolbar.className='review-toolbar';
  toolbar.innerHTML='<div class="review-task-heading"><a class="task-back" href="interaction-requirements.html">‹ 任务列表</a><span class="review-product">定时任务入口调整</span></div><div class="review-tabs" role="tablist" aria-label="预览方式"><button type="button" role="tab" id="scheduled-review-interactive" aria-controls="app" aria-selected="false" tabindex="-1">交互演示</button><button type="button" role="tab" id="scheduled-review-design" aria-controls="scheduled-review-gallery" aria-selected="true">设计稿</button></div>';
  const gallery=document.createElement('section');gallery.className='review-gallery scheduled-review-gallery';gallery.id='scheduled-review-gallery';gallery.setAttribute('role','tabpanel');gallery.setAttribute('aria-labelledby','scheduled-review-design');
  gallery.innerHTML='<header class="review-heading"><h1>定时任务入口调整</h1></header><div class="scheduled-review-summary"><section><h2>改前</h2><p>点击定时任务卡片，直接进入编辑页面。</p></section><section><h2>改后</h2><p>点击卡片进入任务对话，在右上角三点菜单中编辑任务。</p></section><section><h2>运行记录</h2><p>每次运行各有一轮对话，可从“运行记录”查看。</p></section></div><div class="review-steps"></div>';
  const steps=[
    ['定时任务列表','点击任务卡片进入该任务的对话页，不再直接进入编辑页面。'],
    ['进入任务对话','默认显示最近一次运行的指令和回复。点击右上角三点菜单中的“运行记录”，可以查看其他运行。','20261208-single-turn'],
    ['三点菜单','点击卡片右上角三点按钮，展开包含“编辑”的原生操作菜单。','20261208-run-now-icon'],
    ['编辑定时任务','在三点菜单中点击“编辑”，进入编辑页；保存后更新任务，取消或返回不保存本次修改。']
  ];
  const frames=steps.map(([title,description,imageVersion = '20261208-task-header-alignment'],index)=>{
    const figure=document.createElement('figure');figure.className='review-step';
    const step = index + 1;
    figure.innerHTML = `
      <button type="button" class="review-step-image" aria-label="查看步骤 ${step}：${title}">
        <img src="assets/design-review-scheduled/step-${step}.png?v=${imageVersion}" alt="${title}：${description}">
      </button>
      <figcaption><div class="review-step-label"><span>${String(step).padStart(2,'0')} · ${title}</span></div><p>${description}</p></figcaption>`;
    if(index===2){const note=document.createElement('span');note.className='review-native-note';note.textContent='注：菜单组件保持ios/安卓原生。';figure.querySelector('figcaption>p').append(note);}
    figure.querySelector('button').addEventListener('click',()=>openImage(index));gallery.querySelector('.review-steps').append(figure);return figure;
  });
  document.body.prepend(toolbar);document.body.append(gallery);
  function openImage(index){
    const box=document.createElement('div');box.className='review-lightbox';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',steps[index][0]);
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
