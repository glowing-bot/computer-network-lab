/* ==========================================================================
   模块渲染器：第五章传输层 (M16~M18) + 第六章应用层 (M19~M20)
   ========================================================================== */
(function () {
  const CN = window.CNLab;

  // =========================================================================
  // M16: 进程交付、端口号、Socket 二元组 & UDP vs TCP 首部对比
  // =========================================================================
  CN.renderers.M16 = function (stageEl, labEl) {
    const apps = [
      { id: 'http',   name: '浏览器 HTTP', proto: 'TCP', port: 80,   desc: '访问万维网网页（HTTPS 为 443），必须可靠按序 → 选 TCP！' },
      { id: 'dns',    name: '域名解析 DNS', proto: 'UDP', port: 53,   desc: '短小查询、追求毫秒级低延迟 → 选 UDP！（区传输偶用 TCP）' },
      { id: 'smtp',   name: '发邮件 SMTP', proto: 'TCP', port: 25,   desc: '把信推给邮件服务器，绝不能丢字 → 选 TCP！' },
      { id: 'pop3',   name: '收邮件 POP3', proto: 'TCP', port: 110,  desc: '从服务器拉取邮件（IMAP 为 143）→ 选 TCP！' },
      { id: 'ftp',    name: '文件传输 FTP', proto: 'TCP', port: '21/20', desc: '21 控制连接 + 20 数据连接，全走 TCP，绝不用 UDP！' },
      { id: 'telnet', name: '远程登录 TELNET', proto: 'TCP', port: 23, desc: '终端命令行远程登录 → 选 TCP！' }
    ];
    let selectedApp = apps[0];

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 365" aria-label="进程端口号、Socket二元组与UDP/TCP首部对比">
        ${CN.svgDefs('m16')}
        <rect x="20" y="14" width="880" height="338" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m16-title" x="460" y="42" text-anchor="middle" font-size="14.5" font-weight="800" fill="#2563eb">传输层核心：端口号分用与 Socket 二元组</text>
        <g id="m16-scene"></g>
      </svg>
    `;

    function drawSocketScene() {
      const a = selectedApp;
      const isTcp = a.proto === 'TCP';
      document.getElementById('m16-title').textContent = `Socket 二元组 = (IP地址, 端口号) —— 正在演示：【${a.name}】(${a.proto} 端口 ${a.port})`;
      document.getElementById('m16-scene').innerHTML = `
        <!-- 左侧主机多个进程 -->
        <rect x="44" y="66" width="236" height="252" rx="11" fill="var(--svg-panel-alt)" stroke="var(--svg-stroke-strong)" stroke-width="1.6"/>
        <text x="162" y="90" text-anchor="middle" font-size="13" font-weight="800" class="svg-label">同一台服务器 (IP: 202.120.1.8)</text>
        ${apps.slice(0, 5).map((item, i) => {
          const hit = item.id === a.id;
          return `
            <rect x="60" y="${102 + i * 40}" width="204" height="32" rx="7" fill="${hit ? (item.proto === 'TCP' ? '#2563eb' : '#d97706') : 'var(--svg-panel)'}" stroke="${item.proto === 'TCP' ? '#2563eb' : '#d97706'}" stroke-width="${hit ? 2.4 : 1.2}"/>
            <text x="162" y="${122 + i * 40}" text-anchor="middle" font-size="12" font-weight="700" fill="${hit ? '#fff' : 'var(--svg-text)'}">${item.name} · 端口 ${item.port}</text>
          `;
        }).join('')}

        <!-- 中间 L4 复用/分用漏斗 -->
        <rect x="348" y="138" width="218" height="106" rx="12" fill="${isTcp ? 'rgba(37,99,235,0.13)' : 'rgba(217,119,6,0.14)'}" stroke="${isTcp ? '#2563eb' : '#d97706'}" stroke-width="2.2"/>
        <text x="457" y="170" text-anchor="middle" font-size="14" font-weight="800" fill="${isTcp ? '#2563eb' : '#d97706'}">L4 ${a.proto} 分用器</text>
        <text x="457" y="196" text-anchor="middle" font-size="12.5" font-weight="700" font-family="var(--font-mono)" class="svg-label">Socket = (202.120.1.8, ${a.port})</text>
        <text x="457" y="220" text-anchor="middle" font-size="11" class="svg-sub">熟知端口号范围：0 ~ 1023</text>

        <!-- 右侧 L3 IP 单一入口 -->
        <rect x="634" y="148" width="236" height="86" rx="11" fill="rgba(5,150,105,0.12)" stroke="#059669" stroke-width="2"/>
        <text x="752" y="182" text-anchor="middle" font-size="13.5" font-weight="800" fill="#059669">下层 L3 IP 数据报到达</text>
        <text x="752" y="208" text-anchor="middle" font-size="12" class="svg-label">目的 IP 相同，全靠【目的端口】分派！</text>

        <line x1="634" y1="191" x2="566" y2="191" stroke="#059669" stroke-width="3" marker-end="url(#m16-arr-green)"/>
        <line x1="348" y1="191" x2="280" y2="191" stroke="${isTcp ? '#2563eb' : '#d97706'}" stroke-width="3" marker-end="url(#m16-arr-blue)"/>

        <g id="m16-pkt"><rect x="-46" y="-13" width="92" height="26" rx="13" fill="${isTcp ? '#2563eb' : '#d97706'}" stroke="#fff" stroke-width="2"/><text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">Port ${a.port}</text></g>
        <text x="580" y="302" text-anchor="middle" font-size="12.5" font-weight="700" fill="${isTcp ? '#2563eb' : '#d97706'}">${a.desc}</text>
      `;
      CN.animateMove(document.getElementById('m16-pkt'), 690, 191, 310, 191, 1200);
    }

    function drawHeadersCompare() {
      document.getElementById('m16-title').textContent = '★ UDP 8 字节超轻首部 vs TCP 20 字节全能首部（21-22 判断 10 必考！）';
      document.getElementById('m16-scene').innerHTML = `
        <!-- 左侧 UDP 8 字节首部 -->
        <rect x="44" y="68" width="374" height="248" rx="11" fill="var(--svg-panel-alt)" stroke="#d97706" stroke-width="2"/>
        <text x="231" y="96" text-anchor="middle" font-size="14" font-weight="800" fill="#d97706">UDP 首部（仅固定 8 字节 · 寄明信片）</text>
        <rect x="64" y="114" width="164" height="44" rx="6" fill="#d97706"/><text x="146" y="141" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">16位源端口号 (2B)</text>
        <rect x="234" y="114" width="164" height="44" rx="6" fill="#d97706"/><text x="316" y="141" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">16位目的端口号 (2B)</text>
        <rect x="64" y="164" width="164" height="44" rx="6" fill="#f59e0b"/><text x="146" y="191" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">16位 UDP 长度 (2B)</text>
        <rect x="234" y="164" width="164" height="44" rx="6" fill="#f59e0b"/><text x="316" y="191" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">16位检验和 (2B)</text>
        <rect x="64" y="222" width="334" height="78" rx="8" fill="rgba(239,68,68,0.1)" stroke="#ef4444"/>
        <text x="231" y="248" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ef4444">🚨 考场高频坑：UDP 没有序号与确认号！</text>
        <text x="231" y="270" text-anchor="middle" font-size="11.5" class="svg-label">• 无连接、不可靠、面向报文、无拥塞控制</text>
        <text x="231" y="289" text-anchor="middle" font-size="11.5" class="svg-label">• 用 UDP 时可靠性只能由【用户应用程序】保证！</text>

        <!-- 右侧 TCP 20 字节首部 -->
        <rect x="444" y="68" width="432" height="248" rx="11" fill="var(--svg-panel-alt)" stroke="#2563eb" stroke-width="2"/>
        <text x="660" y="96" text-anchor="middle" font-size="14" font-weight="800" fill="#2563eb">TCP 首部（最小 20 字节 · 签正式合同）</text>
        <rect x="462" y="108" width="194" height="32" rx="5" fill="#2563eb"/><text x="559" y="129" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">16位源端口</text>
        <rect x="662" y="108" width="196" height="32" rx="5" fill="#2563eb"/><text x="760" y="129" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">16位目的端口</text>
        <rect x="462" y="144" width="396" height="32" rx="5" fill="#4f46e5"/><text x="660" y="165" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">★ 32位序列号 seq（本段第 1 个数据字节编号）</text>
        <rect x="462" y="180" width="396" height="32" rx="5" fill="#7c3aed"/><text x="660" y="201" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">★ 32位确认号 ack（期望收到的下一个字节序号）</text>
        <rect x="462" y="216" width="246" height="34" rx="5" fill="#e11d48"/><text x="585" y="237" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">★ 标志位: ACK / RST / SYN / FIN</text>
        <rect x="714" y="216" width="144" height="34" rx="5" fill="#059669"/><text x="786" y="237" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">★ 16位窗口 rwnd</text>
        <rect x="462" y="254" width="194" height="28" rx="5" fill="#64748b"/><text x="559" y="272" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">16位检验和</text>
        <rect x="662" y="254" width="196" height="28" rx="5" fill="#64748b"/><text x="760" y="272" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">16位紧急指针</text>
        <rect x="462" y="286" width="396" height="22" rx="5" fill="rgba(5,150,105,0.2)" stroke="#059669"/><text x="660" y="301" text-anchor="middle" font-size="11" font-weight="700" fill="#059669">选项：★ MSS（最大报文段长度，默认 1460B，防 IP 分片）</text>
      `;
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 点击不同应用软件，查看它绑定的熟知端口、Socket 二元组与选用 TCP/UDP 的原因！</div></div>
      <div class="lab-row">
        ${apps.map((a, i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-app="${a.id}">${a.name} (${a.proto} ${a.port})</button>`).join('')}
      </div>
    `;

    const steps = [
      { short: '端口与Socket', caption: '<strong>第 1 步（进程间交付 &amp; Socket 二元组 · 23-24 判3）</strong>：IP 找到主机，<strong>端口号</strong>找到具体软件进程！每个 TCP 通信端点由二元组 <code>(IP地址, 端口号)</code> 唯一标识，熟知端口范围 <code>0~1023</code>！' },
      { short: 'UDP vs TCP首部★', caption: '<strong>第 2 步（★UDP 8B 首部 vs TCP 20B 首部对比）</strong>：仔细看左右两张表！<strong>UDP 只有 4 个字段（8 字节），根本没有序号和确认号！</strong>TCP 拥有 <code>seq/ack/SYN/FIN/ACK/RST/rwnd/MSS</code>，才能撑起可靠传输！' },
      { short: '选UDP还是TCP?', caption: '<strong>第 3 步（如何选型？· 23-24 单9 &amp; 简3）</strong>：要飞快低延迟（DNS/视频/语音/DHCP）→ 选 <strong>UDP</strong>（若需可靠由应用程序自己管）；要绝对完整不丢字（HTTP/FTP/SMTP/POP3）→ 必选 <strong>TCP</strong>（面向连接、点对点、可靠、全双工、字节流）！' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        if (idx === 1) drawHeadersCompare();
        else drawSocketScene();
      }
    });

    labEl.querySelectorAll('[data-app]').forEach(btn => {
      btn.onclick = () => {
        selectedApp = apps.find(x => x.id === btn.dataset.app) || apps[0];
        labEl.querySelectorAll('[data-app]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        ctrl.go(0, true);
      };
    });
    return ctrl;
  };

  // =========================================================================
  // M17: TCP 三次握手、四次挥手 & 序号/确认号实战计算台 (23-24计4 & 21-22综2)
  // =========================================================================
  CN.renderers.M17 = function (stageEl, labEl) {
    let calcPreset = '2324'; // '2324' | '2122'
    let seg1Lost = false;

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 370" aria-label="TCP三次握手、四次挥手与序号计算">
        ${CN.svgDefs('m17')}
        <rect x="20" y="14" width="880" height="342" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m17-title" x="460" y="40" text-anchor="middle" font-size="14.5" font-weight="800" fill="#2563eb">TCP 三次握手建立连接</text>

        <rect x="118" y="54" width="150" height="34" rx="8" fill="#2563eb"/>
        <text x="193" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">客户端 A (Client)</text>
        <line x1="193" y1="88" x2="193" y2="338" stroke="#2563eb" stroke-width="3"/>

        <rect x="652" y="54" width="150" height="34" rx="8" fill="#059669"/>
        <text x="727" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">服务器 B (Server)</text>
        <line x1="727" y1="88" x2="727" y2="338" stroke="#059669" stroke-width="3"/>

        <g id="m17-scene"></g>
        <g id="m17-pkt" style="opacity:0">
          <rect x="-76" y="-14" width="152" height="28" rx="14" fill="#4f46e5" stroke="#fff" stroke-width="2"/>
          <text id="m17-pkt-t" x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">SYN</text>
        </g>
      </svg>
    `;

    function drawHandshake(stage) {
      document.getElementById('m17-title').textContent = '★ TCP 三次握手建立连接（21-22 简答 1 必会画图！）';
      let lines = '';
      if (stage >= 0) {
        lines += `
          <line x1="193" y1="112" x2="727" y2="146" stroke="#2563eb" stroke-width="2.8" marker-end="url(#m17-arr-blue)"/>
          <text x="460" y="118" text-anchor="middle" font-size="12.5" font-weight="700" fill="#2563eb">① SYN = 1, seq = x（“喂，听得见吗？”）</text>
          <text x="108" y="122" text-anchor="middle" font-size="11" font-weight="700" fill="#2563eb">SYN-SENT</text>
        `;
      }
      if (stage >= 1) {
        lines += `
          <line x1="727" y1="176" x2="193" y2="212" stroke="#059669" stroke-width="2.8" marker-end="url(#m17-arr-green)"/>
          <text x="460" y="184" text-anchor="middle" font-size="12.5" font-weight="700" fill="#059669">② SYN = 1, ACK = 1, seq = y, ack = x + 1（“听得见，你听得见我吗？”）</text>
          <text x="812" y="186" text-anchor="middle" font-size="11" font-weight="700" fill="#059669">SYN-RCVD</text>
        `;
      }
      if (stage >= 2) {
        lines += `
          <line x1="193" y1="246" x2="727" y2="282" stroke="#4f46e5" stroke-width="2.8" marker-end="url(#m17-arr-indigo)"/>
          <text x="460" y="254" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4f46e5">③ ACK = 1, seq = x + 1, ack = y + 1（“听得见！双方进入 ESTABLISHED！”）</text>
          <rect x="275" y="302" width="370" height="32" rx="8" fill="rgba(5,150,105,0.14)" stroke="#059669"/>
          <text x="460" y="323" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">✅ 为什么不能两次？防止失效的旧连接请求突然到达浪费服务器资源！</text>
        `;
      }
      document.getElementById('m17-scene').innerHTML = lines;

      const pkt = document.getElementById('m17-pkt');
      const txt = document.getElementById('m17-pkt-t');
      if (stage === 0) { pkt.querySelector('rect').setAttribute('fill', '#2563eb'); txt.textContent = 'SYN=1, seq=x'; CN.animateMove(pkt, 200, 112, 710, 146, 1200); }
      else if (stage === 1) { pkt.querySelector('rect').setAttribute('fill', '#059669'); txt.textContent = 'SYN+ACK, ack=x+1'; CN.animateMove(pkt, 710, 176, 200, 212, 1200); }
      else { pkt.querySelector('rect').setAttribute('fill', '#4f46e5'); txt.textContent = 'ACK=1, ack=y+1'; CN.animateMove(pkt, 200, 246, 710, 282, 1200); }
    }

    function drawSeqCalc() {
      const is2324 = calcPreset === '2324';
      document.getElementById('m17-title').textContent = is2324
        ? `★ 23-24 计算第 4 题实战（seq=70, seq=90, ack=180 ${seg1Lost ? '· ⚡第1段丢失模式!' : '· 正常送达'}）`
        : '★ 21-22 综合第 2 题实战（连续 3 段 seq=90, 120, 150 → 最终 ack=200）';

      if (is2324) {
        const ackVal = seg1Lost ? 70 : 180;
        document.getElementById('m17-scene').innerHTML = `
          ${seg1Lost
            ? `<line x1="193" y1="108" x2="460" y2="128" stroke="#ef4444" stroke-width="2.6" stroke-dasharray="6 5"/><text x="480" y="132" font-size="18">💥</text><text x="330" y="106" text-anchor="middle" font-size="12" font-weight="700" fill="#ef4444">第1段 seq=70 (70~89共20B) 半路丢失！</text>`
            : `<line x1="193" y1="108" x2="727" y2="138" stroke="#2563eb" stroke-width="2.6" marker-end="url(#m17-arr-blue)"/><text x="460" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="#2563eb">第1段: seq=70（含字节 70~89，共 90-70 = 20 字节）→ B可回 ack=90</text>`
          }
          <line x1="193" y1="176" x2="727" y2="206" stroke="#4f46e5" stroke-width="2.6" marker-end="url(#m17-arr-indigo)"/>
          <text x="460" y="182" text-anchor="middle" font-size="12" font-weight="700" fill="#4f46e5">第2段: seq=90（含字节 90~179，共 180-90 = 90 字节）正常到达 B！</text>

          <line x1="727" y1="248" x2="193" y2="274" stroke="${seg1Lost ? '#ef4444' : '#059669'}" stroke-width="3" marker-end="url(#m17-arr-${seg1Lost ? 'rose' : 'green'})"/>
          <text x="460" y="234" text-anchor="middle" font-size="13" font-weight="800" fill="${seg1Lost ? '#ef4444' : '#059669'}">
            ${seg1Lost ? '🚨 累积确认大坑：第1段没到，B 回的确认号依然死死卡在 ack = 70！' : '✅ 两段均按序收齐 → B 回复确认号 ack = 180（期待下一个 180 号字节）'}
          </text>
          <rect x="235" y="298" width="450" height="40" rx="8" fill="rgba(79,70,229,0.1)" stroke="#4f46e5"/>
          <text x="460" y="323" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4f46e5">答案速览：(1) 20B  |  (2) 90  |  (3) 90B  |  (4) 丢第1段回 ack = ${ackVal}！</text>
        `;
        const pkt = document.getElementById('m17-pkt');
        pkt.querySelector('rect').setAttribute('fill', seg1Lost ? '#ef4444' : '#059669');
        document.getElementById('m17-pkt-t').textContent = `确认号 ack = ${ackVal}`;
        CN.animateMove(pkt, 680, 254, 275, 272, 1250);
      } else {
        document.getElementById('m17-scene').innerHTML = `
          <line x1="193" y1="104" x2="727" y2="128" stroke="#2563eb" stroke-width="2.5" marker-end="url(#m17-arr-blue)"/>
          <text x="460" y="108" text-anchor="middle" font-size="12" font-weight="700" fill="#2563eb">第1段 seq=90（90~119，共 120-90 = 30B）→ 收完回 ack=120</text>
          <line x1="193" y1="154" x2="727" y2="178" stroke="#4f46e5" stroke-width="2.5" marker-end="url(#m17-arr-indigo)"/>
          <text x="460" y="158" text-anchor="middle" font-size="12" font-weight="700" fill="#4f46e5">第2段 seq=120（120~149，共 150-120 = 30B）</text>
          <line x1="193" y1="204" x2="727" y2="228" stroke="#7c3aed" stroke-width="2.5" marker-end="url(#m17-arr-violet)"/>
          <text x="460" y="208" text-anchor="middle" font-size="12" font-weight="700" fill="#7c3aed">第3段 seq=150（150~199，共 200-150 = 50B）</text>
          <line x1="727" y1="254" x2="193" y2="282" stroke="#059669" stroke-width="3" marker-end="url(#m17-arr-green)"/>
          <text x="460" y="262" text-anchor="middle" font-size="13" font-weight="800" fill="#059669">✅ 收到第 3 段后，B 累积回复确认号 ack = 200！</text>
          <rect x="235" y="298" width="450" height="38" rx="8" fill="rgba(5,150,105,0.12)" stroke="#059669"/>
          <text x="460" y="322" text-anchor="middle" font-size="12.5" font-weight="700" fill="#059669">21-22 答案：(1) 30B、30B  |  (2) ack = 120  |  (3) 200 - 150 = 50B！</text>
        `;
        const pkt = document.getElementById('m17-pkt');
        pkt.querySelector('rect').setAttribute('fill', '#059669');
        document.getElementById('m17-pkt-t').textContent = '确认号 ack = 200';
        CN.animateMove(pkt, 710, 254, 200, 282, 1250);
      }
    }

    function drawTeardown() {
      document.getElementById('m17-title').textContent = '★ TCP 四次挥手释放连接（因为全双工，双方必须各自独立说“我说完了 FIN”！）';
      document.getElementById('m17-scene').innerHTML = `
        <line x1="193" y1="104" x2="727" y2="128" stroke="#e11d48" stroke-width="2.6" marker-end="url(#m17-arr-rose)"/>
        <text x="460" y="108" text-anchor="middle" font-size="12" font-weight="700" fill="#e11d48">① A → B：FIN=1, seq=u（我说完了，不发了！）</text>

        <line x1="727" y1="146" x2="193" y2="170" stroke="#d97706" stroke-width="2.6" marker-end="url(#m17-arr-amber)"/>
        <text x="460" y="150" text-anchor="middle" font-size="12" font-weight="700" fill="#d97706">② B → A：ACK=1, ack=u+1（收到！等我把剩下的话说完...半关闭）</text>

        <line x1="727" y1="198" x2="193" y2="222" stroke="#e11d48" stroke-width="2.6" marker-end="url(#m17-arr-rose)"/>
        <text x="460" y="202" text-anchor="middle" font-size="12" font-weight="700" fill="#e11d48">③ B → A：FIN=1, ACK=1, seq=w, ack=u+1（我也说完了！）</text>

        <line x1="193" y1="246" x2="727" y2="272" stroke="#059669" stroke-width="2.6" marker-end="url(#m17-arr-green)"/>
        <text x="460" y="252" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">④ A → B：ACK=1, seq=u+1, ack=w+1（好的再见！）</text>

        <rect x="34" y="252" width="150" height="58" rx="8" fill="rgba(217,119,6,0.16)" stroke="#d97706" stroke-width="1.8"/>
        <text x="109" y="276" text-anchor="middle" font-size="12" font-weight="800" fill="#d97706">TIME-WAIT</text>
        <text x="109" y="296" text-anchor="middle" font-size="11" class="svg-label">等待 2MSL 再关闭</text>

        <rect x="235" y="296" width="510" height="40" rx="8" fill="rgba(79,70,229,0.09)" stroke="#4f46e5"/>
        <text x="490" y="320" text-anchor="middle" font-size="12" font-weight="700" fill="#4f46e5">为什么等 2MSL？① 怕第④次 ACK 丢了 B 会重传 FIN；② 等旧残留报文在网中消亡！</text>
      `;
      const pkt = document.getElementById('m17-pkt');
      pkt.querySelector('rect').setAttribute('fill', '#059669');
      document.getElementById('m17-pkt-t').textContent = '④ ACK (等2MSL)';
      CN.animateMove(pkt, 200, 246, 710, 272, 1250);
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 TCP 序号/确认号真题计算台（一键切换 23-24 &amp; 21-22 真题，亲手测丢包累积确认！）</div></div>
      <div class="lab-row">
        <button class="lab-btn active" id="m17-2324-ok">📌 23-24 计4：正常到达 (ack=180)</button>
        <button class="lab-btn danger" id="m17-2324-lost">💥 23-24 计4(4)：第1段丢失 (ack=70!)</button>
        <button class="lab-btn" id="m17-2122">📌 21-22 综2：三段连续 (90/120/150→200)</button>
      </div>
    `;

    const steps = [
      { short: '握手① SYN', caption: '<strong>第 1 步（三次握手 ①）</strong>：客户端 A 发送连接请求 <code>SYN=1, seq=x</code>，进入 <code>SYN-SENT</code> 状态，测试 A→B 发送链路。' },
      { short: '握手② SYN+ACK', caption: '<strong>第 2 步（三次握手 ②）</strong>：服务器 B 同意建连，发回 <code>SYN=1, ACK=1, seq=y, ack=x+1</code>（确认号=对方序号+1！），证明 B 既能收也能发！' },
      { short: '握手③ ACK', caption: '<strong>第 3 步（三次握手 ③）</strong>：客户端 A 回复 <code>ACK=1, seq=x+1, ack=y+1</code>，双方进入 <code>ESTABLISHED</code> 正式传数据！' },
      { short: '序号实战计算★', caption: '<strong>第 4 步（★23-24 &amp; 21-22 真题序号计算台）</strong>：点下方红色按钮模拟“第 1 段丢失但第 2 段到达”！亲眼记住 <strong>TCP 累积确认：没收到 70~89，确认号永远死等 70！</strong>' },
      { short: '四次挥手★', caption: '<strong>第 5 步（★TCP 四次挥手 &amp; TIME-WAIT 2MSL）</strong>：TCP 是全双工，A 说完发 FIN 后，B 先回 ACK（半关闭）继续把剩余数据发完，再发 FIN；A 回最后一个 ACK 后须等 <strong>2MSL</strong> 再彻底关闭！' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        if (idx <= 2) drawHandshake(idx);
        else if (idx === 3) drawSeqCalc();
        else drawTeardown();
      }
    });

    function setM17Active(id) {
      ['m17-2324-ok', 'm17-2324-lost', 'm17-2122'].forEach(bid => {
        document.getElementById(bid).classList.toggle('active', bid === id);
      });
    }
    document.getElementById('m17-2324-ok').onclick = () => { calcPreset = '2324'; seg1Lost = false; setM17Active('m17-2324-ok'); ctrl.go(3, true); };
    document.getElementById('m17-2324-lost').onclick = () => { calcPreset = '2324'; seg1Lost = true; setM17Active('m17-2324-lost'); ctrl.go(3, true); };
    document.getElementById('m17-2122').onclick = () => { calcPreset = '2122'; seg1Lost = false; setM17Active('m17-2122'); ctrl.go(3, true); };
    return ctrl;
  };

  // =========================================================================
  // M18: TCP 流量控制 (滑动窗口+持续计时器) vs 拥塞控制 (交互锯齿曲线图)
  // =========================================================================
  CN.renderers.M18 = function (stageEl, labEl) {
    // 拥塞控制曲线交互数据状态
    let rwnd = 24;
    let cwndPoints = [1, 2, 4, 8, 16, 17, 18, 19, 20, 21, 22, 23, 24];
    let ssthresh = 16;
    let eventNote = '初始状态：ssthresh=16，1→16 慢启动指数翻倍，16→24 拥塞避免线性 +1！';

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 375" aria-label="TCP流量控制与拥塞控制">
        ${CN.svgDefs('m18')}
        <rect x="20" y="14" width="880" height="348" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m18-title" x="460" y="40" text-anchor="middle" font-size="14.5" font-weight="800" fill="#2563eb">TCP 流量控制 vs 拥塞控制</text>
        <g id="m18-scene"></g>
      </svg>
    `;

    function drawFlowControl(isZero) {
      const swnd = isZero ? 0 : Math.min(rwnd, 18);
      document.getElementById('m18-title').textContent = isZero
        ? '★ 流量控制零窗口死锁 & 持续计时器（对方喊 rwnd=0 吃饱了，隔会儿敲门探测！）'
        : `★ 流量控制 · 滑动窗口机制（防接收方缓冲区溢出 · 当前 rwnd=${rwnd}, 发送窗口 swnd=min(rwnd,cwnd)=${swnd}）`;

      document.getElementById('m18-scene').innerHTML = `
        <!-- 发送方滑动窗口条 -->
        <text x="58" y="84" font-size="13" font-weight="700" class="svg-label">发送方字节流与发送窗口：</text>
        <rect x="58" y="96" width="180" height="46" rx="6" fill="rgba(5,150,105,0.22)" stroke="#059669" stroke-width="1.6"/>
        <text x="148" y="124" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">已发送并已确认</text>

        <rect x="242" y="92" width="${isZero ? 14 : 330}" height="54" rx="8" fill="rgba(37,99,235,0.16)" stroke="#2563eb" stroke-width="2.6"/>
        ${isZero
          ? `<text x="360" y="124" font-size="13" font-weight="800" fill="#ef4444">🚫 发送窗口 = 0（暂停发送，启动【持续计时器】！）</text>`
          : `<rect x="250" y="100" width="150" height="38" rx="5" fill="#2563eb"/><text x="325" y="123" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">已发送未确认</text>
             <rect x="406" y="100" width="158" height="38" rx="5" fill="#60a5fa"/><text x="485" y="123" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">允许立刻发送 (可用窗口)</text>`
        }

        <rect x="580" y="96" width="282" height="46" rx="6" fill="var(--svg-panel-alt)" stroke="var(--svg-stroke)"/>
        <text x="721" y="124" text-anchor="middle" font-size="12" class="svg-sub">暂不允许发送（等窗口右滑）</text>

        <!-- 接收方反馈交互 -->
        <rect x="58" y="182" width="230" height="90" rx="10" fill="var(--svg-panel-alt)" stroke="#2563eb" stroke-width="2"/>
        <text x="173" y="214" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2563eb">发送方 A</text>
        <text x="173" y="240" text-anchor="middle" font-size="12" class="svg-label">swnd = min(rwnd, cwnd)</text>
        <text x="173" y="260" text-anchor="middle" font-size="11" fill="#d97706" font-weight="700">${isZero ? '⏱️ 持续计时器定时发 1B 探测' : '随 ACK 通告动态滑动'}</text>

        <rect x="632" y="182" width="230" height="90" rx="10" fill="var(--svg-panel-alt)" stroke="${isZero ? '#ef4444' : '#059669'}" stroke-width="2"/>
        <text x="747" y="214" text-anchor="middle" font-size="13.5" font-weight="800" fill="${isZero ? '#ef4444' : '#059669'}">接收方 B 缓冲区</text>
        <text x="747" y="240" text-anchor="middle" font-size="12.5" font-weight="800" fill="${isZero ? '#ef4444' : '#059669'}">剩余空间 rwnd = ${isZero ? 0 : rwnd}</text>
        <text x="747" y="260" text-anchor="middle" font-size="11" class="svg-sub">${isZero ? '缓冲区爆满！喊停发！' : '吃得下，欢迎继续发！'}</text>

        <line x1="632" y1="227" x2="288" y2="227" stroke="${isZero ? '#ef4444' : '#059669'}" stroke-width="3" marker-end="url(#m18-arr-${isZero ? 'rose' : 'green'})"/>
        <g id="m18-rwnd-pkt">
          <rect x="-86" y="-15" width="172" height="30" rx="15" fill="${isZero ? '#ef4444' : '#059669'}" stroke="#fff" stroke-width="2"/>
          <text x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">${isZero ? '⚠️ ACK: rwnd = 0 (满!)' : `ACK 通告: rwnd = ${rwnd}`}</text>
        </g>

        <rect x="58" y="294" width="804" height="48" rx="9" fill="rgba(79,70,229,0.09)" stroke="#4f46e5"/>
        <text x="460" y="323" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4f46e5">
          ${isZero ? '💡 为什么要【持续计时器】？防止后来 B 消化完发出的“rwnd>0 恢复通知”半路丢了，导致双方永远干等死锁！' : '✅ 23-24 单8 必记：流量控制是端到端机制，专门用来防止【接收方缓冲区溢出】！'}
        </text>
      `;
      CN.animateMove(document.getElementById('m18-rwnd-pkt'), 590, 227, 340, 227, 1200);
    }

    function drawCongestionChart() {
      document.getElementById('m18-title').textContent = '★ TCP 拥塞控制锯齿曲线实验室（慢启动 / 拥塞避免 / 快重传 / 快恢复）';
      const ox = 84, oy = 296, gw = 770, gh = 220;
      const maxY = 28;
      const n = Math.max(12, cwndPoints.length - 1);
      const sx = i => ox + (i / n) * gw;
      const sy = v => oy - (Math.min(v, maxY) / maxY) * gh;

      const pathD = cwndPoints.map((v, i) => `${i === 0 ? 'M' : 'L'} ${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join(' ');
      const thY = sy(ssthresh);

      document.getElementById('m18-scene').innerHTML = `
        <!-- 坐标轴与网格 -->
        <line x1="${ox}" y1="${oy - gh}" x2="${ox}" y2="${oy}" stroke="var(--svg-stroke-strong)" stroke-width="2"/>
        <line x1="${ox}" y1="${oy}" x2="${ox + gw}" y2="${oy}" stroke="var(--svg-stroke-strong)" stroke-width="2"/>
        ${[0, 8, 16, 24].map(v => `
          <line x1="${ox}" y1="${sy(v)}" x2="${ox + gw}" y2="${sy(v)}" stroke="var(--svg-grid)" stroke-dasharray="4 4"/>
          <text x="${ox - 10}" y="${sy(v) + 4}" text-anchor="end" font-size="11.5" font-family="var(--font-mono)" class="svg-sub">${v}</text>
        `).join('')}
        <text x="${ox - 10}" y="${oy - gh - 10}" text-anchor="end" font-size="12" font-weight="700" class="svg-label">cwnd</text>
        <text x="${ox + gw / 2}" y="${oy + 22}" text-anchor="middle" font-size="12" font-weight="700" class="svg-sub">传输轮次 (RTT) →</text>

        <!-- ssthresh 门限虚线 -->
        <line x1="${ox}" y1="${thY}" x2="${ox + gw}" y2="${thY}" stroke="#d97706" stroke-width="2" stroke-dasharray="8 5"/>
        <rect x="${ox + 10}" y="${thY - 26}" width="196" height="20" rx="5" fill="var(--svg-panel)" stroke="#d97706" stroke-width="1"/>
        <text x="${ox + 108}" y="${thY - 12}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#d97706">当前慢启动门限 ssthresh = ${ssthresh}</text>

        <!-- cwnd 锯齿曲线 -->
        <path id="m18-cwnd-path" d="${pathD}" fill="none" stroke="#2563eb" stroke-width="3.4" stroke-linejoin="round"/>
        ${cwndPoints.map((v, i) => `
          <circle cx="${sx(i).toFixed(1)}" cy="${sy(v).toFixed(1)}" r="4.5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/>
          <text x="${sx(i).toFixed(1)}" y="${sy(v) - 9}" text-anchor="middle" font-size="10.5" font-weight="700" font-family="var(--font-mono)" fill="#2563eb">${v}</text>
        `).join('')}

        <rect x="58" y="324" width="804" height="30" rx="7" fill="rgba(37,99,235,0.1)" stroke="#2563eb"/>
        <text x="460" y="344" text-anchor="middle" font-size="12" font-weight="700" fill="#2563eb">${eventNote}</text>
      `;
      CN.animateStrokeDraw(document.getElementById('m18-cwnd-path'), 1350);
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 动手触发两种拥塞事件，实时画出 TCP 拥塞控制锯齿曲线！</div></div>
      <div class="lab-row">
        <button class="lab-btn active" id="m18-reset">🔄 初始曲线 (慢启动→拥塞避免)</button>
        <button class="lab-btn" id="m18-3ack">⚡ 触发【3 个重复 ACK】(快重传+快恢复：减半!)</button>
        <button class="lab-btn danger" id="m18-to">💥 触发【超时重传】(重度拥塞：直接跌回 1!)</button>
      </div>
    `;

    const steps = [
      { short: '滑动窗口', caption: '<strong>第 1 步（★流量控制 · 滑动窗口机制）</strong>：发送方一次连续发送窗口内的多组数据（不再像停-等那样干等），接收方通过 ACK 报回自己的剩余胃口 <code>rwnd</code>，防止<strong>接收方缓冲区溢出</strong>！' },
      { short: '零窗口死锁', caption: '<strong>第 2 步（持续计时器防零窗口死锁）</strong>：当接收方喊 <code>rwnd=0</code> 时发送方停发并启动<strong>持续计时器</strong>；计时一到就派 1 字节探测包敲门询问，彻底杜绝“恢复通知丢失→双方死等”！' },
      { short: '慢启动&拥避', caption: '<strong>第 3 步（拥塞控制：慢启动 + 拥塞避免）</strong>：看蓝色锯齿线！<code>cwnd &lt; ssthresh(16)</code> 时每轮<strong>翻倍(1→2→4→8→16)</strong>快速探测带宽（慢启动）；达到门限后改<strong>每轮 +1</strong> 缓慢试探（拥塞避免）！' },
      { short: '快恢复vs超时★', caption: '<strong>第 4 步（两种拥塞事件 &amp; 发送窗口终极公式！）</strong>：点下方两个按钮亲眼对比：<strong>3 个重复 ACK</strong>(轻度拥塞)→减半进入快恢复；<strong>超时</strong>(重度拥塞)→门限减半且 <code>cwnd</code> 摔回 1！最终 <strong>发送窗口 = min(rwnd, cwnd)</strong>！' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        if (idx === 0) drawFlowControl(false);
        else if (idx === 1) drawFlowControl(true);
        else drawCongestionChart();
      }
    });

    function setM18Active(id) {
      ['m18-reset', 'm18-3ack', 'm18-to'].forEach(bid => {
        document.getElementById(bid).classList.toggle('active', bid === id);
      });
    }
    document.getElementById('m18-reset').onclick = () => {
      ssthresh = 16;
      cwndPoints = [1, 2, 4, 8, 16, 17, 18, 19, 20, 21, 22, 23, 24];
      eventNote = '初始曲线：1→16 慢启动指数增长；16→24 拥塞避免线性 +1！';
      setM18Active('m18-reset');
      ctrl.go(2, true);
    };
    document.getElementById('m18-3ack').onclick = () => {
      ssthresh = 12; // 24 / 2
      cwndPoints = [1, 2, 4, 8, 16, 17, 18, 19, 20, 24, 12, 13, 14, 15, 16];
      eventNote = '⚡ 收到 3 个冗余 ACK（轻度拥塞）→ 快重传 + 快恢复：ssthresh=24/2=12，cwnd 直接置 12 线性 +1！';
      setM18Active('m18-3ack');
      ctrl.go(3, true);
    };
    document.getElementById('m18-to').onclick = () => {
      ssthresh = 12; // 24 / 2
      cwndPoints = [1, 2, 4, 8, 16, 20, 24, 1, 2, 4, 8, 12, 13, 14];
      eventNote = '💥 发生超时重传（重度拥塞）→ ssthresh=24/2=12，cwnd 重摔回 1 重新慢启动（1→2→4→8→12→13）！';
      setM18Active('m18-to');
      ctrl.go(3, true);
    };
    return ctrl;
  };

  // =========================================================================
  // M19: DNS 域名树与递归/迭代解析 & HTTP 持续/流水线性能对比
  // =========================================================================
  CN.renderers.M19 = function (stageEl, labEl) {
    let httpMode = 'non-persist'; // non-persist | persist-nopipe | persist-pipe

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 365" aria-label="DNS解析与HTTP性能对比">
        ${CN.svgDefs('m19')}
        <rect x="20" y="14" width="880" height="338" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m19-title" x="460" y="42" text-anchor="middle" font-size="14.5" font-weight="800" fill="#7c3aed">DNS 域名系统与 HTTP 性能对比</text>
        <g id="m19-scene"></g>
      </svg>
    `;

    function drawDNSTree() {
      document.getElementById('m19-title').textContent = '19-20 简答 4 真题：以 www.sdufe.edu.cn 为例透视层次树状域名空间（由右向左！）';
      const nodes = [
        { x: 460, y: 84,  t: '根域  (.)',         c: '#e11d48', sub: '全球根域名服务器' },
        { x: 260, y: 158, t: '顶级域名 .com',      c: '#94a3b8', sub: '通用顶级域' },
        { x: 460, y: 158, t: '顶级域名 .cn ★',     c: '#d97706', sub: '国家顶级域名(中国)' },
        { x: 660, y: 158, t: '顶级域名 .org',      c: '#94a3b8', sub: '非营利组织' },
        { x: 460, y: 232, t: '二级域名 .edu.cn',   c: '#059669', sub: '中国教育科研机构' },
        { x: 310, y: 304, t: '三级域名 sdufe.edu.cn', c: '#2563eb', sub: '山东财经大学权限域' },
        { x: 610, y: 304, t: '主机名 www.sdufe.edu.cn', c: '#7c3aed', sub: '具体 Web 服务器主机' }
      ];
      document.getElementById('m19-scene').innerHTML = `
        <line x1="460" y1="104" x2="260" y2="138" stroke="var(--svg-stroke)"/>
        <line x1="460" y1="104" x2="460" y2="138" stroke="#d97706" stroke-width="3"/>
        <line x1="460" y1="104" x2="660" y2="138" stroke="var(--svg-stroke)"/>
        <line x1="460" y1="178" x2="460" y2="212" stroke="#059669" stroke-width="3"/>
        <line x1="460" y1="252" x2="310" y2="284" stroke="#2563eb" stroke-width="3"/>
        <line x1="395" y1="304" x2="505" y2="304" stroke="#7c3aed" stroke-width="3" marker-end="url(#m19-arr-violet)"/>

        <g id="m19-tree-g">
          ${nodes.map(nd => `
            <rect x="${nd.x - 90}" y="${nd.y - 22}" width="180" height="44" rx="9" fill="var(--svg-panel-alt)" stroke="${nd.c}" stroke-width="${nd.c === '#94a3b8' ? 1.2 : 2.2}"/>
            <text x="${nd.x}" y="${nd.y - 2}" text-anchor="middle" font-size="12" font-weight="800" fill="${nd.c}">${nd.t}</text>
            <text x="${nd.x}" y="${nd.y + 15}" text-anchor="middle" font-size="10.5" class="svg-sub">${nd.sub}</text>
          `).join('')}
        </g>
      `;
      CN.animateMove(document.getElementById('m19-tree-g'), 0, -18, 0, 0, 1050);
    }

    function drawDNSQuery(isIter) {
      document.getElementById('m19-title').textContent = isIter
        ? '★ DNS 典型实际流程：主机→本地(递归)，本地→根→TLD→权限(迭代查询 · UDP 53)！'
        : 'DNS 递归查询（主机委托本地域名服务器全权跑腿代查）';

      document.getElementById('m19-scene').innerHTML = `
        <rect x="44" y="160" width="130" height="64" rx="10" fill="#2563eb"/><text x="109" y="188" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">本机浏览器</text><text x="109" y="208" text-anchor="middle" font-size="10.5" fill="#dbeafe">查 sdufe.edu.cn</text>
        <rect x="276" y="160" width="154" height="64" rx="10" fill="#7c3aed"/><text x="353" y="188" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">本地域名服务器</text><text x="353" y="208" text-anchor="middle" font-size="10.5" fill="#ede9fe">宿舍楼管家 (缓存)</text>

        <rect x="652" y="68" width="212" height="52" rx="9" fill="var(--svg-panel-alt)" stroke="#e11d48" stroke-width="2"/>
        <text x="758" y="90" text-anchor="middle" font-size="12.5" font-weight="700" fill="#e11d48">① 根域名服务器 (.)</text>
        <text x="758" y="109" text-anchor="middle" font-size="11" class="svg-sub">“我不知道，去问 .cn 服务器”</text>

        <rect x="652" y="156" width="212" height="52" rx="9" fill="var(--svg-panel-alt)" stroke="#d97706" stroke-width="2"/>
        <text x="758" y="178" text-anchor="middle" font-size="12.5" font-weight="700" fill="#d97706">② TLD 顶级域名服务器 (.cn)</text>
        <text x="758" y="197" text-anchor="middle" font-size="11" class="svg-sub">“去问山财权限服务器”</text>

        <rect x="652" y="244" width="212" height="52" rx="9" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="2"/>
        <text x="758" y="266" text-anchor="middle" font-size="12.5" font-weight="700" fill="#059669">③ 权限域名服务器 (sdufe)</text>
        <text x="758" y="285" text-anchor="middle" font-size="11" fill="#059669" font-weight="700">“查到了！IP = 211.87.x.x”</text>

        <!-- 主机到本地域名（递归） -->
        <line x1="174" y1="184" x2="276" y2="184" stroke="#2563eb" stroke-width="2.6" marker-end="url(#m19-arr-blue)"/>
        <line x1="276" y1="204" x2="174" y2="204" stroke="#059669" stroke-width="2.6" marker-end="url(#m19-arr-green)"/>
        <text x="225" y="174" text-anchor="middle" font-size="11" font-weight="700" fill="#2563eb">递归请求</text>
        <text x="225" y="222" text-anchor="middle" font-size="11" font-weight="700" fill="#059669">返回 IP</text>

        ${isIter ? `
          <line x1="430" y1="172" x2="652" y2="94" stroke="#e11d48" stroke-width="2.2" marker-end="url(#m19-arr-rose)"/>
          <line x1="430" y1="192" x2="652" y2="182" stroke="#d97706" stroke-width="2.2" marker-end="url(#m19-arr-amber)"/>
          <line x1="430" y1="212" x2="652" y2="270" stroke="#059669" stroke-width="2.4" marker-end="url(#m19-arr-green)"/>
          <text x="536" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="#e11d48">迭代1: 问根→指路TLD</text>
          <text x="546" y="176" text-anchor="middle" font-size="11" font-weight="700" fill="#d97706">迭代2: 问TLD→指路权限</text>
          <text x="536" y="262" text-anchor="middle" font-size="11" font-weight="700" fill="#059669">迭代3: 问权限→拿最终IP!</text>
        ` : `
          <line x1="430" y1="176" x2="652" y2="94" stroke="#7c3aed" stroke-width="2.4" marker-end="url(#m19-arr-violet)"/>
          <line x1="758" y1="120" x2="758" y2="156" stroke="#7c3aed" stroke-width="2.4" marker-end="url(#m19-arr-violet)"/>
          <line x1="758" y1="208" x2="758" y2="244" stroke="#7c3aed" stroke-width="2.4" marker-end="url(#m19-arr-violet)"/>
          <text x="540" y="118" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7c3aed">全链路递归：上级帮下级层层代跑(根负担太重!)</text>
        `}
        <g id="m19-dns-orb"><circle cx="0" cy="0" r="10" fill="#7c3aed" stroke="#fff" stroke-width="2"/></g>
        <text x="460" y="330" text-anchor="middle" font-size="12" font-weight="700" class="svg-label">排错工具：nslookup / dig 均直接调用 UDP 53 端口测试 DNS 解析！</text>
      `;
      CN.animateMove(document.getElementById('m19-dns-orb'), 353, 192, 652, isIter ? 270 : 94, 1250);
    }

    function drawHTTPPerf() {
      const cfg = {
        'non-persist':   { name: '① 非持续连接 (HTTP/1.0)', rtts: 8, color: '#e11d48', desc: '每取 1 个对象都要重新 TCP 三次握手(1 RTT) + 请求传输(1 RTT)！取 1 HTML + 3 图 = 4 × 2 = 8 RTT（最慢！）', bars: ['握手1','HTML','握手2','图1','握手3','图2','握手4','图3'] },
        'persist-nopipe':{ name: '② 持续·非流水线 (HTTP/1.1)', rtts: 5, color: '#d97706', desc: '只握手 1 次复用同一条 TCP 连接！但发完 1 个请求必须等收到响应才发下一个：1(握手) + 4(串行) = 5 RTT！', bars: ['仅握手1次','HTML','图1','图2','图3'] },
        'persist-pipe':  { name: '③ 持续·流水线 (HTTP/1.1 最快)', rtts: 3, color: '#059669', desc: '只握手 1 次 + 拿到 HTML 后一口气并发连续发 3 个图片请求：1(握手) + 1(HTML) + 1(3图并发) = 3 RTT！', bars: ['仅握手1次','HTML','图1+图2+图3 并发流水线!'] }
      }[httpMode];

      document.getElementById('m19-title').textContent = `HTTP 性能对比（拉取 1 个 HTML + 3 张图片）：${cfg.name} → 共需 ${cfg.rtts} RTT`;
      const bw = 760 / 8;
      document.getElementById('m19-scene').innerHTML = `
        <text x="64" y="88" font-size="13" font-weight="700" class="svg-label">时间轴刻度（1 格 = 1 RTT，共 8 RTT 总量标尺）：</text>
        ${Array.from({ length: 8 }, (_, i) => `
          <rect x="${64 + i * bw}" y="104" width="${bw - 4}" height="28" rx="5" fill="var(--svg-panel-alt)" stroke="var(--svg-stroke)"/>
          <text x="${64 + i * bw + bw / 2 - 2}" y="122" text-anchor="middle" font-size="11" font-family="var(--font-mono)" class="svg-sub">RTT ${i + 1}</text>
        `).join('')}

        <g id="m19-http-bars">
          ${cfg.bars.map((b, i) => `
            <rect x="${64 + i * bw}" y="150" width="${bw - 4}" height="68" rx="8" fill="${b.includes('握手') ? '#2563eb' : cfg.color}"/>
            <text x="${64 + i * bw + bw / 2 - 2}" y="188" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">${b.length > 7 ? '并发3图' : b}</text>
          `).join('')}
        </g>

        <rect x="64" y="246" width="792" height="78" rx="10" fill="rgba(79,70,229,0.09)" stroke="${cfg.color}" stroke-width="1.8"/>
        <text x="460" y="276" text-anchor="middle" font-size="14" font-weight="800" fill="${cfg.color}">总计消耗：${cfg.rtts} 个 RTT（省下 ${8 - cfg.rtts} 个 RTT！）</text>
        <text x="460" y="304" text-anchor="middle" font-size="12.5" class="svg-label">${cfg.desc}</text>
      `;
      CN.animateMove(document.getElementById('m19-http-bars'), -40, 0, 0, 0, 1150);
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header"><div class="lab-title">🧪 切换 HTTP 连接模式，亲眼对比拉取 1 网页 + 3 张图所需的总 RTT 耗时！</div></div>
      <div class="lab-row">
        <button class="lab-btn active" data-hm="non-persist">🐢 非持续连接 (8 RTT)</button>
        <button class="lab-btn" data-hm="persist-nopipe">🚗 持续·非流水线 (5 RTT)</button>
        <button class="lab-btn" data-hm="persist-pipe">🚀 持续·流水线 (3 RTT!)</button>
      </div>
    `;

    const steps = [
      { short: '域名树结构', caption: '<strong>第 1 步（域名层次树 · 19-20 简答 4）</strong>：<code>www.sdufe.edu.cn</code> 从右往左层级越来越细：根(.) → 国家顶级域(.cn) → 二级(.edu) → 三级(.sdufe) → 主机(www)！' },
      { short: '递归查询', caption: '<strong>第 2 步（DNS 递归查询）</strong>：你只问本地域名服务器一次，然后坐等答案；如果所有服务器都做递归，全球根域名服务器瞬间就会被累垮！' },
      { short: '迭代查询★', caption: '<strong>第 3 步（★DNS 实际混合查询：本地递归 + 外部迭代）</strong>：本机→本地域名服务器用<strong>递归</strong>；本地域名服务器依次去问根→TLD→权限用<strong>迭代</strong>（每一站只告诉你下一站去问谁），全程主要走 <strong>UDP 53</strong>！' },
      { short: 'HTTP性能★', caption: '<strong>第 4 步（HTTP 非持续 vs 持续 vs 流水线 · 区分 HTML！）</strong>：点下方按钮切换三种模式！牢记 19-20 判3：<strong>HTTP 是传输协议，HTML 才是创建超文本网页的语言！</strong>' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        if (idx === 0) drawDNSTree();
        else if (idx === 1) drawDNSQuery(false);
        else if (idx === 2) drawDNSQuery(true);
        else drawHTTPPerf();
      }
    });

    labEl.querySelectorAll('[data-hm]').forEach(btn => {
      btn.onclick = () => {
        httpMode = btn.dataset.hm;
        labEl.querySelectorAll('[data-hm]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        ctrl.go(3, true);
      };
    });
    return ctrl;
  };

  // =========================================================================
  // M20: 电子邮件 (SMTP/POP3/Webmail)、FTP 双连接 & 七大网络命令仿真终端
  // =========================================================================
  CN.renderers.M20 = function (stageEl, labEl) {
    let webmail = false;

    const cmdSamples = {
      ping: {
        layer: 'L3 网络层', proto: 'ICMP 回送请求 / 应答报文',
        out: `$ ping www.sdufe.edu.cn\n正在 Ping www.sdufe.edu.cn [211.87.224.10] 具有 32 字节的数据:\n来自 211.87.224.10 的回复: 字节=32 时间=14ms TTL=54\n来自 211.87.224.10 的回复: 字节=32 时间=13ms TTL=54\n✅ 结论：网络连通，往返时延 RTT ≈ 13.5ms，0% 丢包！(注意：发出的是 ICMP 请求报文！)`
      },
      tracert: {
        layer: 'L3 网络层', proto: 'ICMP 时间超过差错报文（TTL=1,2,3...递增）',
        out: `$ tracert www.sdufe.edu.cn\n  1    2 ms    1 ms    1 ms  192.168.1.1      (宿舍默认网关)\n  2    6 ms    5 ms    6 ms  10.10.0.1        (校园网汇聚路由器)\n  3   14 ms   13 ms   14 ms  211.87.224.10    (山财 Web 服务器)\n✅ 结论：逐跳显形沿途所有路由器 IP 和每跳延迟！`
      },
      arp: {
        layer: 'L2/L3 衔接', proto: 'ARP 地址解析协议 (IP → MAC)',
        out: `$ arp -a\n接口: 192.168.1.105\n  Internet 地址         物理地址 (MAC)        类型\n  192.168.1.1           aa-bb-cc-00-00-01     动态 (默认网关)\n  192.168.1.100         10-9a-dd-55-ba-b8     动态\n✅ 结论：查看本机 ARP 高速缓存表（IP 地址与 MAC 物理地址的映射）！`
      },
      ipconfig: {
        layer: 'L2/L3 本机配置', proto: '本机网卡 & DHCP 租约信息',
        out: `$ ipconfig /all\n无线局域网适配器 WLAN:\n   物理地址(MAC) . . . . . : 10-9A-DD-55-BA-B8\n   IPv4 地址 . . . . . . . : 192.168.1.105\n   子网掩码  . . . . . . . : 255.255.255.0\n   默认网关  . . . . . . . : 192.168.1.1\n   DNS 服务器 . . . . . .  : 114.114.114.114`
      },
      netstat: {
        layer: 'L4 传输层', proto: 'TCP / UDP 端口与连接状态机',
        out: `$ netstat -ano\n协议   本地地址              外部地址               状态\nTCP    192.168.1.105:51422   211.87.224.10:80       ESTABLISHED\nTCP    192.168.1.105:51425   211.87.224.10:443      TIME_WAIT\nUDP    0.0.0.0:53            *:*                    (DNS监听)\n✅ 结论：亲眼看见 Socket 二元组 (IP:端口) 与 TCP 握手/挥手状态！`
      },
      nslookup: {
        layer: 'L5 应用层', proto: 'DNS (基于 UDP 53 端口)',
        out: `$ nslookup www.sdufe.edu.cn\n服务器:  dns.sdufe.edu.cn (192.168.3.11)\n非权威应答:\n名称:    www.sdufe.edu.cn\nAddress: 211.87.224.10\n✅ 结论：测试 DNS 域名到 IP 解析是否正常工作！`
      },
      dig: {
        layer: 'L5 应用层', proto: 'DNS 详尽诊断工具 (Linux/macOS 常用)',
        out: `$ dig www.sdufe.edu.cn\n;; ANSWER SECTION:\nwww.sdufe.edu.cn.   300   IN   A   211.87.224.10\n;; Query time: 8 msec\n;; SERVER: 192.168.3.11#53(UDP)\n✅ 结论：比 nslookup 输出更完整的 DNS 记录类型(A/CNAME/NS)与 TTL 缓存时长！`
      }
    };

    stageEl.innerHTML = `
      <svg viewBox="0 0 920 355" aria-label="电子邮件系统、FTP双连接与网络命令">
        ${CN.svgDefs('m20')}
        <rect x="20" y="14" width="880" height="328" rx="12" fill="var(--svg-panel)" stroke="var(--svg-stroke)" stroke-width="1.4"/>
        <text id="m20-title" x="460" y="42" text-anchor="middle" font-size="14.5" font-weight="800" fill="#7c3aed">电子邮件系统、FTP 双连接与七大网络命令</text>
        <g id="m20-scene"></g>
      </svg>
    `;

    function drawEmail() {
      const p1 = webmail ? 'HTTP (浏览器发)' : '① SMTP (推 · TCP 25)';
      const p2 = '② SMTP (邮局间推 · TCP 25)';
      const p3 = webmail ? 'HTTP (浏览器收)' : '③ POP3 / IMAP (拉 · TCP 110)';
      document.getElementById('m20-title').textContent = webmail
        ? 'Webmail 网页邮箱模式（人↔邮局改用 HTTP，但两邮局之间依然用 SMTP！）'
        : '★ 23-24 单选 10 原图：客户端邮件三段协议（SMTP → SMTP → POP3）！';

      document.getElementById('m20-scene').innerHTML = `
        ${[
          { x: 96,  t: '用户 1', sub: webmail ? '浏览器' : '邮件客户端', c: '#2563eb' },
          { x: 336, t: '用户 1 邮件服务器', sub: '发件邮局', c: '#7c3aed' },
          { x: 584, t: '用户 2 邮件服务器', sub: '收件邮局', c: '#059669' },
          { x: 824, t: '用户 2', sub: webmail ? '浏览器' : '邮件客户端', c: '#d97706' }
        ].map(n => `
          <rect x="${n.x - 66}" y="128" width="132" height="72" rx="11" fill="var(--svg-panel-alt)" stroke="${n.c}" stroke-width="2.2"/>
          <text x="${n.x}" y="159" text-anchor="middle" font-size="12.5" font-weight="800" fill="${n.c}">${n.t}</text>
          <text x="${n.x}" y="182" text-anchor="middle" font-size="11" class="svg-sub">${n.sub}</text>
        `).join('')}

        <line x1="162" y1="164" x2="270" y2="164" stroke="#2563eb" stroke-width="3" marker-end="url(#m20-arr-blue)"/>
        <line x1="402" y1="164" x2="518" y2="164" stroke="#7c3aed" stroke-width="3" marker-end="url(#m20-arr-violet)"/>
        <line x1="650" y1="164" x2="758" y2="164" stroke="#059669" stroke-width="3" marker-end="url(#m20-arr-green)"/>

        <text x="216" y="114" text-anchor="middle" font-size="11.5" font-weight="800" fill="#2563eb">${p1}</text>
        <text x="460" y="114" text-anchor="middle" font-size="11.5" font-weight="800" fill="#7c3aed">${p2}</text>
        <text x="704" y="114" text-anchor="middle" font-size="11.5" font-weight="800" fill="#059669">${p3}</text>

        <g id="m20-mail"><rect x="-32" y="-12" width="64" height="24" rx="12" fill="#e11d48" stroke="#fff" stroke-width="2"/><text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">✉️ 邮件</text></g>

        <rect x="64" y="246" width="792" height="66" rx="10" fill="rgba(79,70,229,0.09)" stroke="#4f46e5"/>
        <text x="460" y="274" text-anchor="middle" font-size="13" font-weight="800" fill="#4f46e5">口诀秒杀 23-24 单10 &amp; 19-20 单17：“发信全靠 SMTP 推（①②），收信才用 POP3 / IMAP 拉（③）！”</text>
        <text x="460" y="298" text-anchor="middle" font-size="12" class="svg-sub">IMAP 比 POP3 更强大：可在服务器在线建文件夹、多设备同步邮件状态，不必一次性把信全下载删空！</text>
      `;
      CN.animateMove(document.getElementById('m20-mail'), 170, 164, 740, 164, 1450);
    }

    function drawFTP() {
      document.getElementById('m20-title').textContent = 'FTP 文件传输协议：两条并行的 TCP 连接（带外控制 · 绝不使用 UDP！）';
      document.getElementById('m20-scene').innerHTML = `
        <rect x="68" y="106" width="160" height="146" rx="12" fill="var(--svg-panel-alt)" stroke="#2563eb" stroke-width="2.2"/>
        <text x="148" y="166" text-anchor="middle" font-size="14" font-weight="800" fill="#2563eb">FTP 客户端</text>
        <text x="148" y="192" text-anchor="middle" font-size="11.5" class="svg-sub">发起命令 / 接收文件</text>

        <rect x="692" y="106" width="160" height="146" rx="12" fill="var(--svg-panel-alt)" stroke="#059669" stroke-width="2.2"/>
        <text x="772" y="166" text-anchor="middle" font-size="14" font-weight="800" fill="#059669">FTP 服务器</text>
        <text x="772" y="192" text-anchor="middle" font-size="11.5" class="svg-sub">控制21 / 数据20</text>

        <!-- 控制连接 21 -->
        <line x1="228" y1="142" x2="692" y2="142" stroke="#7c3aed" stroke-width="3.2" marker-end="url(#m20-arr-violet)"/>
        <rect x="315" y="114" width="290" height="24" rx="6" fill="#7c3aed"/>
        <text x="460" y="130" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">① 控制连接（TCP 21 端口 · 全程保持）</text>

        <!-- 数据连接 20 -->
        <line x1="692" y1="216" x2="228" y2="216" stroke="#059669" stroke-width="3.2" marker-end="url(#m20-arr-green)"/>
        <rect x="305" y="188" width="310" height="24" rx="6" fill="#059669"/>
        <text x="460" y="204" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff">② 数据连接（TCP 20 端口 · 传完文件即关）</text>

        <g id="m20-ftp-file"><rect x="-46" y="-12" width="92" height="24" rx="12" fill="#059669" stroke="#fff" stroke-width="2"/><text x="0" y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">📁 传输文件</text></g>

        <rect x="68" y="274" width="784" height="52" rx="9" fill="rgba(239,68,68,0.09)" stroke="#ef4444"/>
        <text x="460" y="297" text-anchor="middle" font-size="12.5" font-weight="800" fill="#ef4444">🚨 23-24 判断 9 必背：FTP 只用 TCP，绝不用 UDP！两种数据模式：主动模式(服务器20连客户) / 被动模式(客户连服务器)！</text>
        <text x="460" y="317" text-anchor="middle" font-size="11.5" class="svg-sub">补充：TELNET（TCP 23）用于远程终端登录，明文传输（现代多用加密的 SSH 22 端口）。</text>
      `;
      CN.animateMove(document.getElementById('m20-ftp-file'), 650, 216, 270, 216, 1300);
    }

    function drawCmdOverview() {
      document.getElementById('m20-title').textContent = '七大网络诊断命令在五层全景中的精准定位（点击下方命令运行仿真终端！）';
      const rows = [
        { y: 74,  l: 'L5 应用层', c: '#7c3aed', cmds: 'nslookup / dig  （测试 DNS 域名解析 · UDP 53）' },
        { y: 128, l: 'L4 传输层', c: '#2563eb', cmds: 'netstat  （查看本机 TCP/UDP 端口、Socket 与握手挥手状态）' },
        { y: 182, l: 'L3 网络层', c: '#059669', cmds: 'ping（ICMP 请求测连通/RTT）  |  tracert（TTL 递增查沿途路由）' },
        { y: 236, l: 'L2/L3 衔接', c: '#d97706', cmds: 'arp -a（查 IP↔MAC 缓存表）  |  ipconfig（查本机 IP/掩码/网关/MAC）' }
      ];
      document.getElementById('m20-scene').innerHTML = `
        <g id="m20-cmd-list">
          ${rows.map(r => `
            <rect x="52" y="${r.y}" width="144" height="42" rx="8" fill="${r.c}"/>
            <text x="124" y="${r.y + 26}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${r.l}</text>
            <rect x="206" y="${r.y}" width="662" height="42" rx="8" fill="var(--svg-panel-alt)" stroke="${r.c}" stroke-width="1.6"/>
            <text x="224" y="${r.y + 26}" font-size="13" font-weight="700" class="svg-label">${r.cmds}</text>
          `).join('')}
        </g>
        <text x="460" y="316" text-anchor="middle" font-size="12.5" font-weight="700" fill="#4f46e5">👆 从 L2 到 L5，全部 7 个考纲命令都在下方仿真终端里一键可跑！</text>
      `;
      CN.animateMove(document.getElementById('m20-cmd-list'), 0, -18, 0, 0, 1050);
    }

    labEl.style.display = 'block';
    labEl.innerHTML = `
      <div class="lab-header">
        <div class="lab-title">🧪 七大网络命令仿真终端 &amp; Webmail 切换开关</div>
        <button class="lab-btn" id="m20-toggle-webmail">🔄 切换邮件模式：客户端 / Webmail</button>
      </div>
      <div class="lab-row">
        ${Object.keys(cmdSamples).map((k, i) => `<button class="lab-btn ${i === 0 ? 'active' : ''}" data-cmd="${k}">&gt;_ ${k}</button>`).join('')}
      </div>
      <div class="terminal-box" id="m20-term"></div>
    `;

    function runCmd(key) {
      const item = cmdSamples[key];
      document.getElementById('m20-term').textContent = `[所在层级: ${item.layer} | 底层协议: ${item.proto}]\n${item.out}`;
      labEl.querySelectorAll('[data-cmd]').forEach(b => b.classList.toggle('active', b.dataset.cmd === key));
    }
    runCmd('ping');

    const steps = [
      { short: '邮件三段协议★', caption: '<strong>第 1 步（电子邮件系统 · 23-24 单选 10）</strong>：用户 1 发信给用户 2，① 用户1→发件邮局用 <strong>SMTP</strong>，② 发件邮局→收件邮局用 <strong>SMTP</strong>，③ 收件邮局→用户2用 <strong>POP3/IMAP</strong>！可点下方按钮看 Webmail 变化！' },
      { short: 'FTP双连接★', caption: '<strong>第 2 步（FTP 控制21 + 数据20 双连接 · 23-24 判9）</strong>：FTP 两条连接<strong>全部基于 TCP</strong>（绝不用 UDP！）：21 号端口全程发指令，20 号端口专门传文件！' },
      { short: '七大网络命令', caption: '<strong>第 3 步（考纲收官：七大网络命令全栈定位）</strong>：点下方任意命令按钮（<code>ping / tracert / arp / ipconfig / netstat / nslookup / dig</code>），在仿真终端中直观体验全书五层协议栈的真实联调！' }
    ];

    const ctrl = new CN.StepController({
      steps,
      onStep(idx) {
        if (idx === 0) drawEmail();
        else if (idx === 1) drawFTP();
        else drawCmdOverview();
      }
    });

    document.getElementById('m20-toggle-webmail').onclick = () => {
      webmail = !webmail;
      ctrl.go(0, true);
    };
    labEl.querySelectorAll('[data-cmd]').forEach(b => {
      b.onclick = () => { runCmd(b.dataset.cmd); ctrl.go(2); };
    });
    return ctrl;
  };
})();
