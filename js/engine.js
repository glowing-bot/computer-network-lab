/* ==========================================================================
   CNLab 通用分步慢速动画引擎 & 空间/时间主线联动框架
   ========================================================================== */
(function () {
  window.CNLab = window.CNLab || {};
  const CN = window.CNLab;

  CN.renderers = CN.renderers || {};

  // 层级配色配置（全局统一）
  CN.LAYER_META = {
    global: { label: '全局双主线', short: '全局', color: '#4f46e5', jump: 'M0' },
    ch1:    { label: '第1章 概述', short: '概述', color: '#0d9488', jump: 'M2' },
    L5:     { label: 'L5 应用层', short: 'L5 应用层', color: '#7c3aed', jump: 'M19' },
    L4:     { label: 'L4 传输层', short: 'L4 传输层', color: '#2563eb', jump: 'M16' },
    L3:     { label: 'L3 网络层', short: 'L3 网络层', color: '#059669', jump: 'M11' },
    L2:     { label: 'L2 数据链路层', short: 'L2 链路层', color: '#d97706', jump: 'M7' },
    L1:     { label: 'L1 物理层', short: 'L1 物理层', color: '#e11d48', jump: 'M4' }
  };

  // 安全 HTML 转义
  CN.esc = function (str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  // SVG 基础 defs（箭头标记、阴影、圆角面板）
  CN.svgDefs = function (idPrefix) {
    const p = idPrefix || 'cn';
    return `
      <defs>
        <marker id="${p}-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--svg-stroke-strong)"/>
        </marker>
        <marker id="${p}-arr-indigo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#4f46e5"/>
        </marker>
        <marker id="${p}-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb"/>
        </marker>
        <marker id="${p}-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669"/>
        </marker>
        <marker id="${p}-arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706"/>
        </marker>
        <marker id="${p}-arr-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#e11d48"/>
        </marker>
        <marker id="${p}-arr-violet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#7c3aed"/>
        </marker>
      </defs>
    `;
  };

  /**
   * 慢速重播工具：将 SVG 元素先瞬时放到起点 (fromX, fromY)，下一帧再以 1.15s 缓慢移动到终点 (toX, toY)
   * 保证“重播本步”和“切换步骤”都有清晰、缓慢、可追踪的视觉移动！
   */
  CN.animateMove = function (el, fromX, fromY, toX, toY, durationMs) {
    if (!el) return;
    const dur = durationMs || 1150;
    el.style.transition = 'none';
    el.style.transform = `translate(${fromX}px, ${fromY}px)`;
    el.style.opacity = '1';
    // 强制浏览器同步排版，再启动平滑慢速过渡
    void el.getBoundingClientRect();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transition = `transform ${dur}ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms ease`;
        el.style.transform = `translate(${toX}px, ${toY}px)`;
      });
    });
  };

  /**
   * 慢速描线重播工具：用于波形、箭头、曲线绘制
   */
  CN.animateStrokeDraw = function (pathEl, durationMs) {
    if (!pathEl || typeof pathEl.getTotalLength !== 'function') return;
    const len = pathEl.getTotalLength();
    const dur = durationMs || 1250;
    pathEl.style.transition = 'none';
    pathEl.style.strokeDasharray = `${len}`;
    pathEl.style.strokeDashoffset = `${len}`;
    void pathEl.getBoundingClientRect();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        pathEl.style.transition = `stroke-dashoffset ${dur}ms cubic-bezier(0.22, 1, 0.36, 1)`;
        pathEl.style.strokeDashoffset = '0';
      });
    });
  };

  /**
   * 统一模块舞台控制器（严格手动分步，永不自动跳步）
   */
  CN.StepController = class StepController {
    constructor(opts) {
      this.steps = opts.steps || [];
      this.onStep = opts.onStep || function () {};
      this.current = 0;
      this.bindUI();
      this.go(0);
    }

    bindUI() {
      const pillsEl = document.getElementById('stepPills');
      const prevBtn = document.getElementById('prevStepBtn');
      const nextBtn = document.getElementById('nextStepBtn');
      const replayBtn = document.getElementById('replayStepBtn');

      pillsEl.innerHTML = this.steps
        .map((s, idx) => `<button class="step-pill" data-step="${idx}">第${idx + 1}步${s.short ? ' · ' + s.short : ''}</button>`)
        .join('');

      pillsEl.onclick = (e) => {
        const btn = e.target.closest('.step-pill');
        if (!btn) return;
        this.go(Number(btn.dataset.step));
      };

      prevBtn.onclick = () => {
        if (this.current > 0) this.go(this.current - 1);
      };
      nextBtn.onclick = () => {
        if (this.current < this.steps.length - 1) this.go(this.current + 1);
      };
      replayBtn.onclick = () => {
        this.go(this.current, true);
      };
    }

    go(index, isReplay) {
      const idx = Math.max(0, Math.min(index, this.steps.length - 1));
      this.current = idx;
      const step = this.steps[idx];

      // 更新顶部同步字幕
      document.getElementById('captionStepBadge').textContent = `第 ${idx + 1} 步 / 共 ${this.steps.length} 步`;
      document.getElementById('captionText').innerHTML = step.caption;

      // 更新按钮与胶囊状态
      document.querySelectorAll('#stepPills .step-pill').forEach((el, i) => {
        el.classList.toggle('active', i === idx);
      });
      document.getElementById('prevStepBtn').disabled = idx === 0;
      document.getElementById('nextStepBtn').disabled = idx === this.steps.length - 1;

      // 调用模块绘制当前步骤动画
      this.onStep(idx, step, !!isReplay);
    }
  };
})();
