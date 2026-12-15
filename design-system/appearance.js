/* Product appearance uses the native light/dark palettes without changing interaction state. */
(() => {
  const key='catpaw.mobile.appearance';
  const capture=new URLSearchParams(location.search).has('design-capture');
  const system=matchMedia('(prefers-color-scheme: dark)');
  const listeners=new Set();
  let preference='light';
  if(!capture){try{preference=localStorage.getItem(key)||'light';}catch{}}
  if(!['light','dark','system'].includes(preference))preference='light';
  function resolved(){return preference==='system'?(system.matches?'dark':'light'):preference;}
  function apply(){
    const theme=resolved();
    document.documentElement.dataset.theme=theme;
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.setAttribute('content',theme==='dark'?'#181818':'#ffffff');
    listeners.forEach(fn=>{try{fn(theme,preference);}catch{}});
  }
  function set(value){
    if(!['light','dark','system'].includes(value))return;
    preference=value;try{localStorage.setItem(key,value);}catch{}
    apply();
  }
  function subscribe(fn){
    listeners.add(fn);
    return ()=>listeners.delete(fn);
  }
  function createThemeToggle(){
    const group=document.createElement('div');
    group.className='demo-theme-switch';
    group.setAttribute('role','group');
    group.setAttribute('aria-label','切换明暗模式');
    group.innerHTML=`<button type="button" data-theme-choice="light" aria-pressed="true"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg><span>浅色</span></button><button type="button" data-theme-choice="dark" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 14.4A8.5 8.5 0 0 1 9.6 3.8a8.5 8.5 0 1 0 10.6 10.6Z"/></svg><span>暗黑</span></button>`;
    const buttons=[...group.querySelectorAll('[data-theme-choice]')];
    const sync=theme=>{
      buttons.forEach(button=>{
        const active=button.dataset.themeChoice===theme;
        button.setAttribute('aria-pressed',String(active));
      });
    };
    group.addEventListener('click',event=>{
      const button=event.target.closest('[data-theme-choice]');
      if(!button)return;
      set(button.dataset.themeChoice);
    });
    subscribe(sync);
    sync(resolved());
    return group;
  }
  function open(){
    window.showSheet('<h2 class="sheet-title" id="sheet-title">外观</h2><div class="appearance-options" role="radiogroup" aria-label="外观模式"></div><p class="appearance-caption">使用 CatPaw 原生设计系统的浅色与深色主题。</p>','appearance-sheet');
    const options=document.querySelector('.appearance-options');
    const render=()=>{
      options.innerHTML=[['light','浅色'],['dark','深色'],['system','跟随系统']].map(([value,label])=>`<button type="button" class="appearance-choice" role="radio" data-appearance="${value}" aria-checked="${value===preference}" tabindex="${value===preference?0:-1}"><span>${label}</span>${value===preference?'<svg aria-hidden="true"><use href="#check"/></svg>':''}</button>`).join('');
    };
    const select=value=>{set(value);render();options.querySelector(`[data-appearance="${value}"]`).focus({preventScroll:true});};
    options.addEventListener('click',event=>{const button=event.target.closest('[data-appearance]');if(button)select(button.dataset.appearance);});
    options.addEventListener('keydown',event=>{
      const values=['light','dark','system'];const current=values.indexOf(preference);
      if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Home','End'].includes(event.key)){
        event.preventDefault();const index=event.key==='Home'?0:event.key==='End'?2:(current+(['ArrowDown','ArrowRight'].includes(event.key)?1:2))%3;select(values[index]);
      }
    });
    render();options.querySelector('[aria-checked=true]').focus({preventScroll:true});
  }
  system.addEventListener('change',()=>{if(preference==='system')apply();});
  window.addEventListener('storage',event=>{if(event.key===key&&!capture){preference=['light','dark','system'].includes(event.newValue)?event.newValue:'light';apply();}});
  apply();window.CatpawAppearance={open,set,get:()=>preference,resolved,subscribe,createThemeToggle};
})();
