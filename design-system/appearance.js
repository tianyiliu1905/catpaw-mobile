/* Product appearance uses the native light/dark palettes without changing interaction state. */
(() => {
  const key='catpaw.mobile.appearance';
  const capture=new URLSearchParams(location.search).has('design-capture');
  const system=matchMedia('(prefers-color-scheme: dark)');
  let preference='light';
  if(!capture){try{preference=localStorage.getItem(key)||'light';}catch{}}
  if(!['light','dark','system'].includes(preference))preference='light';
  function apply(){document.documentElement.dataset.theme=preference==='system'?(system.matches?'dark':'light'):preference;}
  function set(value){
    if(!['light','dark','system'].includes(value))return;
    preference=value;try{localStorage.setItem(key,value);}catch{}
    apply();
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
  apply();window.CatpawAppearance={open,set,get:()=>preference};
})();
