/* ==========================================================================
   模块渲染器：第三章数据链路层 (M7~M10) + 第四章网络层 (M11~M15)
   ========================================================================== */
(function () {
  const CN = window.CNLab;

  // CRC 模2除法核心算法（返回余数 + 每步竖式日志）
  function computeCRC(dataBits, genBits) {
    const r = genBits.length - 1;
    const padded = dataBits + '0'.repeat(r);
    const arr = padded.split('');
    const trace = [];
    for (let i = 0; i < dataBits.length; i++) {
      if (arr[i] === '1') {
        const before = arr.slice(i, i + genBits.length).join('');
        for (let j = 0; j < genBits.length; j++) {
          arr[i + j] = arr[i + j] === genBits[j] ? '0' : '1';
        }
        const after = arr.slice(i, i + genBits.length).join('');
        trace.push({ pos: i, before, gen: genBits, after });
      }
    }
    const rem = arr.slice(-r).join('');
    return { r, padded, rem, sent: dataBits + rem, trace };
  }

  function verifyCRC(recvBits, genBits) {
    const r = genBits.length - 1;
    const arr = recvBits.split('');
    for (let i = 0; i <= recvBits.length - genBits.length; i++) {
      if (arr[i] === '1') {
        for (let j = 0; j < genBits.length; j++) {
          arr[i + j] = arr[i + j] === genBits[j] ? '0' : '1';
        }
      }
    }
    return arr.slice(-r).join('');
  }

  // =========================================================================
  // M7: 封装成帧、零比特填充 & CRC 循环冗余校验手算工坊
  // =========================================================================
  CN.renderers.M7 = function (stageEl, labEl) {
    let dataBits = '10111010'; // 23-24 计算2 默认
    let genBits = '11101';
    let flippedIdx = -1; // 模拟噪声翻转位

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 355" aria-label="封装成帧、零比特填充与CRC校验">
        ${CN.svgDefs('m7')}
        <rect x="20" y="16" width="880" height="322" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m7-title" x="460" y="44" text-anchor="middle" font-size="15" font-weight="800" fill="#d97706">封装成帧与 CRC 循环冗余校验</text>
        <g id="m7-scene"></g>
      </svg>
    `;

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header">
        <div class="lab-title">🧪 CRC 手算与误码翻转工坊（一键导入三套真题！）</div>
        <div class="lab-row" style="margin:0">
          <button class="lab-btn active" data-crc="2324">📌 23-24 计2 (10111010 / 11101)</button>
          <button class="lab-btn" data-crc="2122">📌 21-22 综1 (1101011011 / 10011)</button>
          <button class="lab-btn" data-crc="1920">📌 19-20 应2 (1010 / 1011)</button>
        </div>
      </div>
      <div class="lab-row">
        <div class="lab-control"><label>信息位串 K(x)：</label><input type="text" id="m7-k" value="10111010" maxlength="14" style="width:130px"/></div>
        <div class="lab-control"><label>生成多项式 G(x)：</label><input type="text" id="m7-g" value="11101" maxlength="8" style="width:92px"/></div>
        <button class="lab-btn danger" id="m7-flip-last">⚡ 故意翻转末位1模拟噪声</button>
        <button class="lab-btn" id="m7-reset-flip">✅ 恢复无误码</button>
      </div>
      <div class="lab-output" id="m7-calc-out"></div>
    `;

    function updateLabBox() {
      const res = computeCRC(dataBits, genBits);
      const recvArr = res.sent.split('');
      if (flippedIdx >= 0 && flippedIdx < recvArr.length) {
        recvArr[flippedIdx] = recvArr[flippedIdx] === '1' ? '0' : '1';
      }
      const recvStr = recvArr.join('');
      const checkRem = verifyCRC(recvStr, genBits);
      const isOk = /^0+$/.test(checkRem);

      const bitHtml = recvArr.map((b, idx) => {
        const cls = idx === flippedIdx ? 'flip' : (idx < dataBits.length ? 'net' : 'sub');
        return `<span class="bit-box ${cls}" data-bidx="${idx}" title="点击翻转第 ${idx + 1} 位">${b}</span>`;
      }).join('');

      document.getElementById('m7-calc-out').innerHTML = `
        <div><strong>模 2 除法结果：</strong>生成多项式长 ${genBits.length} 位 → 冗余码位数 <b>r = ${res.r} 位</b> → 补 ${res.r} 个 0 得 <code>${res.padded}</code> ÷ <code>${genBits}</code> → 余数 <b>R(x) = <span style="color:#d97706">${res.rem}</span></b></div>
        <div style="margin-top:6px;"><strong>点击下方任意比特位可模拟信道噪声翻转（绿=原数据，黄=FCS冗余码，红=被噪声翻转）：</strong></div>
        <div class="bit-strip" style="margin:6px 0;" id="m7-bit-strip">${bitHtml}</div>
        <div><strong>接收端重新除以 ${genBits}：</strong>余数 = <code style="font-weight:800;color:${isOk ? '#059669' : '#ef4444'}">${checkRem}</code> → ${isOk ? '✅ 余数为 0，无比特差错，收下该帧！' : '❌ 余数 ≠ 0！发现误码，直接丢弃该帧！（⚠️ 注意：CRC 不负责重传，所以不能单独实现可靠传输！）'}</div>
      `;

      document.querySelectorAll('#m7-bit-strip .bit-box').forEach(el => {
        el.onclick = () => {
          const i = Number(el.dataset.bidx);
          flippedIdx = (flippedIdx === i) ? -1 : i;
          updateLabBox();
          if (ctrl.current === 3) drawScene(3);
        };
      });
    }

    function drawScene(idx) {
      const scene = document.getElementById('m7-scene');
      const title = document.getElementById('m7-title');
      const res = computeCRC(dataBits, genBits);

      if (idx === 0) {
        title.textContent = '① 封装成帧：在比特流头尾加上“帧定界符”，让接收端知道哪里开始、哪里结束';
        scene.innerHTML = `
          <g id="m7-frame-grp">
            <rect x="64" y="132" width="110" height="64" rx="8" fill="#d97706"/>
            <text x="119" y="160" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">帧首部 SOH</text>
            <text x="119" y="180" text-anchor="middle" font-size="11" fill="#fef3c7">01111110</text>

            <rect x="180" y="122" width="430" height="84" rx="10" fill="rgba(5,150,105,0.14)" stroke="#059669" stroke-width="2"/>
            <text x="395" y="156" text-anchor="middle" font-size="14" font-weight="700" fill="#059669">上层网络层交下来的 IP 数据报（数据部分 ≤ MTU 1500B）</text>
            <text x="395" y="182" text-anchor="middle" font-size="12" class="svg-sub">数据链路层把一整块数据装进帧的肚子</text>

            <rect x="616" y="132" width="118" height="64" rx="8" fill="#4f46e5"/>
            <text x="675" y="160" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">检验和 FCS</text>
            <text x="675" y="180" text-anchor="middle" font-size="11" fill="#e0e7ff">CRC 余数</text>

            <rect x="740" y="132" width="110" height="64" rx="8" fill="#d97706"/>
            <text x="795" y="160" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">帧尾部 EOT</text>
            <text x="795" y="180" text-anchor="middle" font-size="11" fill="#fef3c7">01111110</text>
          </g>
          <text x="460" y="268" text-anchor="middle" font-size="13" class="svg-label">如果中间数据部分碰巧也出现了 01111110，接收端就会误以为帧提前结束了！→ 需要第 2 步【透明传输】！</text>
        `;
        CN.animateMove(document.getElementById('m7-frame-grp'), 0, -28, 0, 0, 1050);
      } else if (idx === 1) {
        title.textContent = '② 透明传输 · 零比特填充（21-22 简答3 真题：逢 5 个连续的 1 就硬塞 1 个 0！）';
        scene.innerHTML = `
          <text x="60" y="102" font-size="13" font-weight="700" class="svg-label">原始数据（含一长串 1）：</text>
          <rect x="240" y="78" width="600" height="36" rx="7" fill="var(--svg-panel-alt)" stroke="var(--svg-stroke)"/>
          <text x="540" y="102" text-anchor="middle" font-size="16" font-weight="800" font-family="var(--font-mono)" class="svg-label">0110 <tspan fill="#e11d48">11111</tspan> <tspan fill="#e11d48">11111</tspan> 00</text>

          <g id="m7-stuff-anim">
            <text x="60" y="184" font-size="13" font-weight="700" fill="#059669">发送端零比特填充后：</text>
            <rect x="240" y="160" width="600" height="42" rx="7" fill="rgba(5,150,105,0.12)" stroke="#059669" stroke-width="2"/>
            <text x="540" y="187" text-anchor="middle" font-size="16" font-weight="800" font-family="var(--font-mono)" class="svg-label">0110 11111<tspan fill="#ef4444" text-decoration="underline">0</tspan>11111<tspan fill="#ef4444" text-decoration="underline">0</tspan>00</text>
          </g>

          <rect x="80" y="236" width="760" height="72" rx="10" fill="rgba(79,70,229,0.08)" stroke="#4f46e5"/>
          <text x="460" y="264" text-anchor="middle" font-size="13" font-weight="700" fill="#4f46e5">发送端规则：扫描数据，只要发现连续 5 个 1，立刻在后面插入 1 个 0（绝不会撞车 01111110 定界符！）</text>
          <text x="460" y="290" text-anchor="middle" font-size="13" class="svg-sub">接收端逆操作：只要看到连续 5 个 1，就把紧跟在后面的那个 0 删掉，完美还原原数据！</text>
        `;
        CN.animateMove(document.getElementById('m7-stuff-anim'), 0, -24, 0, 0, 1100);
      } else if (idx === 2) {
        title.textContent = `③ CRC 模 2 除法（不借位 = 异或 XOR）：K=${dataBits}，G=${genBits}（补 ${res.r} 个 0）`;
        const rows = res.trace.slice(0, 4);
        scene.innerHTML = `
          <rect x="52" y="66" width="816" height="52" rx="9" fill="var(--svg-panel-alt)" stroke="var(--svg-stroke)"/>
          <text x="72" y="98" font-size="14" font-family="var(--font-mono)" class="svg-label">
            被除数(补${res.r}个0): <tspan font-weight="800" fill="#2563eb">${dataBits}</tspan><tspan font-weight="800" fill="#d97706">${'0'.repeat(res.r)}</tspan>   ÷   除数 G(x): <tspan font-weight="800" fill="#e11d48">${genBits}</tspan>
          </text>

          <g id="m7-crc-steps">
            ${rows.map((st, i) => `
              <rect x="${52 + i * 206}" y="136" width="196" height="96" rx="9" fill="var(--svg-panel-alt)" stroke="#4f46e5" stroke-width="1.4"/>
              <text x="${150 + i * 206}" y="158" text-anchor="middle" font-size="11.5" font-weight="700" fill="#4f46e5">第 ${i + 1} 次异或 (位 ${st.pos + 1})</text>
              <text x="${150 + i * 206}" y="182" text-anchor="middle" font-size="14" font-family="var(--font-mono)" class="svg-label">  ${st.before}</text>
              <text x="${150 + i * 206}" y="201" text-anchor="middle" font-size="14" font-family="var(--font-mono)" fill="#e11d48">⊕ ${st.gen}</text>
              <text x="${150 + i * 206}" y="222" text-anchor="middle" font-size="14" font-weight="800" font-family="var(--font-mono)" fill="#059669">= ${st.after}</text>
            `).join('')}
          </g>

          <rect x="52" y="252" width="816" height="64" rx="10" fill="rgba(5,150,105,0.12)" stroke="#059669" stroke-width="2"/>
          <text x="460" y="280" text-anchor="middle" font-size="15" font-weight="800" fill="#059669">算得 ${res.r} 位冗余码 FCS = ${res.rem}   →   最终上线发送：${dataBits} + ${res.rem} = ${res.sent}</text>
          <text x="460" y="303" text-anchor="middle" font-size="12" class="svg-sub">记住模 2 异或口诀：“相同得 0，不同得 1，绝不向高位借位！”</text>
        `;
        CN.animateMove(document.getElementById('m7-crc-steps'), 28, 0, 0, 0, 1100);
      } else {
        const recvArr = res.sent.split('');
        if (flippedIdx >= 0 && flippedIdx < recvArr.length) {
          recvArr[flippedIdx] = recvArr[flippedIdx] === '1' ? '0' : '1';
        }
        const recvStr = recvArr.join('');
        const checkRem = verifyCRC(recvStr, genBits);
        const isOk = /^0+$/.test(checkRem);
        title.textContent = '④ 接收端 CRC 检错演示（可在下方点击任意比特翻转模拟干扰！）';
        scene.innerHTML = `
          <rect x="48" y="88" width="220" height="120" rx="11" fill="var(--svg-panel-alt)" stroke="#2563eb" stroke-width="2"/>
          <text x="158" y="122" text-anchor="middle" font-size="14" font-weight="700" fill="#2563eb">发送端发出帧</text>
          <text x="158" y="156" text-anchor="middle" font-size="14" font-weight="800" font-family="var(--font-mono)" class="svg-label">${res.sent}</text>
          <text x="158" y="182" text-anchor="middle" font-size="11.5" class="svg-sub">数据(${dataBits.length}b) + FCS(${res.r}b)</text>

          <line x1="268" y1="148" x2="620" y2="148" stroke="${isOk ? '#059669' : '#ef4444'}" stroke-width="3.5" stroke-dasharray="8 6"/>
          <g id="m7-fly-pkt">
            <rect x="-82" y="-18" width="164" height="36" rx="18" fill="${isOk ? '#059669' : '#ef4444'}"/>
            <text x="0" y="5" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${isOk ? '无噪声顺利传输' : `⚡ 第 ${flippedIdx + 1} 位被翻转！`}</text>
          </g>

          <rect x="620" y="88" width="252" height="120" rx="11" fill="var(--svg-panel-alt)" stroke="${isOk ? '#059669' : '#ef4444'}" stroke-width="2.2"/>
          <text x="746" y="118" text-anchor="middle" font-size="14" font-weight="700" fill="${isOk ? '#059669' : '#ef4444'}">接收端除以 ${genBits}</text>
          <text x="746" y="148" text-anchor="middle" font-size="15" font-weight="800" font-family="var(--font-mono)" fill="${isOk ? '#059669' : '#ef4444'}">余数 = ${checkRem}</text>
          <text x="746" y="180" text-anchor="middle" font-size="12.5" font-weight="700" fill="${isOk ? '#059669' : '#ef4444'}">${isOk ? '✅ 余数为 0：接受！' : '❌ 余数 ≠ 0：立刻丢弃！'}</text>

          <rect x="48" y="238" width="824" height="72" rx="10" fill="rgba(239,68,68,0.09)" stroke="#ef4444" stroke-width="1.6"/>
          <text x="460" y="266" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ef4444">🚨 考场头号陷阱（23-24 判断第 1 题）：CRC 不能帮助数据链路层实现“可靠传输”！</text>
          <text x="460" y="292" text-anchor="middle" font-size="12.5" class="svg-label">因为 CRC 查出错帧后【直接扔掉】，不管重发、不管防丢防重！要可靠传输必须看下一节 M8【ARQ 重传】！</text>
        `;
        CN.animateMove(document.getElementById('m7-fly-pkt'), 350, 148, 520, 148, 1200);
      }
    }

    const steps = [
      { short: '封装成帧', caption: '<strong>第 1 步（封装成帧）</strong>：数据链路层把网络层交下来的 IP 包前后套上“帧首部+帧尾部”，就像给散装货装箱贴封条！' },
      { short: '零比特填充', caption: '<strong>第 2 步（透明传输 · 21-22 简答3）</strong>：为防止数据里出现和定界符 <code>01111110</code> 一样的比特串，发送端只要发现 <strong>连续 5 个 1 就硬塞 1 个 0</strong>，接收端见到 5 个 1 再把后面的 0 删掉！' },
      { short: 'CRC模2除', caption: '<strong>第 3 步（★CRC 生成冗余码）</strong>：在数据末尾补 r 个 0（r = 生成多项式长度 - 1），再做不借位的异或除法！余数贴在数据后面一起发送。' },
      { short: '检错与误码', caption: '<strong>第 4 步（接收端验算 &amp; 误码翻转实验）</strong>：点下方红色按钮或直接点比特位翻转某一位！一旦余数 ≠ 0 立刻丢弃——牢记 <strong>CRC = 无比特差错 ≠ 可靠传输</strong>！' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        drawScene(idx);
        updateLabBox();
      }
    });

    function loadPreset(k, g, btnEl) {
      dataBits = k; genBits = g; flippedIdx = -1;
      document.getElementById('m7-k').value = k;
      document.getElementById('m7-g').value = g;
      labEl.querySelectorAll('[data-crc]').forEach(b => b.classList.remove('active'));
      if (btnEl) btnEl.classList.add('active');
      updateLabBox();
      drawScene(ctrl.current);
    }

    labEl.querySelectorAll('[data-crc]').forEach(b => {
      b.onclick = () => {
        if (b.dataset.crc === '2324') loadPreset('10111010', '11101', b);
        else if (b.dataset.crc === '2122') loadPreset('1101011011', '10011', b);
        else loadPreset('1010', '1011', b);
      };
    });
    document.getElementById('m7-k').oninput = (e) => {
      dataBits = e.target.value.replace(/[^01]/g, '') || '1010';
      flippedIdx = -1; updateLabBox(); drawScene(ctrl.current);
    };
    document.getElementById('m7-g').oninput = (e) => {
      const g = e.target.value.replace(/[^01]/g, '');
      if (g.length >= 2 && g[0] === '1') { genBits = g; flippedIdx = -1; updateLabBox(); drawScene(ctrl.current); }
    };
    document.getElementById('m7-flip-last').onclick = () => {
      // 找到原始数据部分最后一个 1 翻转（还原 21-22 综合1！）
      const last1 = dataBits.lastIndexOf('1');
      flippedIdx = last1 >= 0 ? last1 : 0;
      updateLabBox();
      ctrl.go(3, true);
    };
    document.getElementById('m7-reset-flip').onclick = () => {
      flippedIdx = -1; updateLabBox(); drawScene(ctrl.current);
    };

    return ctrl;
  };

  // =========================================================================
  // M8: 停-等 ARQ 协议与信道利用率（时空图 + 四种故障场景模拟）
  // =========================================================================
  CN.renderers.M8 = function (stageEl, labEl) {
    let scenario = 'normal'; // normal | frameLoss | ackLoss | ackLate
    let tdMs = 2, rttMs = 18;

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 360" aria-label="停-等ARQ协议时空图">
        ${CN.svgDefs('m8')}
        <rect x="24" y="16" width="872" height="328" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <!-- 发送方与接收方时间轴 -->
        <rect x="130" y="34" width="130" height="34" rx="8" fill="#2563eb"/>
        <text x="195" y="56" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff">发送方 A</text>
        <line x1="195" y1="68" x2="195" y2="322" stroke="#2563eb" stroke-width="3"/>

        <rect x="660" y="34" width="130" height="34" rx="8" fill="#059669"/>
        <text x="725" y="56" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff">接收方 B</text>
        <line x1="725" y1="68" x2="725" y2="322" stroke="#059669" stroke-width="3"/>

        <text x="76" y="195" font-size="12" font-weight="700" class="svg-sub">时间 ↓</text>
        <g id="m8-arrows"></g>
        <g id="m8-pkt" style="opacity:0">
          <rect x="-52" y="-13" width="104" height="26" rx="13" fill="#4f46e5" stroke="#fff" stroke-width="2"/>
          <text id="m8-pkt-t" x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">帧 0</text>
        </g>
      </svg>
    `;

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header">
        <div class="lab-title">🧪 切换 4 种实战场景 + 计算停-等信道利用率 U = T_D / (T_D + RTT)</div>
        <div class="lab-row" style="margin:0">
          <button class="lab-btn active" data-sc="normal">✅ 正常送达</button>
          <button class="lab-btn danger" data-sc="frameLoss">💥 数据帧半路丢失</button>
          <button class="lab-btn danger" data-sc="ackLoss">📪 ACK 确认丢失（靠 0/1 去重！）</button>
        </div>
      </div>
      <div class="lab-row">
        <div class="lab-control"><label>发送一帧耗时 T_D：</label><input type="range" id="m8-td" min="1" max="20" value="2"/><strong id="m8-td-v" class="mono">2 ms</strong></div>
        <div class="lab-control"><label>往返时间 RTT：</label><input type="range" id="m8-rtt" min="2" max="50" value="18"/><strong id="m8-rtt-v" class="mono">18 ms</strong></div>
      </div>
      <div class="lab-metrics" id="m8-metrics"></div>
    `;

    function updateUtil() {
      const u = (tdMs / (tdMs + rttMs)) * 100;
      document.getElementById('m8-td-v').textContent = `${tdMs} ms`;
      document.getElementById('m8-rtt-v').textContent = `${rttMs} ms`;
      document.getElementById('m8-metrics').innerHTML = `
        <div class="metric-box"><div class="m-label">信道利用率 U = T_D / (T_D + RTT)</div><div class="m-val" style="color:${u < 25 ? '#e11d48' : '#059669'}">${u.toFixed(1)} %</div><div class="m-note">每发 1 帧干等整个 RTT，信道绝大部分时间在空转！</div></div>
        <div class="metric-box"><div class="m-label">如何突破利用率瓶颈？</div><div class="m-val" style="color:#2563eb">流水线滑动窗口</div><div class="m-note">不等确认连续发多帧（详见 M18 TCP 滑动窗口！）</div></div>
      `;
    }

    const stepDefs = {
      normal: [
        { short: '发0号帧', caption: '<strong>第 1 步（发 0 号帧并按秒表）</strong>：发送方 A 发出 <code>帧 0</code>，立刻启动<strong>超时计时器</strong>并原地死等，绝不发下一帧！', from: [195, 95], to: [725, 130], label: 'DATA [帧0]', col: '#2563eb', draw: `<line x1="195" y1="95" x2="725" y2="130" stroke="#2563eb" stroke-width="2.5" marker-end="url(#m8-arr-blue)"/><text x="460" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#2563eb">发送 DATA [序号 0]，启动超时计时器 ⏱️</text>` },
        { short: '收ACK0', caption: '<strong>第 2 步（CRC 无错，B 回发确认 ACK）</strong>：B 算 CRC 余数为 0，把数据交给网络层，并回发确认帧 <code>ACK</code>。', from: [725, 145], to: [195, 180], label: 'ACK (收妥0)', col: '#059669', draw: `<line x1="195" y1="95" x2="725" y2="130" stroke="#2563eb" stroke-width="2" opacity="0.45"/><line x1="725" y1="145" x2="195" y2="180" stroke="#059669" stroke-width="2.5" marker-end="url(#m8-arr-green)"/><text x="460" y="154" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">B 校验通过 → 回复确认 ACK</text>` },
        { short: '翻转序号发1号帧', caption: '<strong>第 3 步（A 关秒表，翻转序号发 1 号帧）</strong>：A 收到 ACK，关闭超时计时器，把序号从 0 翻成 1 发送下一帧 <code>帧 1</code>！', from: [195, 210], to: [725, 248], label: 'DATA [帧1]', col: '#4f46e5', draw: `<line x1="195" y1="95" x2="725" y2="130" stroke="#2563eb" stroke-width="2" opacity="0.35"/><line x1="725" y1="145" x2="195" y2="180" stroke="#059669" stroke-width="2" opacity="0.35"/><line x1="195" y1="210" x2="725" y2="248" stroke="#4f46e5" stroke-width="2.8" marker-end="url(#m8-arr-indigo)"/><text x="460" y="218" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4f46e5">序号翻转 0 → 1，继续发送 DATA [序号 1]</text>` }
      ],
      frameLoss: [
        { short: '0号帧丢失', caption: '<strong>第 1 步（糟糕！0 号帧半路丢失或 CRC 报错被扔！）</strong>：A 发出 <code>帧 0</code>，但在半路被噪声毁掉或丢失，B 根本没收到，所以 B 不会回 ACK！', from: [195, 95], to: [470, 114], label: '💥 帧0丢失!', col: '#ef4444', draw: `<line x1="195" y1="95" x2="470" y2="114" stroke="#ef4444" stroke-width="2.8" stroke-dasharray="6 5"/><text x="490" y="118" font-size="18">💥</text><text x="350" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="#ef4444">DATA [帧0] 丢失或误码被丢弃</text>` },
        { short: '超时重传', caption: '<strong>第 2 步（秒表响了！超时自动重传 0 号帧）</strong>：A 的超时计时器走完还没等到 ACK，立刻从缓存里拿出备份，<strong>重新发送 帧 0</strong>！', from: [195, 195], to: [725, 232], label: '↻ 重传 帧0', col: '#d97706', draw: `<line x1="195" y1="95" x2="470" y2="114" stroke="#ef4444" stroke-width="2" opacity="0.4" stroke-dasharray="6 5"/><rect x="34" y="138" width="150" height="32" rx="7" fill="rgba(239,68,68,0.14)" stroke="#ef4444"/><text x="109" y="159" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ef4444">⏰ 超时计时器响！</text><line x1="195" y1="195" x2="725" y2="232" stroke="#d97706" stroke-width="2.8" marker-end="url(#m8-arr-amber)"/><text x="460" y="204" text-anchor="middle" font-size="12" font-weight="700" fill="#d97706">超时重传 DATA [帧0]</text>` },
        { short: '成功恢复', caption: '<strong>第 3 步（重传成功，B 回 ACK）</strong>：这次 B 顺利收到 <code>帧 0</code> 并回发 ACK！这就是“超时重传”如何弥补丢包，实现可靠传输！', from: [725, 250], to: [195, 286], label: 'ACK (收妥)', col: '#059669', draw: `<line x1="195" y1="195" x2="725" y2="232" stroke="#d97706" stroke-width="2" opacity="0.4"/><line x1="725" y1="250" x2="195" y2="286" stroke="#059669" stroke-width="2.8" marker-end="url(#m8-arr-green)"/><text x="460" y="260" text-anchor="middle" font-size="12.5" font-weight="700" fill="#059669">✅ B 收到重传帧 → 回发 ACK，可靠传输成功！</text>` }
      ],
      ackLoss: [
        { short: 'ACK半路丢了', caption: '<strong>第 1 步（帧 0 已送到，但回执 ACK 半路丢了！）</strong>：B 已经把 <code>帧 0</code> 交给上层了，但回发的 ACK 丢在路上，A 以为帧 0 没送到！', from: [725, 130], to: [460, 150], label: '💥 ACK丢失!', col: '#ef4444', draw: `<line x1="195" y1="88" x2="725" y2="118" stroke="#2563eb" stroke-width="2.5" marker-end="url(#m8-arr-blue)"/><text x="460" y="94" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2563eb">帧0 已安全到达 B</text><line x1="725" y1="130" x2="460" y2="150" stroke="#ef4444" stroke-width="2.6" stroke-dasharray="6 5"/><text x="440" y="155" font-size="18">💥</text>` },
        { short: 'A超时重发0号帧', caption: '<strong>第 2 步（A 超时重传了重复的 0 号帧！）</strong>：A 没收到 ACK 只好重发 <code>帧 0</code>。注意看：B 这时会收到两份一模一样的 <code>帧 0</code>！', from: [195, 200], to: [725, 232], label: '↻ 重复 帧0', col: '#d97706', draw: `<line x1="195" y1="200" x2="725" y2="232" stroke="#d97706" stroke-width="2.8" marker-end="url(#m8-arr-amber)"/><text x="460" y="206" text-anchor="middle" font-size="12" font-weight="700" fill="#d97706">A 不知情，超时重传重复的 DATA [帧0]</text>` },
        { short: 'B靠序号去重+补ACK', caption: '<strong>第 3 步（0/1 帧序号立大功！）</strong>：B 一看信封上写着还是 <code>0号</code>（而自己正在等 <code>1号</code>），立刻识破是重复帧：<strong>丢弃重复数据，绝不重复上交，但补发一个 ACK 让 A 安心！</strong>', from: [725, 250], to: [195, 286], label: '补发 ACK', col: '#059669', draw: `<rect x="740" y="216" width="144" height="54" rx="8" fill="rgba(5,150,105,0.14)" stroke="#059669"/><text x="812" y="238" text-anchor="middle" font-size="11.5" font-weight="700" fill="#059669">发现又是帧0！</text><text x="812" y="257" text-anchor="middle" font-size="11" class="svg-sub">丢弃重复+补ACK</text><line x1="725" y1="250" x2="195" y2="286" stroke="#059669" stroke-width="2.8" marker-end="url(#m8-arr-green)"/>` }
      ]
    };

    let ctrl = null;
    function mountScenario() {
      const list = stepDefs[scenario];
      ctrl = new CN.StepController({
        steps: list,
        onStep(idx, st) {
          document.getElementById('m8-arrows').innerHTML = st.draw;
          const pkt = document.getElementById('m8-pkt');
          pkt.querySelector('rect').setAttribute('fill', st.col);
          document.getElementById('m8-pkt-t').textContent = st.label;
          CN.animateMove(pkt, st.from[0], st.from[1], st.to[0], st.to[1], 1250);
        }
      });
    }

    labEl.querySelectorAll('[data-sc]').forEach(btn => {
      btn.onclick = () => {
        labEl.querySelectorAll('[data-sc]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        scenario = btn.dataset.sc;
        mountScenario();
      };
    });
    document.getElementById('m8-td').oninput = (e) => { tdMs = Number(e.target.value); updateUtil(); };
    document.getElementById('m8-rtt').oninput = (e) => { rttMs = Number(e.target.value); updateUtil(); };
    updateUtil();
    mountScenario();
    return { go: (i, r) => ctrl && ctrl.go(i, r) };
  };

  // =========================================================================
  // M9: CSMA/CD 争用期 2τ、二进制指数退避 & 23-24 Wireshark 以太网帧拆解
  // =========================================================================
  CN.renderers.M9 = function (stageEl, labEl) {
    let payloadLen = 28; // 23-24 Wireshark 真题 ARP 28B

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 375" aria-label="CSMA/CD碰撞检测与以太网帧结构">
        ${CN.svgDefs('m9')}
        <!-- 上半区：CSMA/CD 共享总线碰撞剧场 -->
        <rect x="24" y="14" width="872" height="176" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text x="460" y="38" text-anchor="middle" font-size="14" font-weight="800" fill="#d97706">共享总线以太网 CSMA/CD（半双工：先听后发、边听边发、碰撞停止、指数退避）</text>

        <line x1="90" y1="112" x2="830" y2="112" stroke="var(--svg-wire)" stroke-width="5" stroke-linecap="round"/>
        <rect x="44" y="64" width="96" height="36" rx="8" fill="#2563eb"/><text x="92" y="87" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">主机 A (左端)</text>
        <rect x="780" y="64" width="96" height="36" rx="8" fill="#059669"/><text x="828" y="87" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">主机 B (右端)</text>
        <text x="460" y="144" text-anchor="middle" font-size="12" class="svg-sub">单程传播时延 = τ  →  最坏碰撞检测耗时 = 争用期 2τ（10Mbps以太网 2τ=51.2μs → 最小帧长 = 512 bit = 64 字节！）</text>
        <text id="m9-bus-note" x="460" y="170" text-anchor="middle" font-size="12.5" font-weight="700" fill="#e11d48"></text>

        <g id="m9-wave-a" style="opacity:0"><rect x="-46" y="-12" width="92" height="24" rx="12" fill="#2563eb"/><text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">A 发出帧</text></g>
        <g id="m9-wave-b" style="opacity:0"><rect x="-46" y="-12" width="92" height="24" rx="12" fill="#059669"/><text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">B 也发帧</text></g>
        <g id="m9-boom" style="opacity:0"><circle cx="0" cy="0" r="20" fill="#ef4444"/><text x="0" y="5" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">💥撞!</text></g>

        <!-- 下半区：23-24 Wireshark 抓包以太网帧结构交互拆解 -->
        <g transform="translate(24, 206)">
          <rect x="0" y="0" width="872" height="156" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
          <text x="16" y="25" font-size="13.5" font-weight="800" class="svg-label">★ 以太网 II 帧格式（23-24 论述第 1 题 Wireshark 真实抓包拆解 · 共 64~1518 字节）</text>

          <!-- 帧头括号标注（14字节，不含Padding!） -->
          <path d="M 16 42 L 16 36 L 372 36 L 372 42" fill="none" stroke="#4f46e5" stroke-width="2"/>
          <text x="194" y="50" text-anchor="middle" font-size="11" font-weight="700" fill="#4f46e5">以太网帧头 = 14 字节（⚠️ 题目明示：Padding 不属于帧头！）</text>

          <rect x="16" y="58" width="136" height="58" rx="6" fill="#e11d48"/>
          <text x="84" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">目的 MAC (6B)</text>
          <text x="84" y="100" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="#ffe4e6">ff:ff:ff:ff:ff:ff</text>

          <rect x="156" y="58" width="136" height="58" rx="6" fill="#2563eb"/>
          <text x="224" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">源 MAC (6B)</text>
          <text x="224" y="100" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="#dbeafe">10:9a:dd:55:ba:b8</text>

          <rect x="296" y="58" width="76" height="58" rx="6" fill="#7c3aed"/>
          <text x="334" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">类型(2B)</text>
          <text x="334" y="100" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="#ede9fe">0x0806</text>

          <rect x="376" y="58" width="240" height="58" rx="6" fill="#059669"/>
          <text id="m9-data-lbl" x="496" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">数据区: ARP 请求 (28B)</text>
          <text x="496" y="100" text-anchor="middle" font-size="10.5" fill="#d1fae5">有效载荷（数据区最少 46B，最大 MTU 1500B）</text>

          <rect id="m9-pad-rect" x="620" y="58" width="144" height="58" rx="6" fill="#d97706"/>
          <text id="m9-pad-lbl" x="692" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">Padding (18B)</text>
          <text x="692" y="100" text-anchor="middle" font-size="10.5" fill="#fef3c7">46 - 28 = 18 字节补齐</text>

          <rect x="768" y="58" width="88" height="58" rx="6" fill="#475569"/>
          <text x="812" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">FCS (4B)</text>
          <text x="812" y="100" text-anchor="middle" font-size="10.5" fill="#e2e8f0">CRC 帧尾</text>

          <text id="m9-frame-sum" x="436" y="140" text-anchor="middle" font-size="12.5" font-weight="700" fill="#059669">整帧总长 = 14(头) + 28(ARP) + 18(Padding) + 4(FCS) = 64 字节（刚好满足最小帧长！）</text>
        </g>
      </svg>
    `;

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 Padding 补齐计算器 + 二进制指数退避模拟器</div></div>
      <div class="lab-row">
        <div class="lab-control"><label>上层数据长度：</label><input type="range" id="m9-plen" min="18" max="1500" value="28"/><strong id="m9-plen-v" class="mono">28 字节 (ARP)</strong></div>
        <button class="lab-btn active" id="m9-btn-arp">📌 还原 23-24 真题 (28B)</button>
        <button class="lab-btn" id="m9-btn-mtu">最大 MTU (1500B)</button>
        <button class="lab-btn" id="m9-btn-backoff">🎲 模拟一次退避抽签</button>
      </div>
      <div class="lab-output" id="m9-lab-out">调整滑块实时看 Padding 字节数如何变化！当数据 ≥ 46B 时无需 Padding；最大数据 MTU = 1500B（整帧 1518B）。</div>
    `;

    let colTimes = 0;
    function updateFrame() {
      const pad = Math.max(0, 46 - payloadLen);
      const total = 14 + payloadLen + pad + 4;
      document.getElementById('m9-plen-v').textContent = `${payloadLen} 字节${payloadLen === 28 ? ' (ARP)' : payloadLen === 1500 ? ' (MTU)' : ''}`;
      document.getElementById('m9-data-lbl').textContent = `上层数据区 (${payloadLen}B)`;
      document.getElementById('m9-pad-lbl').textContent = pad > 0 ? `Padding (${pad}B)` : '无需 Padding (0B)';
      document.getElementById('m9-pad-rect').setAttribute('opacity', pad > 0 ? '1' : '0.3');
      document.getElementById('m9-frame-sum').textContent = `整帧总长 = 14(头) + ${payloadLen}(数据) + ${pad}(Padding) + 4(FCS) = ${total} 字节（范围 64~1518B）`;
    }

    document.getElementById('m9-plen').oninput = (e) => { payloadLen = Number(e.target.value); updateFrame(); };
    document.getElementById('m9-btn-arp').onclick = () => { payloadLen = 28; document.getElementById('m9-plen').value = 28; updateFrame(); };
    document.getElementById('m9-btn-mtu').onclick = () => { payloadLen = 1500; document.getElementById('m9-plen').value = 1500; updateFrame(); };
    document.getElementById('m9-btn-backoff').onclick = () => {
      colTimes = (colTimes % 10) + 1;
      const k = Math.min(colTimes, 10);
      const maxR = Math.pow(2, k) - 1;
      const r = Math.floor(Math.random() * (maxR + 1));
      document.getElementById('m9-lab-out').innerHTML = `🎲 <strong>第 ${colTimes} 次碰撞退避（k = min(碰撞次数, 10) = ${k}）</strong>：从整数集合 <code>[0, 2^${k}-1] = [0, ${maxR}]</code> 中随机抽中 <b>r = ${r}</b> → 等待 <code>${r} × 2τ</code> 后再重新监听发送！（超过 16 次则放弃并报错）`;
    };
    updateFrame();

    const steps = [
      { short: '先听后发', caption: '<strong>第 1 步（CSMA：先听后发）</strong>：主机 A 监听总线空闲，开始发送帧，电信号以传播时延 τ 飞向最右端主机 B。' },
      { short: '临界碰撞', caption: '<strong>第 2 步（极限碰撞发生在 τ⁻ 时刻！）</strong>：就在 A 的信号差一点点到达 B 时，B 听着总线还是安静的，于是 B 也开口发帧——两波信号在 B 附近猛烈撞车！' },
      { short: '2τ检测到撞车', caption: '<strong>第 3 步（争用期 2τ &amp; 最小帧长 64B 的由来！）</strong>：撞车后的干扰信号再花 τ 传回 A，A 最多在 <strong>2τ</strong> 时才知道撞车！所以一帧必须足够长（至少 64B），确保 A 还没发完就能收到撞车噩耗！' },
      { short: '23-24抓包解剖', caption: '<strong>第 4 步（23-24 分析论述 1 真题拆解）</strong>：看下方以太网帧！目的 MAC 全 F = <strong>广播帧</strong>，类型 0x0806 = ARP(28B)，为满足 64B 最小帧长（数据区 ≥ 46B），必须填充 <strong>46 - 28 = 18 字节 Padding</strong>！' }
    ];

    return new CN.StepController({
      steps,
      onStep(idx) {
        const wa = document.getElementById('m9-wave-a');
        const wb = document.getElementById('m9-wave-b');
        const bm = document.getElementById('m9-boom');
        const note = document.getElementById('m9-bus-note');
        bm.style.opacity = '0'; wb.style.opacity = '0';

        if (idx === 0) {
          note.textContent = 't = 0：A 监听总线空闲，开始发送帧...';
          CN.animateMove(wa, 140, 112, 520, 112, 1250);
        } else if (idx === 1) {
          note.textContent = 't ≈ τ：A 刚到 B 门口，B 误以为空闲同时发帧 → 💥 发生碰撞！';
          CN.animateMove(wa, 520, 112, 700, 112, 1000);
          CN.animateMove(wb, 770, 112, 730, 112, 1000);
          CN.animateMove(bm, 715, 112, 715, 112, 600);
        } else if (idx === 2) {
          note.textContent = 't ≈ 2τ：碰撞干扰传回 A！双方立刻停发 + 抽签执行【二进制指数退避算法】！';
          wa.style.opacity = '0';
          CN.animateMove(bm, 715, 112, 140, 112, 1300);
        } else {
          note.textContent = '✅ 全双工交换机不再使用 CSMA/CD；请看下方 23-24 Wireshark 抓包帧结构！';
          wa.style.opacity = '0';
        }
      }
    });
  };

  // =========================================================================
  // M10: 交换机/网桥自学习、两域隔离 & VLAN 802.1Q 广播隔离实验室
  // =========================================================================
  CN.renderers.M10 = function (stageEl, labEl) {
    let macTable = {}; // { 'A': '口1', ... }
    let vlanMode = false;

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 370" aria-label="交换机自学习与VLAN隔离">
        ${CN.svgDefs('m10')}
        <rect x="20" y="14" width="880" height="342" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m10-title" x="460" y="40" text-anchor="middle" font-size="14.5" font-weight="800" fill="#d97706">二层交换机 / 透明网桥自学习与帧转发</text>
        <g id="m10-scene"></g>
      </svg>
    `;

    function drawSwitchScene(fromHost, toHost, actionMsg) {
      const hosts = [
        { id: 'A', port: '接口1', x: 110, y: 112, c: '#2563eb' },
        { id: 'B', port: '接口2', x: 110, y: 204, c: '#059669' },
        { id: 'C', port: '接口3', x: 110, y: 296, c: '#7c3aed' }
      ];
      const rows = Object.keys(macTable).map(k => `<tspan x="655" dy="22">MAC-${k}  ──▶  ${macTable[k]}</tspan>`).join('') || '<tspan x="655" dy="24">（转发表为空，等待自学习...）</tspan>';

      document.getElementById('m10-title').textContent = '二层交换机 / 透明网桥自学习机制（记源 MAC，查目的 MAC！）';
      document.getElementById('m10-scene').innerHTML = `
        <!-- 连线 -->
        ${hosts.map(h => `
          <line x1="178" y1="${h.y}" x2="365" y2="204" stroke="var(--svg-stroke-strong)" stroke-width="2.6"/>
          <rect x="44" y="${h.y - 22}" width="134" height="44" rx="9" fill="var(--svg-panel-alt)" stroke="${h.c}" stroke-width="2"/>
          <text x="111" y="${h.y - 2}" text-anchor="middle" font-size="13" font-weight="700" fill="${h.c}">主机 ${h.id} (MAC-${h.id})</text>
          <text x="111" y="${h.y + 15}" text-anchor="middle" font-size="11" class="svg-sub">连 ${h.port}</text>
        `).join('')}

        <!-- 交换机主体 -->
        <rect x="365" y="156" width="166" height="96" rx="12" fill="rgba(217,119,6,0.13)" stroke="#d97706" stroke-width="2.4"/>
        <text x="448" y="192" text-anchor="middle" font-size="14" font-weight="800" fill="#d97706">二层交换机</text>
        <text x="448" y="214" text-anchor="middle" font-size="11.5" class="svg-sub">每口独立冲突域</text>
        <text x="448" y="234" text-anchor="middle" font-size="11" fill="#e11d48" font-weight="700">⚠️ 广播帧仍泛洪全口</text>

        <!-- MAC 地址自学习表 -->
        <rect x="576" y="78" width="294" height="176" rx="11" fill="var(--svg-panel-alt)" stroke="#4f46e5" stroke-width="1.8"/>
        <rect x="576" y="78" width="294" height="32" rx="11" fill="#4f46e5"/>
        <text x="723" y="99" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">📋 MAC 地址转发表（自学习生成）</text>
        <text x="655" y="124" font-size="13" font-weight="700" font-family="var(--font-mono)" class="svg-label">${rows}</text>

        <!-- 状态说明条 -->
        <rect x="576" y="270" width="294" height="62" rx="9" fill="rgba(5,150,105,0.1)" stroke="#059669"/>
        <text x="723" y="295" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">${actionMsg || '点下方按钮发帧，亲眼看表从空到满！'}</text>
        <text x="723" y="317" text-anchor="middle" font-size="11" class="svg-sub">口诀：进门记【源MAC】，出门查【目的MAC】</text>

        <g id="m10-frame" style="opacity:0">
          <rect x="-46" y="-13" width="92" height="26" rx="13" fill="#4f46e5" stroke="#fff" stroke-width="2"/>
          <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${fromHost} → ${toHost}</text>
        </g>
      `;

      if (fromHost && toHost) {
        const fh = hosts.find(h => h.id === fromHost);
        const th = hosts.find(h => h.id === toHost);
        CN.animateMove(document.getElementById('m10-frame'), fh.x + 50, fh.y, 448, 204, 800);
        setTimeout(() => {
          const el = document.getElementById('m10-frame');
          if (el && th) CN.animateMove(el, 448, 204, th.x + 50, th.y, 900);
        }, 850);
      }
    }

    function drawVLANScene(senderVlan) {
      const isV10 = senderVlan === 10;
      document.getElementById('m10-title').textContent = 'VLAN 虚拟局域网 & 跨交换机 Trunk 802.1Q 标签（隔离广播域！）';
      document.getElementById('m10-scene').innerHTML = `
        <!-- 交换机 1 与 交换机 2 -->
        <rect x="210" y="138" width="150" height="86" rx="11" fill="var(--svg-panel-alt)" stroke="#d97706" stroke-width="2"/>
        <text x="285" y="176" text-anchor="middle" font-size="13.5" font-weight="800" fill="#d97706">交换机 SW1</text>
        <text x="285" y="198" text-anchor="middle" font-size="11" class="svg-sub">同机含两个VLAN</text>

        <rect x="560" y="138" width="150" height="86" rx="11" fill="var(--svg-panel-alt)" stroke="#d97706" stroke-width="2"/>
        <text x="635" y="176" text-anchor="middle" font-size="13.5" font-weight="800" fill="#d97706">交换机 SW2</text>
        <text x="635" y="198" text-anchor="middle" font-size="11" class="svg-sub">剥离802.1Q送同组</text>

        <!-- Trunk 干道链路 -->
        <line x1="360" y1="181" x2="560" y2="181" stroke="#4f46e5" stroke-width="5"/>
        <rect x="386" y="144" width="148" height="24" rx="6" fill="#4f46e5"/>
        <text x="460" y="160" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">Trunk 干道 + 802.1Q</text>

        <!-- 4 台员工主机 -->
        ${[
          { id: '财务1', v: 10, x: 96,  y: 112, sx: 210, c: '#2563eb' },
          { id: '研发1', v: 20, x: 96,  y: 250, sx: 210, c: '#059669' },
          { id: '财务2', v: 10, x: 824, y: 112, sx: 710, c: '#2563eb' },
          { id: '研发2', v: 20, x: 824, y: 250, sx: 710, c: '#059669' }
        ].map(p => {
          const hit = (p.v === senderVlan);
          return `
            <line x1="${p.x < 400 ? p.x + 56 : p.x - 56}" y1="${p.y}" x2="${p.sx}" y2="181" stroke="${hit ? p.c : 'var(--svg-stroke)'}" stroke-width="${hit ? 3.5 : 2}" stroke-dasharray="${hit ? '' : '5 5'}"/>
            <rect x="${p.x - 56}" y="${p.y - 26}" width="112" height="52" rx="9" fill="${hit ? p.c : 'var(--svg-panel-alt)'}" stroke="${p.c}" stroke-width="2" opacity="${hit ? 1 : 0.45}"/>
            <text x="${p.x}" y="${p.y - 3}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${hit ? '#fff' : p.c}">${p.id}</text>
            <text x="${p.x}" y="${p.y + 15}" text-anchor="middle" font-size="11" fill="${hit ? '#e0e7ff' : 'var(--svg-text-sub)'}">VLAN ${p.v}</text>
          `;
        }).join('')}

        <g id="m10-vtag">
          <rect x="-78" y="-15" width="156" height="30" rx="15" fill="${isV10 ? '#2563eb' : '#059669'}" stroke="#fff" stroke-width="2"/>
          <text x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">802.1Q Tag: VID=${senderVlan}</text>
        </g>

        <rect x="44" y="294" width="832" height="46" rx="9" fill="rgba(79,70,229,0.09)" stroke="#4f46e5"/>
        <text x="460" y="322" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4f46e5">
          ${isV10 ? '✅ 财务1(VLAN 10) 发广播：仅同属 VLAN 10 的【财务2】收到！同在 SW1 上的【研发1】完全隔离听不到！' : '✅ 研发1(VLAN 20) 发广播：经 Trunk 打上 4 字节 802.1Q 标签送达【研发2】，财务部完全隔离！'}
        </text>
      `;
      CN.animateMove(document.getElementById('m10-vtag'), 395, 206, 460, 206, 1200);
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 互动实验：亲手点主机测试【交换机自学习】与【VLAN 广播隔离】！</div></div>
      <div class="lab-row">
        <button class="lab-btn" id="m10-ab">📤 A → B（学习A，未知B泛洪）</button>
        <button class="lab-btn" id="m10-ba">📤 B → A（学习B，已知A单播！）</button>
        <button class="lab-btn" id="m10-clear">🧹 清空 MAC 表</button>
        <button class="lab-btn active" id="m10-v10">🏢 测 VLAN10 财务广播</button>
        <button class="lab-btn" id="m10-v20">💻 测 VLAN20 研发广播</button>
      </div>
    `;

    const steps = [
      { short: '空表泛洪', caption: '<strong>第 1 步（自学习 + 未知单播泛洪）</strong>：刚开机交换机 MAC 表为空。主机 A 给 B 发帧，交换机立刻记住 <code>MAC-A 在接口 1</code>，但不知道 B 在哪，只能向除接口 1 外的所有端口<strong>泛洪</strong>！' },
      { short: '精准单播', caption: '<strong>第 2 步（已知目的 MAC → 精准单播转发！）</strong>：B 收到后回复 A。交换机记住 <code>MAC-B 在接口 2</code>，查表发现 <code>MAC-A 在接口 1</code>，直接点对点送达接口 1，接口 3 的主机 C 完全不打扰！' },
      { short: 'VLAN隔离★', caption: '<strong>第 3 步（VLAN 打破物理位置限制 · 23-24 判6）</strong>：财务1 和研发1 插在同一台交换机上，但分属 VLAN 10 和 VLAN 20，发广播彻底隔离！而跨两台交换机的财务1、财务2 靠 <strong>802.1Q 标签</strong>如处同一局域网！' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        if (idx === 0) {
          vlanMode = false;
          macTable = { A: '接口1' };
          drawSwitchScene('A', 'B', '记下 MAC-A→口1；表无B → 泛洪到口2、口3！');
        } else if (idx === 1) {
          vlanMode = false;
          macTable = { A: '接口1', B: '接口2' };
          drawSwitchScene('B', 'A', '记下 MAC-B→口2；命中 MAC-A→口1，精准单播！');
        } else {
          vlanMode = true;
          drawVLANScene(10);
        }
      }
    });

    document.getElementById('m10-ab').onclick = () => { macTable.A = '接口1'; drawSwitchScene('A', 'B', macTable.B ? '命中 MAC-B→口2，直接精准单播！' : '记下 MAC-A→口1；未查到 B → 泛洪！'); };
    document.getElementById('m10-ba').onclick = () => { macTable.B = '接口2'; drawSwitchScene('B', 'A', macTable.A ? '记下 MAC-B→口2；命中 MAC-A→口1，精准单播！' : '记下 MAC-B→口2；未查到 A → 泛洪！'); };
    document.getElementById('m10-clear').onclick = () => { macTable = {}; drawSwitchScene('', '', 'MAC 转发表已清空，点 A→B 重新开始自学习！'); };
    document.getElementById('m10-v10').onclick = () => {
      document.getElementById('m10-v10').classList.add('active');
      document.getElementById('m10-v20').classList.remove('active');
      ctrl.go(2); drawVLANScene(10);
    };
    document.getElementById('m10-v20').onclick = () => {
      document.getElementById('m10-v20').classList.add('active');
      document.getElementById('m10-v10').classList.remove('active');
      ctrl.go(2); drawVLANScene(20);
    };
    return ctrl;
  };

  // =========================================================================
  // M11: 数据报服务 vs 虚电路服务 & ARP 地址解析协议
  // =========================================================================
  CN.renderers.M11 = function (stageEl, labEl) {
    let crossNet = false;

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 365" aria-label="数据报vs虚电路与ARP地址解析">
        ${CN.svgDefs('m11')}
        <rect x="20" y="14" width="880" height="338" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m11-title" x="460" y="42" text-anchor="middle" font-size="14.5" font-weight="800" fill="#059669">网络层服务对比 &amp; ARP 地址解析</text>
        <g id="m11-scene"></g>
      </svg>
    `;

    function drawDatagramVsVC() {
      document.getElementById('m11-title').textContent = '★ 数据报服务（无连接·平信） vs 虚电路服务（逻辑连接·注意：不是电路交换！）';
      document.getElementById('m11-scene').innerHTML = `
        <rect x="44" y="64" width="400" height="222" rx="11" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="1.8"/>
        <text x="244" y="90" text-anchor="middle" font-size="14" font-weight="800" fill="#059669">数据报服务（因特网 IP 采用）</text>
        <path d="M 88 175 Q 244 108 400 175" fill="none" stroke="#059669" stroke-width="2.5" stroke-dasharray="6 5"/>
        <path d="M 88 175 Q 244 242 400 175" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-dasharray="6 5"/>
        <circle cx="88" cy="175" r="22" fill="#059669"/><text x="88" y="180" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">源A</text>
        <circle cx="400" cy="175" r="22" fill="#059669"/><text x="400" y="180" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">目B</text>
        <g id="m11-dg1"><rect x="-24" y="-11" width="48" height="22" rx="6" fill="#059669"/><text x="0" y="4" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">包1</text></g>
        <g id="m11-dg2"><rect x="-24" y="-11" width="48" height="22" rx="6" fill="#2563eb"/><text x="0" y="4" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">包2</text></g>
        <text x="244" y="248" text-anchor="middle" font-size="12" class="svg-label">• 无连接，每分组自带完整源/目IP</text>
        <text x="244" y="270" text-anchor="middle" font-size="12" class="svg-label">• 各自独立选路，可能乱序/丢失</text>

        <rect x="476" y="64" width="400" height="222" rx="11" fill="var(--svg-panel-alt)" stroke="#7c3aed" stroke-width="1.8"/>
        <text x="676" y="90" text-anchor="middle" font-size="14" font-weight="800" fill="#7c3aed">虚电路服务（面向逻辑连接）</text>
        <line x1="520" y1="175" x2="832" y2="175" stroke="#7c3aed" stroke-width="6" opacity="0.28"/>
        <line x1="520" y1="175" x2="832" y2="175" stroke="#7c3aed" stroke-width="2.5"/>
        <circle cx="520" cy="175" r="22" fill="#7c3aed"/><text x="520" y="180" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">源A</text>
        <circle cx="832" cy="175" r="22" fill="#7c3aed"/><text x="832" y="180" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">目B</text>
        <g id="m11-vc1"><rect x="-32" y="-11" width="64" height="22" rx="6" fill="#7c3aed"/><text x="0" y="4" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">VC#7 按序</text></g>
        <text x="676" y="248" text-anchor="middle" font-size="12" class="svg-label">• 先建逻辑虚电路，分组仅带虚电路号</text>
        <text x="676" y="270" text-anchor="middle" font-size="12" font-weight="700" fill="#e11d48">⚠️ 仍属【分组交换】，绝非电路交换！</text>

        <text x="460" y="324" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4f46e5">23-24 判4 &amp; 21-22 单5 核心结论：数据报无连接；虚电路虽带“电路”二字，仍是分组存储转发！</text>
      `;
      CN.animateMove(document.getElementById('m11-dg1'), 120, 148, 350, 148, 1250);
      CN.animateMove(document.getElementById('m11-dg2'), 120, 202, 350, 202, 1400);
      CN.animateMove(document.getElementById('m11-vc1'), 560, 175, 780, 175, 1250);
    }

    function drawARP(phase) {
      const targetIp = crossNet ? '128.208.2.1 (默认网关)' : '128.208.2.100 (主机C)';
      const targetMac = crossNet ? 'aa:bb:cc:00:00:01' : '00:1a:2b:3c:4d:5e';
      document.getElementById('m11-title').textContent = crossNet
        ? '★ 跨网段 ARP：要去外网 8.8.8.8？ARP 只在本局域网喊话找【默认网关路由器】的 MAC！'
        : '★ 同网段 ARP（还原 23-24 抓包）：已知 IP 128.208.2.100 → 广播求 MAC，单播回 MAC！';

      document.getElementById('m11-scene').innerHTML = `
        <rect x="52" y="138" width="166" height="84" rx="10" fill="var(--svg-panel-alt)" stroke="#2563eb" stroke-width="2.2"/>
        <text x="135" y="166" text-anchor="middle" font-size="13" font-weight="700" fill="#2563eb">主机 A (发起方)</text>
        <text x="135" y="187" text-anchor="middle" font-size="11.5" font-family="var(--font-mono)" class="svg-label">128.208.2.28</text>
        <text x="135" y="206" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" class="svg-sub">10:9a:dd:55:ba:b8</text>

        <!-- 局域网总线 -->
        <line x1="218" y1="180" x2="680" y2="180" stroke="var(--svg-wire)" stroke-width="3.5"/>
        <line x1="450" y1="180" x2="450" y2="115" stroke="var(--svg-wire)" stroke-width="2.5"/>
        <line x1="450" y1="180" x2="450" y2="245" stroke="var(--svg-wire)" stroke-width="2.5"/>

        <rect x="372" y="64" width="156" height="52" rx="9" fill="var(--svg-panel-alt)" stroke="var(--svg-stroke-strong)"/>
        <text x="450" y="86" text-anchor="middle" font-size="12" font-weight="700" class="svg-label">主机 B (128.208.2.50)</text>
        <text x="450" y="104" text-anchor="middle" font-size="10.5" class="svg-sub">不是找我 → 静默丢弃</text>

        <rect x="680" y="136" width="192" height="88" rx="10" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="2.2"/>
        <text x="776" y="162" text-anchor="middle" font-size="12.5" font-weight="700" fill="#059669">${crossNet ? '默认网关路由器 R1' : '目标主机 C'}</text>
        <text x="776" y="184" text-anchor="middle" font-size="11.5" font-family="var(--font-mono)" class="svg-label">${targetIp}</text>
        <text x="776" y="204" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="#059669">${targetMac}</text>

        <rect x="290" y="248" width="340" height="72" rx="10" fill="var(--svg-panel-alt)" stroke="#4f46e5" stroke-width="1.6"/>
        <text x="460" y="272" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4f46e5">📋 主机 A 的 ARP 高速缓存表 (arp -a)</text>
        <text x="460" y="300" text-anchor="middle" font-size="12" font-family="var(--font-mono)" fill="${phase === 3 ? '#059669' : 'var(--svg-text-sub)'}">
          ${phase === 3 ? `${crossNet ? '128.208.2.1' : '128.208.2.100'}  ──▶  ${targetMac} (已缓存!)` : '（暂无目标 MAC 记录，需要发 ARP 请求...）'}
        </text>

        <g id="m11-arp-pkt" style="opacity:0">
          <rect x="-112" y="-16" width="224" height="32" rx="16" fill="${phase === 1 ? '#e11d48' : '#059669'}" stroke="#fff" stroke-width="2"/>
          <text x="0" y="5" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">
            ${phase === 1 ? '📢 广播 ARP Request (FF:FF:FF:FF:FF:FF)' : '📩 单播 ARP Reply (我的MAC给你!)'}
          </text>
        </g>
      `;

      const pkt = document.getElementById('m11-arp-pkt');
      if (phase === 1) CN.animateMove(pkt, 280, 180, 580, 180, 1250);
      else if (phase === 2) CN.animateMove(pkt, 600, 180, 280, 180, 1250);
      else pkt.style.opacity = '0';
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 切换 ARP 实战场景：对比“同局域网找主机”vs“跨网段找默认网关”！</div></div>
      <div class="lab-row">
        <button class="lab-btn active" id="m11-same">🏠 同网段 ARP (23-24 抓包 128.208.2.100)</button>
        <button class="lab-btn" id="m11-cross">🌐 跨网段发外网 (ARP 查默认网关 MAC!)</button>
      </div>
    `;

    const steps = [
      { short: '数据报vs虚电路', caption: '<strong>第 1 步（数据报 vs 虚电路）</strong>：因特网采用无连接、独立选路的<strong>数据报服务</strong>；虚电路虽先建逻辑连接，但<strong>本质仍是分组交换，绝不是电路交换</strong>！' },
      { short: 'ARP广播请求', caption: '<strong>第 2 步（ARP Request · 广播帧！）</strong>：主机 A 查缓存无果，在局域网广播发送 <code>Dst=FF:FF:FF:FF:FF:FF</code>：“全屋听着！谁的 IP 是目标地址？请告诉我你的 MAC！”' },
      { short: 'ARP单播应答', caption: '<strong>第 3 步（ARP Reply · 单播帧！）</strong>：主机 B 发现不是找自己直接丢弃；目标机器认出是找自己，立刻用<strong>单播</strong>私信回复：“就是我！我的 MAC 是 xxx！”' },
      { short: '写入ARP缓存', caption: '<strong>第 4 步（写入 ARP 缓存表，下次免喊话！）</strong>：A 把 <code>IP → MAC</code> 写入本地缓存（带生存时间），随后正式封装以太网帧发走！注意：主机搬到新网要改 IP，但 MAC 永远不变！' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        if (idx === 0) drawDatagramVsVC();
        else drawARP(idx);
      }
    });

    document.getElementById('m11-same').onclick = () => {
      crossNet = false;
      document.getElementById('m11-same').classList.add('active');
      document.getElementById('m11-cross').classList.remove('active');
      ctrl.go(Math.max(1, ctrl.current), true);
    };
    document.getElementById('m11-cross').onclick = () => {
      crossNet = true;
      document.getElementById('m11-cross').classList.add('active');
      document.getElementById('m11-same').classList.remove('active');
      ctrl.go(Math.max(1, ctrl.current), true);
    };
    return ctrl;
  };

  // =========================================================================
  // M12: IP 分类、子网划分与 CIDR 路由聚合计算器（宿舍楼门牌实验室）
  // =========================================================================
  CN.renderers.M12 = function (stageEl, labEl) {
    let ipStr = '202.120.224.70';
    let prefix = 28;
    let aggPreset = '2324'; // '2324' | '1920'

    function ipToInt(str) {
      const parts = str.trim().split('.').map(Number);
      if (parts.length !== 4 || parts.some(n => isNaN(n) || n < 0 || n > 255)) return null;
      return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
    }
    function intToIp(num) {
      return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
    }
    function intToBin32(num) {
      return num.toString(2).padStart(32, '0');
    }
    function getClassInfo(firstOctet) {
      if (firstOctet === 127) return { cls: '特殊环回 (127.x)', defPre: 8 };
      if (firstOctet >= 1 && firstOctet <= 126) return { cls: 'A 类', defPre: 8 };
      if (firstOctet >= 128 && firstOctet <= 191) return { cls: 'B 类', defPre: 16 };
      if (firstOctet >= 192 && firstOctet <= 223) return { cls: 'C 类', defPre: 24 };
      if (firstOctet >= 224 && firstOctet <= 239) return { cls: 'D 类 (组播)', defPre: 0 };
      return { cls: 'E 类 (保留)', defPre: 0 };
    }

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 355" aria-label="IP子网划分与CIDR聚合可视化">
        ${CN.svgDefs('m12')}
        <rect x="20" y="14" width="880" height="328" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m12-title" x="460" y="42" text-anchor="middle" font-size="14.5" font-weight="800" fill="#059669">32 位二进制按位与（&amp;）透视镜</text>
        <g id="m12-scene"></g>
      </svg>
    `;

    function drawSubnetSVG(stepIdx) {
      const num = ipToInt(ipStr) ?? ipToInt('202.120.224.70');
      const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
      const net = (num & mask) >>> 0;
      const bcast = (net | (~mask >>> 0)) >>> 0;
      const total = Math.pow(2, 32 - prefix);
      const cls = getClassInfo((num >>> 24) & 255);
      const hostBits = 32 - prefix;
      const hostNum = hostBits === 32 ? num : (num & ((1 << hostBits) - 1)) >>> 0;
      const subBits = Math.max(0, prefix - cls.defPre);
      const subNum = subBits > 0 ? ((num >>> hostBits) & ((1 << subBits) - 1)) : 0;

      if (stepIdx === 3) {
        // CIDR 路由聚合对比图
        const list = aggPreset === '2324'
          ? { title: '23-24 计算3：4 条 /21 路由聚合为 35.230.32.0/19', ips: ['35.230.32.0/21', '35.230.40.0/21', '35.230.48.0/21', '35.230.56.0/21'], oct3: [32, 40, 48, 56], commonInOct3: 3, res: '35.230.32.0/19' }
          : { title: '19-20 应用4：4 条 /24 路由聚合为 202.66.132.0/22', ips: ['202.66.132.0/24', '202.66.133.0/24', '202.66.134.0/24', '202.66.135.0/24'], oct3: [132, 133, 134, 135], commonInOct3: 6, res: '202.66.132.0/22' };

        document.getElementById('m12-title').textContent = `★ CIDR 路由聚合（找最长共同二进制前缀）— ${list.title}`;
        document.getElementById('m12-scene').innerHTML = `
          <text x="58" y="76" font-size="13" font-weight="700" class="svg-label">前两个字节完全一致，展开【第 3 字节】的 8 位二进制对齐找共同前缀：</text>
          ${list.ips.map((s, i) => {
            const b = list.oct3[i].toString(2).padStart(8, '0');
            const same = b.slice(0, list.commonInOct3);
            const diff = b.slice(list.commonInOct3);
            return `
              <rect x="58" y="${92 + i * 44}" width="804" height="36" rx="7" fill="var(--svg-panel-alt)" stroke="var(--svg-stroke)"/>
              <text x="76" y="${115 + i * 44}" font-size="13.5" font-weight="700" font-family="var(--font-mono)" class="svg-label">${s.padEnd(18, ' ')}</text>
              <text x="310" y="${115 + i * 44}" font-size="13" class="svg-sub">第 3 字节 ${list.oct3[i]} = </text>
              <rect x="448" y="${98 + i * 44}" width="${list.commonInOct3 * 22}" height="24" rx="4" fill="rgba(5,150,105,0.22)" stroke="#059669"/>
              <text x="456" y="${115 + i * 44}" font-size="15" font-weight="800" font-family="var(--font-mono)" fill="#059669">${same.split('').join(' ')}</text>
              <text x="${462 + list.commonInOct3 * 22}" y="${115 + i * 44}" font-size="15" font-weight="700" font-family="var(--font-mono)" fill="#e11d48">${diff.split('').join(' ')}</text>
            `;
          }).join('')}
          <rect x="58" y="276" width="804" height="48" rx="9" fill="rgba(5,150,105,0.14)" stroke="#059669" stroke-width="2"/>
          <text x="460" y="305" text-anchor="middle" font-size="15" font-weight="800" fill="#059669">共同前缀 = 前 16 位 + 第 3 字节前 ${list.commonInOct3} 位 = /${16 + list.commonInOct3}  →  聚合结果：${list.res}！</text>
        `;
        return;
      }

      const bIp = intToBin32(num);
      const bMask = intToBin32(mask);
      const bNet = intToBin32(net);

      document.getElementById('m12-title').textContent = `当前透视：${intToIp(num)} / ${prefix}（${cls.cls} · 掩码 ${intToIp(mask)}）`;

      function draw32Row(label, binStr, y, isMask) {
        let cells = `<text x="36" y="${y + 18}" font-size="12" font-weight="700" class="svg-label">${label}</text>`;
        for (let i = 0; i < 32; i++) {
          const gap = Math.floor(i / 8) * 12;
          const x = 148 + i * 22 + gap;
          let fill = 'var(--svg-panel-alt)', stroke = 'var(--svg-stroke)', tc = 'var(--svg-text)';
          if (i < cls.defPre && i < prefix) { fill = 'rgba(5,150,105,0.18)'; stroke = '#059669'; tc = '#059669'; }
          else if (i < prefix) { fill = 'rgba(217,119,6,0.22)'; stroke = '#d97706'; tc = '#d97706'; }
          else { fill = 'rgba(37,99,235,0.18)'; stroke = '#2563eb'; tc = '#2563eb'; }
          if (isMask) tc = binStr[i] === '1' ? '#059669' : '#64748b';
          cells += `<rect x="${x}" y="${y}" width="19" height="25" rx="4" fill="${fill}" stroke="${stroke}"/><text x="${x + 9.5}" y="${y + 17}" text-anchor="middle" font-size="12" font-weight="700" font-family="var(--font-mono)" fill="${tc}">${binStr[i]}</text>`;
        }
        return cells;
      }

      document.getElementById('m12-scene').innerHTML = `
        <!-- 图例 -->
        <text x="148" y="68" font-size="11.5" font-weight="700" fill="#059669">■ 默认网络位 (${Math.min(cls.defPre, prefix)}位)</text>
        <text x="320" y="68" font-size="11.5" font-weight="700" fill="#d97706">■ 借位子网号 (${subBits}位 → 值=${subNum})</text>
        <text x="540" y="68" font-size="11.5" font-weight="700" fill="#2563eb">■ 主机号 (${hostBits}位 → 值=${hostNum})</text>

        ${draw32Row('IP 地址', bIp, 82, false)}
        ${draw32Row('子网掩码 (&)', bMask, 118, true)}
        <line x1="148" y1="152" x2="884" y2="152" stroke="var(--svg-stroke-strong)" stroke-width="1.5"/>
        ${draw32Row('网络地址', bNet, 160, false)}

        <!-- 结论四宫格 -->
        <g transform="translate(36, 206)">
          <rect x="0" y="0" width="204" height="114" rx="10" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="1.6"/>
          <text x="102" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">最小地址 (网络地址)</text>
          <text x="102" y="56" text-anchor="middle" font-size="14.5" font-weight="800" font-family="var(--font-mono)" class="svg-label">${intToIp(net)}</text>
          <text x="102" y="84" text-anchor="middle" font-size="11" class="svg-sub">主机位全置 0</text>
          <text x="102" y="102" text-anchor="middle" font-size="11" class="svg-sub">可用起点: ${intToIp(net + 1)}</text>

          <rect x="216" y="0" width="204" height="114" rx="10" fill="var(--svg-panel-alt)" stroke="#e11d48" stroke-width="1.6"/>
          <text x="318" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#e11d48">最大地址 (广播地址)</text>
          <text x="318" y="56" text-anchor="middle" font-size="14.5" font-weight="800" font-family="var(--font-mono)" class="svg-label">${intToIp(bcast)}</text>
          <text x="318" y="84" text-anchor="middle" font-size="11" class="svg-sub">主机位全置 1</text>
          <text x="318" y="102" text-anchor="middle" font-size="11" class="svg-sub">可用终点: ${intToIp(bcast - 1)}</text>

          <rect x="432" y="0" width="204" height="114" rx="10" fill="var(--svg-panel-alt)" stroke="#d97706" stroke-width="1.6"/>
          <text x="534" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#d97706">子网号 vs 主机号</text>
          <text x="534" y="54" text-anchor="middle" font-size="13.5" font-weight="800" fill="#d97706">子网号 = ${subNum}</text>
          <text x="534" y="80" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563eb">主机号 = ${hostNum}</text>
          <text x="534" y="102" text-anchor="middle" font-size="10.5" class="svg-sub">23-24问主机号 / 19-20问子网号</text>

          <rect x="648" y="0" width="200" height="114" rx="10" fill="var(--svg-panel-alt)" stroke="#4f46e5" stroke-width="1.6"/>
          <text x="748" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#4f46e5">地址块容量规模</text>
          <text x="748" y="54" text-anchor="middle" font-size="14" font-weight="800" class="svg-label">共 ${total.toLocaleString()} 个</text>
          <text x="748" y="78" text-anchor="middle" font-size="12" fill="#4f46e5" font-weight="700">= ${(total / 256).toFixed(total >= 256 ? 0 : 2)} 个 C 类</text>
          <text x="748" y="100" text-anchor="middle" font-size="11" class="svg-sub">可用主机 = ${Math.max(0, total - 2).toLocaleString()}</text>
        </g>
      `;
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 一键导入历年全部 IP/子网/CIDR 真题，手算验证每 1 个比特！</div></div>
      <div class="lab-row">
        <button class="lab-btn active" data-ip="202.120.224.70" data-pre="28">📌 23-24 单6 (主机号=6)</button>
        <button class="lab-btn" data-ip="202.113.224.68" data-pre="28">📌 19-20 单19 (子网号=4)</button>
        <button class="lab-btn" data-ip="140.120.84.24" data-pre="20">📌 23-24 计1 (/20块)</button>
        <button class="lab-btn" data-ip="135.82.86.24" data-pre="20">📌 21-22 综4 (/20块)</button>
        <button class="lab-btn" data-ip="201.12.11.38" data-pre="28">📌 21-22 综4(2)</button>
        <button class="lab-btn" data-agg="2324">🔗 23-24 计3 聚合(/19)</button>
        <button class="lab-btn" data-agg="1920">🔗 19-20 应4 聚合(/22)</button>
      </div>
      <div class="lab-row">
        <div class="lab-control"><label>自定义 IP：</label><input type="text" id="m12-ip" value="202.120.224.70" style="width:136px"/></div>
        <div class="lab-control"><label>前缀 /N：</label><input type="range" id="m12-pre" min="8" max="30" value="28"/><strong id="m12-pre-v" class="mono">/28</strong></div>
      </div>
    `;

    const steps = [
      { short: '主机号vs子网号', caption: '<strong>第 1 步（双胞胎真题秒杀：主机号 vs 子网号！）</strong>：看橙色和蓝色块！<code>202.120.224.70/28</code> 末字节 70 = <code>0100 0110</code>，低 4 位蓝块 = <strong>主机号 6</strong>（23-24 单6）；点下方 19-20 按钮，高 4 位橙块 = <strong>子网号 4</strong>！' },
      { short: '网络与广播', caption: '<strong>第 2 步（按位与得网络地址，主机位全 1 得广播地址）</strong>：IP 和掩码做按位与（&amp;）立刻把蓝色主机位全清 0 → 网络地址；把蓝色主机位全填 1 → 广播地址！' },
      { short: 'CIDR块/20', caption: '<strong>第 3 步（23-24 计1 &amp; 21-22 综4：/20 地址块全细节）</strong>：<code>/20</code> 还剩 <code>32-20=12</code> 位主机位 → 地址总数 = 2¹² = <strong>4096 个</strong> = 4096 ÷ 256 = <strong>16 个 C 类地址</strong>！' },
      { short: 'CIDR聚合★', caption: '<strong>第 4 步（★CIDR 路由聚合：缩小路由表神器！）</strong>：把连续相邻的多个小网段展开成二进制，找到<strong>最长的相同前缀位数</strong>，后面全置 0 即可合并成 1 条大路由！' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        if (idx === 2) { ipStr = '140.120.84.24'; prefix = 20; document.getElementById('m12-ip').value = ipStr; document.getElementById('m12-pre').value = 20; document.getElementById('m12-pre-v').textContent = '/20'; }
        drawSubnetSVG(idx);
      }
    });

    labEl.querySelectorAll('[data-ip]').forEach(b => {
      b.onclick = () => {
        ipStr = b.dataset.ip; prefix = Number(b.dataset.pre);
        document.getElementById('m12-ip').value = ipStr;
        document.getElementById('m12-pre').value = prefix;
        document.getElementById('m12-pre-v').textContent = '/' + prefix;
        labEl.querySelectorAll('.lab-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        ctrl.go(prefix === 20 ? 2 : 0);
        drawSubnetSVG(ctrl.current);
      };
    });
    labEl.querySelectorAll('[data-agg]').forEach(b => {
      b.onclick = () => {
        aggPreset = b.dataset.agg;
        labEl.querySelectorAll('.lab-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        ctrl.go(3, true);
      };
    });
    document.getElementById('m12-ip').oninput = (e) => { if (ipToInt(e.target.value) !== null) { ipStr = e.target.value; drawSubnetSVG(Math.min(ctrl.current, 2)); } };
    document.getElementById('m12-pre').oninput = (e) => { prefix = Number(e.target.value); document.getElementById('m12-pre-v').textContent = '/' + prefix; drawSubnetSVG(Math.min(ctrl.current, 2)); };

    return ctrl;
  };

  // =========================================================================
  // M13: IPv4 首部十六进制解剖台 (21-22 综合5) & 分片重组模拟器
  // =========================================================================
  CN.renderers.M13 = function (stageEl, labEl) {
    const hex20 = ['45','00','00','30','52','52','40','00','80','06','2C','23','C0','A8','01','01','D8','03','E2','15'];
    const fields = [
      { id: 'ver',  bytes: [0],          x: 34,  y: 52,  w: 106, h: 42, c: '#7c3aed', lbl: '版本(4b)=4',    desc: '字节1高4位 0x4 → IPv4 协议' },
      { id: 'ihl',  bytes: [0],          x: 144, y: 52,  w: 106, h: 42, c: '#2563eb', lbl: '首部长度=20B',  desc: '字节1低4位 0x5 → 单位4字节 → 5 × 4 = 20 字节！' },
      { id: 'tos',  bytes: [1],          x: 254, y: 52,  w: 196, h: 42, c: '#64748b', lbl: '服务类型 TOS=00', desc: '字节2: 区分服务字段 0x00' },
      { id: 'tlen', bytes: [2, 3],       x: 454, y: 52,  w: 430, h: 42, c: '#059669', lbl: '16位总长度 = 0x0030 = 48 字节', desc: '字节3~4: 0x0030 = 3×16 = 48 字节（20B首部 + 28B数据）' },
      { id: 'iden', bytes: [4, 5],       x: 34,  y: 100, w: 416, h: 42, c: '#475569', lbl: '16位标识 = 0x5252（同包分片同号）', desc: '字节5~6: 同一数据报切出的所有分片携带相同标识号' },
      { id: 'flg',  bytes: [6],          x: 454, y: 100, w: 122, h: 42, c: '#e11d48', lbl: '标志 DF=1',     desc: '字节7: 0x40 = 01000000₂ → 中间位 DF=1（不允许分片！未分片！）' },
      { id: 'off',  bytes: [6, 7],       x: 580, y: 100, w: 304, h: 42, c: '#d97706', lbl: '13位片偏移 = 0（单位 8 字节）', desc: '字节7低5位+字节8: 0 → 片偏移为 0' },
      { id: 'ttl',  bytes: [8],          x: 34,  y: 148, w: 216, h: 42, c: '#0d9488', lbl: '生存时间 TTL=0x80(128)', desc: '字节9: 每过一台路由器减 1，减到 0 丢弃并回 ICMP 超时' },
      { id: 'pro',  bytes: [9],          x: 254, y: 148, w: 196, h: 42, c: '#7c3aed', lbl: '协议 = 0x06 (TCP)', desc: '字节10: 6=TCP, 17=UDP, 1=ICMP（决定上层交给谁）' },
      { id: 'chk',  bytes: [10, 11],     x: 454, y: 148, w: 430, h: 42, c: '#64748b', lbl: '16位首部校验和 = 0x2C23（仅校验首部）', desc: '字节11~12: 每跳 TTL 改变都重算首部校验和' },
      { id: 'sip',  bytes: [12,13,14,15],x: 34,  y: 196, w: 850, h: 42, c: '#2563eb', lbl: '32位源 IP 地址：C0.A8.01.01  =  192.168.1.1', desc: '字节13~16: C0(192) . A8(168) . 01(1) . 01(1)' },
      { id: 'dip',  bytes: [16,17,18,19],x: 34,  y: 244, w: 850, h: 42, c: '#059669', lbl: '32位目的 IP 地址：D8.03.E2.15  =  216.3.226.21 （⚠️ 0x15=21！）', desc: '字节17~20: D8(216) . 03(3) . E2(226) . 15(21) —— 避开原卷手写误算为15的坑！' }
    ];

    let totalSize = 3820, mtu = 1500;
    let activeFieldId = 'sip';

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 355" aria-label="IPv4首部解剖与分片模拟">
        ${CN.svgDefs('m13')}
        <rect x="20" y="14" width="880" height="328" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m13-title" x="460" y="38" text-anchor="middle" font-size="14.5" font-weight="800" fill="#059669">★ IPv4 20 字节固定首部（21-22 综合第 5 题真实抓包数据）</text>
        <g id="m13-scene"></g>
      </svg>
    `;

    function drawHeader(hiId) {
      activeFieldId = hiId;
      document.getElementById('m13-title').textContent = '★ IPv4 20 字节固定首部解剖台（点击字段或下方十六进制字节同步高亮！）';
      const cur = fields.find(f => f.id === hiId) || fields[0];
      document.getElementById('m13-scene').innerHTML = `
        ${fields.map(f => {
          const isHi = f.id === hiId;
          return `
            <g class="m13-f" data-fid="${f.id}" style="cursor:pointer">
              <rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="7" fill="${isHi ? f.c : 'var(--svg-panel-alt)'}" stroke="${f.c}" stroke-width="${isHi ? 2.8 : 1.5}" class="anim-box"/>
              <text x="${f.x + f.w / 2}" y="${f.y + 26}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${isHi ? '#fff' : 'var(--svg-text)'}">${f.lbl}</text>
            </g>
          `;
        }).join('')}
        <rect x="34" y="296" width="850" height="36" rx="8" fill="rgba(79,70,229,0.1)" stroke="#4f46e5"/>
        <text x="459" y="319" text-anchor="middle" font-size="13" font-weight="700" fill="#4f46e5">🔍 字段解析：${cur.desc}</text>
      `;
      stageEl.querySelectorAll('.m13-f').forEach(g => {
        g.onclick = () => { drawHeader(g.dataset.fid); highlightHexCells(g.dataset.fid); };
      });
    }

    function drawFragmentation() {
      const payload = totalSize - 20;
      const maxData = Math.floor((mtu - 20) / 8) * 8; // 必为 8 的整数倍！
      const frags = [];
      let offsetBytes = 0;
      while (offsetBytes < payload) {
        const len = Math.min(maxData, payload - offsetBytes);
        const mf = (offsetBytes + len < payload) ? 1 : 0;
        frags.push({ idx: frags.length + 1, dataLen: len, totalLen: len + 20, mf, offsetUnit: offsetBytes / 8 });
        offsetBytes += len;
      }

      document.getElementById('m13-title').textContent = `IP 数据报分片重组演示：原报总长 ${totalSize}B（数据 ${payload}B）过 MTU=${mtu}B 链路 → 切成 ${frags.length} 片！`;
      const showFrags = frags.slice(0, 4);
      document.getElementById('m13-scene').innerHTML = `
        <rect x="44" y="58" width="832" height="44" rx="9" fill="rgba(79,70,229,0.12)" stroke="#4f46e5" stroke-width="1.8"/>
        <text x="460" y="85" text-anchor="middle" font-size="13" font-weight="700" fill="#4f46e5">原始大包：20B 首部 + ${payload}B 数据 = ${totalSize}B  |  每片最大数据 = ⌊(${mtu}-20)/8⌋×8 = ${maxData} 字节（必是 8 的倍数！）</text>

        <g id="m13-frags-grp">
          ${showFrags.map((fr, i) => `
            <rect x="44" y="${116 + i * 48}" width="832" height="40" rx="8" fill="var(--svg-panel-alt)" stroke="${fr.mf ? '#d97706' : '#059669'}" stroke-width="2"/>
            <rect x="48" y="${120 + i * 48}" width="92" height="32" rx="6" fill="#2563eb"/>
            <text x="94" y="${140 + i * 48}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">分片 #${fr.idx}</text>
            <text x="156" y="${140 + i * 48}" font-size="12.5" font-weight="700" class="svg-label">总长=${fr.totalLen}B (数据 ${fr.dataLen}B)  |  标识=12345  |  DF=0  |  <tspan fill="${fr.mf ? '#d97706' : '#059669'}">MF=${fr.mf} (${fr.mf ? '后面还有' : '最后一片'})</tspan>  |  <tspan fill="#4f46e5">片偏移=${fr.offsetUnit} (×8B=${fr.offsetUnit * 8})</tspan></text>
          `).join('')}
        </g>

        <text x="460" y="328" text-anchor="middle" font-size="12.5" font-weight="700" fill="#059669">✅ 考场结论：分片可在沿途任意路由器发生，但【重组只在最终目的主机】完成！</text>
      `;
      CN.animateMove(document.getElementById('m13-frags-grp'), -30, 0, 0, 0, 1050);
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 21-22 综合5 十六进制 20 字节抓包点击表（点任意格子点亮上方首部！）</div></div>
      <div class="hex-grid" id="m13-hex-grid">
        ${hex20.map((h, i) => `<div class="hex-cell" data-b="${i}"><div class="hc-idx">字节${i + 1}</div><div class="hc-val">${h}</div></div>`).join('')}
      </div>
      <div class="lab-row" style="margin-top:12px;">
        <div class="lab-control"><label>分片模拟 · 原包总长：</label><input type="range" id="m13-tot" min="1600" max="4200" step="100" value="3820"/><strong id="m13-tot-v" class="mono">3820 B</strong></div>
        <div class="lab-control"><label>链路 MTU：</label><input type="range" id="m13-mtu" min="600" max="1500" step="100" value="1500"/><strong id="m13-mtu-v" class="mono">1500 B</strong></div>
      </div>
    `;

    function highlightHexCells(fid) {
      const f = fields.find(x => x.id === fid);
      labEl.querySelectorAll('.hex-cell').forEach(c => {
        c.classList.toggle('active', f ? f.bytes.includes(Number(c.dataset.b)) : false);
      });
    }

    labEl.querySelectorAll('.hex-cell').forEach(cell => {
      cell.onclick = () => {
        const b = Number(cell.dataset.b);
        const f = fields.find(x => x.bytes.includes(b));
        if (f) { drawHeader(f.id); highlightHexCells(f.id); }
      };
    });

    const steps = [
      { short: '头长与总长', caption: '<strong>第 1 步（看字节 1 与字节 3~4）</strong>：字节 1 为 <code>0x45</code> → IPv4，首部长度 = 5 × 4B = <strong>20 字节</strong>；字节 3~4 为 <code>0x0030</code> → 总长度 = <strong>48 字节</strong>！' },
      { short: 'DF标志位', caption: '<strong>第 2 步（看字节 7：判断是否分片！）</strong>：第 7 字节为 <code>0x40</code> = 二进制 <code>01000000</code>，第 2 位 <strong>DF = 1</strong>（Don\'t Fragment），说明该分组<strong>没有分片</strong>！' },
      { short: '源/目IP★', caption: '<strong>第 3 步（看字节 13~20：还原源目 IP，避开 0x15 陷阱！）</strong>：源 IP <code>C0 A8 01 01</code> = <strong>192.168.1.1</strong>；目的 IP <code>D8 03 E2 15</code> = <strong>216.3.226.21</strong>（切记 0x15 = 21，不是 15！）' },
      { short: '分片与重组', caption: '<strong>第 4 步（IP 分片实验室：拖动下方总长与 MTU 滑块！）</strong>：当数据包超过下层 MTU=1500B 时，路由器按 <strong>8 字节整数倍</strong>切分数据，贴上相同标识、MF 标志和片偏移，送达最终主机再重组！' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        if (idx === 0) { drawHeader('tlen'); highlightHexCells('tlen'); }
        else if (idx === 1) { drawHeader('flg'); highlightHexCells('flg'); }
        else if (idx === 2) { drawHeader('dip'); highlightHexCells('dip'); }
        else drawFragmentation();
      }
    });

    document.getElementById('m13-tot').oninput = (e) => { totalSize = Number(e.target.value); document.getElementById('m13-tot-v').textContent = totalSize + ' B'; ctrl.go(3); };
    document.getElementById('m13-mtu').oninput = (e) => { mtu = Number(e.target.value); document.getElementById('m13-mtu-v').textContent = mtu + ' B'; ctrl.go(3); };
    return ctrl;
  };

  // =========================================================================
  // M14: 路由器查表转发 —— 还原 23-24 分析论述 2 (R1-R2 完整拓扑与路由表)
  // =========================================================================
  CN.renderers.M14 = function (stageEl, labEl) {
    const routes = [
      { idx: 0, net: '192.168.1.0',   mask: '255.255.255.128', next: '直接交付',       iface: 'IF1', desc: '局域网 1 (/25)' },
      { idx: 1, net: '192.168.1.128', mask: '255.255.255.128', next: '直接交付',       iface: 'IF2', desc: '局域网 2 (/25)' },
      { idx: 2, net: '192.168.3.11',  mask: '255.255.255.255', next: '192.168.2.253', iface: 'IF0', desc: 'DNS 主机路由 (/32)' },
      { idx: 3, net: '0.0.0.0',       mask: '0.0.0.0',         next: '192.168.2.253', iface: 'IF0', desc: '因特网默认路由 (/0)' }
    ];

    const targets = [
      { ip: '192.168.1.50',  hit: 0, path: [[536, 108], [626, 82]],  label: '发往 LAN1 (直连 IF1)',  macNote: '目的IP不变；重封 LAN1 目标主机 MAC' },
      { ip: '192.168.1.200', hit: 1, path: [[536, 128], [626, 152]], label: '发往 LAN2 (直连 IF2)',  macNote: '目的IP不变；重封 LAN2 目标主机 MAC' },
      { ip: '192.168.3.11',  hit: 2, path: [[536, 118], [406, 118], [276, 162]], label: '发往 DNS (主机路由/32)', macNote: '命中 /32 最高优先级！发向 R1(IF0) 再转 DNS' },
      { ip: '8.8.8.8',       hit: 3, path: [[536, 118], [406, 118], [198, 92]],  label: '发往外网 (默认路由/0)',  macNote: '前 3 行均不匹配 → 走 0.0.0.0 兜底经 R1 出因特网！' }
    ];

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 390" aria-label="23-24压轴拓扑R1-R2路由表查表转发">
        ${CN.svgDefs('m14')}
        <!-- 上半区：原汁原味还原 23-24 试卷第 5 页拓扑图 -->
        <rect x="20" y="12" width="880" height="210" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>

        <!-- 因特网云 -->
        <ellipse cx="105" cy="82" rx="64" ry="34" fill="rgba(79,70,229,0.12)" stroke="#4f46e5" stroke-width="2"/>
        <text x="105" y="87" text-anchor="middle" font-size="13.5" font-weight="800" fill="#4f46e5">因特网</text>

        <!-- 连线 -->
        <line x1="168" y1="86" x2="236" y2="112" stroke="var(--svg-wire)" stroke-width="3"/>
        <line x1="316" y1="118" x2="496" y2="118" stroke="var(--svg-wire)" stroke-width="3.5"/>
        <line x1="276" y1="146" x2="276" y2="180" stroke="var(--svg-wire)" stroke-width="3"/>
        <line x1="576" y1="108" x2="686" y2="72" stroke="var(--svg-wire)" stroke-width="3"/>
        <line x1="576" y1="128" x2="686" y2="162" stroke="var(--svg-wire)" stroke-width="3"/>

        <!-- 路由器 R1 -->
        <rect x="236" y="92" width="80" height="54" rx="10" fill="#059669"/>
        <text x="276" y="116" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">R1</text>
        <text x="276" y="135" text-anchor="middle" font-size="10.5" fill="#d1fae5">路由器</text>
        <text x="324" y="102" font-size="10.5" font-family="var(--font-mono)" class="svg-sub">IF0: .2.253</text>
        <text x="228" y="140" text-anchor="end" font-size="10" font-family="var(--font-mono)" class="svg-sub">IF2: 131.22.120.1</text>

        <!-- DNS 服务器 -->
        <rect x="197" y="176" width="158" height="36" rx="8" fill="var(--svg-panel-alt)" stroke="#7c3aed" stroke-width="1.8"/>
        <text x="276" y="199" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7c3aed">DNS: 192.168.3.11</text>

        <!-- 路由器 R2（主角） -->
        <rect x="496" y="92" width="80" height="54" rx="10" fill="#2563eb" class="pulse-highlight"/>
        <text x="536" y="116" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">R2 ★</text>
        <text x="536" y="135" text-anchor="middle" font-size="10.5" fill="#dbeafe">查本机路由表</text>
        <text x="488" y="142" text-anchor="end" font-size="10.5" font-family="var(--font-mono)" class="svg-sub">IF0: .2.254</text>

        <!-- LAN1 & LAN2 -->
        <rect x="686" y="42" width="194" height="58" rx="10" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="1.8"/>
        <text x="783" y="66" text-anchor="middle" font-size="12.5" font-weight="700" fill="#059669">局域网 1 (经 IF1)</text>
        <text x="783" y="86" text-anchor="middle" font-size="11" font-family="var(--font-mono)" class="svg-sub">192.168.1.0/25 (.1~.126)</text>

        <rect x="686" y="134" width="194" height="58" rx="10" fill="var(--svg-panel-alt)" stroke="#d97706" stroke-width="1.8"/>
        <text x="783" y="158" text-anchor="middle" font-size="12.5" font-weight="700" fill="#d97706">局域网 2 (经 IF2)</text>
        <text x="783" y="178" text-anchor="middle" font-size="11" font-family="var(--font-mono)" class="svg-sub">192.168.1.128/25 (.129~.254)</text>

        <!-- 下半区：R2 完整路由表（4 行，动态点亮命中行） -->
        <g transform="translate(20, 232)">
          <rect x="0" y="0" width="880" height="148" rx="11" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
          <rect x="0" y="0" width="880" height="30" rx="11" fill="#1e293b"/>
          <text x="110" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">目的网络地址</text>
          <text x="300" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">子网掩码</text>
          <text x="485" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">下一跳 IP 地址</text>
          <text x="625" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">接口</text>
          <text x="775" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">路由类型说明</text>

          ${routes.map((r, i) => `
            <g id="m14-row-${i}">
              <rect x="4" y="${34 + i * 27}" width="872" height="24" rx="5" fill="var(--svg-panel-alt)" class="anim-box"/>
              <text x="110" y="${50 + i * 27}" text-anchor="middle" font-size="12" font-family="var(--font-mono)" class="svg-label">${r.net}</text>
              <text x="300" y="${50 + i * 27}" text-anchor="middle" font-size="12" font-family="var(--font-mono)" class="svg-label">${r.mask}</text>
              <text x="485" y="${50 + i * 27}" text-anchor="middle" font-size="12" font-family="var(--font-mono)" class="svg-label">${r.next}</text>
              <text x="625" y="${50 + i * 27}" text-anchor="middle" font-size="12" font-weight="700" class="svg-label">${r.iface}</text>
              <text x="775" y="${50 + i * 27}" text-anchor="middle" font-size="11.5" class="svg-sub">${r.desc}</text>
            </g>
          `).join('')}
        </g>

        <!-- 移动数据包 -->
        <g id="m14-pkt" style="opacity:0">
          <rect x="-52" y="-13" width="104" height="26" rx="13" fill="#e11d48" stroke="#fff" stroke-width="2"/>
          <text id="m14-pkt-t" x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">IP包</text>
        </g>
      </svg>
    `;

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 动手给 R2 发一个目的 IP，看它如何按位与命中路由表！</div></div>
      <div class="lab-row">
        ${targets.map((t, i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-ti="${i}">📦 目的 ${t.ip} (${t.label})</button>`).join('')}
      </div>
      <div class="lab-output" id="m14-out">点击上方任意目的 IP，观察路由表哪一行亮起，以及“源/目 IP 不变，MAC 每跳改写”的转发过程！</div>
    `;

    const steps = targets.map((t, i) => ({
      short: ['直连LAN1', '直连LAN2', 'DNS主机路由', '默认路由'][i],
      caption: `<strong>第 ${i + 1} 步（目的 IP = ${t.ip}）</strong>：R2 用表中各行子网掩码与 <code>${t.ip}</code> 按位与 → 命中第 ${t.hit + 1} 行【${routes[t.hit].desc}】→ 从 <strong>${routes[t.hit].iface}</strong> 发出（${routes[t.hit].next}）！${t.macNote}`
    }));

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        const t = targets[idx];
        routes.forEach((_, i) => {
          const rect = document.querySelector(`#m14-row-${i} rect`);
          rect.setAttribute('fill', i === t.hit ? 'rgba(5,150,105,0.25)' : 'var(--svg-panel-alt)');
          rect.setAttribute('stroke', i === t.hit ? '#059669' : 'none');
          rect.setAttribute('stroke-width', i === t.hit ? '2' : '0');
        });
        labEl.querySelectorAll('[data-ti]').forEach((b, i) => b.classList.toggle('active', i === idx));
        document.getElementById('m14-out').innerHTML = `✅ <strong>匹配成功：</strong>目的 IP <code>${t.ip}</code> &amp; 掩码 <code>${routes[t.hit].mask}</code> = <code>${routes[t.hit].net}</code> → 下一跳：<b>${routes[t.hit].next}</b>，出口：<b>${routes[t.hit].iface}</b>。（${t.macNote}）`;

        const pkt = document.getElementById('m14-pkt');
        document.getElementById('m14-pkt-t').textContent = t.ip;
        const p = t.path;
        CN.animateMove(pkt, p[0][0], p[0][1], p[1][0], p[1][1], 950);
        if (p.length > 2) {
          setTimeout(() => CN.animateMove(pkt, p[1][0], p[1][1], p[2][0], p[2][1], 900), 1000);
        }
      }
    });

    labEl.querySelectorAll('[data-ti]').forEach(b => {
      b.onclick = () => ctrl.go(Number(b.dataset.ti), true);
    });
    return ctrl;
  };

  // =========================================================================
  // M15: RIP (1~16跳滑块) vs OSPF (链路状态) & ICMP (ping/tracert) / DHCP
  // =========================================================================
  CN.renderers.M15 = function (stageEl, labEl) {
    let ripHops = 14;

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 355" aria-label="RIP、OSPF、ICMP与DHCP动画">
        ${CN.svgDefs('m15')}
        <rect x="20" y="14" width="880" height="328" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m15-title" x="460" y="42" text-anchor="middle" font-size="14.5" font-weight="800" fill="#059669">路由选择协议与网络控制协议</text>
        <g id="m15-scene"></g>
      </svg>
    `;

    function drawRIP() {
      const dead = ripHops >= 16;
      document.getElementById('m15-title').textContent = '★ RIP 距离矢量协议（只按【跳数】算距离，最大 15 跳，16 跳 = ∞ 不可达！）';
      document.getElementById('m15-scene').innerHTML = `
        <!-- 跳数刻度条 1 ~ 16 -->
        <text x="58" y="84" font-size="13" font-weight="700" class="svg-label">拖动下方滑块感受 RIP 跳数极限（当前路径距离 = <tspan fill="${dead ? '#ef4444' : '#059669'}" font-size="16">${ripHops} 跳</tspan>）：</text>
        ${Array.from({ length: 16 }, (_, i) => {
          const n = i + 1;
          const active = n <= ripHops;
          const is16 = n === 16;
          const x = 58 + i * 50;
          const fill = is16 && dead ? '#ef4444' : (active ? '#059669' : 'var(--svg-panel-alt)');
          return `
            <rect x="${x}" y="102" width="42" height="44" rx="7" fill="${fill}" stroke="${is16 ? '#ef4444' : '#059669'}" stroke-width="1.6"/>
            <text x="${x + 21}" y="129" text-anchor="middle" font-size="13" font-weight="800" fill="${active ? '#fff' : 'var(--svg-text)'}">${n}</text>
          `;
        }).join('')}

        <rect x="58" y="168" width="804" height="58" rx="10" fill="${dead ? 'rgba(239,68,68,0.13)' : 'rgba(5,150,105,0.12)'}" stroke="${dead ? '#ef4444' : '#059669'}" stroke-width="2"/>
        <text x="460" y="202" text-anchor="middle" font-size="15" font-weight="800" fill="${dead ? '#ef4444' : '#059669'}">
          ${dead ? '🚫 达到 16 跳！RIP 判定目的网络【不可达 (∞)】！（RIP 只适合小型网络）' : `✅ 当前 ${ripHops} 跳 ≤ 15 跳，目的网络可达！每 30 秒仅和隔壁邻居交换完整路由表！`}
        </text>

        <!-- RIP 路由表更新三步口诀 -->
        <rect x="58" y="244" width="804" height="76" rx="10" fill="var(--svg-panel-alt)" stroke="#4f46e5"/>
        <text x="460" y="270" text-anchor="middle" font-size="13" font-weight="700" fill="#4f46e5">★ RIP 收到邻居 X 发来路由表后的更新算法（三步必考）：</text>
        <text x="460" y="298" text-anchor="middle" font-size="12.5" class="svg-label">① 先把邻居表里所有距离 +1、下一跳全改成 X → ② 原表没有的直接加 → ③ 同下一跳强制更新；不同下一跳谁更短选谁！</text>
      `;
    }

    function drawOSPF() {
      document.getElementById('m15-title').textContent = '★ OSPF 链路状态协议（全网泛洪路况 + Dijkstra 算最短路，按带宽代价！）';
      document.getElementById('m15-scene').innerHTML = `
        <!-- 四台路由器菱形拓扑 -->
        <line x1="200" y1="180" x2="460" y2="92" stroke="#059669" stroke-width="4"/>
        <line x1="460" y1="92" x2="720" y2="180" stroke="#059669" stroke-width="4"/>
        <line x1="200" y1="180" x2="720" y2="180" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6 5"/>
        <line x1="200" y1="180" x2="460" y2="262" stroke="#94a3b8" stroke-width="2"/>
        <line x1="460" y1="262" x2="720" y2="180" stroke="#94a3b8" stroke-width="2"/>

        <text x="315" y="122" font-size="12" font-weight="700" fill="#059669">1Gbps (代价=1)</text>
        <text x="605" y="122" font-size="12" font-weight="700" fill="#059669">1Gbps (代价=1)</text>
        <text x="460" y="172" text-anchor="middle" font-size="12" font-weight="700" fill="#e11d48">10Mbps 老慢线 (1跳但代价=100！)</text>

        ${[{t:'R1',x:200,y:180},{t:'R2',x:460,y:92},{t:'R3',x:720,y:180},{t:'R4',x:460,y:262}].map(r => `
          <circle cx="${r.x}" cy="${r.y}" r="26" fill="#2563eb" stroke="#fff" stroke-width="2.5"/>
          <text x="${r.x}" y="${r.y + 5}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#fff">${r.t}</text>
        `).join('')}

        <g id="m15-ospf-dot"><circle cx="0" cy="0" r="10" fill="#059669" stroke="#fff" stroke-width="2"/></g>
        <text x="460" y="318" text-anchor="middle" font-size="12.5" font-weight="700" fill="#059669">💡 RIP 只看跳数会傻傻选中间 1 跳慢线；OSPF 用 Dijkstra 算出上面两跳总代价=2 远胜 100，精准选高速路！</text>
      `;
      CN.animateMove(document.getElementById('m15-ospf-dot'), 200, 180, 460, 92, 850);
      setTimeout(() => {
        const d = document.getElementById('m15-ospf-dot');
        if (d) CN.animateMove(d, 460, 92, 720, 180, 850);
      }, 900);
    }

    function drawICMP() {
      document.getElementById('m15-title').textContent = 'ICMP 网际控制报文协议：差错报告 + 询问报文（ping 与 tracert 原理）';
      document.getElementById('m15-scene').innerHTML = `
        <rect x="44" y="76" width="120" height="58" rx="9" fill="#2563eb"/><text x="104" y="110" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">本机</text>
        <rect x="304" y="76" width="110" height="58" rx="9" fill="#d97706"/><text x="359" y="110" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">路由器 R1</text>
        <rect x="546" y="76" width="110" height="58" rx="9" fill="#d97706"/><text x="601" y="110" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">路由器 R2</text>
        <rect x="756" y="76" width="120" height="58" rx="9" fill="#059669"/><text x="816" y="110" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">目标主机</text>

        <line x1="164" y1="105" x2="756" y2="105" stroke="var(--svg-wire)" stroke-width="3"/>
        <g id="m15-ping-dot"><rect x="-66" y="-13" width="132" height="26" rx="13" fill="#e11d48"/><text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">ICMP 回送请求 (ping)</text></g>

        <rect x="44" y="170" width="406" height="142" rx="10" fill="var(--svg-panel-alt)" stroke="#2563eb" stroke-width="1.6"/>
        <text x="247" y="196" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563eb">1. ping（ICMP 询问报文）</text>
        <text x="62" y="224" font-size="12" class="svg-label">• 本机发出：【ICMP 回送请求报文】(19-20单9选D!)</text>
        <text x="62" y="248" font-size="12" class="svg-label">• 目标回复：【ICMP 回送应答报文】</text>
        <text x="62" y="274" font-size="12" font-weight="700" fill="#e11d48">⚠️ 牢记纠错：19-20原卷红笔圈错C，正确是D！</text>
        <text x="62" y="296" font-size="11.5" class="svg-sub">• 作用：测连通性、测 RTT、看丢包率</text>

        <rect x="470" y="170" width="406" height="142" rx="10" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="1.6"/>
        <text x="673" y="196" text-anchor="middle" font-size="13.5" font-weight="800" fill="#059669">2. tracert（ICMP 差错报告报文）</text>
        <text x="488" y="224" font-size="12" class="svg-label">• 第1波发 TTL=1 → 到 R1 变 0 → R1 回 ICMP 超时</text>
        <text x="488" y="248" font-size="12" class="svg-label">• 第2波发 TTL=2 → 到 R2 变 0 → R2 回 ICMP 超时</text>
        <text x="488" y="274" font-size="12" class="svg-label">• 第3波发 TTL=3 → 到目标 → 目标回端口不可达</text>
        <text x="488" y="296" font-size="11.5" font-weight="700" fill="#059669">→ 逐跳揪出沿途所有路由器 IP 地址！</text>
      `;
      CN.animateMove(document.getElementById('m15-ping-dot'), 220, 105, 690, 105, 1300);
    }

    function drawDHCP() {
      document.getElementById('m15-title').textContent = 'DHCP 动态主机配置协议（开机自动拿 IP / 掩码 / 网关 / DNS · 基于 UDP 67/68）';
      const steps4 = [
        { y: 102, dir: 1,  t: '① DHCP Discover（广播：谁是房管？求分个 IP！）', c: '#e11d48' },
        { y: 156, dir: -1, t: '② DHCP Offer（提供：192.168.1.88 租给你要吗？）', c: '#d97706' },
        { y: 210, dir: 1,  t: '③ DHCP Request（广播：太好了，我就要 .88！）', c: '#2563eb' },
        { y: 264, dir: -1, t: '④ DHCP ACK（确认：成交！附送掩码+网关+DNS）', c: '#059669' }
      ];
      document.getElementById('m15-scene').innerHTML = `
        <rect x="64" y="76" width="132" height="226" rx="11" fill="var(--svg-panel-alt)" stroke="#2563eb" stroke-width="2"/>
        <text x="130" y="182" text-anchor="middle" font-size="14" font-weight="800" fill="#2563eb">新连入主机</text>
        <text x="130" y="205" text-anchor="middle" font-size="11.5" class="svg-sub">初始 IP: 0.0.0.0</text>
        <text x="130" y="226" text-anchor="middle" font-size="11" class="svg-sub">UDP 68 端口</text>

        <rect x="724" y="76" width="132" height="226" rx="11" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="2"/>
        <text x="790" y="182" text-anchor="middle" font-size="14" font-weight="800" fill="#059669">DHCP 服务器</text>
        <text x="790" y="205" text-anchor="middle" font-size="11.5" class="svg-sub">管理 IP 地址池</text>
        <text x="790" y="226" text-anchor="middle" font-size="11" class="svg-sub">UDP 67 端口</text>

        <g id="m15-dhcp-grp">
          ${steps4.map(s => `
            <line x1="${s.dir === 1 ? 196 : 724}" y1="${s.y}" x2="${s.dir === 1 ? 724 : 196}" y2="${s.y}" stroke="${s.c}" stroke-width="2.6" marker-end="url(#m15-arr)"/>
            <rect x="255" y="${s.y - 24}" width="410" height="22" rx="6" fill="var(--svg-panel)"/>
            <text x="460" y="${s.y - 9}" text-anchor="middle" font-size="12" font-weight="700" fill="${s.c}">${s.t}</text>
          `).join('')}
        </g>
        <text x="460" y="324" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4f46e5">记口诀：DORA 四步曲（Discover → Offer → Request → ACK），实现即插即用！</text>
      `;
      CN.animateMove(document.getElementById('m15-dhcp-grp'), 0, -18, 0, 0, 1100);
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 拖动 RIP 跳数滑块（1 ~ 16 跳），亲眼测试 16 跳不可达阈值！</div></div>
      <div class="lab-row">
        <div class="lab-control"><label>RIP 路径跳数：</label><input type="range" id="m15-hop" min="1" max="16" value="14"/><strong id="m15-hop-v" class="mono">14 跳</strong></div>
        <button class="lab-btn danger" id="m15-hop16">🚫 直接拉到 16 跳</button>
      </div>
    `;

    const steps = [
      { short: 'RIP跳数★', caption: '<strong>第 1 步（★RIP 距离矢量协议 · 23-24 单7）</strong>：RIP 度量标准就是<strong>跳数</strong>！最大有效距离 15 跳，拖下方滑块到 <strong>16 跳</strong>立刻变红不可达！仅和邻居每 30 秒交换完整路由表。' },
      { short: 'OSPF链路状态★', caption: '<strong>第 2 步（★OSPF 链路状态协议）</strong>：OSPF 泛洪链路状态给全自治系统，用 <strong>Dijkstra 算法</strong>按带宽代价算最短路，不再盲目数跳数，收敛极快！' },
      { short: 'ICMP排错', caption: '<strong>第 3 步（ICMP 两类报文：差错报告 + 询问报文）</strong>：ping 发送 <strong>ICMP 请求报文</strong>（19-20 单9 纠错必记！）；tracert 递增 TTL 逼迫沿途路由器回发 ICMP 超时报文来绘出路径！' },
      { short: 'DHCP四步', caption: '<strong>第 4 步（DHCP 即插即用原理）</strong>：新电脑连上 Wi-Fi 没 IP 怎么办？广播喊话走 <strong>D-O-R-A 四步曲</strong>，自动从 DHCP 服务器租到 IP、掩码、默认网关和 DNS！' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        if (idx === 0) drawRIP();
        else if (idx === 1) drawOSPF();
        else if (idx === 2) drawICMP();
        else drawDHCP();
      }
    });

    document.getElementById('m15-hop').oninput = (e) => {
      ripHops = Number(e.target.value);
      document.getElementById('m15-hop-v').textContent = ripHops + ' 跳' + (ripHops >= 16 ? ' (不可达!)' : '');
      ctrl.go(0);
    };
    document.getElementById('m15-hop16').onclick = () => {
      ripHops = 16;
      document.getElementById('m15-hop').value = 16;
      document.getElementById('m15-hop-v').textContent = '16 跳 (不可达!)';
      ctrl.go(0);
    };
    return ctrl;
  };
})();
