/* All three history views open the conversation for the selected execution. */
(() => {
  const params=new URLSearchParams(location.search);
  if(params.get('task')!=='scheduled'||params.has('design-capture'))return;
  const app=document.querySelector('#app'),surface=document.querySelector('#app-surface');
  const variants=[['sheet','1 · 底部弹层'],['page','2 · 独立页面'],['panel','3 · 叠层面板']];
  let variant=variants.some(([id])=>id===params.get('run-history'))?params.get('run-history'):'sheet';
  let recordPage=null;
  let dismissHistoryEditor=null;
  const bar=document.createElement('div');bar.className='run-history-variants';bar.setAttribute('role','group');bar.setAttribute('aria-label','运行记录交互方案');
  bar.innerHTML='<span>运行记录</span>'+variants.map(([id,label])=>`<button type="button" data-history-variant="${id}" aria-pressed="${id===variant}">${label}</button>`).join('');
  document.body.classList.add('has-run-history-variants');document.body.append(bar);

  const sheet = document.querySelector('#sheet');
  const measure = document.createElement('div');
  measure.className = 'run-history-measure';
  document.body.append(measure);
  const compactMeasure = document.createElement('small');
  compactMeasure.className = 'run-history-measure-compact';
  bar.firstElementChild.append(compactMeasure);

  function updateSheetMeasure() {
    if (!sheet.classList.contains('run-history-sheet')) return;
    const phoneHeight = app.getBoundingClientRect().height;
    const sheetHeight = sheet.getBoundingClientRect().height;
    if (!phoneHeight || !sheetHeight) return;
    const percent = Math.round(sheetHeight / phoneHeight * 1000) / 10;
    measure.style.height = sheetHeight + 'px';
    measure.textContent = '弹层占屏高 ' + percent + '%';
    compactMeasure.textContent = '占屏高 ' + percent + '%';
  }
  const measureObserver = new ResizeObserver(updateSheetMeasure);
  measureObserver.observe(app);
  measureObserver.observe(sheet);
  window.addEventListener('resize', updateSheetMeasure);
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function timestamp(run) {
    return `<time datetime="${escape(run.at)}">${escape(formatScheduledRunTime(run.at))}</time>`;
  }
  function runTopics(run) {
    const topics = run.items.map(text => {
      const separator = text.indexOf('：');
      return separator > 0 ? text.slice(0, separator).trim() : '';
    }).filter(Boolean).slice(0, 2);
    return topics.length ? '本次重点：' + topics.join('、') : run.summary || '查看运行结果';
  }
  function rowMarkup(items, currentRunId) {
    return items.map((run, index) => {
      const current = run.id === currentRunId;
      const summary = variant === 'page'
        ? `<small>${escape(runTopics(run))}</small>`
        : '';
      const trailing = current
        ? '<small class="run-history-current" aria-hidden="true">当前</small>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
      return `<button type="button" class="run-history-row" data-history-run="${index}"${current ? ' aria-current="true"' : ''}>
        <span>${timestamp(run)}${summary}</span>
        ${trailing}
      </button>`;
    }).join('') || '<p class="sheet-note">暂无运行记录</p>';
  }
  function closePage() {
    if (!recordPage) return;
    window.CatpawScheduled.closeMenu();
    recordPage.remove();
    recordPage = null;
    dismissHistoryEditor?.();
    dismissHistoryEditor = null;
    surface.inert = false;
    document.querySelector('#more-button').focus({preventScroll:true});
  }
  function selectRun(run) {
    closePage();
    if (!document.querySelector('#modal-layer').hidden) closeSheet();
    closeConversationMenu();
    window.CatpawTaskConversation.selectRun(run.id);
  }
  function bindRows(container,items){container.querySelectorAll('[data-history-run]').forEach(button=>button.addEventListener('click',event=>{event.stopPropagation();selectRun(items[Number(button.dataset.historyRun)]);}));}
  function openRecordPage(items) {
    const tasks = window.CatpawScheduled;
    const taskId = window.CatpawTaskConversation.currentTaskId;
    closeConversationMenu();
    surface.inert = true;
    const page = document.createElement('section');
    recordPage = page;
    page.className = 'run-history-page';
    page.setAttribute('role','dialog');
    page.setAttribute('aria-modal','true');
    page.setAttribute('aria-labelledby','run-history-page-title');
    page.innerHTML = `<header class="app-header run-history-page-header">
      <button type="button" class="icon-button header-leading-control" aria-label="返回任务对话"><svg class="conversation-back-icon" aria-hidden="true"><use href="#schedule-back"/></svg></button>
      <h2 id="run-history-page-title">运行记录</h2>
      <div class="header-actions"><button type="button" class="icon-button run-history-more" aria-label="管理定时任务" aria-haspopup="menu" aria-expanded="false"><img alt="" src="assets/figma/more.svg"></button></div>
    </header><div class="run-history-list">${rowMarkup(items)}</div>`;
    const status = document.querySelector('.status-bar').cloneNode(true);
    status.classList.add('run-history-status');
    status.inert = true;
    status.setAttribute('aria-hidden','true');
    page.prepend(status);
    app.append(page);
    const back = page.querySelector('header button');
    const more = page.querySelector('.run-history-more');
    const list = page.querySelector('.run-history-list');
    if (!tasks.hasTask(taskId)) more.parentElement.remove();
    more.onclick = () => tasks.showHistoryMenu(taskId, more, page, {
      onRun() {
        const runs = window.CatpawTaskConversation.runs();
        list.innerHTML = rowMarkup(runs);
        bindRows(list, runs);
        list.scrollTop = 0;
      },
      onToggle(task) {
        window.toast(task.state === 'paused' ? '已暂停定时任务' : '已启用定时任务');
      },
      onEdit(startEdit) {
        page.hidden = true;
        dismissHistoryEditor = startEdit(() => {
          dismissHistoryEditor = null;
          if (!page.isConnected) return;
          enterConversation();
          page.hidden = false;
          more.focus({preventScroll:true});
        });
      },
      onDelete() {
        closePage();
        tasks.open();
        window.toast('已删除定时任务');
      }
    });
    back.onclick = closePage;
    bindRows(list, items);
    back.focus({preventScroll:true});
    page.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closePage();
      }
      if (event.key === 'Tab') {
        const buttons = page.querySelectorAll('button:not([hidden])');
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
  }
  function showRecords(){
    const items=window.CatpawTaskConversation.runs();
    if(variant==='sheet'){
      closeConversationMenu();
      showSheet(
        `<h2 class="sheet-title" id="sheet-title">运行记录</h2><div class="run-history-list">${rowMarkup(items, window.CatpawTaskConversation.currentRunId)}</div>`,
        'conversation-options-sheet run-history-sheet'
      );
      updateSheetMeasure();
      bindRows(document.querySelector('#sheet-content'),items);
      return;
    }
    if(variant==='page') openRecordPage(items);
  }

  function configureMenu(menu) {
    const entry = menu.querySelector('[data-chat-action="records"]');
    if (!entry) return;
    if (variant !== 'panel') {
      entry.addEventListener('click', event => {
        event.stopPropagation();
        showRecords();
      });
      return;
    }

    const parent = document.createElement('div');
    parent.className = 'run-history-parent';
    parent.append(...Array.from(menu.children));
    menu.append(parent);

    const chevron = '<svg class="run-history-disclosure" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
    entry.insertAdjacentHTML('beforeend', chevron);
    entry.setAttribute('aria-haspopup', 'menu');
    entry.setAttribute('aria-expanded', 'false');
    entry.addEventListener('click', openSubmenu);
    entry.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') openSubmenu(event);
    });

    function openSubmenu(event) {
      event.preventDefault();
      event.stopPropagation();
      if (parent.inert) return;
      const items = window.CatpawTaskConversation.runs();
      const panel = document.createElement('section');
      panel.id = 'run-history-submenu';
      panel.className = 'run-history-submenu';
      panel.setAttribute('role', 'menu');
      panel.setAttribute('aria-label', '运行记录');
      const options = items.map((run, index) =>
        `<button type="button" role="menuitem" data-history-run="${index}">${timestamp(run)}</button>`
      ).join('');
      panel.innerHTML = `<button type="button" role="menuitem" class="run-history-submenu-heading" aria-label="运行记录，返回对话菜单">${conversationMenuIcon('records')}<span>运行记录</span>${chevron}</button><div class="run-history-submenu-list">${options || '<p class="sheet-note">暂无运行记录</p>'}</div>`;

      // Anchor the foreground header to the selected row in the scaled phone preview.
      const bounds = menu.getBoundingClientRect();
      const scale = bounds.width / menu.offsetWidth;
      const bottom = (surface.getBoundingClientRect().bottom - bounds.top) / scale - 12;
      const rowTop = (entry.getBoundingClientRect().top - bounds.top) / scale;
      const top = Math.max(0, Math.min(rowTop - 4, bottom - 88));
      panel.style.top = top + 'px';
      panel.style.maxHeight = (bottom - top) + 'px';
      menu.style.setProperty('--history-parent-peek', (top + 36) + 'px');
      menu.classList.add('has-history-submenu');
      entry.setAttribute('aria-expanded', 'true');
      entry.setAttribute('aria-controls', panel.id);
      parent.inert = true;
      menu.append(panel);

      const heading = panel.querySelector('.run-history-submenu-heading');
      const buttons = [...panel.querySelectorAll('button')];
      function back() {
        panel.remove();
        parent.inert = false;
        menu.classList.remove('has-history-submenu');
        menu.style.removeProperty('--history-parent-peek');
        entry.removeAttribute('aria-controls');
        entry.setAttribute('aria-expanded', 'false');
        menu.removeEventListener('click', clickBehind, true);
        entry.focus({preventScroll:true});
      }
      function clickBehind(event) {
        if (panel.contains(event.target)) return;
        event.stopImmediatePropagation();
        back();
      }
      menu.addEventListener('click', clickBehind, true);
      heading.addEventListener('click', back);
      bindRows(panel, items);
      panel.addEventListener('keydown', event => {
        event.stopPropagation();
        if (event.key === 'Escape' || event.key === 'ArrowLeft') {
          event.preventDefault();
          back();
        } else if (event.key === 'Tab') {
          closeConversationMenu();
        } else if (['ArrowUp','ArrowDown','Home','End'].includes(event.key)) {
          event.preventDefault();
          const index = buttons.indexOf(document.activeElement);
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
            : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
          buttons[next].focus();
        }
      });
      (buttons[1] || heading).focus({preventScroll:true});
    }
  }
  window.CatpawRunHistoryReview = { configureMenu };
  bar.addEventListener('click',event=>{
    const button=event.target.closest('[data-history-variant]');if(!button)return;
    closePage();closeSheet();closeConversationMenu(false);variant=button.dataset.historyVariant;
    bar.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    const url=new URL(location.href);url.searchParams.set('run-history',variant);window.history.replaceState(null,'',url);
    if(!app.classList.contains('task-conversation') || app.classList.contains('scheduled-open')){
      window.CatpawScheduled.open();
      const card = document.querySelector('.scheduled-card');
      if (!card) return;
      card.click();
    }
    requestAnimationFrame(()=>requestAnimationFrame(openConversationMenu));
  });
})();
