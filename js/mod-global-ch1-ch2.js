/* ==========================================================================
   模块渲染器：全局双主线 (M0, M1) + 第一章概述 (M2, M3) + 第二章物理层 (M4, M5, M6)
   ========================================================================== */
(function () {
  const CN = window.CNLab;

  // =========================================================================
  // M0: 空间主线 —— 五层全景总地图（发送主机 ↔ 交换机 ↔ 路由器 ↔ 接收主机）
  // =========================================================================
  CN.renderers.M0 = function (stageEl, labEl) {
    const layers = [
      { id: 'L5', name: 'L5 应用层', pdu: '报文 (HTTP/DNS)', color: '#7c3aed', y: 58, jump: 'M19' },
      { id: 'L4', name: 'L4 传输层', pdu: '报文段 (TCP/UDP)', color: '#2563eb', y: 112, jump: 'M16' },
      { id: 'L3', name: 'L3 网络层', pdu: '分组 / IP数据报', color: '#059669', y: 166, jump: 'M11' },
      { id: 'L2', name: 'L2 数据链路层', pdu: '帧 (MAC + FCS)', color: '#d97706', y: 220, jump: 'M7' },
      { id: 'L1', name: 'L1 物理层', pdu: '比特流 (0101...)', color: '#e11d48', y: 274, jump: 'M4' }
    ];

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 442" aria-label="五层全景总地图">
        ${CN.svgDefs('m0')}
        <!-- 背景设备卡片 -->
        <g>
          <rect x="24" y="18" width="208" height="318" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.5"/>
          <text x="128" y="42" text-anchor="middle" font-size="14" font-weight="700" class="svg-label">发送主机 (实现全部 5 层)</text>

          <rect x="286" y="190" width="144" height="146" rx="12" fill="var(--svg-panel)" stroke="#d97706" stroke-width="1.8"/>
          <text x="358" y="211" text-anchor="middle" font-size="13.5" font-weight="700" fill="#d97706">二层交换机 (L2)</text>

          <rect x="490" y="136" width="144" height="200" rx="12" fill="var(--svg-panel)" stroke="#059669" stroke-width="1.8"/>
          <text x="562" y="157" text-anchor="middle" font-size="13.5" font-weight="700" fill="#059669">中间路由器 (L3)</text>

          <rect x="688" y="18" width="208" height="318" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.5"/>
          <text x="792" y="42" text-anchor="middle" font-size="14" font-weight="700" class="svg-label">接收主机 (实现全部 5 层)</text>
        </g>

        <!-- 上层逻辑通信虚线（仅表示协议对话，不是真实走线！） -->
        <g id="m0-dashed" opacity="0.72">
          <line x1="220" y1="80" x2="700" y2="80" stroke="#7c3aed" stroke-width="2" class="flow-dash"/>
          <rect x="372" y="67" width="176" height="24" rx="12" fill="var(--svg-panel)" stroke="#7c3aed" stroke-width="1.2"/>
          <text x="460" y="83" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7c3aed">L5 逻辑虚线：HTTP 对话</text>

          <line x1="220" y1="134" x2="700" y2="134" stroke="#2563eb" stroke-width="2" class="flow-dash"/>
          <rect x="364" y="121" width="192" height="24" rx="12" fill="var(--svg-panel)" stroke="#2563eb" stroke-width="1.2"/>
          <text x="460" y="137" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2563eb">L4 逻辑虚线：端到端 TCP/UDP</text>
        </g>

        <!-- 发送主机 5 层盒子 -->
        ${layers.map(l => `
          <g class="m0-layer-click" data-jump="${l.jump}" style="cursor:pointer">
            <rect id="m0-s-${l.id}" x="38" y="${l.y}" width="180" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="${l.color}" stroke-width="1.8" class="anim-box"/>
            <text x="50" y="${l.y + 19}" font-size="12.5" font-weight="700" fill="${l.color}">${l.name}</text>
            <text x="50" y="${l.y + 35}" font-size="11" class="svg-sub">${l.pdu}</text>
          </g>
        `).join('')}

        <!-- 交换机 2 层 -->
        <g class="m0-layer-click" data-jump="M10" style="cursor:pointer">
          <rect id="m0-sw-L2" x="300" y="220" width="116" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="#d97706" stroke-width="1.8" class="anim-box"/>
          <text x="358" y="239" text-anchor="middle" font-size="12" font-weight="700" fill="#d97706">L2 查 MAC 表</text>
          <text x="358" y="255" text-anchor="middle" font-size="10.5" class="svg-sub">隔冲突域/不隔广播</text>
          <rect id="m0-sw-L1" x="300" y="274" width="116" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="#e11d48" stroke-width="1.5" class="anim-box"/>
          <text x="358" y="300" text-anchor="middle" font-size="12" font-weight="700" fill="#e11d48">L1 电光转发</text>
        </g>

        <!-- 路由器 3 层 -->
        <g class="m0-layer-click" data-jump="M14" style="cursor:pointer">
          <rect id="m0-rt-L3" x="504" y="166" width="116" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="1.8" class="anim-box"/>
          <text x="562" y="185" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">L3 查 IP 路由表</text>
          <text x="562" y="201" text-anchor="middle" font-size="10.5" class="svg-sub">IP不变·改写MAC</text>
          <rect id="m0-rt-L2" x="504" y="220" width="116" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="#d97706" stroke-width="1.5" class="anim-box"/>
          <text x="562" y="246" text-anchor="middle" font-size="12" font-weight="700" fill="#d97706">L2 重封新帧头</text>
          <rect id="m0-rt-L1" x="504" y="274" width="116" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="#e11d48" stroke-width="1.5" class="anim-box"/>
          <text x="562" y="300" text-anchor="middle" font-size="12" font-weight="700" fill="#e11d48">L1 发往下一跳</text>
        </g>

        <!-- 接收主机 5 层盒子 -->
        ${layers.map(l => `
          <g class="m0-layer-click" data-jump="${l.jump}" style="cursor:pointer">
            <rect id="m0-r-${l.id}" x="702" y="${l.y}" width="180" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="${l.color}" stroke-width="1.8" class="anim-box"/>
            <text x="714" y="${l.y + 19}" font-size="12.5" font-weight="700" fill="${l.color}">${l.name}</text>
            <text x="714" y="${l.y + 35}" font-size="11" class="svg-sub">${l.pdu}</text>
          </g>
        `).join('')}

        <!-- 真实物理网线（实线） -->
        <g stroke="var(--svg-wire)" stroke-width="3.5" fill="none">
          <line x1="218" y1="296" x2="300" y2="296"/>
          <line x1="416" y1="296" x2="504" y2="296"/>
          <line x1="620" y1="296" x2="702" y2="296"/>
        </g>
        <text x="460" y="356" text-anchor="middle" font-size="12" font-weight="700" fill="#e11d48">━━━ 真实物理通信路径：无论高层如何逻辑对话，数据包必须先下到 L1 走网线！ ━━━</text>

        <!-- 底部“快递套娃”封装结构可视化条 -->
        <g id="m0-nest-bar" transform="translate(38, 370)">
          <rect x="0" y="0" width="844" height="58" rx="10" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
          <text x="14" y="21" font-size="12" font-weight="700" class="svg-label">当前数据包“快递套娃”结构：</text>
          <g id="m0-nest-pieces" transform="translate(14, 28)"></g>
        </g>

        <!-- 移动中的数据包胶囊 -->
        <g id="m0-pkt" style="opacity:0">
          <rect x="-38" y="-15" width="76" height="30" rx="15" fill="#4f46e5" stroke="#fff" stroke-width="2"/>
          <text id="m0-pkt-txt" x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">DATA</text>
        </g>
      </svg>
    `;

    // 点击任意层直达模块
    stageEl.querySelectorAll('.m0-layer-click').forEach(g => {
      g.onclick = () => CN.navigate(g.dataset.jump);
    });

    // 轻量动手交互：点击设备查看“实现层级 + 隔离域 + 真题速查”
    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header">
        <div class="lab-title">🧪 动手点选网络设备：秒懂 23-24 简答第 1 题（各设备实现哪几层？）</div>
        <div class="lab-row" style="margin:0">
          <button class="lab-btn active" data-dev="hub">集线器 / 中继器 (L1)</button>
          <button class="lab-btn" data-dev="sw">二层交换机 / 网桥 (L2)</button>
          <button class="lab-btn" data-dev="rt">路由器 (L3)</button>
          <button class="lab-btn" data-dev="host">端系统主机 (L5)</button>
        </div>
      </div>
      <div class="lab-output" id="m0-dev-info"></div>
    `;

    const devMap = {
      hub:  '<strong>集线器 (Hub) / 中继器</strong>：仅实现 <b>L1 物理层</b>。只管无脑放大电信号并广播给所有接口。❌ 既不隔离冲突域，也不隔离广播域。',
      sw:   '<strong>以太网交换机 / 网桥</strong>：实现 <b>L1 物理层 + L2 数据链路层</b>。拆到帧头查目的 MAC 地址精准转发。✅ 隔离冲突域，❌ 不隔离广播域（除非划 VLAN）。',
      rt:   '<strong>路由器 (Router)</strong>：实现 <b>L1 物理层 + L2 数据链路层 + L3 网络层</b>。拆到 IP 首部查路由表，改写 MAC 地址后转发。✅ 同时隔离冲突域和广播域！',
      host: '<strong>端系统主机 (PC/手机/服务器)</strong>：实现全部 <b>5 层（L1 ~ L5）</b>。L4 传输层和 L5 应用层只在两端主机存在，这就是著名的“端到端思想”！'
    };
    const devBox = document.getElementById('m0-dev-info');
    devBox.innerHTML = devMap.hub;
    labEl.querySelectorAll('[data-dev]').forEach(btn => {
      btn.onclick = () => {
        labEl.querySelectorAll('[data-dev]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        devBox.innerHTML = devMap[btn.dataset.dev];
      };
    });

    function renderNest(level) {
      const pieces = [];
      if (level >= 4) pieces.push({ w: 120, c: '#d97706', t: '帧头 (源/目MAC)' });
      if (level >= 3) pieces.push({ w: 125, c: '#059669', t: 'IP首部 (源/目IP)' });
      if (level >= 2) pieces.push({ w: 135, c: '#2563eb', t: 'TCP首部 (端口号)' });
      if (level >= 1) pieces.push({ w: 190, c: '#7c3aed', t: '应用层报文 (HTTP GET)' });
      if (level >= 4) pieces.push({ w: 96,  c: '#d97706', t: '帧尾 FCS' });
      let x = 0;
      document.getElementById('m0-nest-pieces').innerHTML = pieces.map(p => {
        const html = `<rect x="${x}" y="0" width="${p.w}" height="24" rx="5" fill="${p.c}"/><text x="${x + p.w / 2}" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${p.t}</text>`;
        x += p.w + 4;
        return html;
      }).join('');
    }

    function clearGlow() {
      stageEl.querySelectorAll('.pulse-highlight').forEach(el => el.classList.remove('pulse-highlight'));
    }

    const steps = [
      {
        short: 'L5写信',
        caption: '<strong>第 1 步（L5 应用层产生报文）</strong>：浏览器在发送主机最顶层写好一封 HTTP 请求信件。注意上方紫色虚线只是“逻辑上感觉直接发给对面服务器”，实际信件必须先逐层往下装纸箱！',
        from: [262, 80], to: [262, 80], label: 'HTTP', nest: 1, glow: ['m0-s-L5']
      },
      {
        short: 'L4~L2封装',
        caption: '<strong>第 2 步（逐层套娃封装：L5→L4→L3→L2）</strong>：4 楼贴 TCP 端口号变【报文段】→ 3 楼贴源/目的 IP 变【IP 分组】→ 2 楼套上源/目的 MAC 帧头与 CRC 帧尾变【以太网帧】！',
        from: [262, 80], to: [262, 242], label: '以太网帧', nest: 4, glow: ['m0-s-L4', 'm0-s-L3', 'm0-s-L2']
      },
      {
        short: '经交换机(L2)',
        caption: '<strong>第 3 步（L1 上网线 → 经二层交换机）</strong>：帧在 L1 变成 0/1 电信号顺着实线网线冲进交换机！交换机只实现到 <strong>L2</strong>，只看目的 MAC 查表，根本不拆里面的 IP 和 TCP！',
        from: [262, 296], to: [358, 174], label: '查MAC', nest: 4, glow: ['m0-s-L1', 'm0-sw-L2']
      },
      {
        short: '经路由器(L3)',
        caption: '<strong>第 4 步（经中间路由器 L3 跨网转发）</strong>：交换机送进路由器。路由器实现到 <strong>L3</strong>：剥掉旧帧头 → 看目的 IP 查路由表 → <strong>IP 地址不变，重新贴上通往下一跳的新 MAC 帧头</strong>再发走！',
        from: [456, 296], to: [562, 118], label: '查IP路由', nest: 3, glow: ['m0-rt-L3', 'm0-rt-L2']
      },
      {
        short: 'L1~L5拆包',
        caption: '<strong>第 5 步（接收主机自底向上逐层拆包/分用）</strong>：经物理网线到达接收主机 → L2 校验 CRC 拆帧头 → L3 核对 IP 拆 IP 头 → L4 按端口号(80)分用拆 TCP 头 → L5 收到完好无损的 HTTP 报文！',
        from: [656, 296], to: [656, 80], label: '送达App', nest: 1, glow: ['m0-r-L1', 'm0-r-L2', 'm0-r-L3', 'm0-r-L4', 'm0-r-L5']
      }
    ];

    return new CN.StepController({
      steps,
      onStep(idx, st) {
        clearGlow();
        st.glow.forEach(id => {
          const el = document.getElementById(id);
          if (el) el.classList.add('pulse-highlight');
        });
        renderNest(st.nest);
        const pkt = document.getElementById('m0-pkt');
        document.getElementById('m0-pkt-txt').textContent = st.label;
        CN.animateMove(pkt, st.from[0], st.from[1], st.to[0], st.to[1], 1250);
      }
    });
  };

  // =========================================================================
  // M1: 时间主线 —— 输入 URL 回车后页面如何显示出来（10 站完整串联全书）
  // =========================================================================
  CN.renderers.M1 = function (stageEl, labEl) {
    const stations = [
      { n: 1, title: 'URL拆解', layer: 'L5', color: '#7c3aed', x: 96,  y: 96,  jump: 'M19', cmd: '浏览器解析 http://www.sdufe.edu.cn/docs/cindex.html' },
      { n: 2, title: 'DNS查IP', layer: 'L5/UDP53', color: '#7c3aed', x: 274, y: 96, jump: 'M19', cmd: 'nslookup www.sdufe.edu.cn → 211.87.x.x' },
      { n: 3, title: 'TCP三握手', layer: 'L4', color: '#2563eb', x: 452, y: 96,  jump: 'M17', cmd: 'netstat 可见 SYN_SENT → ESTABLISHED' },
      { n: 4, title: 'HTTP请求', layer: 'L5/TCP80', color: '#7c3aed', x: 630, y: 96, jump: 'M19', cmd: 'GET /docs/cindex.html HTTP/1.1' },
      { n: 5, title: '逐层套娃', layer: 'L5→L2', color: '#4f46e5', x: 808, y: 96,  jump: 'M0',  cmd: '加TCP头(20B)→IP头(20B)→以太网帧头(14B)+FCS(4B)' },
      { n: 6, title: 'ARP查MAC', layer: 'L3/L2', color: '#d97706', x: 808, y: 248, jump: 'M11', cmd: 'arp -a：跨网段查【默认网关】MAC（广播请求/单播回）' },
      { n: 7, title: '交换机/VLAN', layer: 'L2', color: '#d97706', x: 630, y: 248, jump: 'M10', cmd: '查MAC自学习表精准转发，VLAN隔离广播风暴' },
      { n: 8, title: '路由器查表', layer: 'L3', color: '#059669', x: 452, y: 248, jump: 'M14', cmd: 'tracert：按RIP/OSPF路由表转发，IP不变·MAC每跳变！' },
      { n: 9, title: '编码与拆包', layer: 'L1→L4', color: '#e11d48', x: 274, y: 248, jump: 'M5',  cmd: '曼彻斯特编码+复用传输 → 接收端CRC校验+TCP流控拥控' },
      { n: 10, title: '渲染与四挥手', layer: 'L5/L4', color: '#2563eb', x: 96, y: 248, jump: 'M17', cmd: '浏览器渲染HTML页面，通信结束 TCP 四次挥手关闭' }
    ];

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 355" aria-label="输入URL回车后的端到端完整旅程">
        ${CN.svgDefs('m1')}
        <!-- 顶部 URL 解剖展示条 -->
        <rect x="28" y="14" width="864" height="36" rx="9" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.3"/>
        <text x="46" y="37" font-size="13" font-weight="700" class="svg-label">真题示例 URL：</text>
        <rect x="148" y="21" width="58" height="22" rx="5" fill="#7c3aed"/><text x="177" y="36" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">http://</text>
        <rect x="210" y="21" width="166" height="22" rx="5" fill="#2563eb"/><text x="293" y="36" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">www.sdufe.edu.cn</text>
        <rect x="380" y="21" width="142" height="22" rx="5" fill="#059669"/><text x="451" y="36" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">/docs/cindex.html</text>
        <text x="536" y="36" font-size="11.5" class="svg-sub">（协议 + 主机域名 + 路径，省略默认端口 80）</text>

        <!-- S 形时间主线轨道 -->
        <path d="M 96 96 L 808 96 Q 866 96 866 172 Q 866 248 808 248 L 96 248" fill="none" stroke="var(--svg-stroke-strong)" stroke-width="3.5" stroke-dasharray="8 6"/>

        <!-- 10 个站点 -->
        ${stations.map(s => `
          <g class="m1-node" data-idx="${s.n - 1}" style="cursor:pointer">
            <rect id="m1-box-${s.n}" x="${s.x - 66}" y="${s.y - 32}" width="132" height="64" rx="11" fill="var(--svg-panel)" stroke="${s.color}" stroke-width="2" class="anim-box"/>
            <circle cx="${s.x - 46}" cy="${s.y - 12}" r="11" fill="${s.color}"/>
            <text x="${s.x - 46}" y="${s.y - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${s.n}</text>
            <text x="${s.x + 8}" y="${s.y - 8}" text-anchor="middle" font-size="12.5" font-weight="700" class="svg-label">${s.title}</text>
            <text x="${s.x}" y="${s.y + 18}" text-anchor="middle" font-size="11" font-weight="600" fill="${s.color}">${s.layer}</text>
          </g>
        `).join('')}

        <!-- 移动中的进度光球 -->
        <g id="m1-orb">
          <circle cx="0" cy="0" r="14" fill="#4f46e5" stroke="#fff" stroke-width="3"/>
          <text id="m1-orb-n" x="0" y="4" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">1</text>
        </g>

        <!-- 底部实时命令行/抓包透视条 -->
        <rect x="28" y="302" width="864" height="38" rx="9" fill="#0f172a" stroke="#334155"/>
        <text id="m1-cmd-line" x="46" y="326" font-size="12.5" font-family="var(--font-mono)" fill="#38bdf8">🔍 本站抓包/命令透视：</text>
      </svg>
    `;

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header">
        <div class="lab-title">🔗 钻取当前站点对应的深度交互动画</div>
        <button class="lab-btn active" id="m1-drill-btn">进入本站深度动画 →</button>
      </div>
      <div class="lab-output" id="m1-station-tip">提示：点击上方任意站点卡片可直接切步，点击右上角按钮即可钻入该站点的详细原理动画！</div>
    `;

    const captions = [
      '<strong>第 1 步（URL 解析）</strong>：你在浏览器输入 <code>http://www.sdufe.edu.cn/docs/cindex.html</code>。浏览器拆出协议(http)、主机域名(www.sdufe.edu.cn，注意不含后面路径！)和文件路径。',
      '<strong>第 2 步（DNS 域名解析 · L5/UDP 53）</strong>：电脑不认识英文域名，先查本地缓存，没有就发 UDP 53 报文问本地域名服务器（递归），再经根→TLD→权限服务器（迭代）拿到目标服务器 IP！',
      '<strong>第 3 步（TCP 三次握手 · L4）</strong>：HTTP 依赖可靠的 TCP（80端口）。浏览器先发 SYN，服务器回 SYN+ACK，浏览器再回 ACK——确认双方收发正常，建立端到端连接！',
      '<strong>第 4 步（发送 HTTP GET 请求 · L5）</strong>：TCP 管道打通后，浏览器把 <code>GET /docs/cindex.html HTTP/1.1</code> 塞进管道，正式向山财 Web 服务器索要网页！',
      '<strong>第 5 步（自顶向下逐层套娃封装 · L5→L2）</strong>：HTTP 报文装进 TCP 段（写源随机端口+目的端口80）→ 装进 IP 分组（写源IP+目的IP）→ 准备装进以太网帧！',
      '<strong>第 6 步（ARP 查默认网关 MAC · L3/L2）</strong>：发现目标服务器不在自己宿舍局域网，于是发广播帧 <code>FF:FF:FF:FF:FF:FF</code> 问“谁是默认网关路由器？”拿到网关 MAC 填进以太网帧头！',
      '<strong>第 7 步（交换机/VLAN 局域网转发 · L2）</strong>：帧进入宿舍楼二层交换机，交换机根据目的 MAC 查自学习表精准送到路由器入口，同时 VLAN 把广播锁在本部门内！',
      '<strong>第 8 步（沿途路由器查表转发 · L3）</strong>：经过多台路由器（靠 RIP/OSPF 学到的路由表按最长前缀匹配）。牢记真题核心：<strong>源/目的 IP 全程不变，MAC 地址每过一跳都会重封改写！</strong>',
      '<strong>第 9 步（物理层传输 & 接收端逐层拆包）</strong>：网线上靠曼彻斯特编码+骨干信道复用传输；到达服务器后 L2 先做 CRC 检错，L3 验 IP，L4 按 TCP 序号/滑动窗口/拥塞控制无损交回 Web 进程！',
      '<strong>第 10 步（返回 HTML 渲染 & TCP 四次挥手）</strong>：服务器把网页内容装进 HTTP 200 OK 原路发回，浏览器解析 HTML 渲染出画面；数据传输完毕，双方通过 <strong>TCP 四次挥手</strong>优雅断开连接！'
    ];

    let prevIdx = 0;
    const ctrl = new CN.StepController({
      steps: stations.map((s, i) => ({ short: s.title, caption: captions[i], station: s })),
      onStep(idx, st) {
        const prev = stations[prevIdx] || stations[0];
        const cur = st.station;
        stageEl.querySelectorAll('.pulse-highlight').forEach(e => e.classList.remove('pulse-highlight'));
        document.getElementById(`m1-box-${cur.n}`).classList.add('pulse-highlight');
        document.getElementById('m1-orb-n').textContent = cur.n;
        document.getElementById('m1-cmd-line').textContent = `🔍 第 ${cur.n} 站抓包/命令透视：${cur.cmd}`;
        CN.animateMove(document.getElementById('m1-orb'), prev.x, prev.y - 40, cur.x, cur.y - 40, 1100);
        const drillBtn = document.getElementById('m1-drill-btn');
        drillBtn.textContent = `深入学习【${cur.title}】(${cur.jump}) →`;
        drillBtn.onclick = () => CN.navigate(cur.jump);
        document.getElementById('m1-station-tip').innerHTML = `当前位于时间主线 <b>第 ${cur.n}/10 站（${cur.layer}）</b>：${cur.cmd}`;
        prevIdx = idx;
      }
    });

    stageEl.querySelectorAll('.m1-node').forEach(node => {
      node.onclick = () => ctrl.go(Number(node.dataset.idx));
    });
    return ctrl;
  };

  // =========================================================================
  // M2: 电路交换 vs 报文交换 vs 分组交换（流水线并发对比）
  // =========================================================================
  CN.renderers.M2 = function (stageEl, labEl) {
    let pktCount = 4; // 可交互调节分组切分份数

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 390" aria-label="电路交换、报文交换与分组交换对比">
        ${CN.svgDefs('m2')}
        <!-- 三条对比泳道 -->
        <g>
          <rect x="20" y="18" width="880" height="106" rx="11" fill="var(--svg-panel)" stroke="#e11d48" stroke-width="1.5"/>
          <text x="36" y="42" font-size="13.5" font-weight="700" fill="#e11d48">① 电路交换（老式专线电话：先拨号独占整条线，不存储转发）</text>

          <rect x="20" y="140" width="880" height="106" rx="11" fill="var(--svg-panel)" stroke="#d97706" stroke-width="1.5"/>
          <text x="36" y="164" font-size="13.5" font-weight="700" fill="#d97706">② 报文交换（一整辆大卡车：整份大报文全收完才能发下一站）</text>

          <rect x="20" y="262" width="880" height="112" rx="11" fill="var(--svg-panel)" stroke="#059669" stroke-width="1.8"/>
          <text x="36" y="286" font-size="13.5" font-weight="700" fill="#059669">③ 分组交换（互联网采用：切小箱+存储转发+多跳流水线并发！）</text>
        </g>

        <!-- 每条泳道的节点 A -> R1 -> R2 -> B -->
        ${[80, 202, 326].map((y, idx) => `
          <g>
            <line x1="90" y1="${y}" x2="830" y2="${y}" stroke="var(--svg-stroke-strong)" stroke-width="3" id="m2-line-${idx}"/>
            ${[{x:90,t:'主机A'},{x:336,t:'交换点1'},{x:582,t:'交换点2'},{x:830,t:'主机B'}].map(nd => `
              <rect x="${nd.x - 36}" y="${y - 18}" width="72" height="36" rx="8" fill="var(--svg-panel-alt)" stroke="var(--svg-stroke-strong)" stroke-width="1.5"/>
              <text x="${nd.x}" y="${y + 5}" text-anchor="middle" font-size="12" font-weight="700" class="svg-label">${nd.t}</text>
            `).join('')}
          </g>
        `).join('')}

        <!-- 动态移动元素层 -->
        <g id="m2-circuit-beam" opacity="0">
          <line x1="126" y1="80" x2="794" y2="80" stroke="#e11d48" stroke-width="8" opacity="0.35"/>
        </g>
        <g id="m2-circuit-dot" style="opacity:0">
          <rect x="-42" y="-12" width="84" height="24" rx="12" fill="#e11d48"/>
          <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">独占比特流</text>
        </g>

        <g id="m2-msg-box" style="opacity:0">
          <rect x="-48" y="-14" width="96" height="28" rx="6" fill="#d97706"/>
          <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">整份大报文</text>
        </g>

        <g id="m2-pkts-layer"></g>
      </svg>
    `;

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header">
        <div class="lab-title">🧪 动手切分组大小：算一算 3 跳流水线耗时对比（假设整份数据 12 Mb，带宽 4 Mbps，忽略传播时延）</div>
      </div>
      <div class="lab-row">
        <div class="lab-control">
          <label for="m2-split">切成几份分组：</label>
          <input type="range" id="m2-split" min="1" max="8" value="4" />
          <strong id="m2-split-val" class="mono">4 份</strong>
        </div>
      </div>
      <div class="lab-metrics" id="m2-metrics"></div>
    `;

    function updateMetrics() {
      const totalSend = 12 / 4; // 3s
      const hops = 3;
      const msgTime = totalSend * hops; // 9s
      const perPkt = totalSend / pktCount;
      const pktTime = totalSend + (hops - 1) * perPkt; // 流水线公式
      const circuitTime = 2.0 + totalSend; // 假设拨号建连 2s + 3s 直通
      document.getElementById('m2-split-val').textContent = `${pktCount} 份`;
      document.getElementById('m2-metrics').innerHTML = `
        <div class="metric-box"><div class="m-label">电路交换总耗时</div><div class="m-val" style="color:#e11d48">${circuitTime.toFixed(2)} s</div><div class="m-note">拨号建连 2s + 直通 3s（全程独占）</div></div>
        <div class="metric-box"><div class="m-label">报文交换总耗时</div><div class="m-val" style="color:#d97706">${msgTime.toFixed(2)} s</div><div class="m-note">3 跳串行存转 = 3 × 3s（最慢！）</div></div>
        <div class="metric-box"><div class="m-label">分组交换总耗时</div><div class="m-val" style="color:#059669">${pktTime.toFixed(2)} s</div><div class="m-note">流水线并发：切得越细并行越快（但首部开销增大）</div></div>
      `;
    }

    function renderPackets(stepIdx) {
      const layer = document.getElementById('m2-pkts-layer');
      const stops = [90, 336, 582, 830];
      let html = '';
      for (let i = 0; i < pktCount; i++) {
        html += `<g id="m2-p-${i}" style="opacity:0"><rect x="-24" y="-12" width="48" height="24" rx="5" fill="#059669" stroke="#fff" stroke-width="1.5"/><text x="0" y="4" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">包#${i + 1}</text></g>`;
      }
      layer.innerHTML = html;

      for (let i = 0; i < pktCount; i++) {
        const el = document.getElementById(`m2-p-${i}`);
        if (stepIdx === 0) {
          CN.animateMove(el, 90, 326, 90, 326, 600);
        } else if (stepIdx === 1) {
          const hop = Math.min(3, Math.max(0, 1 - Math.floor(i / Math.ceil(pktCount / 2))));
          CN.animateMove(el, 90, 326, stops[hop === 0 ? 1 : hop] - i * 26 + 20, 326, 1150);
        } else if (stepIdx === 2) {
          // 展现流水线：包1在第三段、包2在第二段、其余在第一段！
          const xTargets = [706, 460, 214, 156, 260, 505, 745, 390];
          const tx = xTargets[i % xTargets.length];
          CN.animateMove(el, Math.max(90, tx - 180), 326, tx, 326, 1250);
        } else {
          CN.animateMove(el, 582, 326, 830, 326, 1150);
        }
      }
    }

    const steps = [
      {
        short: '准备阶段',
        caption: '<strong>第 1 步（电路交换必须先拨号占线！）</strong>：主机 A 要发数据给 B。电路交换必须先发呼叫信号，把 A→交换点1→交换点2→B 整条红色专线死死锁住；分组交换无需预约，随时准备发包！'
      },
      {
        short: '首跳出发',
        caption: '<strong>第 2 步（出发对比）</strong>：电路交换专线刚铺好；报文交换把一整块大货物缓慢往交换点 1 推；而分组交换的 <strong>包#1</strong> 体积小，眨眼就先抵达交换点 1！'
      },
      {
        short: '流水线爆发',
        caption: '<strong>第 3 步（分组交换核心绝技：存储转发流水线！）</strong>：大报文还卡在交换点 1 没传完；但分组交换里 <strong>包#1 已经在往 B 跑，包#2 在往交换点 2 跑，包#3 在往交换点 1 跑</strong>——三段路同时干活，利用率爆表！'
      },
      {
        short: '全部送达',
        caption: '<strong>第 4 步（总结：为什么互联网用分组交换？）</strong>：高效（动态共享线路不空闲）、灵活（单条路断了包裹可独立绕路）、迅速；代价仅是每包带首部开销和节点排队时延。电路交换传输完还得专门拆线！'
      }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        const beam = document.getElementById('m2-circuit-beam');
        const cDot = document.getElementById('m2-circuit-dot');
        const mBox = document.getElementById('m2-msg-box');

        beam.setAttribute('opacity', idx >= 1 ? '1' : '0.15');
        if (idx === 0) {
          CN.animateMove(cDot, 90, 80, 336, 80, 1100);
          CN.animateMove(mBox, 90, 202, 90, 202, 600);
        } else if (idx === 1) {
          CN.animateMove(cDot, 336, 80, 582, 80, 1100);
          CN.animateMove(mBox, 90, 202, 336, 202, 1300);
        } else if (idx === 2) {
          CN.animateMove(cDot, 582, 80, 830, 80, 1100);
          CN.animateMove(mBox, 336, 202, 582, 202, 1300);
        } else {
          CN.animateMove(cDot, 830, 80, 830, 80, 600);
          CN.animateMove(mBox, 582, 202, 830, 202, 1200);
        }
        renderPackets(idx);
      }
    });

    document.getElementById('m2-split').oninput = (e) => {
      pktCount = Number(e.target.value);
      updateMetrics();
      ctrl.go(ctrl.current, true);
    };
    updateMetrics();
    return ctrl;
  };

  // =========================================================================
  // M3: 四大时延、带宽 vs 吞吐量、RTT 与时延带宽积（高速车流实验室）
  // =========================================================================
  CN.renderers.M3 = function (stageEl, labEl) {
    let bwMbps = 10, sizeMB = 1, distKm = 1000;

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 350" aria-label="发送时延、传播时延、吞吐量与RTT动画">
        ${CN.svgDefs('m3')}
        <!-- 高速公路示意图 -->
        <rect x="24" y="24" width="124" height="190" rx="12" fill="var(--svg-panel)" stroke="#2563eb" stroke-width="1.8"/>
        <text x="86" y="52" text-anchor="middle" font-size="13.5" font-weight="700" fill="#2563eb">发送主机 A</text>
        <text x="86" y="74" text-anchor="middle" font-size="11.5" class="svg-sub">收费站出口</text>
        <text x="86" y="94" text-anchor="middle" font-size="11.5" fill="#2563eb" font-weight="700">带宽 R 决定</text>
        <text x="86" y="112" text-anchor="middle" font-size="11.5" fill="#2563eb" font-weight="700">推上线有多快</text>

        <!-- 物理链路（高速公路） -->
        <rect x="148" y="88" width="624" height="62" fill="var(--svg-panel-alt)" stroke="var(--svg-stroke-strong)" stroke-width="2"/>
        <line x1="154" y1="119" x2="766" y2="119" stroke="var(--svg-stroke-strong)" stroke-width="2" stroke-dasharray="14 10"/>
        <text x="460" y="76" text-anchor="middle" font-size="12.5" font-weight="700" fill="#e11d48">链路长度 d（电磁波速 v ≈ 2×10⁸ m/s 固定不变 → 传播时延与带宽无关！）</text>

        <!-- 瓶颈演示标注 -->
        <rect id="m3-bottle" x="415" y="94" width="90" height="50" rx="6" fill="rgba(245,158,11,0.18)" stroke="#d97706" stroke-width="2" opacity="0"/>
        <text id="m3-bottle-txt" x="460" y="123" text-anchor="middle" font-size="11.5" font-weight="700" fill="#d97706" opacity="0">瓶颈吞吐量</text>

        <rect x="772" y="24" width="124" height="190" rx="12" fill="var(--svg-panel)" stroke="#059669" stroke-width="1.8"/>
        <text x="834" y="52" text-anchor="middle" font-size="13.5" font-weight="700" fill="#059669">接收主机 B</text>
        <text x="834" y="74" text-anchor="middle" font-size="11.5" class="svg-sub">目的地收费站</text>
        <text x="834" y="96" text-anchor="middle" font-size="11.5" class="svg-sub">完整收完才处理</text>

        <!-- 车队（数据块） -->
        <g id="m3-train" style="opacity:0">
          <rect x="0" y="-18" width="130" height="36" rx="8" fill="#4f46e5" stroke="#fff" stroke-width="2"/>
          <text x="65" y="5" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">数据比特车队</text>
        </g>

        <!-- RTT 回执光球 -->
        <g id="m3-ack" style="opacity:0">
          <rect x="-40" y="-13" width="80" height="26" rx="13" fill="#059669" stroke="#fff" stroke-width="2"/>
          <text x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">ACK 回执</text>
        </g>

        <!-- 底部四大时延分解条 -->
        <g transform="translate(24, 236)">
          <rect x="0" y="0" width="872" height="96" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
          <text x="16" y="24" font-size="13" font-weight="700" class="svg-label">总时延 = ① 发送时延 (L/R) + ② 传播时延 (d/v) + ③ 处理时延 + ④ 排队时延</text>
          <rect x="16" y="38" width="210" height="42" rx="7" fill="rgba(37,99,235,0.12)" stroke="#2563eb"/>
          <text x="121" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#2563eb">① 发送时延 = L / R</text>
          <text x="121" y="72" text-anchor="middle" font-size="11" class="svg-sub">和【带宽】成反比</text>

          <rect x="236" y="38" width="225" height="42" rx="7" fill="rgba(225,29,72,0.12)" stroke="#e11d48"/>
          <text x="348" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#e11d48">② 传播时延 = d / v</text>
          <text x="348" y="72" text-anchor="middle" font-size="11" class="svg-sub">和带宽【毫无关系】！</text>

          <rect x="471" y="38" width="186" height="42" rx="7" fill="rgba(217,119,6,0.12)" stroke="#d97706"/>
          <text x="564" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#d97706">③ 处理 + ④ 排队时延</text>
          <text x="564" y="72" text-anchor="middle" font-size="11" class="svg-sub">路由器查表与等队列</text>

          <rect x="667" y="38" width="190" height="42" rx="7" fill="rgba(5,150,105,0.12)" stroke="#059669"/>
          <text x="762" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">RTT ≈ 2 × 传播时延</text>
          <text x="762" y="72" text-anchor="middle" font-size="11" class="svg-sub">一去一回总往返时间</text>
        </g>
      </svg>
    `;

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 拖动滑块亲自验证：调大【带宽】时，传播时延到底变不变？（秒杀 21-22 单选2）</div></div>
      <div class="lab-row">
        <div class="lab-control"><label>链路带宽 R：</label><input type="range" id="m3-bw" min="1" max="100" value="10"/><strong id="m3-bw-v" class="mono">10 Mbps</strong></div>
        <div class="lab-control"><label>数据大小 L：</label><input type="range" id="m3-sz" min="1" max="20" value="1"/><strong id="m3-sz-v" class="mono">1 MB (8Mb)</strong></div>
        <div class="lab-control"><label>链路距离 d：</label><input type="range" id="m3-d" min="100" max="5000" step="100" value="1000"/><strong id="m3-d-v" class="mono">1000 km</strong></div>
      </div>
      <div class="lab-metrics" id="m3-metrics"></div>
    `;

    function recalc() {
      const Lbits = sizeMB * 8 * 1e6;
      const Rbps = bwMbps * 1e6;
      const tSendMs = (Lbits / Rbps) * 1000;
      const tPropMs = ((distKm * 1000) / 2e8) * 1000;
      const rttMs = tPropMs * 2;
      const bdpKb = ((tPropMs / 1000) * Rbps) / 1000;
      document.getElementById('m3-bw-v').textContent = `${bwMbps} Mbps`;
      document.getElementById('m3-sz-v').textContent = `${sizeMB} MB (${sizeMB * 8} Mb)`;
      document.getElementById('m3-d-v').textContent = `${distKm} km`;
      document.getElementById('m3-metrics').innerHTML = `
        <div class="metric-box"><div class="m-label">① 发送时延 (L / R)</div><div class="m-val" style="color:#2563eb">${tSendMs.toFixed(1)} ms</div><div class="m-note">调大带宽，立刻骤降！</div></div>
        <div class="metric-box"><div class="m-label">② 传播时延 (d / v)</div><div class="m-val" style="color:#e11d48">${tPropMs.toFixed(1)} ms</div><div class="m-note">⚠️ 无论怎么拖带宽，纹丝不动！</div></div>
        <div class="metric-box"><div class="m-label">往返时间 RTT (≈2τ)</div><div class="m-val" style="color:#059669">${rttMs.toFixed(1)} ms</div><div class="m-note">发 1 个探测包并收到回执</div></div>
        <div class="metric-box"><div class="m-label">时延带宽积 (τ × R)</div><div class="m-val" style="color:#7c3aed">${bdpKb.toFixed(0)} kbit</div><div class="m-note">此时正飞在管道里的比特总量</div></div>
      `;
    }

    ['m3-bw', 'm3-sz', 'm3-d'].forEach(id => {
      document.getElementById(id).oninput = () => {
        bwMbps = Number(document.getElementById('m3-bw').value);
        sizeMB = Number(document.getElementById('m3-sz').value);
        distKm = Number(document.getElementById('m3-d').value);
        recalc();
      };
    });
    recalc();

    const steps = [
      { short: '发送时延', caption: '<strong>第 1 步（发送时延 = 车队进收费站）</strong>：主机 A 把整块数据比特流推上链路所花的时间 = <code>L / R</code>。带宽越高，收费口越宽，推上去越快！' },
      { short: '传播时延', caption: '<strong>第 2 步（传播时延 = 车头跑完全程）</strong>：第一个比特离开 A 顺着光纤飞向 B 所花时间 = <code>d / v</code>。这只取决于距离和电磁波速，<strong>与带宽毫无关系！</strong>' },
      { short: '瓶颈吞吐量', caption: '<strong>第 3 步（带宽 vs 吞吐量）</strong>：某段链路最高带宽 100Mbps，但中间遇到一段 10Mbps 的窄路（瓶颈），你实际每秒收到的有效数据（<strong>吞吐量</strong>）最多只能是 10Mbps！' },
      { short: 'RTT 往返', caption: '<strong>第 4 步（RTT 往返时间 & 时延带宽积）</strong>：B 收到后立刻发回 ACK 回执，从发包到收到回执的总耗时即 <strong>RTT</strong>！而单程管道里能同时盛满的比特数叫 <strong>时延带宽积 = 传播时延 × 带宽</strong>。' }
    ];

    return new CN.StepController({
      steps,
      onStep(idx) {
        const train = document.getElementById('m3-train');
        const ack = document.getElementById('m3-ack');
        const bottle = document.getElementById('m3-bottle');
        const bTxt = document.getElementById('m3-bottle-txt');
        bottle.setAttribute('opacity', idx === 2 ? '1' : '0');
        bTxt.setAttribute('opacity', idx === 2 ? '1' : '0');
        ack.style.opacity = idx === 3 ? '1' : '0';

        if (idx === 0) {
          CN.animateMove(train, 40, 119, 155, 119, 1200);
        } else if (idx === 1) {
          CN.animateMove(train, 155, 119, 642, 119, 1300);
        } else if (idx === 2) {
          CN.animateMove(train, 250, 119, 410, 119, 1200);
        } else {
          CN.animateMove(train, 642, 119, 642, 119, 500);
          CN.animateMove(ack, 770, 119, 152, 119, 1300);
        }
      }
    });
  };

  // =========================================================================
  // M4: 物理层双工方式、介质与奈氏/香农极限实验室
  // =========================================================================
  CN.renderers.M4 = function (stageEl, labEl) {
    stageEl.innerHTML = `
      <svg viewBox="0 0 920 355" aria-label="物理层双工通信与奈氏香农极限">
        ${CN.svgDefs('m4')}
        <!-- 上半区：单工 / 半双工 / 全双工 对比舞台 -->
        <rect x="24" y="18" width="872" height="162" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m4-mode-title" x="460" y="44" text-anchor="middle" font-size="15" font-weight="800" fill="#e11d48">单工通信（校园大喇叭：只能单方向广播）</text>

        <rect x="64" y="70" width="144" height="76" rx="11" fill="var(--svg-panel-alt)" stroke="#2563eb" stroke-width="2"/>
        <text x="136" y="102" text-anchor="middle" font-size="14" font-weight="700" fill="#2563eb">站点 A</text>
        <text id="m4-a-role" x="136" y="124" text-anchor="middle" font-size="11.5" class="svg-sub">发送方</text>

        <rect x="712" y="70" width="144" height="76" rx="11" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="2"/>
        <text x="784" y="102" text-anchor="middle" font-size="14" font-weight="700" fill="#059669">站点 B</text>
        <text id="m4-b-role" x="784" y="124" text-anchor="middle" font-size="11.5" class="svg-sub">接收方</text>

        <!-- 两条车道线 -->
        <line x1="208" y1="95" x2="712" y2="95" stroke="var(--svg-stroke-strong)" stroke-width="3"/>
        <line id="m4-lane2" x1="208" y1="125" x2="712" y2="125" stroke="var(--svg-stroke-strong)" stroke-width="3" opacity="0.25"/>

        <g id="m4-sig-ab" style="opacity:0">
          <rect x="-48" y="-12" width="96" height="24" rx="12" fill="#2563eb"/>
          <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">A → B 信号</text>
        </g>
        <g id="m4-sig-ba" style="opacity:0">
          <rect x="-48" y="-12" width="96" height="24" rx="12" fill="#059669"/>
          <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">B → A 信号</text>
        </g>

        <!-- 下半区：传输介质与波特率/比特率图示 -->
        <g transform="translate(24, 196)">
          <rect x="0" y="0" width="428" height="142" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
          <text x="16" y="25" font-size="13.5" font-weight="700" class="svg-label">四大传输介质天梯（19-20 单13 &amp; 21-22 判8）</text>
          <text x="16" y="52" font-size="12" fill="#059669" font-weight="700">🥇 光纤：带宽最宽、抗电磁干扰最强、衰减小</text>
          <text x="16" y="76" font-size="12" class="svg-sub">🥈 同轴电缆：屏蔽性较好，常用于有线电视(FDM)</text>
          <text x="16" y="100" font-size="12" class="svg-sub">🥉 双绞线：局域网最常用（10BASE-T 的 T = 双绞线！）</text>
          <text x="16" y="124" font-size="12" class="svg-sub">📡 无线信道：灵活移动，但易受干扰、安全性需加密</text>

          <rect x="444" y="0" width="428" height="142" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
          <text x="460" y="25" font-size="13.5" font-weight="700" class="svg-label">比特率 vs 波特率（大巴车装乘客模型）</text>
          <text x="460" y="54" font-size="12.5" font-weight="700" fill="#4f46e5">比特率 (bit/s) = 波特率 (Baud) × log₂M</text>
          <text x="460" y="80" font-size="12" class="svg-sub">• 波特率 = 每秒发几辆“信号码元大巴车”</text>
          <text x="460" y="102" font-size="12" class="svg-sub">• M = 码元状态数，每辆车坐 log₂M 比特乘客</text>
          <text x="460" y="124" font-size="12" fill="#e11d48" font-weight="700">真题：4000 Baud 达 8kbit/s → log₂M = 2 → M = 4！</text>
        </g>
      </svg>
    `;

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 奈氏定理 &amp; 香农定理计算实验室（验证 23-24 单3：信号传播速度不影响传输速率！）</div></div>
      <div class="lab-row">
        <div class="lab-control"><label>信道频率带宽 W：</label><input type="range" id="m4-w" min="1" max="20" value="4"/><strong id="m4-w-v" class="mono">4 kHz</strong></div>
        <div class="lab-control"><label>信号状态数 M：</label>
          <select id="m4-m"><option value="2">M = 2 (1 bit/码元)</option><option value="4" selected>M = 4 (2 bit/码元)</option><option value="8">M = 8 (3 bit/码元)</option><option value="16">M = 16 (4 bit/码元)</option></select>
        </div>
        <div class="lab-control"><label>信噪比 S/N：</label><input type="range" id="m4-snr" min="1" max="1023" value="31"/><strong id="m4-snr-v" class="mono">31 (14.9 dB)</strong></div>
      </div>
      <div class="lab-metrics" id="m4-metrics"></div>
    `;

    function calcFormulas() {
      const W = Number(document.getElementById('m4-w').value); // kHz
      const M = Number(document.getElementById('m4-m').value);
      const snr = Number(document.getElementById('m4-snr').value);
      const db = 10 * Math.log10(snr);
      const nyquistBaud = 2 * W; // kBaud
      const nyquistBit = 2 * W * Math.log2(M); // kbps
      const shannonBit = W * Math.log2(1 + snr); // kbps
      const actualLimit = Math.min(nyquistBit, shannonBit);
      document.getElementById('m4-w-v').textContent = `${W} kHz`;
      document.getElementById('m4-snr-v').textContent = `${snr} (${db.toFixed(1)} dB)`;
      document.getElementById('m4-metrics').innerHTML = `
        <div class="metric-box"><div class="m-label">奈氏极限码元速率 (2W)</div><div class="m-val">${nyquistBaud} kBaud</div><div class="m-note">无噪声防码间串扰上限</div></div>
        <div class="metric-box"><div class="m-label">奈氏极限比特率 (2W·log₂M)</div><div class="m-val" style="color:#2563eb">${nyquistBit.toFixed(1)} kbit/s</div><div class="m-note">依赖 W 和状态数 M</div></div>
        <div class="metric-box"><div class="m-label">香农极限速率 W·log₂(1+S/N)</div><div class="m-val" style="color:#e11d48">${shannonBit.toFixed(1)} kbit/s</div><div class="m-note">有噪声时的绝对理论天花板</div></div>
        <div class="metric-box"><div class="m-label">综合实际可达上限</div><div class="m-val" style="color:#059669">${actualLimit.toFixed(1)} kbit/s</div><div class="m-note">取两者较小值（与传播速度无关！）</div></div>
      `;
    }
    ['m4-w', 'm4-m', 'm4-snr'].forEach(id => {
      document.getElementById(id).oninput = calcFormulas;
    });
    calcFormulas();

    const steps = [
      { short: '单工', caption: '<strong>第 1 步（单工通信）</strong>：像校园广播喇叭或传统电视，信号永远只能单向从 A 传到 B，B 无法向 A 发消息。' },
      { short: '半双工', caption: '<strong>第 2 步（半双工通信 · 23-24 名解5）</strong>：像保安对讲机！A 和 B 都能说，但<strong>同一时刻只能有一方发送</strong>（先 A→B 说完，再轮到 B→A）。共享以太网 CSMA/CD 就是半双工！' },
      { short: '全双工', caption: '<strong>第 3 步（全双工通信 · 21-22 判4）</strong>：像平时打电话！双车道独立并行，A 和 B 可以<strong>同一时刻双向同时收发</strong>，互不干扰！' },
      { short: '两大定理', caption: '<strong>第 4 步（奈氏 vs 香农极限）</strong>：请拖动下方滑块！注意看：影响极限速率的因素只有<strong>频率带宽 W、信号状态数 M、信噪比 S/N</strong>，和信号传播速度毫无关系！' }
    ];

    return new CN.StepController({
      steps,
      onStep(idx) {
        const title = document.getElementById('m4-mode-title');
        const lane2 = document.getElementById('m4-lane2');
        const ab = document.getElementById('m4-sig-ab');
        const ba = document.getElementById('m4-sig-ba');
        const aR = document.getElementById('m4-a-role');
        const bR = document.getElementById('m4-b-role');

        if (idx === 0) {
          title.textContent = '单工通信（大喇叭：只能 A → B 单向传输）';
          lane2.setAttribute('opacity', '0.15');
          aR.textContent = '永远只发'; bR.textContent = '永远只收';
          ba.style.opacity = '0';
          CN.animateMove(ab, 230, 95, 670, 95, 1200);
        } else if (idx === 1) {
          title.textContent = '半双工通信（对讲机：双向轮流，不能同时发！）';
          lane2.setAttribute('opacity', '0.15');
          aR.textContent = '先听后说'; bR.textContent = '轮流回话';
          ab.style.opacity = '0';
          CN.animateMove(ba, 670, 95, 230, 95, 1200);
        } else {
          title.textContent = idx === 2 ? '全双工通信（打电话：双方同一时刻双向同时收发！）' : '物理层核心结论：介质 + 波特率 + 奈氏/香农两大极限公式';
          lane2.setAttribute('opacity', '1');
          aR.textContent = '同时收发'; bR.textContent = '同时收发';
          CN.animateMove(ab, 230, 95, 670, 95, 1200);
          CN.animateMove(ba, 670, 125, 230, 125, 1200);
        }
      }
    });
  };

  // =========================================================================
  // M5: 数字信号编码（NRZ / 曼彻斯特 / 差分曼彻斯特）& 三大带通调制画板
  // =========================================================================
  CN.renderers.M5 = function (stageEl, labEl) {
    let bits = '011001'; // 默认 23-24 简答2 真题！
    let modeView = 'baseband'; // 'baseband' | 'modulation'

    function buildWaveSVG(bitStr, showIdx, viewMode) {
      const n = bitStr.length;
      const startX = 160, endX = 892;
      const cellW = (endX - startX) / n;

      // 网格竖线与顶部比特位标签
      let gridHtml = '';
      for (let i = 0; i <= n; i++) {
        const x = startX + i * cellW;
        gridHtml += `<line x1="${x}" y1="42" x2="${x}" y2="375" stroke="var(--svg-grid)" stroke-width="1.2" stroke-dasharray="4 4"/>`;
        if (i < n) {
          const isCur = (i === showIdx);
          gridHtml += `
            <rect x="${x + 4}" y="12" width="${cellW - 8}" height="28" rx="6" fill="${isCur ? '#4f46e5' : 'var(--svg-panel-alt)'}" stroke="${isCur ? '#4f46e5' : 'var(--svg-stroke)'}"/>
            <text x="${x + cellW / 2}" y="31" text-anchor="middle" font-size="14" font-weight="800" fill="${isCur ? '#fff' : 'var(--svg-text)'}" font-family="var(--font-mono)">${bitStr[i]}</text>
          `;
        }
      }

      if (viewMode === 'baseband') {
        // Row 1: NRZ (y: 70 high, 120 low)
        let nrzD = '';
        for (let i = 0; i < n; i++) {
          const x1 = startX + i * cellW, x2 = x1 + cellW;
          const y = bitStr[i] === '1' ? 70 : 120;
          nrzD += (i === 0 ? `M ${x1} ${y}` : ` L ${x1} ${y}`) + ` L ${x2} ${y}`;
        }

        // Row 2: 曼彻斯特编码（山财官方答案约定：1 = 高→低跳变，0 = 低→高跳变）
        let manD = '', manDots = '';
        for (let i = 0; i < n; i++) {
          const x1 = startX + i * cellW, xm = x1 + cellW / 2, x2 = x1 + cellW;
          const yFirst = bitStr[i] === '1' ? 176 : 226;
          const ySecond = bitStr[i] === '1' ? 226 : 176;
          manD += (i === 0 ? `M ${x1} ${yFirst}` : ` L ${x1} ${yFirst}`) + ` L ${xm} ${yFirst} L ${xm} ${ySecond} L ${x2} ${ySecond}`;
          manDots += `<circle cx="${xm}" cy="201" r="4" fill="#2563eb"/>`;
        }

        // Row 3: 差分曼彻斯特（位始：0 跳变，1 不跳变；位中：必跳变）
        let diffD = '', diffMarks = '';
        let prevEndHigh = true; // 初始假设前一位末尾为高电平
        for (let i = 0; i < n; i++) {
          const x1 = startX + i * cellW, xm = x1 + cellW / 2, x2 = x1 + cellW;
          const startHigh = bitStr[i] === '0' ? !prevEndHigh : prevEndHigh;
          const endHigh = !startHigh;
          const y1 = startHigh ? 284 : 334;
          const y2 = endHigh ? 284 : 334;
          diffD += (i === 0 ? `M ${x1} ${y1}` : ` L ${x1} ${y1}`) + ` L ${xm} ${y1} L ${xm} ${y2} L ${x2} ${y2}`;
          if (bitStr[i] === '0') {
            diffMarks += `<circle cx="${x1}" cy="309" r="4.2" fill="#e11d48"/>`;
          }
          prevEndHigh = endHigh;
        }

        const hiX = showIdx >= 0 ? startX + showIdx * cellW : -999;

        return `
          <svg viewBox="0 0 920 390" aria-label="数字信号基带编码波形图">
            ${gridHtml}
            ${showIdx >= 0 ? `<rect x="${hiX}" y="44" width="${cellW}" height="326" fill="rgba(79,70,229,0.09)" stroke="#4f46e5" stroke-width="1.5" rx="4"/>` : ''}
            <!-- 标签列 -->
            <text x="16" y="92" font-size="13" font-weight="700" fill="#d97706">不归零制 NRZ</text>
            <text x="16" y="110" font-size="11" class="svg-sub">高=1 低=0 (无同步)</text>

            <text x="16" y="198" font-size="13" font-weight="700" fill="#2563eb">曼彻斯特编码 ★</text>
            <text x="16" y="216" font-size="11" class="svg-sub">1:高→低  0:低→高</text>
            <text x="16" y="232" font-size="10.5" fill="#059669" font-weight="700">✓ 每位中间必跳同步</text>

            <text x="16" y="305" font-size="13" font-weight="700" fill="#7c3aed">差分曼彻斯特 ★</text>
            <text x="16" y="323" font-size="11" class="svg-sub">开头: 0跳变 / 1不跳</text>
            <text x="16" y="339" font-size="10.5" class="svg-sub">中间必跳保同步</text>

            <!-- 三条基准参考线 -->
            <line x1="${startX}" y1="95" x2="${endX}" y2="95" stroke="var(--svg-grid)" stroke-width="1"/>
            <line x1="${startX}" y1="201" x2="${endX}" y2="201" stroke="var(--svg-grid)" stroke-width="1"/>
            <line x1="${startX}" y1="309" x2="${endX}" y2="309" stroke="var(--svg-grid)" stroke-width="1"/>

            <path id="m5-p1" d="${nrzD}" fill="none" stroke="#d97706" stroke-width="3" stroke-linejoin="round"/>
            <path id="m5-p2" d="${manD}" fill="none" stroke="#2563eb" stroke-width="3.2" stroke-linejoin="round"/>
            ${manDots}
            <path id="m5-p3" d="${diffD}" fill="none" stroke="#7c3aed" stroke-width="3.2" stroke-linejoin="round"/>
            ${diffMarks}
          </svg>
        `;
      } else {
        // 带通调制：ASK (调幅), FSK (调频), PSK (调相)
        function sinePath(cy, ampFn, freqFn, phaseFn) {
          let d = '';
          const stepsPerBit = 36;
          for (let i = 0; i < n; i++) {
            const b = bitStr[i];
            const x0 = startX + i * cellW;
            for (let s = 0; s <= stepsPerBit; s++) {
              const t = s / stepsPerBit;
              const x = x0 + t * cellW;
              const amp = ampFn(b);
              const freq = freqFn(b);
              const phase = phaseFn(b);
              const y = cy - amp * Math.sin(2 * Math.PI * freq * t + phase);
              d += (i === 0 && s === 0) ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
            }
          }
          return d;
        }
        const askD = sinePath(95,  b => b === '1' ? 24 : 0, () => 2, () => 0);
        const fskD = sinePath(202, () => 22, b => b === '1' ? 3 : 1, () => 0);
        const pskD = sinePath(310, () => 22, () => 2, b => b === '1' ? 0 : Math.PI);

        return `
          <svg viewBox="0 0 920 390" aria-label="三大带通调制波形图">
            ${gridHtml}
            <text x="16" y="92" font-size="13" font-weight="700" fill="#e11d48">调幅 ASK</text>
            <text x="16" y="110" font-size="11" class="svg-sub">1有载波 / 0无振幅</text>

            <text x="16" y="198" font-size="13" font-weight="700" fill="#059669">调频 FSK</text>
            <text x="16" y="216" font-size="11" class="svg-sub">1频率密 / 0频率疏</text>

            <text x="16" y="306" font-size="13" font-weight="700" fill="#2563eb">调相 PSK</text>
            <text x="16" y="324" font-size="11" class="svg-sub">1正相(0°) / 0反相(180°)</text>

            <path id="m5-p1" d="${askD}" fill="none" stroke="#e11d48" stroke-width="2.6"/>
            <path id="m5-p2" d="${fskD}" fill="none" stroke="#059669" stroke-width="2.6"/>
            <path id="m5-p3" d="${pskD}" fill="none" stroke="#2563eb" stroke-width="2.6"/>
          </svg>
        `;
      }
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 波形画板：自定义比特串或一键导入真题原题！</div></div>
      <div class="lab-row">
        <div class="lab-control">
          <label for="m5-input">输入 0/1 比特串：</label>
          <input type="text" id="m5-input" value="011001" maxlength="12" style="width:130px"/>
        </div>
        <button class="lab-btn active" id="m5-preset-2324">📌 23-24 简答2 (011001)</button>
        <button class="lab-btn" id="m5-preset-1920">📌 19-20 应用3 (010101101)</button>
        <button class="lab-btn" id="m5-mode-base">基带编码 (NRZ/曼彻斯特)</button>
        <button class="lab-btn" id="m5-mode-mod">带通调制 (ASK/FSK/PSK)</button>
      </div>
      <div class="lab-output" id="m5-rule-box">
        <strong>考场记法口诀：</strong>以太网用【曼彻斯特编码】（有自同步，每位中间必跳，山财标准答案约定 <code>1=高→低</code>，<code>0=低→高</code>）；差分曼彻斯特【中间必跳，开头 0 跳 1 不跳】！
      </div>
    `;

    const steps = [
      { short: 'NRZ不归零', caption: '<strong>第 1 步（看黄线：不归零制 NRZ）</strong>：1 用高电平、0 用低电平。当出现连续两个 <code>11</code> 或 <code>00</code> 时电压纹丝不动，接收端会数不清到底几个 1（<strong>无自同步能力</strong>）！' },
      { short: '曼彻斯特★', caption: '<strong>第 2 步（看蓝线：以太网曼彻斯特编码 ★）</strong>：看蓝色圆点！每一个比特的正中间都<strong>强制跳变一次</strong>（1 为高→低，0 为低→高），自带节拍器，所以<strong>具备自同步能力</strong>！' },
      { short: '差分曼彻斯特★', caption: '<strong>第 3 步（看紫线：差分曼彻斯特编码 ★）</strong>：每位中间依然必跳（保同步），但看红点标记的每个比特<strong>开头</strong>：遇到 <code>0</code> 就在开头跳一下，遇到 <code>1</code> 就不跳！抗干扰更强！' },
      { short: '三大带通调制', caption: '<strong>第 4 步（切换到 ASK/FSK/PSK 载波调制 · 19-20 应用3）</strong>：在模拟载波信道上传数字数据时，靠改变正弦波的<strong>振幅(ASK)、频率(FSK)、相位(PSK)</strong>来表示 0 和 1！' }
    ];

    function redraw(stepIdx, animate) {
      const view = (stepIdx === 3 || modeView === 'modulation') ? 'modulation' : 'baseband';
      const hiBit = stepIdx < 3 ? Math.min(bits.length - 1, stepIdx + 1) : -1;
      stageEl.innerHTML = buildWaveSVG(bits, hiBit, view);
      if (animate) {
        CN.animateStrokeDraw(document.getElementById('m5-p1'), 1200);
        CN.animateStrokeDraw(document.getElementById('m5-p2'), 1350);
        CN.animateStrokeDraw(document.getElementById('m5-p3'), 1450);
      }
      document.getElementById('m5-mode-base').classList.toggle('active', view === 'baseband');
      document.getElementById('m5-mode-mod').classList.toggle('active', view === 'modulation');
    }

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        modeView = idx === 3 ? 'modulation' : 'baseband';
        redraw(idx, true);
      }
    });

    function setBits(val) {
      const cleaned = val.replace(/[^01]/g, '').slice(0, 12) || '011001';
      bits = cleaned;
      document.getElementById('m5-input').value = cleaned;
      redraw(ctrl.current, true);
    }

    document.getElementById('m5-input').oninput = (e) => setBits(e.target.value);
    document.getElementById('m5-preset-2324').onclick = () => {
      document.getElementById('m5-preset-2324').classList.add('active');
      document.getElementById('m5-preset-1920').classList.remove('active');
      setBits('011001');
    };
    document.getElementById('m5-preset-1920').onclick = () => {
      document.getElementById('m5-preset-1920').classList.add('active');
      document.getElementById('m5-preset-2324').classList.remove('active');
      setBits('010101101');
    };
    document.getElementById('m5-mode-base').onclick = () => { modeView = 'baseband'; ctrl.go(1, true); };
    document.getElementById('m5-mode-mod').onclick = () => { modeView = 'modulation'; ctrl.go(3, true); };

    return ctrl;
  };

  // =========================================================================
  // M6: 信道复用技术剧场（FDM / TDM / STDM / CDM 码分内积交互解码）
  // =========================================================================
  CN.renderers.M6 = function (stageEl, labEl) {
    // CDM 经典正交码片：S = (-1,-1,-1,+1,+1,-1,+1,+1), T = (-1,-1,+1,-1,+1,+1,+1,-1)
    const codeA = [1, 1, 1, 1];
    const codeB = [1, -1, 1, -1];
    let sendA = 1;  // +1 发比特1, -1 发比特0, 0 不发
    let sendB = -1;

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 355" aria-label="信道复用技术剧场">
        ${CN.svgDefs('m6')}
        <rect x="24" y="18" width="872" height="318" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m6-title" x="460" y="46" text-anchor="middle" font-size="15.5" font-weight="800" fill="#4f46e5">频分多路复用 (FDM)</text>
        <g id="m6-scene"></g>
      </svg>
    `;

    function drawFDM() {
      document.getElementById('m6-title').textContent = '① 频分多路复用 FDM（生活类比：有线电视多频道，平行车道同时跑！）';
      document.getElementById('m6-scene').innerHTML = `
        <g>
          ${[
            { y: 92, c: '#e11d48', n: 'CCTV-1 (频段 f1)' },
            { y: 172, c: '#2563eb', n: 'CCTV-5 (频段 f2)' },
            { y: 252, c: '#059669', n: '卫视台 (频段 f3)' }
          ].map((ch, i) => `
            <rect x="52" y="${ch.y - 22}" width="150" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="${ch.c}" stroke-width="2"/>
            <text x="127" y="${ch.y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="${ch.c}">${ch.n}</text>
            <rect x="270" y="${ch.y - 20}" width="380" height="40" rx="6" fill="${ch.c}" opacity="0.16" stroke="${ch.c}" stroke-width="1.5"/>
            <g id="m6-fcar-${i}">
              <rect x="-46" y="-12" width="92" height="24" rx="12" fill="${ch.c}"/>
              <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">并行频率波</text>
            </g>
            <rect x="718" y="${ch.y - 22}" width="150" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="${ch.c}" stroke-width="2"/>
            <text x="793" y="${ch.y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="${ch.c}">滤波器分离 ${i + 1}</text>
          `).join('')}
          <text x="460" y="314" text-anchor="middle" font-size="12.5" font-weight="700" fill="#e11d48">⚠️ 23-24 判5 必记：有线电视用的是【频分复用 FDM】，绝不是时分复用！</text>
        </g>
      `;
      [92, 172, 252].forEach((y, i) => CN.animateMove(document.getElementById(`m6-fcar-${i}`), 320, y, 600, y, 1250));
    }

    function drawTDM(isStat) {
      document.getElementById('m6-title').textContent = isStat
        ? '③ 统计时分复用 STDM（异步时分：谁有货谁先上桥，绝不浪费空时隙！）'
        : '② 同步时分复用 TDM（固定排队过独木桥：B 没货也得给 B 留空位！）';
      const slots = isStat
        ? [
            { t: 'A#1', c: '#e11d48' }, { t: 'C#1', c: '#059669' }, { t: 'A#2', c: '#e11d48' },
            { t: 'A#3', c: '#e11d48' }, { t: 'C#2', c: '#059669' }, { t: 'A#4', c: '#e11d48' }
          ]
        : [
            { t: 'A', c: '#e11d48' }, { t: 'B(空)', c: '#94a3b8' }, { t: 'C', c: '#059669' },
            { t: 'A', c: '#e11d48' }, { t: 'B(空)', c: '#94a3b8' }, { t: 'C', c: '#059669' }
          ];
      document.getElementById('m6-scene').innerHTML = `
        <g>
          <rect x="52" y="88" width="124" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="#e11d48" stroke-width="2"/>
          <text x="114" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="#e11d48">用户 A (很忙)</text>
          <rect x="52" y="156" width="124" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 3"/>
          <text x="114" y="182" text-anchor="middle" font-size="12" font-weight="700" class="svg-sub">用户 B (空闲)</text>
          <rect x="52" y="224" width="124" height="44" rx="8" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="2"/>
          <text x="114" y="250" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">用户 C (有货)</text>

          <rect x="220" y="142" width="628" height="72" rx="10" fill="var(--svg-panel-alt)" stroke="var(--svg-stroke-strong)" stroke-width="2"/>
          <text x="534" y="130" text-anchor="middle" font-size="12" font-weight="700" class="svg-sub">← 时间轴推进方向（所有用户共享全部频率带宽，按时隙轮流发）</text>
          <g id="m6-tdm-train">
            ${slots.map((s, idx) => `
              <rect x="${idx * 98}" y="0" width="90" height="48" rx="7" fill="${s.c}" opacity="${s.t.includes('空') ? 0.35 : 0.92}"/>
              <text x="${idx * 98 + 45}" y="29" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${s.t}</text>
            `).join('')}
          </g>
          <text x="460" y="308" text-anchor="middle" font-size="12.5" font-weight="700" fill="${isStat ? '#059669' : '#d97706'}">
            ${isStat ? '✅ STDM 动态按需分配（每份带用户标记），线路利用率大大提升！' : '⚠️ 同步 TDM 中用户 B 没有数据，但固定时隙仍被白白空跑浪费！'}
          </text>
        </g>
      `;
      CN.animateMove(document.getElementById('m6-tdm-train'), 290, 154, 240, 154, 1200);
    }

    function drawCDM() {
      document.getElementById('m6-title').textContent = '④ 码分多址 CDM（同屋说正交方言：波形混在一起也能用内积精准还原！）';
      const vecA = codeA.map(v => v * sendA);
      const vecB = codeB.map(v => v * sendB);
      const sumV = vecA.map((v, i) => v + vecB[i]);
      const decA = sumV.reduce((acc, v, i) => acc + v * codeA[i], 0) / 4;
      const decB = sumV.reduce((acc, v, i) => acc + v * codeB[i], 0) / 4;
      const fmt = arr => '[' + arr.map(v => (v > 0 ? '+' + v : '' + v)).join(', ') + ']';
      const bitTxt = d => d === 1 ? '还原出 1 (+1)' : d === -1 ? '还原出 0 (-1)' : '未发送 (0)';

      document.getElementById('m6-scene').innerHTML = `
        <g>
          <rect x="44" y="76" width="228" height="84" rx="10" fill="var(--svg-panel-alt)" stroke="#2563eb" stroke-width="2"/>
          <text x="158" y="102" text-anchor="middle" font-size="12.5" font-weight="700" fill="#2563eb">站 A 码片 ${fmt(codeA)}</text>
          <text x="158" y="125" text-anchor="middle" font-size="12" class="svg-label">发送: ${sendA === 1 ? '比特 1' : sendA === -1 ? '比特 0' : '静默'}</text>
          <text x="158" y="147" text-anchor="middle" font-size="12" font-family="var(--font-mono)" fill="#2563eb">发出 ${fmt(vecA)}</text>

          <rect x="44" y="182" width="228" height="84" rx="10" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="2"/>
          <text x="158" y="208" text-anchor="middle" font-size="12.5" font-weight="700" fill="#059669">站 B 码片 ${fmt(codeB)}</text>
          <text x="158" y="231" text-anchor="middle" font-size="12" class="svg-label">发送: ${sendB === 1 ? '比特 1' : sendB === -1 ? '比特 0' : '静默'}</text>
          <text x="158" y="253" text-anchor="middle" font-size="12" font-family="var(--font-mono)" fill="#059669">发出 ${fmt(vecB)}</text>

          <g id="m6-cdm-mix">
            <rect x="-112" y="-44" width="224" height="88" rx="12" fill="#4f46e5" stroke="#fff" stroke-width="2"/>
            <text x="0" y="-14" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">空中叠加混合波形 S+T</text>
            <text x="0" y="12" text-anchor="middle" font-size="14" font-weight="800" font-family="var(--font-mono)" fill="#fde047">${fmt(sumV)}</text>
            <text x="0" y="32" text-anchor="middle" font-size="11" fill="#e0e7ff">同时间 · 同频带叠加</text>
          </g>

          <rect x="640" y="76" width="236" height="84" rx="10" fill="var(--svg-panel-alt)" stroke="#2563eb" stroke-width="2"/>
          <text x="758" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#2563eb">接收端用 A 码片做内积 ÷ 4</text>
          <text x="758" y="128" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563eb">${bitTxt(decA)}</text>
          <text x="758" y="148" text-anchor="middle" font-size="11" class="svg-sub">B 的干扰被正交抵消为 0！</text>

          <rect x="640" y="182" width="236" height="84" rx="10" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="2"/>
          <text x="758" y="208" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">接收端用 B 码片做内积 ÷ 4</text>
          <text x="758" y="234" text-anchor="middle" font-size="13.5" font-weight="800" fill="#059669">${bitTxt(decB)}</text>
          <text x="758" y="254" text-anchor="middle" font-size="11" class="svg-sub">A 的干扰被正交抵消为 0！</text>

          <text x="460" y="308" text-anchor="middle" font-size="12" font-weight="700" class="svg-label">验证正交性：A · B = (+1)(+1)+(+1)(-1)+(+1)(+1)+(+1)(-1) = 0，因此永不串台！</text>
        </g>
      `;
      CN.animateMove(document.getElementById('m6-cdm-mix'), 390, 172, 460, 172, 1100);
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 动手玩 CDM 码分多址正交解码器（切到第 4 步实时查看内积还原！）</div></div>
      <div class="lab-row">
        <div class="lab-control"><label>站 A 发送：</label>
          <select id="m6-sa"><option value="1" selected>比特 1 (+码片)</option><option value="-1">比特 0 (-码片)</option><option value="0">不发送 (0)</option></select>
        </div>
        <div class="lab-control"><label>站 B 发送：</label>
          <select id="m6-sb"><option value="1">比特 1 (+码片)</option><option value="-1" selected>比特 0 (-码片)</option><option value="0">不发送 (0)</option></select>
        </div>
      </div>
    `;

    const steps = [
      { short: 'FDM频分', caption: '<strong>第 1 步（频分复用 FDM）</strong>：按频率切出互不重叠的子信道，各用户同时传输互不打架。有线电视、无线电台、光纤波分(WDM)都是它！' },
      { short: '同步TDM', caption: '<strong>第 2 步（同步时分复用 TDM）</strong>：所有用户轮流独占全部带宽，每人固定一个时间片；缺点是当用户 B 空闲时，时隙白白浪费！' },
      { short: '统计STDM', caption: '<strong>第 3 步（统计时分复用 STDM）</strong>：不再死板留空位，谁有数据谁动态抢时隙（每块贴上用户标记），极大提高突发数据的线路利用率！' },
      { short: 'CDM码分★', caption: '<strong>第 4 步（码分复用 CDM / CDMA）</strong>：试着改下方站 A / 站 B 发送的比特！即使两个波形在空中混成一团，只要码片正交，接收端做一次规格化内积就能精准还原，互不干扰！' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        if (idx === 0) drawFDM();
        else if (idx === 1) drawTDM(false);
        else if (idx === 2) drawTDM(true);
        else drawCDM();
      }
    });

    document.getElementById('m6-sa').onchange = (e) => { sendA = Number(e.target.value); ctrl.go(3, true); };
    document.getElementById('m6-sb').onchange = (e) => { sendB = Number(e.target.value); ctrl.go(3, true); };
    return ctrl;
  };
})();
