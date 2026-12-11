/* Separate the general demo from task-specific interaction reviews. */
(() => {
  const params = new URLSearchParams(location.search);
  if (params.has('design-capture')) return;
  const taskPage = document.body.dataset.page === 'interaction-tasks';
  const systemPage = document.body.dataset.page === 'design-system';
  // Keep previously shared scheme and gallery URLs pointing to the task review.
  if (!taskPage && (params.has('knowledge-mode') || params.get('view') === 'design')) {
    const target = new URL('interaction-requirements.html', location.href);
    target.search = location.search;
    target.searchParams.set('task', 'knowledge');
    location.replace(target.href);
    return;
  }
  document.documentElement.classList.add('has-presentation-nav');
  const nav = document.createElement('header');
  nav.className = 'presentation-nav';
  nav.innerHTML = `<a class="presentation-brand" href="index.html">Catpaw Mobile</a><nav aria-label="页面导航"><a href="index.html"${!taskPage&&!systemPage ? ' aria-current="page"' : ''}>设计 Demo</a><a href="interaction-requirements.html"${taskPage ? ' aria-current="page"' : ''}>交互任务</a><a href="design-system.html"${systemPage ? ' aria-current="page"' : ''}>设计系统</a></nav>`;
  document.body.prepend(nav);
  if (taskPage && !['knowledge','scheduled','expert-team'].includes(params.get('task'))) {
    document.body.classList.add('task-list-page');
    const phone = document.querySelector('#app');
    phone.hidden = true;
    phone.inert = true;
    const list = document.createElement('main');
    list.className = 'task-index';
    list.innerHTML = `<header class="task-cover"><img src="assets/task-cover.jpg" alt=""><p>Catpaw Mobile</p><h1>交互任务</h1></header><section aria-labelledby="task-list-title"><div class="task-list-heading"><h2 id="task-list-title">任务列表 <span id="task-count"></span></h2><label class="task-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg><input type="search" id="task-search" placeholder="搜索任务名称" aria-label="搜索任务名称" aria-controls="task-records"></label></div><table aria-labelledby="task-list-title"><colgroup><col><col class="task-status-col"><col class="task-date-col"></colgroup><thead><tr><th scope="col">名称</th><th scope="col">状态</th><th scope="col">时间</th></tr></thead><tbody id="task-records">
      <tr><td><a class="task-name" href="interaction-requirements.html?task=knowledge&knowledge-mode=icons">添加企业知识</a><p class="task-summary">方案一、二、三 · 交互演示与平铺设计稿</p></td><td><span class="task-status">已有原型</span></td><td><time datetime="2026-11-25">2026.11.25</time></td></tr>
      <tr><td><a class="task-name" href="interaction-requirements.html?task=scheduled&view=design">定时任务入口调整</a><p class="task-summary">点击卡片编辑任务，在三点菜单中打开最近一次运行的对话。</p></td><td><span class="task-status">已有原型</span></td><td><time datetime="2026-12-08">2026.12.08</time></td></tr>
      <tr>
        <td>
          <a class="task-name" href="interaction-requirements.html?task=expert-team">专家团适配</a>
          <p class="task-summary">在三里屯选址对话中招募专家，查看协作进度、成员结论与评估报告。</p>
        </td>
        <td><span class="task-status">已有原型</span></td>
        <td><time datetime="2026-12-10">2026.12.10</time></td>
      </tr>
    </tbody></table><p class="task-empty" hidden>未找到匹配的任务</p></section>`;
    document.body.append(list);
    const search = list.querySelector('#task-search');
    const rows = [...list.querySelectorAll('tbody tr')];
    const filter = () => {
      let visible=0;
      rows.forEach(row=>{row.hidden=!row.textContent.includes(search.value.trim());if(!row.hidden)visible++;});
      list.querySelector('#task-count').textContent=String(visible);
      list.querySelector('.task-empty').hidden=visible>0;
    };
    filter();
    search.addEventListener('input', filter);
    window.addEventListener('pageshow', filter);
  }
  window.dispatchEvent(new Event('resize'));
})();
