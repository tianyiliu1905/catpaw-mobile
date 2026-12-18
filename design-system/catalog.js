/* Live design reference: values come from the generated token catalog and shared CSS. */
(() => {
  const data=window.CatpawDesignCatalog;
  const $=s=>document.querySelector(s);
  const kebab=value=>value.replace(/[A-Z]/g,letter=>'-'+letter.toLowerCase());
  const token=name=>'--cp-'+(name==='switchThumb'?'switch-thumb-color':kebab(name));
  let theme='light',all=false,timer;
  const core=['page','conversation','surfaceRaised','surfaceSunken','sheet','primary','secondary','tertiary','fill','secondaryFill','tertiaryFill','divider','online','switchTrack','brightFill','onBrightFill','activity','destructive','chatUserBackground','chatMarkdownText','chatMetadata','chatLink'];
  function announce(text){clearTimeout(timer);$('#catalog-status').textContent=text;timer=setTimeout(()=>$('#catalog-status').textContent='',2400);}
  async function copy(value){announce('Token: '+value);try{await navigator.clipboard.writeText(value);announce('Copied '+value);}catch{announce('Token: '+value);}}
  function renderColors(){
    const query=$('#color-search').value.trim().toLowerCase(),names=Object.keys(data.colors[theme]).filter(name=>(all||query||core.includes(name))&&(name+' '+token(name)+' '+data.colors[theme][name]).toLowerCase().includes(query));
    $('#color-grid').replaceChildren(...names.map(name=>{
      const button=document.createElement('button');button.type='button';button.className='catalog-swatch';button.style.setProperty('--swatch',`var(${token(name)})`);button.setAttribute('aria-label',`Copy ${token(name)}: ${data.colors[theme][name]}`);
      const visual=document.createElement('span');visual.className='catalog-swatch-visual';visual.append(document.createElement('i'));
      const meta=document.createElement('span');meta.className='catalog-swatch-meta';const label=document.createElement('strong');label.textContent=name;const value=document.createElement('code');value.textContent=data.colors[theme][name];meta.append(label,value);button.append(visual,meta);button.onclick=()=>copy(`var(${token(name)})`);return button;
    }));$('#color-empty').hidden=names.length>0;
  }
  $('#color-search').addEventListener('input',renderColors);
  $('#all-colors').onclick=()=>{all=!all;$('#all-colors').setAttribute('aria-pressed',String(all));$('#all-colors').textContent=all?'Show core colors':'Show all colors';renderColors();};
  $('#catalog-theme').onclick=()=>{theme=theme==='light'?'dark':'light';document.documentElement.dataset.theme=theme;$('#catalog-theme').textContent=theme==='dark'?'Light mode':'Dark mode';$('#catalog-theme').setAttribute('aria-pressed',String(theme==='dark'));renderColors();};
  const roles=['headline-medium','title-large','title-medium','title-small','body-large','body-medium','body-small','markdown-body','automation-pill','label-medium'];
  $('#type-list').innerHTML=roles.map(name=>{const {size,line,weight}=data.typography[name],actual=name==='automation-pill'?400:weight;return `<div class="catalog-type-row"><div class="catalog-type-meta"><code>${name}</code><span>${size}px / ${line}px · ${actual}</span></div><p class="catalog-type-sample" style="font-size:${size}px;line-height:${line}px;font-weight:${actual}">让每一次任务都有清晰的结果<br>Make room for meaningful work.</p></div>`;}).join('');
  $('#spacing-list').innerHTML=[4,8,12,14,16,20,24,32].map(value=>`<div class="catalog-spacing-row"><span>${value}px</span><i class="catalog-spacing-bar" style="--size:${value}px"></i></div>`).join('');
  $('#radius-list').innerHTML=[8,14,16,20,24,30,99].map(value=>`<div class="catalog-radius"><i style="--r:${value}px"></i><span>${value===99?'Capsule':value+'px'}</span></div>`).join('');
  $('#icon-list').innerHTML=[['native-sidebar-toggle','Sidebar'],['cat','NoCode'],['book','Knowledge'],['sidebar-clock','Schedule'],['task-testRun','Edit'],['task-pause','Pause'],['task-delete','Delete']].map(([id,label])=>`<div class="catalog-icon"><svg aria-hidden="true"><use href="#${id}"/></svg><span>${label}</span></div>`).join('');
  const root=getComputedStyle(document.documentElement),read=name=>root.getPropertyValue(name).trim();
  $('#card-padding-value').textContent=`${read('--scheduled-card-top-padding')} top / ${read('--cp-page-horizontal')} sides / ${read('--scheduled-card-bottom-padding')} bottom`;
  $('#card-gap-value').textContent=`${read('--scheduled-description-top-gap')} above / ${read('--scheduled-description-bottom-gap')} below`;
  $('#tag-value').textContent=`${read('--scheduled-pill-size')} / ${read('--scheduled-pill-line')} / ${read('--scheduled-pill-weight')} · ${read('--scheduled-pill-start-padding')} start / ${read('--scheduled-pill-end-padding')} end padding`;
  $('#source-ios').textContent=`Colors: iOS ${data.paletteSource.branch}, ${data.paletteSource.commit.slice(0,7)}.`;
  $('#source-android').textContent=`Geometry / type-size baseline: Android ${data.metricSource.branch}, ${data.metricSource.commit.slice(0,7)}. Reviewed ${data.metricSource.reviewed}.`;
  $('.catalog-switch').onclick=event=>{const button=event.currentTarget;button.setAttribute('aria-checked',String(button.getAttribute('aria-checked')!=='true'));};
  $('#demo-save').onclick=()=>announce('Example saved');$('#demo-cancel').onclick=()=>announce('Example cancelled');
  const menu=$('#catalog-task-menu'),trigger=$('#catalog-task-more');
  function closeMenu(focus=true){menu.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus({preventScroll:true});}
  trigger.onclick=()=>{if(!menu.hidden){closeMenu();return;}menu.hidden=false;trigger.setAttribute('aria-expanded','true');menu.querySelector('button').focus({preventScroll:true});};
  const tabs=[...document.querySelectorAll('[data-catalog-tab]')];
  const templateList = $('#catalog-templates');
  const templates = window.CatpawScheduledTemplates;
  templateList.innerHTML = templates.items.slice(0, 3).map(templates.row).join('');
  templateList.addEventListener('click', event => {
    if (event.target.closest('[data-template]')) {
      announce('Open 模板 in the interactive demo to create a task from this template.');
    }
  });
  function selectTab(tab, focus = false) {
    closeMenu(false);
    const category = tab.dataset.catalogTab;
    tabs.forEach(button => {
      const selected = button === tab;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    const showTemplates = category === 'templates';
    templateList.hidden = !showTemplates;
    $('#catalog-task-card').hidden = showTemplates;
    $('#catalog-card-contracts').hidden = showTemplates;
    const toggle = menu.querySelector('[data-example-action=toggle]');
    const paused = category === 'paused';
    toggle.querySelector('span').textContent = paused ? '启用' : '暂停';
    toggle.querySelector('img').src = paused ? 'assets/figma/task-menu/run.svg' : 'assets/figma/task-menu/pause.svg';
    if (focus) tab.focus();
  }
  tabs.forEach(tab=>{tab.onclick=()=>selectTab(tab);tab.onkeydown=event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const index=tabs.indexOf(tab);selectTab(tabs[event.key==='Home'?0:event.key==='End'?2:(index+(event.key==='ArrowRight'?1:2))%3],true);}};});
  menu.onclick=event=>{const button=event.target.closest('[data-example-action]');if(!button)return;const action=button.dataset.exampleAction;closeMenu();if(action==='toggle'){const selected=tabs.find(tab=>tab.getAttribute('aria-selected')==='true');selectTab(tabs[selected.dataset.catalogTab==='paused'?0:1],true);}announce(action==='conversation'?'Choose 打开任务对话 from a task card’s menu in the interactive demo to view its latest run.':action==='edit'?'Select a task card in the interactive demo to edit it.':action==='run'?'Example run completed.':action==='delete'?'Delete action preview — sample retained.':'Example status updated.');};
  menu.onkeydown=event=>{const buttons=[...menu.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);if(['ArrowUp','ArrowDown','Home','End'].includes(event.key)){event.preventDefault();buttons[event.key==='Home'?0:event.key==='End'?buttons.length-1:(i+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();}if(event.key==='Escape'){event.preventDefault();closeMenu();}if(event.key==='Tab')closeMenu();};
  document.addEventListener('pointerdown',event=>{if(!menu.hidden&&!menu.contains(event.target)&&!trigger.contains(event.target))closeMenu(false);});
  const sections=[...document.querySelectorAll('.catalog-main>section')],links=[...document.querySelectorAll('.catalog-sidebar nav a')];
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)links.forEach(link=>link.hash==='#'+entry.target.id?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));});},{rootMargin:'-80px 0px -65% 0px'});sections.forEach(section=>observer.observe(section));
  document.querySelectorAll('[data-header-example]').forEach(button=>button.addEventListener('click',()=>announce(button.dataset.headerExample+' · example action')));
  document.querySelectorAll('[data-reply-example]').forEach(button=>button.addEventListener('click',()=>{
    const action=button.dataset.replyExample;
    if(action==='copy'){copy('已完成任务，并补齐基础交互。');return;}
    const pressed=button.getAttribute('aria-pressed')!=='true';
    document.querySelectorAll('[data-reply-example][aria-pressed]').forEach(item=>{
      const selected=item===button&&pressed;item.setAttribute('aria-pressed',String(selected));
      item.querySelector('img').src=`assets/figma/reply-${item.dataset.replyExample}-${selected?'filled':'outline'}.svg`;
    });
  }));
  renderColors();
})();
