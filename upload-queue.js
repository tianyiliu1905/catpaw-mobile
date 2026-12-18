(() => {
  const $ = selector => document.querySelector(selector);
  const theme = matchMedia('(prefers-color-scheme: dark)');
  const setTheme = () => document.documentElement.dataset.theme = theme.matches ? 'dark' : 'light';
  setTheme();
  theme.addEventListener('change', setTheme);

  const files = [
    { name:'门店冷链温控每日巡查表', type:'excel', state:'done' },
    { name:'华东区门店排班与交接规范', type:'doc', state:'waiting' },
    { name:'高峰候位登记模板.md', type:'markdown', state:'local', total:2400, initial:1104 },
    { name:'周末午市接待指引.md', type:'markdown', state:'local', total:1400, initial:392 },
  ];
  const colors = { excel:['#d8f2e4','#78c79a','#00a663','X'], doc:['#dfe7fb','#a9bff2','#2869ed',''], markdown:['#dfe7fb','#a9bff2','#2869ed','M'] };
  function fileIcon(type) {
    const [fill, fold, ink, letter] = colors[type];
    const mark = letter ? `<text x="12" y="21" text-anchor="middle" fill="${ink}" font-size="12" font-weight="700">${letter}</text>` : `<path d="M7 14h7m-7 5h10" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
    return `<svg class="file-icon" viewBox="0 0 24 28" aria-hidden="true"><path d="M5 1h11l7 7v15a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4" fill="${fill}"/><path d="M16 1v7h7" fill="${fold}"/>${mark}</svg>`;
  }
  function ring(waiting) {
    return `<svg class="progress-ring${waiting ? ' waiting' : ''}" viewBox="0 0 20 20" aria-hidden="true"><circle class="ring-track" cx="10" cy="10" r="8.5"/><circle class="ring-value" cx="10" cy="10" r="8.5" pathLength="100" stroke-dasharray="${waiting ? '25 75' : '0 100'}" transform="rotate(-90 10 10)"/></svg>`;
  }
  let started, remoteSince, remoteDone, holdRemote, canceled, collapsed;
  let rows = [];
  function reset() {
    started = remoteSince = Date.now();
    remoteDone = holdRemote = canceled = collapsed = false;
    files.forEach(file => file.state = file.type === 'excel' ? 'done' : file.type === 'doc' ? 'waiting' : 'local');
    $('#reopen').hidden = true;
    $('.upload-card').hidden = false;
    $('#queue-body').hidden = false;
    $('#collapse').setAttribute('aria-expanded','true');
    $('#collapse').setAttribute('aria-label','收起上传队列');
    $('#queue-list').innerHTML = files.map(file => `<li class="queue-row">${fileIcon(file.type)}<div class="file-copy"><span class="file-name">${file.name}</span><span class="file-status"></span></div><span class="file-indicator" aria-hidden="true"></span></li>`).join('');
    rows = [...$('#queue-list').children];
    update();
  }
  function setText(element, value) {
    if (element.textContent !== value) element.textContent = value;
  }
  function update() {
    const now = Date.now();
    const elapsed = Math.max(0, Math.floor((now - remoteSince) / 1000));
    const fraction = Math.min(1, (now - started) / 12000);
    if (!canceled && !holdRemote && elapsed >= 20) remoteDone = true;
    files.forEach((file, index) => {
      if (file.state === 'waiting' && remoteDone) file.state = 'done';
      if (file.state === 'local' && fraction >= 1) file.state = 'done';
      const row = rows[index];
      const status = row.querySelector('.file-status');
      const indicator = row.querySelector('.file-indicator');
      if (row.dataset.state !== file.state) {
        row.dataset.state = file.state;
        indicator.innerHTML = file.state === 'waiting' ? ring(true) : file.state === 'local' ? `<span class="percent"></span>${ring(false)}` : '';
      }
      if (file.state === 'waiting') {
        setText(status, elapsed >= 30 ? `已等待 ${elapsed} 秒，尚未收到企微结果` : elapsed >= 10 ? `等待企微返回，已等待 ${elapsed} 秒` : '等待企微返回结果…');
      } else if (file.state === 'local') {
        const bytes = Math.round(file.initial + (file.total - file.initial) * fraction);
        const percent = Math.floor(bytes / file.total * 100);
        setText(status, `${(bytes / 1000).toFixed(1)} KB / ${(file.total / 1000).toFixed(1)} KB`);
        setText(indicator.querySelector('.percent'), `${percent}%`);
        indicator.querySelector('.ring-value').setAttribute('stroke-dasharray', `${percent} ${100-percent}`);
      } else setText(status, file.state === 'done' ? '上传完成' : '已取消上传');
    });
    const done = files.filter(file => file.state === 'done').length;
    const active = files.some(file => file.state === 'waiting' || file.state === 'local');
    setText($('#queue-title'), `${active ? '上传中' : canceled ? '上传结束' : '上传完成'} ${done}/${files.length}`);
    setText($('#summary'), active ? elapsed >= 30 && !remoteDone ? '结果返回后会自动更新' : '正在上传' : canceled ? `成功 ${done}，其余已取消` : `成功 ${done}`);
    $('#cancel').hidden = !active;
    $('#long-wait').disabled = canceled || remoteDone;
    $('#finish').disabled = canceled || remoteDone;
  }
  $('#reset').addEventListener('click', reset);
  $('#long-wait').addEventListener('click', () => {
    holdRemote = true;
    remoteSince = Date.now() - 30000;
    update();
  });
  $('#finish').addEventListener('click', () => { remoteDone = true; update(); });
  $('#cancel').addEventListener('click', () => {
    canceled = true;
    files.forEach(file => { if (file.state === 'waiting' || file.state === 'local') file.state = 'canceled'; });
    update();
  });
  $('#collapse').addEventListener('click', () => {
    collapsed = !collapsed;
    $('#queue-body').hidden = collapsed;
    $('#collapse').setAttribute('aria-expanded', String(!collapsed));
    $('#collapse').setAttribute('aria-label', collapsed ? '展开上传队列' : '收起上传队列');
  });
  $('#close').addEventListener('click', () => {
    $('.upload-card').hidden = true;
    $('#reopen').hidden = false;
    $('#reopen').focus();
  });
  $('#reopen').addEventListener('click', () => {
    $('.upload-card').hidden = false;
    $('#reopen').hidden = true;
    $('#collapse').focus();
  });
  reset();
  setInterval(update, 250);
})();
