/* Scheduled-task presets shared by the app and its component catalog. */
(() => {
  const items = [
    ['daily-log','整理今日工作日志，生成日报摘要','整理今日的工作日志，生成日报摘要。','notebook','工作日','18:00'],
    ['meeting','整理会议记录，提取关键决议和待办事项','整理最近的会议记录，提取关键信息。','meeting','工作日','18:00'],
    ['weekly','汇总本周工作进度，生成周报','汇总本周的工作进度，生成周报。','report','每周五','16:00'],
    ['email','整理重要邮件，生成邮件摘要','整理今日收到的重要邮件，生成邮件摘要。','mail','工作日','18:00'],
    ['todo','检查待办任务状态，发送提醒','检查待办任务的状态，识别需要关注的任务。','checklist','工作日','09:00'],
    ['documents','整理文档目录，清理过期文件','整理工作目录下的文档，清理过期文件。','clean','每周五','16:00'],
    ['calendar','检查日程安排，发送日程提醒','检查今日和明日的日程安排，生成提醒。','calendar','每天','08:30'],
    ['code','检查代码提交记录，生成代码审查报告','检查最近的代码提交记录，生成代码审查报告。','code','工作日','18:00'],
    ['project','汇总项目进度，生成项目状态报告','汇总当前项目的进度状态，生成项目状态报告。','project','每周五','16:00'],
    ['learning','整理学习笔记，生成知识摘要','整理近期的学习笔记和技术文档，生成知识摘要。','bulb','每周五','16:00'],
    ['team','整理团队动态，生成团队周刊','整理团队近期的工作动态，生成团队周刊。','team','每周五','16:00']
  ].map(([id,title,description,icon,repeat,time])=>({id,title,description,icon,repeat,time,project:'默认项目'}));
  function templateIcon(name){
    const paths={
      notebook:'M7 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 7h4M3 12h4M3 17h4M10 8h7M10 12h5',
      meeting:'M12 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9l5 5v5M9 8h4M9 12h6M9 16h3M18 15l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z',
      report:'M12 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8M7 8h2M13 8h4M7 12h6M14 21l1-4 5-5 3 3-5 5Z',
      mail:'M5 4h14a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM3 7l7 5a4 4 0 0 0 4 0l7-5',
      checklist:'M3 6l2 2 4-5M13 6h8M13 17h8M8 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
      clean:'M14 9l5-6a2 2 0 0 1 3 3l-6 5M10 8l8 8-3 4a3 3 0 0 1-4 1l-8-8a3 3 0 0 1 1-4l4-3M6 13l-3 3M10 17l-3 3',
      calendar:'M5 4h14a3 3 0 0 1 3 3v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a3 3 0 0 1 3-3ZM7 2v5M17 2v5M2 10h20M7 14h.01M12 14h.01M17 14h.01M7 18h.01M12 18h.01M17 18h.01',
      code:'M12 3l-2 5a4 4 0 0 0 8 3l2-5-4-2M11 18v1a4 4 0 0 1-8 0v-4M3 15a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
      project:'M3 10V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v3M3 9h17a2 2 0 0 1 2 2v3H3v6a2 2 0 0 0 2 2h12v-8M3 9v5',
      bulb:'M8 17a7 7 0 1 1 8 0v3H8ZM9 23h6M8 19h8M12 1v-1M3 4l-1-1M22 3l-1 1M1 11h1M22 11h1',
      team:'M13 19a7 7 0 1 0-9-1l-2 4 5-1a7 7 0 0 0 6-2ZM12 4a7 7 0 0 1 10 9l1 4-4-1'
    };
    return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  }

  function row(template) {
    return `<button type="button" class="scheduled-template-row" data-template="${template.id}">
      <span class="scheduled-template-icon">${templateIcon(template.icon)}</span>
      <span class="scheduled-template-copy"><strong>${template.title}</strong><span>${template.description}</span></span>
    </button>`;
  }

  window.CatpawScheduledTemplates = { items, row };
})();
