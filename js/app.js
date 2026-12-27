/* ==========================================================================
   主应用控制器：导航路由、常驻五层定位条、三栏联动卡片、真题总库与主题进度持久化
   ========================================================================== */
(function () {
  const CN = window.CNLab;

  const STORAGE_KEY = 'cn_interactive_workbench_v1';
  let state = {
    currentModule: 'M0',
    view: 'module', // 'module' | 'exambank'
    theme: 'light',
    visited: ['M0'],
    masteredExams: []
  };

  let activeStepCtrl = null;
  let bankYearFilter = 'ALL';
  let bankOnlyTrap = false;

  // 读取本地持久化状态
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved) {
      state = Object.assign(state, saved);
    }
  } catch (e) { /* 忽略无权限环境 */ }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* 忽略 */ }
  }

  // ==================== 主题切换 ====================
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) btn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }

  // ==================== 学习进度条 ====================
  function updateProgress() {
    const totalMods = Object.keys(CN.MODULES).length;
    const totalExams = CN.EXAMS.length;
    const vCnt = state.visited.length;
    const mCnt = state.masteredExams.length;
    const pct = Math.round(((vCnt / totalMods) * 0.55 + (mCnt / totalExams) * 0.45) * 100);

    document.getElementById('progressPct').textContent = `${pct}%`;
    document.getElementById('progressFill').style.width = `${pct}%`;
    document.getElementById('visitedCount').textContent = `已学 ${vCnt}/${totalMods} 模块`;
    document.getElementById('masteredCount').textContent = `真题 ${mCnt}/${totalExams} 已掌握`;
  }

  // ==================== 左侧导航渲染 ====================
  function renderSidebar(filterText) {
    const navEl = document.getElementById('sidebarNav');
    const kw = (filterText || '').trim().toLowerCase();

    navEl.innerHTML = CN.NAV_GROUPS.map(grp => {
      const items = grp.modules
        .map(id => CN.MODULES[id])
        .filter(m => {
          if (!kw) return true;
          const hay = (m.code + ' ' + m.navTitle + ' ' + m.title + ' ' + m.syllabus.join(' ')).toLowerCase();
          return hay.includes(kw);
        });
      if (!items.length) return '';

      return `
        <div class="nav-group">
          <div class="nav-group-title">
            <span class="nav-dot" style="background:${grp.color}"></span>
            <span>${CN.esc(grp.title)}</span>
          </div>
          ${items.map(m => {
            const isActive = state.view === 'module' && state.currentModule === m.id;
            const isVisited = state.visited.includes(m.id);
            return `
              <button class="nav-item ${isActive ? 'active' : ''}" data-mod="${m.id}">
                <span class="nav-code">${m.code}</span>
                <span class="nav-label">${CN.esc(m.navTitle)}${m.star ? '<span class="nav-star" title="核心必考★">★</span>' : ''}</span>
                ${isVisited ? '<span class="nav-check" title="已学习">✓</span>' : ''}
              </button>
            `;
          }).join('')}
        </div>
      `;
    }).join('');

    navEl.querySelectorAll('.nav-item').forEach(btn => {
      btn.onclick = () => {
        CN.navigate(btn.dataset.mod);
        closeMobileSidebar();
      };
    });

    document.getElementById('openExamBankBtn').classList.toggle('active', state.view === 'exambank');
  }

  // ==================== 顶部常驻五层空间定位条 ====================
  function renderSpatialRibbon(mod) {
    const ribbon = document.getElementById('spatialRibbon');
    const layerOrder = [
      { key: 'L5', label: 'L5 应用层' },
      { key: 'L4', label: 'L4 传输层' },
      { key: 'L3', label: 'L3 网络层' },
      { key: 'L2', label: 'L2 数据链路层' },
      { key: 'L1', label: 'L1 物理层' }
    ];
    const activeSet = new Set(mod ? (mod.activeLayers || []) : []);

    ribbon.innerHTML = `
      <div class="ribbon-layers">
        <span class="ribbon-title">🧭 五层空间主线定位：</span>
        ${layerOrder.map((l, i) => {
          const meta = CN.LAYER_META[l.key];
          const on = activeSet.has(l.key);
          return `
            <button class="ribbon-chip ${on ? 'is-active' : ''}"
                    data-jump="${meta.jump}"
                    style="${on ? `background:${meta.color};` : ''}"
                    title="点击跳转到 ${meta.label}">
              ${l.label}
            </button>
            ${i < layerOrder.length - 1 ? '<span class="ribbon-arrow">⇄</span>' : ''}
          `;
        }).join('')}
      </div>
      <div class="ribbon-journey" id="ribbonJourneyPill" title="点击回到 URL 端到端完整旅程">
        <span>🚀</span>
        <span>${mod ? CN.esc(mod.urlStation) : '查看三套真题全部考点与陷阱'}</span>
      </div>
    `;

    ribbon.querySelectorAll('.ribbon-chip').forEach(btn => {
      btn.onclick = () => CN.navigate(btn.dataset.jump);
    });
    document.getElementById('ribbonJourneyPill').onclick = () => CN.navigate('M1');
  }

  // ==================== 真题手风琴渲染器 ====================
  function renderExamCards(exams, showJump) {
    if (!exams.length) {
      return '<div style="color:var(--text-muted);font-size:13px;">本节概念已融入综合大题与相邻模块真题。</div>';
    }
    return `
      <div class="exam-list">
        ${exams.map(ex => {
          const mastered = state.masteredExams.includes(ex.id);
          return `
            <div class="exam-item ${mastered ? 'is-mastered' : ''}" data-exid="${ex.id}">
              <div class="exam-q-head">
                <div style="flex:1">
                  <div class="exam-meta-badges">
                    <span class="exam-year">${CN.esc(ex.year)} 真题</span>
                    <span class="exam-type">${CN.esc(ex.type)}</span>
                    ${ex.trap ? '<span class="exam-trap-badge">🚨 高频陷阱</span>' : ''}
                    ${mastered ? '<span class="exam-type" style="color:var(--c-ok);border-color:var(--c-ok)">✓ 已掌握</span>' : ''}
                  </div>
                  <div class="exam-q-text">${CN.esc(ex.q)}</div>
                </div>
                <span class="exam-toggle-hint">展开解析 ▾</span>
              </div>
              <div class="exam-answer-body">
                <div class="exam-ans-line">✅ 标准答案：${CN.esc(ex.ans)}</div>
                <div class="exam-explain">${CN.esc(ex.explain)}</div>
                ${ex.trapNote ? `<div class="exam-trap-box">⚠️ <strong>陷阱/避坑解析：</strong>${CN.esc(ex.trapNote)}</div>` : ''}
                <div class="exam-actions-row">
                  <button class="master-btn ${mastered ? 'done' : ''}" data-master="${ex.id}">
                    ${mastered ? '✓ 已标记掌握（再点取消）' : '☐ 标记本题已掌握'}
                  </button>
                  ${showJump ? `<div class="jump-pills" style="margin:0">${ex.modules.map(mid => `<button class="jump-pill" data-jmod="${mid}">去学动画 ${mid} →</button>`).join('')}</div>` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function bindExamEvents(container) {
    container.querySelectorAll('.exam-q-head').forEach(head => {
      head.onclick = () => {
        const item = head.closest('.exam-item');
        const opened = item.classList.toggle('open');
        head.querySelector('.exam-toggle-hint').textContent = opened ? '收起解析 ▴' : '展开解析 ▾';
      };
    });
    container.querySelectorAll('[data-master]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.dataset.master;
        const idx = state.masteredExams.indexOf(id);
        if (idx >= 0) state.masteredExams.splice(idx, 1);
        else state.masteredExams.push(id);
        saveState();
        updateProgress();
        const isDone = state.masteredExams.includes(id);
        btn.classList.toggle('done', isDone);
        btn.textContent = isDone ? '✓ 已标记掌握（再点取消）' : '☐ 标记本题已掌握';
        btn.closest('.exam-item').classList.toggle('is-mastered', isDone);
      };
    });
    container.querySelectorAll('[data-jmod]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        CN.navigate(btn.dataset.jmod);
      };
    });
  }

  // ==================== 渲染单个动画模块 ====================
  function renderModule(modId) {
    const mod = CN.MODULES[modId] || CN.MODULES.M0;
    state.view = 'module';
    state.currentModule = mod.id;
    if (!state.visited.includes(mod.id)) {
      state.visited.push(mod.id);
    }
    saveState();

    document.getElementById('moduleView').style.display = 'block';
    document.getElementById('examBankView').style.display = 'none';

    // 更新顶部栏与空间主线定位条
    const lMeta = CN.LAYER_META[mod.layer] || CN.LAYER_META.global;
    const pill = document.getElementById('topLayerPill');
    pill.textContent = lMeta.label;
    pill.style.background = lMeta.color;
    document.getElementById('topModuleTitle').textContent = `${mod.code} · ${mod.navTitle}`;
    renderSpatialRibbon(mod);

    // 渲染模块导语与生活类比
    document.getElementById('moduleHero').innerHTML = `
      <div class="hero-left">
        <div class="hero-title-row">
          <h2>${CN.esc(mod.title)}</h2>
          ${mod.star ? '<span class="core-star-badge">★ 考纲星标核心</span>' : ''}
        </div>
        <div class="analogy-banner" style="border-left-color:${lMeta.color}">
          <strong>💡 大白话生活类比：</strong>${CN.esc(mod.analogy)}
        </div>
        <div class="hero-tags">
          ${mod.syllabus.map(t => `<span class="syllabus-tag ${t.includes('★') ? 'star' : ''}">${CN.esc(t)}</span>`).join('')}
        </div>
      </div>
    `;

    // 清理并运行当前模块动画渲染器
    const stageEl = document.getElementById('svgStage');
    const labEl = document.getElementById('interactiveLab');
    stageEl.innerHTML = '';
    labEl.innerHTML = '';
    labEl.style.display = 'none';

    const renderer = CN.renderers[mod.id];
    if (typeof renderer === 'function') {
      activeStepCtrl = renderer(stageEl, labEl);
    }

    // 渲染下方三栏：上下游联动 + 易混淆红黑对比 + 关联历年真题
    const relatedExams = CN.EXAMS.filter(ex => ex.modules.includes(mod.id));
    const linkageGrid = document.getElementById('linkageGrid');
    linkageGrid.innerHTML = `
      <div class="info-card">
        <h3>🧭 上下游联动（我在五层的哪一层？）</h3>
        <div class="dep-list">
          <div class="dep-row"><span class="dep-key">所在位置</span><span class="dep-val">${CN.esc(mod.linkage.where)}</span></div>
          <div class="dep-row"><span class="dep-key">上游依赖</span><span class="dep-val">${CN.esc(mod.linkage.upstream)}</span></div>
          <div class="dep-row"><span class="dep-key">下游承接</span><span class="dep-val">${CN.esc(mod.linkage.downstream)}</span></div>
          <div class="dep-row"><span class="dep-key">物理真相</span><span class="dep-val">${CN.esc(mod.linkage.physicalNote)}</span></div>
        </div>
        <div class="jump-pills">
          ${mod.linkage.jumps.map(jid => {
            const jm = CN.MODULES[jid];
            return jm ? `<button class="jump-pill" data-jmod="${jid}">🔗 联动：${jm.code} ${CN.esc(jm.navTitle)}</button>` : '';
          }).join('')}
        </div>
      </div>

      <div class="info-card">
        <h3>⚖️ 最易混淆概念红黑对比</h3>
        <div style="overflow-x:auto">
          <table class="compare-table">
            <thead>
              <tr>${mod.compare.headers.map(h => `<th>${CN.esc(h)}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${mod.compare.rows.map(r => `<tr>${r.map(c => `<td>${CN.esc(c)}</td>`).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="info-card full-span">
        <h3>📝 关联历年真题自测与陷阱解析（共 ${relatedExams.length} 组 · 点击展开答案）</h3>
        ${renderExamCards(relatedExams, false)}
      </div>
    `;

    bindExamEvents(linkageGrid);
    renderSidebar(document.getElementById('navSearch').value);
    updateProgress();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== 渲染历年真题总库视图 ====================
  function renderExamBank() {
    state.view = 'exambank';
    document.getElementById('moduleView').style.display = 'none';
    const bankEl = document.getElementById('examBankView');
    bankEl.style.display = 'block';

    const pill = document.getElementById('topLayerPill');
    pill.textContent = '真题总库';
    pill.style.background = '#e11d48';
    document.getElementById('topModuleTitle').textContent = '历年三套真题全集 & 高频陷阱避坑清单';
    renderSpatialRibbon(null);

    const filtered = CN.EXAMS.filter(ex => {
      if (bankOnlyTrap && !ex.trap) return false;
      if (bankYearFilter !== 'ALL' && !ex.year.includes(bankYearFilter)) return false;
      return true;
    });

    bankEl.innerHTML = `
      <div class="bank-header">
        <div>
          <h2 style="margin:0;font-size:22px;">📚 历年真题自测总库（23-24 / 21-22 / 19-20 三套全覆盖）</h2>
          <p style="margin:4px 0 0;color:var(--text-secondary);font-size:13px;">包含已核对的 23-24 完整解答，并特别修正了 19-20 单9（PING=ICMP请求）与 21-22 综5（0x15=21）两处原卷手写笔误！</p>
        </div>
      </div>
      <div class="bank-filters">
        ${['ALL', '23-24', '21-22', '19-20'].map(y => `
          <button class="lab-btn ${bankYearFilter === y ? 'active' : ''}" data-yr="${y}">
            ${y === 'ALL' ? '全部三套试卷' : y + ' 试卷'}
          </button>
        `).join('')}
        <button class="lab-btn danger ${bankOnlyTrap ? 'active' : ''}" id="bankTrapOnlyBtn">🚨 仅看高频陷阱题 (${CN.EXAMS.filter(x => x.trap).length})</button>
      </div>
      <div class="info-card">
        <h3>当前筛选共 ${filtered.length} 组真题（点任意题目展开标准答案，可一键跳转对应动画模块）</h3>
        ${renderExamCards(filtered, true)}
      </div>
    `;

    bankEl.querySelectorAll('[data-yr]').forEach(b => {
      b.onclick = () => { bankYearFilter = b.dataset.yr; renderExamBank(); };
    });
    document.getElementById('bankTrapOnlyBtn').onclick = () => {
      bankOnlyTrap = !bankOnlyTrap;
      renderExamBank();
    };
    bindExamEvents(bankEl);
    renderSidebar(document.getElementById('navSearch').value);
    updateProgress();
  }

  // ==================== 全局路由入口 ====================
  CN.navigate = function (modId) {
    if (modId === 'EXAM_BANK') {
      renderExamBank();
    } else if (CN.MODULES[modId]) {
      renderModule(modId);
    }
  };

  // ==================== 移动端侧栏开关 ====================
  function openMobileSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarBackdrop').classList.add('open');
  }
  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.remove('open');
  }

  // ==================== 启动初始化 ====================
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    document.getElementById('themeToggleBtn').onclick = () => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      saveState();
      applyTheme();
    };

    document.getElementById('jumpMapBtn').onclick = () => CN.navigate('M0');
    document.getElementById('jumpUrlBtn').onclick = () => CN.navigate('M1');
    document.getElementById('openExamBankBtn').onclick = () => {
      CN.navigate('EXAM_BANK');
      closeMobileSidebar();
    };
    document.getElementById('navSearch').oninput = (e) => renderSidebar(e.target.value);
    document.getElementById('openSidebarBtn').onclick = openMobileSidebar;
    document.getElementById('closeSidebarBtn').onclick = closeMobileSidebar;
    document.getElementById('sidebarBackdrop').onclick = closeMobileSidebar;

    // 键盘快捷键：左右箭头切步，R 键重播本步（输入框聚焦时不触发）
    document.addEventListener('keydown', (e) => {
      if (state.view !== 'module' || !activeStepCtrl) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        const nextBtn = document.getElementById('nextStepBtn');
        if (nextBtn && !nextBtn.disabled) nextBtn.click();
      } else if (e.key === 'ArrowLeft') {
        const prevBtn = document.getElementById('prevStepBtn');
        if (prevBtn && !prevBtn.disabled) prevBtn.click();
      } else if (e.key === 'r' || e.key === 'R') {
        const replayBtn = document.getElementById('replayStepBtn');
        if (replayBtn) replayBtn.click();
      }
    });

    // 渲染初始模块
    renderModule(state.currentModule || 'M0');
  });
})();
