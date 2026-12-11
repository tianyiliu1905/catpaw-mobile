/* The Sanlitun conversation is a local replay of the desktop Expert Team example. */
(() => {
  const params = new URLSearchParams(location.search);
  const review = document.body.dataset.page === 'interaction-tasks' && params.get('task') === 'expert-team';
  if (params.has('design-capture') || (!review && document.body.dataset.page !== 'design-demo')) return;

  const title = '专家团评估三里屯商圈';
  const prompt = '分析一下三里屯商圈周边的竞争环境和客群画像';
  const reportName = '三里屯商圈竞争与客群评估报告';
  const asset = 'assets/expert-team/';
  const choices = [
    {name:'商圈选址专家团', image:'location', isTeam:true, match:98, highlightMatch:true, reason:'核对周边竞品、到访客群与消费时段。'},
    {name:'市场调研专家团', image:'market', isTeam:true, match:92, highlightMatch:true, reason:'梳理市场供给、竞品分布与目标客群。'},
    {name:'经营分析专家', image:'business', match:76, reason:'结合门店收入与成本，测算经营可行性。'}
  ];
  const planner = {name:'选址规划专家', image:'collaboration-planner', cost:296, task:'整理三里屯太古里的选址条件和核验顺序。', result:'先核实目标铺位的租金与空置情况，再结合周边竞品和到访客群安排实地考察。'};
  const check = {name:'竞品数据核对', cost:70, task:'核对竞品名单的范围与距离分档。', result:'核心圈层按 3,600 米统计。竞品名单有 2,298 家，与设施统计中的 2,302 家采用不同口径。'};
  const competition = {name:'竞争格局专家', image:'data-analyst', cost:276, task:'核对周边同业态门店的数量与距离分布。', result:'核心圈层内有 2,298 家同业态竞品，其中 295 家在 500 米内。多数近距门店的实际客流仍需现场核验。', children:[check]};
  const audience = {name:'客群研究专家', image:'strategy-advisor', cost:155, task:'对照区域人群与点位到访者，核对年龄和消费时段。', result:'18–34 岁占到访者的 69%。周末日均到访量比工作日高 54%，可优先测试日间至傍晚的短时体验。'};
  const business = {name:'经营分析专家', image:'business', cost:191, task:'核对不同到访时段的收入假设与开店成本。', result:'分开估算工作日和周末的收入。补齐租金、物业费和人力成本后，再测算盈亏平衡点。'};
  const site = {...business, name:'开店选址评估', image:null, task:'评估候选铺位的开店条件。', result:'优先核验目标铺位租金、空置情况与近邻门店实际客流。'};
  const charts = {name:'图表核对', cost:50, task:'核对图表和正文的数据口径。', result:'已核对到访年龄、周末客流和周边同业态门店数量。'};
  const web = {name:'网站设计', cost:1045, task:'把竞争与客群评估整理成可阅读的报告。', result:'已整理网页版评估摘要与 Markdown 报告原文。'};
  const money = cost => (cost / 100).toFixed(2);
  const total = node => node.cost + (node.children || []).reduce((sum,child) => sum + total(child), 0);
  const amount = round => round.cost + round.nodes.reduce((sum,node) => sum + total(node), 0);
  const portrait = (item, cls='') => item.image
    ? `<img class="team-portrait ${cls}" src="${asset}${item.image}.jpg" alt="">`
    : `<span class="team-portrait team-glyph ${cls}">${icon('skills')}</span>`;
  const arrow = '<span class="team-chevron" aria-hidden="true"></span>';
  const expertIcon = `<svg class="team-expert-icon" viewBox="0 0 24 24" aria-hidden="true"><image href="${asset}brain-figma.svg" x="1" y="1" width="21.5" height="21.5"/></svg>`;
  const key = newConversationKey(title);
  let registered = true;
  const rounds = [];
  const stageNames = {choose:'招募专家', working:'执行任务', summary:'生成总结', done:'回复完成'};
  const phases = Object.keys(stageNames);
  const stepDuration = 1500;
  let controls;
  let progressTimer;
  let progressDue;
  let countdown;
  let pages = [];
  const active = () => registered && activeChat === key && !$('#conversation').hidden;
  const current = () => rounds.at(-1);
  const chosen = round => choices[round.choice];
  const expertPicker = document.createElement('details');
  expertPicker.className = 'team-run-picker';
  expertPicker.hidden = true;
  expertPicker.innerHTML = `<summary>${expertIcon}<span></span></summary>
    <section class="team-run-panel" aria-label="参与专家"><h3>参与专家</h3><div class="team-run-list"></div></section>`;
  $('#chat-form').before(expertPicker);

  function makeRound(user, choice = null) {
    const round = {id:rounds.length, user, choice, phase:'choose', step:0, paused:false, nodes:[], cost:187, feedback:'', memberFeedback:new Map()};
    rounds.push(round);
    return round;
  }
  function participants(round) {
    if (!chosen(round)) return [];
    if (round.choice === 2) return [business];
    if (round.id > 0) return [{...competition, children:[], cost:410, task:'整理本轮追问需要核验的现场条件。', result:followupText(round)}];
    const lead = round.choice === 1 ? {...planner, name:'市场调研专家', task:'梳理三里屯商圈的供给和市场调研重点。', result:'将竞品密度与实际到访分开考察，优先调研近邻门店与周末客群。'} : planner;
    return [lead,competition,audience,site,charts,web];
  }
  function participatingExperts(round) {
    return round.nodes.slice(0, round.id > 0 || round.choice === 2 ? 1 : 3);
  }
  function syncExpertPicker(round) {
    if (!active() || round?.phase !== 'summary' || !round.nodes.length) {
      expertPicker.hidden = true;
      expertPicker.open = false;
      return;
    }
    if (!expertPicker.hidden && expertPicker.dataset.teamRound === String(round.id)) return;
    const experts = participatingExperts(round);
    expertPicker.dataset.teamRound = round.id;
    expertPicker.querySelector('summary span').textContent = experts.length + ' 位专家';
    expertPicker.querySelector('.team-run-list').innerHTML = experts.map((expert, i) => {
      const state = memberState(round, String(i));
      return `<button type="button" data-team-action="member" data-path="${i}" aria-haspopup="dialog">
        <span class="team-run-dot" data-state="${state}" aria-hidden="true"></span>
        <span class="team-run-copy"><strong>${expert.name}</strong><small>${state}</small></span>${arrow}</button>`;
    }).join('');
    expertPicker.hidden = false;
  }
  function followupText(round) {
    const text = round.user.textContent;
    if (/租金|成本|盈亏/.test(text)) return '记录租金、物业费和人力成本。分别用工作日与周末客流估算订单，再测算保本所需的日均成交量。';
    if (/客群|到访|年龄/.test(text)) return '分工作日和周末，在午间与傍晚记录进店人数、年龄段和停留时长。用试运营验证年轻到访者的实际付费意愿。';
    if (/竞品|竞争|对手/.test(text)) return '先走访 500 米内的同业态门店，记录价格、排队情况和不同时段的进店人数，核实线上名单中的在营门店。';
    return '先走访 500 米内的同业态门店，再对比工作日和周末的到访人数。拿到铺位租金、物业费和空置情况后，再决定是否试运营。';
  }
  function steps(round) {
    if (round.id > 0) return ['核对上一轮的评估结论','整理现场核验清单','汇总本轮建议'];
    return ['定位三里屯太古里', '核对周边竞争与到访客群', '整理选址评估报告'];
  }
  function getNode(round,path) {
    return path.split('.').reduce((node,index) => node.children[Number(index)], {children:round.nodes});
  }
  function memberState(round,path) {
    const index = Number(path.split('.')[0]);
    const stage = round.id || round.choice === 2 ? 1 : Math.min(2,Math.ceil(index / 2));
    if (round.step > stage) return '已完成';
    return round.step === stage ? '进行中' : '待执行';
  }
  function start(round, choice) {
    if (round.phase !== 'choose') return;
    if (round.choice !== choice) round.memberFeedback.clear();
    round.choice = choice;
    round.nodes = participants(round);
    round.cost = round.id ? (chosen(round) ? 220 : 190) : 187;
    setPhase(round, 'working');
  }
  function scheduleProgress(round, delay = stepDuration) {
    clearTimeout(progressTimer);
    round.remaining = delay;
    if (round.paused) return;
    progressDue = performance.now() + delay;
    progressTimer = setTimeout(() => {
      if (!registered || round !== current()) return;
      if (round.phase === 'summary' && expertPicker.open) {
        round.remaining = 0;
        return;
      }
      if (round.phase === 'working' && round.step + 1 < steps(round).length) {
        round.step++;
        if (active()) {
          const line = $('#conversation').querySelector(`[data-team-round="${round.id}"] .team-progress-text`);
          if (line) line.textContent = steps(round)[round.step] + '…';
          if (pages.at(-1)?.round === round) updateProgress(pages.at(-1));
        }
        scheduleProgress(round);
      } else {
        setPhase(round, round.phase === 'summary' ? 'done' : 'summary');
      }
    }, delay);
  }
  function setPhase(round, phase) {
    clearTimeout(progressTimer);
    const sheetRoot = pages[0];
    const revisitingWork = phase === 'working' && pages.some(page => page.round === round && page.kind === 'points');
    if (sheetRoot && (phase === 'choose' || revisitingWork || (sheetRoot.round === round && ['recruit','location','report','points'].includes(sheetRoot.kind)))) closeSheet();
    round.phase = phase;
    round.step = ['choose','working'].includes(phase) ? 0 : steps(round).length;
    if (phase === 'done') round.paused = false;
    if (!round.id) {
      const report = reportName + '.md';
      const files = (chatFiles.get(key) || []).filter(file => file !== report);
      if (phase === 'done') files.unshift(report);
      chatFiles.set(key, files);
    }
    showTurn(round);
    renderHistory();
    if (phase === 'working' || phase === 'summary') {
      scheduleProgress(round, phase === 'summary' && round.nodes.length ? 5000 : stepDuration);
    }
  }
  function pauseOrResume(round) {
    const running = round.phase === 'working' || round.phase === 'summary';
    round.paused = !round.paused;
    if (running && round.paused) {
      round.remaining = Math.max(0, progressDue - performance.now());
      clearTimeout(progressTimer);
    } else if (running) {
      scheduleProgress(round, round.remaining);
    }
    const reply = $('#conversation').querySelector(`[data-team-round="${round.id}"] .team-reply`);
    reply?.querySelector('.team-global-status')?.classList.toggle('is-running', running && !round.paused);
    reply?.getAnimations({subtree:true}).forEach(animation => {
      if (animation.id !== 'team-text-replay') return;
      if (round.paused) animation.pause();
      else animation.play();
    });
    syncControls();
  }

  function processedHistory(round) {
    const done = round.phase === 'done';
    const working = round.phase === 'working';
    const expert = chosen(round);
    const workLabel = expert
      ? (round.id ? expert.name + (done ? '已完成复核' : '复核中') : '已招募' + expert.name)
      : (done ? '主对话已完成分析' : '主对话分析中');
    const workIcon = expert ? expertIcon : icon('clock');
    const row = (action, glyph, label) => `<button class="team-log-link" type="button" data-team-action="${action}" aria-haspopup="dialog">${glyph}<span>${label}</span>${arrow}</button>`;
    const intro = round.id ? '我会按竞争强度、客群需求和铺位成本整理实地核验清单。' : '先检索三里屯的实际点位，再按休闲娱乐与生活方式业态评估周边竞争和到访客群。';
    const label = working ? '分析中' : '整理中';
    const summary = done
      ? `<summary>${round.id ? '已处理' : '已处理 35m 24s'}${arrow}</summary>`
      : `<summary class="team-global-status${round.paused ? '' : ' is-running'}" aria-label="${label}，展开工具调用"><span class="team-status-paw" aria-hidden="true"></span><strong>${label}</strong>${arrow}</summary>`;
    const showWork = !working || Boolean(round.id);
    return `<details class="team-processed">
      ${summary}
      <div class="team-log"><p>${intro}</p>
        ${round.id ? '' : row('location',icon('globe'),'已定位北京三里屯太古里')}
        ${showWork ? row('work',workIcon,workLabel) : ''}
        ${done && !round.id ? `<p>已提取选址报告正文，并核对评分卡、竞争分布与客群画像。</p>${row('report',icon('file'),'已生成选址评估报告')}` : ''}
      </div>
    </details>`;
  }
  function findingsTable(heading, columns, rows) {
    return `<h2>${heading}</h2><div class="team-table-wrap"><table aria-label="${heading}">
      <thead><tr>${columns.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label,value]) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`).join('')}</tbody>
    </table></div>`;
  }
  function assessmentSummary(round) {
    if (round.id) return `<article class="answer-body team-summary">
      <h2>一句话结论</h2><p>${followupText(round)}</p>
      ${findingsTable('实地核验清单',['核验项','核验方法'],[
        ['竞争强度','走访 500 米内的近邻门店，核对低于披露下限的实际客流。'],
        ['消费需求','分工作日与周末，小规模验证短时体验的付费意愿。'],
        ['选址成本','补齐租金、物业费与空置数据，再测算盈亏平衡点。']
      ])}</article>`;
    return `<article class="answer-body team-summary">
      <p>本次评估聚焦北京三里屯太古里周边的休闲娱乐与生活方式业态。点位到访数据来自 2026 年 6 月。</p>
      <h2>一句话结论</h2><p>三里屯太古里可列为备选（综合选址评分 <strong>54.7/100</strong>），近邻同业竞争密集，适合先验证年轻客群的日间短时体验需求。</p>
      ${findingsTable('竞争环境与客群画像',['指标','评估结果'],[
        ['周边竞争','3,600 米核心圈层内有 2,298 家同业态竞品，其中 <strong>295 家</strong>位于 500 米内。'],
        ['到访年龄','18–34 岁人群占点位到访者的 <strong>69%</strong>。'],
        ['到访时段','工作日日均到访 40,156 人次，周末为 61,862 人次，<strong>高出 54%</strong>。']
      ])}
      <h2>选址建议</h2><p>先核实目标铺位的租金和近邻门店的实际客流，再小规模测试日间短时体验项目。</p>
    </article>`;
  }
  function replyFooter(round, path) {
    const cost = money(path ? total(getNode(round,path)) : amount(round));
    const feedback = path ? round.memberFeedback.get(path) : round.feedback;
    const label = path ? `本次执行消耗 ${cost} 积分，查看明细` : `本轮消耗 ${cost} 积分，查看本轮积分明细`;
    return `<div class="team-meta">${replyActions(feedback)}<button type="button" data-team-action="points"${path ? ` data-path="${path}"` : ''} aria-haspopup="dialog" aria-label="${label}"><img src="${asset}points-outline-figma.svg" width="16" height="16" alt="">${cost}</button></div>`;
  }
  function turnContent(round) {
    if (round.phase === 'choose') {
      const intro = round.id ? '要邀请专家一起核对这个问题吗？' : '我会先定位三里屯太古里，再核对周边竞争和到访客群。要邀请专家一起分析吗？';
      return `<article class="answer-body"><p>${intro}</p></article>
        <button class="team-log-link team-question-tool" type="button" data-team-action="recruit" aria-haspopup="dialog">
          <img src="${asset}question-outline.svg" width="16" height="16" alt="">
          <span>已询问 1 个问题</span><span class="team-question-topic">选择专家或专家团</span>${arrow}
        </button>`;
    }
    const done = round.phase === 'done';
    const status = processedHistory(round);
    if (round.phase === 'working') return status + `<p class="team-progress-text" role="status">${steps(round)[round.step]}…</p>`;
    return status + assessmentSummary(round) + (done ? replyFooter(round) : '');
  }
  function sectionFor(round) {
    const section = document.createElement('section');
    section.dataset.teamRound = round.id;
    const assistant = document.createElement('div');
    assistant.className = 'message assistant team-reply';
    assistant.innerHTML = turnContent(round);
    section.append(round.user.cloneNode(true), assistant);
    return section;
  }
  function showTurn(round) {
    if (!active()) return;
    const transcript = $('#conversation');
    const original = transcript.querySelector(`section[data-team-round="${round.id}"]`);
    const nearEnd = transcript.scrollTop + transcript.clientHeight >= transcript.scrollHeight - 36;
    if (original) {
      const reply = original.querySelector('.team-reply');
      const wasOpen = reply.querySelector('.team-processed')?.open;
      const focusAction = reply.contains(document.activeElement) && document.activeElement.dataset.teamAction;
      reply.innerHTML = turnContent(round);
      if (wasOpen) { const details = reply.querySelector('.team-processed'); if (details) details.open = true; }
      if (focusAction) {
        const nextFocus = reply.querySelector('details:not([open]) > summary') || reply.querySelector(`[data-team-action="${focusAction}"]`);
        nextFocus?.focus({preventScroll:true});
      }
    } else transcript.append(sectionFor(round));
    syncControls();
    if (pages.at(-1)?.round === round) updateProgress(pages.at(-1));
    if (round.id && (nearEnd || !original)) transcript.scrollTop = transcript.scrollHeight;
  }
  function restore(id) {
    if (!registered || id !== key) return false;
    $('#conversation').replaceChildren(...rounds.map(sectionFor));
    $('#conversation').scrollTop = rounds.length > 1 ? $('#conversation').scrollHeight : 0;
    syncControls();
    return true;
  }
  function memberRow(node,path) {
    return `<button type="button" class="team-list-row" data-team-action="member" data-path="${path}">${portrait(node)}<span class="team-row-copy"><strong>${node.name}</strong><small>${node.task}</small></span></button>`;
  }
  function costLine(name, cost, path) {
    const cells = `<span>${name}</span><span>${money(cost)}</span>`;
    return path === undefined
      ? `<div class="team-cost-line">${cells}</div>`
      : `<button class="team-cost-line" type="button" data-team-action="member" data-path="${path}">${cells}</button>`;
  }
  function costRow(node, path) {
    if (!node.children?.length) return costLine(node.name, node.cost, path);
    return `<details class="team-cost-branch">
      <summary class="team-cost-line"><span class="team-cost-label">${node.name}${arrow}</span><span>${money(total(node))}</span></summary>
      <div class="team-cost-children">${costLine('当前任务', node.cost, path)}
        ${node.children.map((child, i) => costRow(child, path + '.' + i)).join('')}</div>
    </details>`;
  }
  function sheetBody(page) {
    const {kind,round,path} = page;
    if (kind === 'location') return `<div class="team-location-result">
      <p>搜索关键词：三里屯</p><h3>北京三里屯太古里</h3>
      <p>北京市朝阳区三里屯路11号</p><p>共匹配 5 个点位，本次评估选用该购物中心（POI 2480257）。</p>
    </div>`;
    if (kind === 'recruit') return `<div class="team-options">${choices.map((item,i)=>`
      <button type="button" class="team-option" data-team-choice="${i}">
        ${portrait(item)}<span class="team-row-copy"><span class="team-option-head"><span class="team-option-title"><strong>${item.name}</strong>${item.isTeam ? '<span class="team-option-tag">专家团</span>' : ''}</span><span class="team-option-match${item.highlightMatch ? ' is-highlighted' : ''}">匹配度 ${item.match}%</span></span>
          <small>${item.reason}</small>
        </span>
      </button>`).join('')}</div>`;
    if (kind === 'work') {
      if (!round.nodes.length) {
        return `<h3>执行进度</h3><ol class="team-timeline">${steps(round).map((step,i)=>`<li data-step="${i}"><span class="team-step-mark"></span><span>${step}</span><small></small></li>`).join('')}</ol>`;
      }
      const roster = participatingExperts(round).map((node,i)=>memberRow(node,String(i)));
      return `<h3>${round.choice === 2 ? '参与专家' : chosen(round).name}</h3><div class="team-inset-list">${roster.join('')}</div>`;
    }
    if (kind === 'member') {
      const node = getNode(round,path);
      return `<div class="team-assignment" aria-label="分配的任务">${node.task}</div>
        <div class="team-member-heading">${portrait(node)}<strong>${node.name}</strong><small class="team-state" data-member-state="${path}"></small></div>
        <div data-team-round="${round.id}" data-member-path="${path}">
          <p class="answer-body" data-member-result aria-live="polite"></p>
          ${replyFooter(round,path)}
        </div>
        ${node.children?.length ? `<h3>委派的子任务</h3><div class="team-inset-list">${node.children.map((child,i)=>memberRow(child,path+'.'+i)).join('')}</div>` : ''}`;
    }
    if (kind === 'points') {
      if (path) {
        const node = getNode(round,path);
        return `<div class="team-cost-list">${costLine('当前任务', node.cost)}
          ${(node.children || []).map((child, i) => costRow(child, path + '.' + i)).join('')}</div>`;
      }
      const agents = !round.id && round.choice !== 2 ? round.nodes.slice(4) : [];
      const experts = round.nodes.slice(0,round.nodes.length - agents.length);
      return `${experts.length ? `<h3>专家</h3><div class="team-cost-list">${experts.map((node,i)=>costRow(node,String(i))).join('')}</div>` : ''}
        ${agents.length ? `<h3>子智能体</h3><div class="team-cost-list">${agents.map((node,i)=>costRow(node,String(experts.length+i))).join('')}</div>` : ''}
        <h3>对话</h3><div class="team-cost-list">${costLine('主对话', round.cost)}</div>`;
    }
    return `<article class="team-report"><h2>${reportName}</h2><p>北京三里屯太古里，休闲娱乐与生活方式业态</p>
      <div class="team-report-score"><strong>54.7<small> / 100</small></strong><span>综合选址评分</span></div>
      <h3>周末到访更集中</h3><p>2026 年 6 月，周末日均到访量比工作日高 54%。</p>
      <dl class="team-chart"><div><dt>工作日</dt><dd><i style="--bar:65%"></i><span>40,156</span></dd></div><div><dt>周末</dt><dd><i style="--bar:100%"></i><span>61,862</span></dd></div></dl>
      <h3>近邻竞争密集</h3><p>核心圈层内有 2,298 家同业态竞品。以目标点位为中心，500 米内就有 295 家。考察时需核实这些门店的实际客流。</p>
      <h3>现场核验建议</h3><p>18–34 岁占到访者的 69%。分工作日和周末测试短时体验的付费意愿，再用实际铺租、人力与物业成本估算保本客流。</p>
      <a class="team-source" href="${asset}${reportName}.md" download="${reportName}.md" target="_blank" rel="noopener">${icon('file')}下载报告原文（Markdown）</a></article>`;
  }
  function updateProgress(page) {
    content.querySelectorAll('[data-member-state]').forEach(label=>{
      label.textContent = memberState(page.round,label.dataset.memberState);
    });
    if (page.kind === 'work') {
      const {round} = page;
      content.querySelectorAll('[data-step]').forEach((row,i)=>{
        const state = i < round.step ? 'done' : i === round.step ? 'active' : 'waiting';
        row.dataset.state = state;
        row.querySelector('small').textContent = {done:'已完成',active:'进行中',waiting:'待执行'}[state];
      });
    } else if (page.kind === 'member') {
      const node = getNode(page.round,page.path);
      const state = memberState(page.round,page.path);
      content.querySelector('[data-member-result]').textContent = state === '已完成' ? node.result : state === '待执行' ? '等待前序任务完成。' : '正在核对本轮任务所需的数据。';
      content.querySelector('.team-meta').hidden = state !== '已完成';
    }
  }
  function stopCountdown() { clearInterval(countdown); }
  function startCountdown(round) {
    let seconds = 20;
    countdown = setInterval(()=>{
      if (document.hidden || round.paused) return;
      seconds--;
      const timer = content.querySelector('[data-team-countdown]');
      if (!timer || round.phase !== 'choose') return stopCountdown();
      timer.textContent = seconds+' 秒后自动跳过';
      if (seconds <= 0) select(round,null);
    },1000);
  }
  function select(round,choice) {
    if (round.phase !== 'choose') return;
    closeSheet();
    start(round,choice);
    lastFocus = $('#conversation').querySelector(`[data-team-round="${round.id}"] .team-processed > summary`);
  }
  function present() {
    const page = pages.at(-1);
    const titles = {recruit:'招募专家/专家团',location:'已检索点位',work:'协作记录',member:'执行对话',report:'报告预览'};
    const title = page.kind === 'points'
      ? `${page.path ? '共消耗' : '本轮消耗'} ${money(page.path ? total(getNode(page.round,page.path)) : amount(page.round))} 积分`
      : titles[page.kind];
    const back = pages.length > 1 ? `<button class="team-back" type="button" data-team-action="back" aria-label="返回上一层">${icon('schedule-back')}</button>` : '<span></span>';
    const close = ['recruit','points','work'].includes(page.kind) ? '' : `<button type="button" data-action="close-sheet" aria-label="关闭面板">${icon('close')}</button>`;
    const header = page.kind === 'member'
      ? `<h2 id="sheet-title" hidden>${title}</h2>`
      : `<header class="team-sheet-head">${back}<h2 id="sheet-title">${title}</h2>${close}</header>`;
    const foot = page.kind === 'recruit' ? '<footer class="team-sheet-footer"><button type="button" data-team-action="skip">跳过，直接分析</button><small data-team-countdown>20 秒后自动跳过</small></footer>' : '';
    showSheet(`${header}<div class="team-sheet-body">${sheetBody(page)}</div>${foot}`, 'team-sheet team-sheet-'+page.kind);
    updateProgress(page);
    stopCountdown();
    if (page.kind === 'recruit') startCountdown(page.round);
  }
  function openPage(kind,round,path,trigger) {
    if (pages.length) {
      const parent = pages.at(-1);
      parent.scroll = content.querySelector('.team-sheet-body').scrollTop;
      parent.focusPath = trigger?.dataset.path;
    }
    pages.push({kind, round, path});
    present();
  }
  function back() {
    if (pages.length < 2) return closeSheet();
    pages.pop();
    present();
    const page = pages.at(-1);
    content.querySelector('.team-sheet-body').scrollTop = page.scroll;
    content.querySelector(`[data-path="${page.focusPath}"]`)?.focus({preventScroll:true});
  }
  function handleAction(event) {
    const button = event.target.closest('[data-team-action],[data-team-choice]');
    if (!button || !active()) return;
    const round = pages.at(-1)?.round || rounds[Number(button.closest('[data-team-round]')?.dataset.teamRound)];
    if (!round) return;
    if (button.hasAttribute('data-team-choice')) return select(round,Number(button.dataset.teamChoice));
    const action = button.dataset.teamAction;
    if (action === 'skip') return select(round,null);
    if (action === 'back') return back();
    openPage(action,round,button.dataset.path,button);
  }
  content.addEventListener('click',handleAction);
  $('#conversation').addEventListener('click',handleAction);
  expertPicker.addEventListener('click', handleAction);
  expertPicker.addEventListener('toggle', () => {
    const round = current();
    if (!expertPicker.open && round?.phase === 'summary' && !round.paused && round.remaining === 0) {
      scheduleProgress(round, 0);
    }
  });
  document.addEventListener('pointerdown', event => {
    if (expertPicker.open && layer.hidden && !expertPicker.contains(event.target)) expertPicker.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !expertPicker.open || !layer.hidden || event.defaultPrevented) return;
    expertPicker.open = false;
    expertPicker.querySelector('summary').focus({preventScroll:true});
  });
  // Restrict dragging to the sheet chrome so long reports keep native scrolling.
  let drag;
  let ignoreHandleClick = false;
  const backdrop = $('#backdrop');
  function releaseDrag() {
    if (drag && sheet.hasPointerCapture(drag.id)) sheet.releasePointerCapture(drag.id);
    drag = null;
    sheet.classList.remove('team-dragging');
    sheet.style.removeProperty('transform');
    backdrop.style.removeProperty('opacity');
  }
  sheet.addEventListener('pointerdown',event=>{
    if (!pages.length || !event.isPrimary || event.button !== 0 || layer.classList.contains('closing')) return;
    if (!event.target.closest('.sheet-handle,.team-sheet-head') || event.target.closest('.team-sheet-head button')) return;
    const rect = sheet.getBoundingClientRect();
    const transform = getComputedStyle(sheet).transform;
    drag = {id:event.pointerId, start:event.clientY, last:event.clientY, time:event.timeStamp, velocity:0,
      moved:false, offset:transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42,
      scale:rect.height / sheet.offsetHeight, height:sheet.offsetHeight};
    ignoreHandleClick = false;
  });
  sheet.addEventListener('pointermove',event=>{
    if (!drag || drag.id !== event.pointerId) return;
    const delta = (event.clientY - drag.start) / drag.scale;
    if (!drag.moved && Math.abs(delta) < 4) return;
    if (!drag.moved) {
      sheet.setPointerCapture(event.pointerId);
      sheet.classList.add('team-dragging');
      drag.moved = true;
    }
    const offset = Math.max(0,drag.offset + delta);
    drag.velocity = (event.clientY-drag.last) / drag.scale / Math.max(1,event.timeStamp-drag.time);
    drag.last = event.clientY;
    drag.time = event.timeStamp;
    sheet.style.transform = `translateY(${offset}px)`;
    backdrop.style.opacity = String(Math.max(0,1-offset/drag.height));
  });
  sheet.addEventListener('pointerup',event=>{
    if (!drag || drag.id !== event.pointerId) return;
    const delta = (event.clientY-drag.start) / drag.scale;
    const dismiss = drag.moved && (delta > drag.height*.35 || (delta > 16 && drag.velocity > .5 && event.timeStamp-drag.time < 100));
    ignoreHandleClick = drag.moved;
    releaseDrag();
    if (dismiss) closeSheet();
  });
  sheet.addEventListener('pointercancel',releaseDrag);
  sheet.addEventListener('click',event=>{
    if (ignoreHandleClick && event.detail && event.target.closest('.sheet-handle,.team-sheet-head')) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    ignoreHandleClick = false;
  },true);
  let scrollTimer;
  content.addEventListener('scroll',event=>{
    const body = event.target;
    if (!body.classList?.contains('team-sheet-body')) return;
    body.classList.add('is-scrolling');
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(()=>body.classList.remove('is-scrolling'),350);
  },true);
  function syncControls() {
    const round = current();
    syncExpertPicker(round);
    if (!controls) return;
    controls.hidden = !active();
    if (controls.hidden || !round) return;
    const phase = phases.indexOf(round.phase);
    controls.querySelector('[data-stage-name]').textContent = stageNames[round.phase];
    controls.querySelector('[data-stage-count]').textContent = (phase + 1) + '/' + phases.length;
    controls.querySelector('[data-control=previous]').disabled = phase === 0;
    const pause = controls.querySelector('[data-control=pause]');
    pause.disabled = round.phase === 'done';
    pause.title = round.paused ? '继续演示' : '暂停演示';
    pause.setAttribute('aria-label', pause.title);
    pause.querySelector('[data-icon=pause]').toggleAttribute('hidden', round.paused);
    pause.querySelector('[data-icon=play]').toggleAttribute('hidden', !round.paused);
    const next = controls.querySelector('[data-control=next]');
    next.title = ['招募专家团','查看总结','查看完整回复','重播演示'][phase];
    next.setAttribute('aria-label', next.title);
    next.querySelector('[data-icon=next]').toggleAttribute('hidden', round.phase === 'done');
    next.querySelector('[data-icon=restart]').toggleAttribute('hidden', round.phase !== 'done');
    controls.querySelector('[data-control=text]').disabled = round.id > 0 || phase === 0 || round.paused;
  }
  function mountControls(toolbar) {
    const paths = {
      previous:'M19 12H5m6-6-6 6 6 6', next:'M5 12h14m-6-6 6 6-6 6',
      pause:'M9 5v14m6-14v14', play:'m8 5 11 7-11 7Z',
      restart:'M4 5v6h6M4.5 11a7.5 7.5 0 1 1 1 5', minimize:'M5 12h14',
      expand:'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm5 4 4 4-4 4'
    };
    const glyph = name => `<svg viewBox="0 0 24 24" data-icon="${name}" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
    controls = document.createElement('section');
    controls.className = 'team-review-controls';
    controls.setAttribute('aria-label','原型演示控制');
    controls.innerHTML = `<header><strong>交互演示</strong><button type="button" data-control="collapse" aria-expanded="true" aria-controls="team-review-transport" aria-label="收起交互演示" title="收起交互演示">${glyph('minimize')}${glyph('expand')}</button></header>
      <div id="team-review-transport">
        <div class="team-review-stage" role="status"><span data-stage-name></span><span data-stage-count></span></div>
        <div class="team-review-buttons">
          <button type="button" data-control="previous" aria-label="上一步" title="上一步">${glyph('previous')}</button>
          <button type="button" data-control="pause">${glyph('pause')}${glyph('play')}</button>
          <button type="button" data-control="next">${glyph('next')}${glyph('restart')}</button>
        </div><button type="button" data-control="text">重播文字</button>
      </div>`;
    toolbar.append(controls);
    controls.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || !active()) return;
      const action = button.dataset.control;
      const round = current();
      if (action === 'collapse') {
        const collapsed = controls.classList.toggle('is-collapsed');
        button.setAttribute('aria-expanded', String(!collapsed));
        button.title = collapsed ? '展开交互演示' : '收起交互演示';
        button.setAttribute('aria-label', button.title);
      } else if (action === 'pause') {
        pauseOrResume(round);
      } else {
        window.CatpawDemoKeyboard?.dismiss(true);
        if (action === 'text') {
          setPhase(round, round.phase === 'working' ? 'working' : 'summary');
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const reply = $('#conversation').querySelector(`[data-team-round="${round.id}"] .team-reply`);
            reply.querySelectorAll('.team-progress-text, .answer-body p').forEach((line,i) => {
              line.animate([{opacity:0},{opacity:1}], {id:'team-text-replay', duration:230, delay:i*120, fill:'backwards'});
            });
          }
        } else {
          const index = phases.indexOf(round.phase) + (action === 'previous' ? -1 : 1);
          const target = phases[index % phases.length];
          if (target === 'choose') {
            setPhase(round, target);
            openPage('recruit', round);
          } else if (round.phase === 'choose') {
            start(round, round.choice ?? 0);
          } else {
            setPhase(round, target);
          }
        }
      }
      const focusButton = button.disabled ? controls.querySelector('[data-control=next]') : button;
      focusButton.focus({preventScroll:true});
    });
  }
  window.CatpawExpertTeam = {
    restore,syncControls,
    available: () => registered,
    open: () => openHistory(history.indexOf(key)),
    awaitsChoice: id => registered && id === key && current()?.phase === 'choose',
    send(id,user) {
      if (!registered || id !== key) return false;
      if (current().phase !== 'done') setPhase(current(),'done');
      const choice = current().choice;
      const round = makeRound(user,choice);
      window.CatpawDemoKeyboard?.dismiss(true);
      if (document.activeElement === $('#message')) $('#message').blur();
      if (choice !== null) start(round,choice);
      else { showTurn(round); renderHistory(); }
      return true;
    },
    setFeedback(button,value) {
      const {teamRound, memberPath} = button.closest('[data-team-round]').dataset;
      const round = rounds[Number(teamRound)];
      if (memberPath) round.memberFeedback.set(memberPath,value);
      else round.feedback = value;
    },
    dismissSheet() {
      releaseDrag();
      const first = pages[0];
      pages = [];
      stopCountdown();
      if (!lastFocus?.isConnected || !lastFocus.getClientRects().length) {
        const section = first && $('#conversation').querySelector(`[data-team-round="${first.round.id}"]`);
        const trigger = section?.querySelector(`[data-team-action="${first?.kind}"]`);
        lastFocus = trigger?.closest('details:not([open])')?.querySelector('summary') || trigger || $('#menu-button');
      }
    },
    forget(id) {
      if (id !== key) return;
      registered = false;
      clearTimeout(progressTimer);
      stopCountdown();
    }
  };
  const firstMessage = document.createElement('div');
  firstMessage.className = 'message user';
  firstMessage.textContent = prompt;
  makeRound(firstMessage);
  history.unshift(key);
  renderHistory();
  if (review) {
    document.body.classList.add('team-review-page');
    document.documentElement.classList.add('has-design-review');
    const toolbar = document.createElement('div');
    toolbar.className = 'review-toolbar';
    toolbar.innerHTML = '<div class="review-task-heading"><a class="task-back" href="interaction-requirements.html">‹ 任务列表</a><span class="review-product">专家团适配</span></div><a class="team-replay" href="interaction-requirements.html?task=expert-team">重新演示</a>';
    document.body.prepend(toolbar);
    mountControls(toolbar);
    openHistory(history.indexOf(key));
    $('#conversation [data-team-action="recruit"]').focus({preventScroll:true});
    openPage('recruit',current());
    fitPhonePreview();
  } else if (params.get('conversation') === 'expert-team') {
    openHistory(history.indexOf(key));
  }
})();
