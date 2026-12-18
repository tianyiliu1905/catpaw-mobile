/* All three history views open the conversation for the selected execution. */
(() => {
  const params=new URLSearchParams(location.search);
  if(params.get('task')!=='scheduled'||params.has('design-capture'))return;
  const app=document.querySelector('#app'),surface=document.querySelector('#app-surface');
  const variants=[['sheet','1 · 底部弹层'],['page','2 · 独立页面'],['panel','3 · 叠层面板']];
  let variant=variants.some(([id])=>id===params.get('run-history'))?params.get('run-history'):'sheet';
  let recordPage=null;
  let dismissHistoryEditor=null;
  let rowMenu=null;
  let rowMenuTrigger=null;
  let rowMenuCleanup=null;
  function closeRowMenu(restoreFocus = false) {
    if (!rowMenu) return;
    rowMenu.remove();
    rowMenu = null;
    rowMenuCleanup?.();
    rowMenuCleanup = null;
    if (rowMenuTrigger) {
      rowMenuTrigger.setAttribute('aria-expanded', 'false');
      if (restoreFocus && rowMenuTrigger.isConnected) rowMenuTrigger.focus({ preventScroll: true });
      rowMenuTrigger = null;
    }
  }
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
    return run.summary || run.items?.[0] || '查看运行结果';
  }
  function rowMarkup(items, currentRunId) {
    return window.CatpawTaskConversation.renderRunHistoryRows(items, {
      currentRunId,
      showSummary: variant === 'page',
      showCurrentLabel: variant !== 'page',
      summaryFor: runTopics
    });
  }
  function closePage() {
    if (!recordPage) return;
    closeRowMenu();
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
  function syncExpandToggles(container) {
    requestAnimationFrame(() => {
      container.querySelectorAll('.run-history-expandable').forEach(box => {
        const text = box.querySelector('.run-history-summary');
        const toggle = box.querySelector('[data-run-toggle]');
        if (text && toggle) toggle.hidden = text.scrollHeight <= text.clientHeight + 1;
      });
    });
  }
  function openRowMenu(trigger, run, list) {
    const same = rowMenuTrigger === trigger;
    closeRowMenu();
    window.CatpawScheduled.closeMenu();
    if (same || !recordPage) return;
    const menu = document.createElement('div');
    menu.className = 'scheduled-task-menu run-history-row-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', '运行记录操作');
    menu.title = '保持ios/安卓原生';
    menu.innerHTML = `<button type="button" role="menuitem" data-run-action="detail">${conversationMenuIcon('info')}<span>详情</span></button><button type="button" role="menuitem" data-run-action="delete" class="delete">${conversationMenuIcon('delete-run')}<span>删除</span></button>`;
    recordPage.append(menu);
    const bounds = recordPage.getBoundingClientRect();
    const rect = trigger.getBoundingClientRect();
    const scale = bounds.width / recordPage.offsetWidth;
    const left = Math.max(12, Math.min(recordPage.clientWidth - menu.offsetWidth - 12, (rect.right - bounds.left) / scale - menu.offsetWidth));
    const below = (rect.bottom - bounds.top) / scale + 6;
    const above = (rect.top - bounds.top) / scale - menu.offsetHeight - 6;
    const top = below + menu.offsetHeight <= recordPage.clientHeight - 12 ? below : Math.max(8, above);
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
    rowMenu = menu;
    rowMenuTrigger = trigger;
    trigger.setAttribute('aria-expanded', 'true');
    const onPointerDown = event => {
      if (menu.contains(event.target) || trigger.contains(event.target)) return;
      closeRowMenu();
    };
    const onScroll = () => closeRowMenu();
    document.addEventListener('pointerdown', onPointerDown, true);
    list.addEventListener('scroll', onScroll, { passive: true });
    rowMenuCleanup = () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      list.removeEventListener('scroll', onScroll);
    };
    menu.addEventListener('click', event => {
      const action = event.target.closest('[data-run-action]')?.dataset.runAction;
      if (!action) return;
      event.stopPropagation();
      closeRowMenu();
      if (action === 'detail') {
        const task = window.CatpawTaskConversation.currentTask;
        window.CatpawTaskConversation.openDetailSheet({
          project: task?.project || '默认项目',
          createdAt: run.at,
          sessionId: window.CatpawTaskConversation.sessionIdFor(run.id)
        });
        return;
      }
      if (action === 'delete') {
        showConfirmDialog({
          title: '删除记录',
          message: '删除这条运行记录？定时任务和其他运行记录将保留。',
          onConfirm: () => {
            window.CatpawTaskConversation.deleteRun(run.id);
            const runs = window.CatpawTaskConversation.runs();
            list.innerHTML = rowMarkup(runs);
            bindRows(list, runs);
            window.toast('已删除该条运行记录');
          }
        });
      }
    });
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeRowMenu(true);
      }
    });
    menu.querySelector('button')?.focus({ preventScroll: true });
  }
  function bindRows(container,items){
    container.querySelectorAll('[data-run-toggle]').forEach(toggle => toggle.addEventListener('click', event => {
      event.stopPropagation();
      const text = toggle.closest('.run-history-expandable')?.querySelector('.run-history-summary');
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      toggle.querySelector('span').textContent = expanded ? '展开' : '收起';
      text?.classList.toggle('is-clamped', expanded);
    }));
    container.querySelectorAll('[data-run-more]').forEach(moreBtn => moreBtn.addEventListener('click', event => {
      event.stopPropagation();
      openRowMenu(moreBtn, items[Number(moreBtn.dataset.runMore)], container);
    }));
    container.querySelectorAll('[data-history-run]').forEach(row => {
      row.addEventListener('click', event => {
        if (event.target.closest('[data-run-toggle],[data-run-more]')) return;
        event.stopPropagation();
        selectRun(items[Number(row.dataset.historyRun)]);
      });
      if (row.tagName !== 'BUTTON') {
        row.addEventListener('keydown', event => {
          if (event.target.closest('[data-run-toggle],[data-run-more]')) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();
            selectRun(items[Number(row.dataset.historyRun)]);
          }
        });
      }
    });
    syncExpandToggles(container);
  }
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
      <h2 id="run-history-page-title">定时任务详情</h2>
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
      window.CatpawTaskConversation.openRunHistorySheet();
      updateSheetMeasure();
      return;
    }
    if(variant==='page') openRecordPage(items);
  }

  function configureMenu(menu) {
    const entry = menu.querySelector('[data-chat-action="records"]');
    if (!entry) return;
    const chevron = '<svg class="run-history-disclosure" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';

    function attachSubmenu(trigger, { id, label, headingIcon, buildList, onOpen }) {
      const parent = document.createElement('div');
      parent.className = 'run-history-parent';
      parent.append(...Array.from(menu.children));
      menu.append(parent);

      trigger.insertAdjacentHTML('beforeend', chevron);
      trigger.setAttribute('aria-haspopup', 'menu');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.addEventListener('click', openSubmenu);
      trigger.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight') openSubmenu(event);
      });

      function openSubmenu(event) {
        event.preventDefault();
        event.stopPropagation();
        if (parent.inert) return;
        const panel = document.createElement('section');
        panel.id = id;
        panel.className = 'run-history-submenu';
        panel.setAttribute('role', 'menu');
        panel.setAttribute('aria-label', label);
        panel.innerHTML = `<button type="button" role="menuitem" class="run-history-submenu-heading" aria-label="${label}，返回对话菜单">${headingIcon}<span>${label}</span>${chevron}</button><div class="run-history-submenu-list">${buildList()}</div>`;

        // Anchor the foreground header to the selected row in the scaled phone preview.
        const bounds = menu.getBoundingClientRect();
        const scale = bounds.width / menu.offsetWidth;
        const bottom = (surface.getBoundingClientRect().bottom - bounds.top) / scale - 12;
        const rowTop = (trigger.getBoundingClientRect().top - bounds.top) / scale;
        const top = Math.max(0, Math.min(rowTop - 4, bottom - 88));
        panel.style.top = top + 'px';
        panel.style.maxHeight = (bottom - top) + 'px';
        menu.style.setProperty('--history-parent-peek', (top + 36) + 'px');
        menu.classList.add('has-history-submenu');
        trigger.setAttribute('aria-expanded', 'true');
        trigger.setAttribute('aria-controls', panel.id);
        parent.inert = true;
        menu.append(panel);

        const heading = panel.querySelector('.run-history-submenu-heading');
        const buttons = [...panel.querySelectorAll('button')];
        function back() {
          panel.remove();
          parent.inert = false;
          menu.classList.remove('has-history-submenu');
          menu.style.removeProperty('--history-parent-peek');
          trigger.removeAttribute('aria-controls');
          trigger.setAttribute('aria-expanded', 'false');
          menu.removeEventListener('click', clickBehind, true);
          trigger.focus({preventScroll:true});
        }
        function clickBehind(event) {
          if (panel.contains(event.target)) return;
          event.stopImmediatePropagation();
          back();
        }
        menu.addEventListener('click', clickBehind, true);
        heading.addEventListener('click', event => {
          event.stopPropagation();
          back();
        });
        onOpen?.(panel);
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

    if (variant === 'panel') {
      attachSubmenu(entry, {
        id: 'run-history-submenu',
        label: '运行记录',
        headingIcon: conversationMenuIcon('records'),
        buildList() {
          const items = window.CatpawTaskConversation.runs();
          const currentRunId = window.CatpawTaskConversation.currentRunId;
          return items.map((run, index) =>
            `<button type="button" role="menuitem" data-history-run="${index}">${timestamp(run)}${run.unread && run.id !== currentRunId ? '<span class="run-history-unread" role="img" aria-label="未读"></span>' : ''}</button>`
          ).join('') || '<p class="sheet-note">暂无运行记录</p>';
        },
        onOpen(panel) {
          bindRows(panel, window.CatpawTaskConversation.runs());
        }
      });
      return;
    }

    entry.addEventListener('click', event => {
      event.stopPropagation();
      showRecords();
    });

    if (variant === 'sheet') {
      const taskButtons = [...menu.querySelectorAll('[data-chat-action="run-task"],[data-chat-action="pause-task"],[data-chat-action="resume-task"],[data-chat-action="edit-task"],[data-chat-action="delete-task"]')];
      if (!taskButtons.length) return;
      const shortLabel = { 'edit-task': '编辑', 'delete-task': '删除' };
      const taskOptionsHtml = taskButtons.map(btn => {
        const action = btn.dataset.chatAction;
        const label = shortLabel[action] || btn.querySelector('span')?.textContent || '';
        const cls = btn.classList.contains('delete') ? ' class="delete"' : '';
        return `<button type="button" role="menuitem" data-chat-action="${action}"${cls}>${conversationMenuIcon(action)}<span>${escape(label)}</span></button>`;
      }).join('');
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.setAttribute('role', 'menuitem');
      trigger.dataset.taskSubmenu = 'true';
      const taskIcon = '<img class="task-menu-asset" src="assets/figma/alarm-clock.svg" alt="">';
      trigger.innerHTML = `${taskIcon}<span>定时任务</span>`;
      taskButtons[0].replaceWith(trigger);
      taskButtons.slice(1).forEach(btn => btn.remove());
      attachSubmenu(trigger, {
        id: 'task-actions-submenu',
        label: '定时任务',
        headingIcon: taskIcon,
        buildList: () => taskOptionsHtml
      });
    }
  }
  window.CatpawRunHistoryReview = { configureMenu, variant: () => variant };
  bar.addEventListener('click',event=>{
    const button=event.target.closest('[data-history-variant]');if(!button)return;
    closePage();closeSheet();closeConversationMenu(false);variant=button.dataset.historyVariant;
    bar.querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    const url=new URL(location.href);url.searchParams.set('run-history',variant);window.history.replaceState(null,'',url);
    if(!app.classList.contains('task-conversation') || app.classList.contains('scheduled-open')){
      if (!window.CatpawScheduled.openConversationPreview()) return;
    }
    requestAnimationFrame(()=>requestAnimationFrame(openConversationMenu));
  });
})();
