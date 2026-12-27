<template>
  <div class="homepage">
    <div class="ambient ambient-a"></div>
    <div class="ambient ambient-b"></div>

    <div class="announcement">
      <div class="wrap announcement-inner">
        <span class="announce-badge">{{ copy.announcement.badge }}</span>
        <span>{{ copy.announcement.text }}</span>
        <a :href="copy.walletUrl" target="_blank" rel="noopener noreferrer">{{ copy.announcement.link }}</a>
      </div>
    </div>

    <nav class="nav" :class="{ open: isMenuOpen }" aria-label="Main navigation">
      <div class="wrap nav-inner">
        <a class="brand" href="#top" @click="closeMenu">
          <img class="brand-logo" src="@/assets/images/sat20-logo.png" alt="SAT20 / SatoshiNet" />
          <span><strong>SAT20</strong><small>SatoshiNet</small></span>
        </a>
        <div class="nav-links">
          <a v-for="item in copy.nav" :key="item.href" :href="item.href" @click="closeMenu">{{ item.label }}</a>
        </div>
        <div class="nav-actions">
          <button v-for="lang in languages" :key="lang.key" type="button" class="lang-btn" :class="{ active: locale === lang.key }" @click="switchLang(lang.key)">{{ lang.label }}</button>
          <a class="btn btn-small btn-primary" :href="copy.walletUrl" target="_blank" rel="noopener noreferrer">{{ copy.walletCta }}</a>
          <a class="btn btn-small btn-ghost" href="https://ordx.market" target="_blank" rel="noopener noreferrer">{{ copy.dexCta }}</a>
          <a class="btn btn-small btn-ghost" :href="copy.explorerUrl" target="_blank" rel="noopener noreferrer">Explorer</a>
          <a class="btn btn-small btn-ghost" :href="copy.docsUrl" target="_blank" rel="noopener noreferrer">Docs</a>
          <button class="menu-btn" type="button" :aria-label="copy.menuLabel" @click="isMenuOpen = !isMenuOpen">☰</button>
        </div>
      </div>
    </nav>

    <header id="top" class="hero">
      <div class="wrap hero-grid reveal">
        <div class="hero-copy">
          <div class="eyebrow">{{ copy.hero.eyebrow }}</div>
          <h1>{{ copy.hero.titlePrefix }} <span>{{ copy.hero.titleAccent }}</span></h1>
          <p class="hero-lead">{{ copy.hero.lead }}</p>
          <div class="actions hero-primary-actions">
            <a class="btn btn-primary" :href="copy.walletUrl" target="_blank" rel="noopener noreferrer">{{ copy.hero.actions.wallet }}</a>
            <a class="btn btn-cyan" href="https://ordx.market" target="_blank" rel="noopener noreferrer">{{ copy.hero.actions.dex }}</a>
            <a class="btn" :href="copy.explorerUrl" target="_blank" rel="noopener noreferrer">{{ copy.hero.actions.explorer }}</a>
            <a class="btn btn-ghost" :href="copy.docsUrl" target="_blank" rel="noopener noreferrer">{{ copy.hero.actions.docs }}</a>
          </div>
          <div class="entry-note">{{ copy.hero.entryNote }}</div>

          <div class="quick-start-card" aria-label="Start here">
            <div class="quick-start-head">
              <span>{{ copy.quickStart.kicker }}</span>
              <strong>{{ copy.quickStart.title }}</strong>
            </div>
            <div class="quick-entry-grid">
              <a v-for="entry in copy.quickStart.entries" :key="entry.title" :href="entry.href" target="_blank" rel="noopener noreferrer" class="quick-entry">
                <span>{{ entry.step }}</span>
                <strong>{{ entry.title }}</strong>
                <small>{{ entry.desc }}</small>
              </a>
            </div>
            <div class="wallet-install-card">
              <img class="wallet-qr" src="@/assets/images/pwa-wallet-qr.svg" alt="SAT20 PWA Wallet QR Code" />
              <div>
                <strong>{{ copy.quickStart.installTitle }}</strong>
                <p>{{ copy.quickStart.installDesc }}</p>
                <div class="install-hints"><span v-for="hint in copy.quickStart.hints" :key="hint">{{ hint }}</span></div>
              </div>
            </div>
          </div>

          <div class="hero-tags"><span v-for="tag in copy.hero.tags" :key="tag">{{ tag }}</span></div>
        </div>

        <div class="hero-card" aria-label="SAT20 six-block stack">
          <div class="hero-card-head"><span>{{ copy.hero.panelTitle }}</span><b>{{ copy.hero.panelStatus }}</b></div>
          <div class="network-map">
            <div v-for="layer in copy.hero.layers" :key="layer.title" class="network-layer" :class="layer.theme">
              <div class="layer-index">{{ layer.index }}</div>
              <div><strong>{{ layer.title }}</strong><p>{{ layer.desc }}</p></div>
              <span>{{ layer.status }}</span>
            </div>
          </div>
          <div class="service-cloud"><span v-for="service in copy.hero.services" :key="service">{{ service }}</span></div>
          <div class="hero-card-note">{{ copy.hero.panelNote }}</div>
        </div>
      </div>

      <div class="wrap status-strip reveal">
        <div v-for="item in copy.statusStrip" :key="item.title" class="strip-item">
          <span class="status-pill" :class="item.className">{{ item.status }}</span>
          <strong>{{ item.title }}</strong>
          <small>{{ item.desc }}</small>
        </div>
      </div>
    </header>

    <section id="vision" class="section">
      <div class="wrap two-col reveal">
        <div><div class="kicker">{{ copy.vision.kicker }}</div><h2>{{ copy.vision.title }}</h2></div>
        <div><p class="lead">{{ copy.vision.lead }}</p><div class="quote-card">{{ copy.vision.quote }}</div></div>
      </div>
    </section>

    <section id="principles" class="section alt">
      <div class="wrap reveal">
        <div class="section-head"><div class="kicker">{{ copy.principles.kicker }}</div><h2>{{ copy.principles.title }}</h2><p>{{ copy.principles.lead }}</p></div>
        <div class="principle-grid">
          <article v-for="card in copy.principles.cards" :key="card.title" class="principle-card">
            <span>{{ card.no }}</span><h3>{{ card.title }}</h3><p>{{ card.desc }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="architecture" class="section">
      <div class="wrap reveal">
        <div class="section-head wide"><div class="kicker">{{ copy.architecture.kicker }}</div><h2>{{ copy.architecture.title }}</h2><p>{{ copy.architecture.lead }}</p></div>
        <div class="architecture-board">
          <div class="architecture-lines" aria-hidden="true"></div>
          <article v-for="layer in copy.architecture.layers" :key="layer.title" class="architecture-layer">
            <div class="arch-left"><span>{{ layer.label }}</span><strong>{{ layer.title }}</strong></div>
            <p>{{ layer.desc }}</p>
            <div class="evidence">{{ layer.evidence }}</div>
          </article>
        </div>
      </div>
    </section>

    <section id="stack" class="section alt">
      <div class="wrap reveal">
        <div class="section-head wide"><div class="kicker">{{ copy.stack.kicker }}</div><h2>{{ copy.stack.title }}</h2><p>{{ copy.stack.lead }}</p></div>
        <div class="stack-grid">
          <article v-for="card in copy.stack.cards" :key="card.title" class="stack-card">
            <div class="stack-card-head"><span class="stack-icon">{{ card.icon }}</span><span class="status-pill" :class="card.className">{{ card.status }}</span></div>
            <h3>{{ card.title }}</h3><p>{{ card.desc }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="xap" class="section">
      <div class="wrap">
        <h2>XAP</h2>
        <p>{{ locale === 'zh' ? '在独立开发链体验资产发行、公开转账与隐藏金额转账，追踪资产如何在三条链之间流动。' : 'Issue assets, compare public and confidential transfers, and trace payments across three private development chains.' }}</p>
        <a class="btn btn-primary" href="/xap/demo/" rel="noopener noreferrer" target="_blank">{{ locale === 'zh' ? '打开双钱包体验室' : 'Explore the two-wallet demo' }}</a>
      </div>
    </section>
    <section id="status" class="section">
      <div class="wrap reveal">
        <div class="section-head wide"><div class="kicker">{{ copy.status.kicker }}</div><h2>{{ copy.status.title }}</h2><p>{{ copy.status.lead }}</p></div>
        <div class="status-board">
          <article v-for="item in copy.status.items" :key="item.title" class="status-row">
            <div><span class="status-pill" :class="item.className">{{ item.status }}</span><h3>{{ item.title }}</h3></div>
            <p>{{ item.desc }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="ecosystem" class="section alt">
      <div class="wrap ecosystem-layout reveal">
        <div><div class="kicker">{{ copy.ecosystem.kicker }}</div><h2>{{ copy.ecosystem.title }}</h2><p class="lead">{{ copy.ecosystem.lead }}</p><div class="actions"><a class="btn btn-primary" :href="copy.walletUrl" target="_blank" rel="noopener noreferrer">{{ copy.ecosystem.actions.wallet }}</a><a class="btn btn-cyan" href="https://ordx.market" target="_blank" rel="noopener noreferrer">{{ copy.ecosystem.actions.market }}</a><a class="btn" :href="copy.explorerUrl" target="_blank" rel="noopener noreferrer">{{ copy.ecosystem.actions.explorer }}</a></div></div>
        <div class="ecosystem-list"><div v-for="item in copy.ecosystem.items" :key="item" class="check-row"><b>✓</b><span>{{ item }}</span></div></div>
      </div>
    </section>

    <section id="ai" class="section">
      <div class="wrap reveal">
        <div class="section-head wide"><div class="kicker">{{ copy.ai.kicker }}</div><h2>{{ copy.ai.title }}</h2><p>{{ copy.ai.lead }}</p></div>
        <div class="ai-grid"><article v-for="card in copy.ai.cards" :key="card.title" class="ai-card"><span class="status-pill" :class="card.className">{{ card.status }}</span><h3>{{ card.title }}</h3><p>{{ card.desc }}</p><ul><li v-for="item in card.items" :key="item">{{ item }}</li></ul></article></div>
      </div>
    </section>

    <section id="participate" class="section alt">
      <div class="wrap reveal">
        <div class="section-head wide"><div class="kicker">{{ copy.roles.kicker }}</div><h2>{{ copy.roles.title }}</h2><p>{{ copy.roles.lead }}</p></div>
        <div class="role-layout">
          <div class="role-tabs" role="tablist"><button v-for="role in copy.roles.tabs" :key="role.key" type="button" class="role-tab" :class="{ active: activeRole === role.key }" @click="activeRole = role.key">{{ role.label }}</button></div>
          <article class="role-panel"><span class="status-pill status-mainnet">{{ activeRoleData.status }}</span><h3>{{ activeRoleData.title }}</h3><p>{{ activeRoleData.text }}</p><div class="role-benefits"><span v-for="benefit in activeRoleData.benefits" :key="benefit">{{ benefit }}</span></div><a class="btn btn-primary" :href="activeRoleData.href" target="_blank" rel="noopener noreferrer">{{ activeRoleData.cta }}</a></article>
        </div>
      </div>
    </section>

    <section id="docs" class="section">
      <div class="wrap reveal"><div class="docs-panel"><div><div class="kicker">{{ copy.docs.kicker }}</div><h2>{{ copy.docs.title }}</h2><p>{{ copy.docs.lead }}</p></div><div class="docs-grid"><a v-for="link in copy.docs.links" :key="link.label" :href="link.href" target="_blank" rel="noopener noreferrer"><strong>{{ link.label }}</strong><span>{{ link.desc }}</span></a></div></div></div>
    </section>

    <section class="final-cta">
      <div class="wrap reveal"><div class="cta-box"><div class="kicker">{{ copy.final.kicker }}</div><h2>{{ copy.final.title }}</h2><p>{{ copy.final.lead }}</p><div class="actions center"><a class="btn btn-primary" :href="copy.walletUrl" target="_blank" rel="noopener noreferrer">{{ copy.final.actions.wallet }}</a><a class="btn btn-cyan" href="https://ordx.market" target="_blank" rel="noopener noreferrer">{{ copy.final.actions.dex }}</a><a class="btn" :href="copy.explorerUrl" target="_blank" rel="noopener noreferrer">{{ copy.final.actions.explorer }}</a><a class="btn" :href="copy.docsUrl" target="_blank" rel="noopener noreferrer">{{ copy.final.actions.docs }}</a></div></div></div>
    </section>

    <footer class="footer">
      <div class="wrap footer-grid">
        <div><a class="brand" href="#top"><img class="brand-logo" src="@/assets/images/sat20-logo.png" alt="SAT20 / SatoshiNet" /><span><strong>SAT20</strong><small>SatoshiNet</small></span></a><p>{{ copy.footer.text }}</p></div>
        <div v-for="column in copy.footer.columns" :key="column.title" class="footer-column"><h4>{{ column.title }}</h4><a v-for="link in column.links" :key="link.label" :href="link.href" :target="link.external ? '_blank' : null" :rel="link.external ? 'noopener noreferrer' : null">{{ link.label }}</a></div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const ZH_DOCS = 'https://docs.sat20.org';
const EN_DOCS = 'https://docs.sat20.org/english';
const WALLET_URL = 'https://sat20.org/pwa/?install=1';
const DEX_URL = 'https://ordx.market';
const EXPLORER_URL = 'https://mainnet.sat20.org/browser/app/#/explorer';
const { locale } = useI18n();
const isMenuOpen = ref(false);
const activeRole = ref('community');
const languages = [{ key: 'zh', label: '中' }, { key: 'en', label: 'EN' }];
const closeMenu = () => { isMenuOpen.value = false; };
const switchLang = async (lang) => { localStorage.setItem('language', lang); locale.value = lang; await nextTick(); };

const zh = {
  docsUrl: ZH_DOCS,
  walletUrl: WALLET_URL,
  dexUrl: DEX_URL,
  explorerUrl: EXPLORER_URL,
  walletCta: '安装钱包',
  dexCta: '社区 DEX',
  menuLabel: '打开导航',
  announcement: { badge: '重要入口', text: 'SAT20 PWA 钱包是进入聪网的关键入口；社区 DEX 交易平台是 ordx.market。', link: '安装 PWA 钱包' },
  navCta: '参与建设',
  nav: [{ href: '#vision', label: '愿景' }, { href: '#principles', label: '原则' }, { href: '#architecture', label: '架构' }, { href: '#stack', label: '技术栈' }, { href: '#xap', label: 'XAP' }, { href: '#status', label: '状态' }, { href: '#participate', label: '参与' }],
  hero: {
    eyebrow: 'BITCOIN-NATIVE EXECUTION LAYER', titlePrefix: '比特币未来价值网络的', titleAccent: '原生执行层',
    lead: '聪网把 Bitcoin L1 的资产事实、用户控制权和最终结算能力，延伸到更快、更低成本、可编程、可自动化的执行环境。用户通过 SAT20 PWA 钱包进入聪网，通过 ordx.market 使用社区 DEX，并通过 Explorer 验证交易。',
    actions: { wallet: '安装 PWA 钱包', dex: '进入社区 DEX', explorer: '打开 Explorer', docs: '阅读文档' },
    entryNote: '钱包入口：SAT20 PWA Wallet；交易入口：ordx.market 社区 DEX；验证入口：SatoshiNet Explorer。',
    tags: ['Indexer Mainnet', 'STP Mainnet', 'SatoshiNet Mainnet', 'Smart Contracts', 'DKVS / D-Indexer', 'AI Agent Wallet'],
    panelTitle: 'SAT20 STACK', panelStatus: 'OPEN NETWORK',
    layers: [
      { index: '01', title: 'Indexer', desc: '主网上线的资产事实层，可查询、可追溯、可复核', status: 'MAINNET', theme: 'green' },
      { index: '02', title: 'STP', desc: '主网上线的跨层资产控制、退出和惩罚协议', status: 'MAINNET', theme: 'green' },
      { index: '03', title: 'SatoshiNet', desc: '主网上线的交易、资产、区块和服务执行网络', status: 'MAINNET', theme: 'green' },
      { index: '04', title: '智能合约', desc: '模板合约、EVM Runtime 测试网和未来 Agent 合约的可编程执行层', status: 'TESTNET', theme: 'cyan' },
      { index: '05', title: 'DKVS / D-Indexer', desc: 'DKVS 作为底层基础，与智能合约共同支撑分布式 L1 Indexer', status: 'IN DEV', theme: 'violet' },
      { index: '06', title: 'AI Agent Wallet', desc: '从 SAT20 Wallet 演进而来，插件和 PWA 已存在并持续迭代', status: 'ITERATING', theme: 'orange' }
    ],
    services: ['Wallet', 'DEX', 'Explorer', 'DAO', 'Launchpad', 'Prediction', 'VSN', 'AI Agent'],
    panelNote: '这六块是递进关系：先有资产事实和跨层控制，再有主网执行网络和智能合约，再进入 DKVS / D-Indexer 和 AI Agent Wallet。'
  },
  quickStart: {
    kicker: 'START HERE',
    title: '三步进入聪网',
    installTitle: '扫码安装 SAT20 PWA 钱包',
    installDesc: '手机扫码打开 PWA 钱包；iOS 使用 Safari 添加到主屏幕，Android 使用 Chrome 安装应用。桌面端可直接点击安装入口。',
    hints: ['iOS: Safari → 分享 → 添加到主屏幕', 'Android: Chrome → 安装应用', 'Desktop: 直接打开 PWA 入口'],
    entries: [
      { step: '01', title: '安装 SAT20 Wallet', desc: '进入聪网、持有资产和授权操作的基础入口', href: WALLET_URL },
      { step: '02', title: '进入社区 DEX', desc: '在 ordx.market 使用社区 DEX 与资产市场', href: DEX_URL },
      { step: '03', title: '使用 Explorer 验证', desc: '查询和验证聪网交易、资产和区块', href: EXPLORER_URL }
    ]
  },
  statusStrip: [
    { title: 'Indexer', status: 'Implemented · Mainnet', desc: '主网资产事实层', className: 'status-mainnet' },
    { title: 'STP', status: 'Implemented · Mainnet', desc: '跨层资产控制与退出路径', className: 'status-mainnet' },
    { title: 'SatoshiNet', status: 'Implemented · Mainnet', desc: '主网执行网络', className: 'status-mainnet' },
    { title: '智能合约', status: 'Testnet / Iterating', desc: 'EVM Runtime 测试网与合约能力迭代', className: 'status-testnet' },
    { title: 'DKVS / D-Indexer', status: 'In Development', desc: '开放数据与分布式索引基础设施', className: 'status-dev' },
    { title: 'AI Agent Wallet', status: 'Wallet Implemented · Iterating', desc: 'SAT20 Wallet 插件与 PWA 已存在', className: 'status-design' }
  ],
  vision: { kicker: 'LONG-TERM THESIS', title: '不是再造一条链，而是扩展 Bitcoin 的价值网络边界', lead: 'Bitcoin L1 适合承担稀缺资产、最终结算和长期安全，但不适合承载所有高频交易、复杂合约、社区治理、AI Agent 操作和大规模应用执行。聪网建立一条从 Bitcoin L1 资产事实，到可验证控制路径，再到开放执行环境的连续路径。', quote: '“让每一个 BTC 社区建设自己的金融基础设施”是重要手段；“让 Bitcoin 成为未来价值网络的基础”是聪网的长期叙事。' },
  principles: { kicker: 'BITCOIN-NATIVE PRINCIPLES', title: '聪网坚持的原生扩展原则', lead: 'Bitcoin 原生扩展以资产事实、用户控制、退出路径和执行责任为核心判断标准。', cards: [
    { no: '01', title: '资产事实先行', desc: 'Indexer 已上线主网，将交易、UTXO、确认、重组和协议事件表达为可追溯资产状态，为钱包、节点、合约和 Agent 提供证据。' },
    { no: '02', title: '跨层控制可验证', desc: 'STP 已开发完成并上线主网，通过通道状态、承诺交易、强制关闭、CSV 清扫和旧状态惩罚，让保护路径可构造、可验证。' },
    { no: '03', title: '执行网络承接应用', desc: 'SatoshiNet 已上线主网，承担交易、资产、区块和服务执行；智能合约层在此之上提供可编程扩展。' },
    { no: '04', title: '钱包与 Agent 连接用户', desc: 'SAT20 Wallet 已有插件和 PWA 两种形式，是用户进入聪网的基础入口；AI Agent Wallet 在此基础上继续演进。' }
  ] },
  architecture: { kicker: 'ARCHITECTURE', title: '六块能力从资产事实逐步走向智能服务', lead: '这不是并列模块列表，而是递进路径：Indexer 提供事实，STP 提供控制，SatoshiNet 提供执行网络，智能合约提供可编程逻辑，DKVS / D-Indexer 提供分布式数据基础，AI Agent Wallet 提供用户授权边界内的智能交互。', layers: [
    { label: 'FACTS', title: 'Indexer', desc: '主网上线的 BTC L1 与聪网资产事实层，解析交易、协议资产、mempool、确认与 reorg，为应用提供可复核事实。', evidence: 'asset state · protocol events · reorg handling' },
    { label: 'CONTROL', title: 'STP', desc: '主网上线的跨层资产控制协议，通过私人通道、承诺交易、撤销、CSV、强制关闭和惩罚路径控制跨层资产。', evidence: 'commitments · revoke · force close · punish coverage' },
    { label: 'EXECUTION', title: 'SatoshiNet', desc: '主网上线的执行网络，承载交易、区块、UTXO 多资产表达、应用运行和基础服务。', evidence: 'blocks · result tx · multi-asset UTXO' },
    { label: 'PROGRAMMABILITY', title: '智能合约', desc: '在 SatoshiNet 上提供模板合约、EVM Runtime 测试网和未来 Agent 合约等可编程能力。', evidence: 'contract templates · EVM testnet · ABI direction' },
    { label: 'DATA', title: 'DKVS / D-Indexer', desc: 'DKVS 是底层基础，有了智能合约和 DKVS，进一步支撑分布式 L1 Indexer 和更低门槛的资产事实网络。', evidence: 'distributed key-value state · lightweight indexing' },
    { label: 'AGENT', title: 'AI Agent Wallet', desc: '从 SAT20 Wallet 发展而来；SAT20 Wallet 已有插件和 PWA 两种形式，并持续向 Agent 可控钱包演进。', evidence: 'extension wallet · PWA wallet · wallet authorization' }
  ] },
  stack: { kicker: 'SAT20 TECHNOLOGY STACK', title: '从资产事实到应用执行的六块递进技术栈', lead: '六块逐层递进：Indexer → STP → SatoshiNet → 智能合约 → DKVS / D-Indexer → AI Agent Wallet。前三块已经在主网运行，智能合约以测试网 EVM Runtime 和合约模板继续扩展，DKVS / D-Indexer 正在开发，AI Agent Wallet 从 SAT20 Wallet 演进。', cards: [
    { icon: 'F', title: 'Indexer', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: '已上线主网，解析 Bitcoin L1 交易、协议资产、确认和重组，为应用、钱包和 Agent 提供可复核资产事实。' },
    { icon: 'S', title: 'STP', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: '已上线主网，通过通道、承诺、撤销、强制关闭和惩罚路径，构建用户可退出的跨层资产控制模型。' },
    { icon: 'SN', title: 'SatoshiNet', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: '已上线主网，承担交易、区块、UTXO 多资产表达、应用执行和网络服务，是聪网价值网络的核心执行层。' },
    { icon: '{}', title: '智能合约', status: 'Testnet / Iterating', className: 'status-testnet', desc: '以 SatoshiNet 为执行网络，包含模板合约、EVM Runtime 测试网和未来 Agent 合约，为应用提供可编程逻辑。' },
    { icon: 'D', title: 'DKVS / D-Indexer', status: 'In Development', className: 'status-dev', desc: 'DKVS 是底层基础；结合智能合约后，进一步支撑分布式 L1 Indexer、轻量化验证和更开放的数据协作网络。' },
    { icon: 'AI', title: 'AI Agent Wallet', status: 'Wallet Implemented · Iterating', className: 'status-design', desc: '从 SAT20 Wallet 演进而来；SAT20 Wallet 已有浏览器插件和 PWA 两种形式，正在持续迭代到 Agent 可授权操作。' }
  ] },
  status: { kicker: 'CAPABILITY STATUS', title: '状态口径定义能力边界', lead: '官网和文档中心统一采用 Mainnet、Testnet、In Development、Iterating 等状态，清楚表达能力边界。', items: [
    { title: 'Indexer', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: '主网上线的资产事实层，为 BTC L1 与聪网资产、交易、确认和协议事件提供可复核状态。' },
    { title: 'STP', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'STP 已开发完成并上线主网，承担跨层资产控制、退出路径和旧状态惩罚覆盖。' },
    { title: 'SatoshiNet', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: '主网执行网络，承载交易、资产表达、基础应用和服务运行。' },
    { title: '智能合约 / EVM Runtime', status: 'Testnet / Iterating', className: 'status-testnet', desc: 'EVM Runtime 已开发完成并上线测试网，模板合约和合约开发者体验持续迭代。' },
    { title: 'DKVS / Distributed L1 Indexer', status: 'In Development', className: 'status-dev', desc: 'DKVS 和分布式 L1 Indexer 正在开发中，服务未来更开放的节点、索引和 Agent 协作网络。' },
    { title: 'SAT20 Wallet / AI Agent Wallet', status: 'Implemented · Iterating', className: 'status-design', desc: 'SAT20 Wallet 已有插件和 PWA 两种形式；AI Agent Wallet 在此基础上继续演进。' }
  ] },
  ecosystem: { kicker: 'ECOSYSTEM ADOPTION PATH', title: '先安装钱包，再进入社区 DEX 和生态应用', lead: 'PWA 钱包是普通用户进入聪网最关键的入口；ordx.market 是社区 DEX 交易平台。社区金融基础设施是第一批可验证落地场景。', actions: { wallet: '安装 PWA 钱包', market: '进入社区 DEX', explorer: '打开 Explorer' }, items: ['SAT20 PWA Wallet 是移动端和普通用户最直接的入口。', 'ordx.market 是社区 DEX 交易平台，承接 Swap、交易和资产市场。', 'SatoshiNet Explorer 用于查询和验证聪网交易、资产和区块。', '开发者可以基于 SatoshiNet 主网、智能合约、Wallet SDK 和 EVM Runtime 测试网构建应用。', '节点与基础设施团队可以提供主网 Indexer、Explorer、RPC、监控和运维服务。'] },
  ai: { kicker: 'AI AGENT + VALUE NETWORK', title: 'AI Agent Wallet 是 SAT20 Wallet 的下一步演进', lead: 'SAT20 Wallet 已经具备浏览器插件和 PWA 两种形态。AI Agent Wallet 在既有钱包基础上加入证据读取、风险解释、授权边界和 Agent 操作流程。', cards: [
    { title: 'SAT20 Wallet', status: 'Implemented · Iterating', className: 'status-mainnet', desc: 'SAT20 Wallet 已有插件和 PWA 两种形式，是用户进入聪网、持有资产和授权操作的基础入口。', items: ['浏览器插件', 'PWA 钱包', '用户签名与授权'] },
    { title: 'Agent Wallet', status: 'Testnet / Iterating', className: 'status-testnet', desc: 'Agent 不直接持有私钥，而是在钱包授权边界内读取证据、解释风险并执行操作。', items: ['资产位置检查', '承诺交易与惩罚覆盖检查', '钱包授权与操作解释'] },
    { title: 'Prediction / VSN', status: 'Design / R&D', className: 'status-design', desc: '面向可验证信号、预测合约和 Agent oracle 的实验方向，强调证据、签名、时间和链上最小化提交。', items: ['Verified Signal Network', 'Prediction contract', 'Agent-provided oracle service'] }
  ] },
  roles: { kicker: 'BUILD, OPERATE, INVEST, PARTICIPATE', title: '面向 BTC 生态参与者的清晰路径', lead: '官网提供机会、行动路径和关键入口。Docs 提供协议事实、接入说明、证据和风险边界。', tabs: [{ key: 'community', label: 'BTC 社区' }, { key: 'developers', label: '开发者' }, { key: 'infrastructure', label: '基础设施' }, { key: 'institutions', label: '机构 / VC' }, { key: 'agents', label: 'AI Agent' }], data: {
    community: { status: 'ADOPTION PATH', title: 'BTC 社区：先拥有自己的应用和金融设施', text: '社区 DEX、DAO、钱包、Indexer 和 Explorer 形成第一批真实场景，并逐步接入聪网共享执行和安全模型。', benefits: ['社区品牌与用户入口', '交易、治理与流动性工具', '可独立运行的基础设施'], cta: '查看社区路径', href: `${ZH_DOCS}/start-here/btc-community` },
    developers: { status: 'BUILD', title: '开发者：基于 Bitcoin 原生资产构建应用', text: '开发者接入主网 Indexer、STP、SatoshiNet、SAT20 Wallet、测试网 EVM Runtime 和模板合约，把现有 Web3 技术栈带入 Bitcoin 原生资产场景。', benefits: ['SatoshiNet 主网', '智能合约与 EVM 测试网', 'Wallet SDK 与 Agent 入口'], cta: '进入开发者中心', href: `${ZH_DOCS}/build` },
    infrastructure: { status: 'OPERATE', title: '基础设施团队：运行节点、Indexer 和 Explorer', text: '基础设施团队提供 Core Node、Mining Node、Indexer、Explorer、RPC、监控和运维服务，并参与 DKVS 与分布式 L1 Indexer 的开发。', benefits: ['节点服务', '数据服务', '运维和监控服务'], cta: '查看运行网络', href: `${ZH_DOCS}/run` },
    institutions: { status: 'EVALUATE', title: '机构 / VC：评估一条 Bitcoin 原生扩展路线', text: '机构与长期资本关注真实使用、费用流、节点经济、开源程度、基金会规划和长期网络价值。', benefits: ['路线图与状态矩阵', '生态需求与合作入口', '长期价值网络叙事'], cta: '查看生态建设', href: `${ZH_DOCS}/ecosystem` },
    agents: { status: 'AUTOMATE', title: 'AI Agent 开发者：构建可验证、可授权的价值网络服务', text: 'Agent 基于链上证据和 SAT20 Wallet 授权执行任务，不绕过用户控制，不依赖中心化托管。', benefits: ['SAT20 Wallet', 'Agent Wallet Skill', 'VSN 与 Prediction 方向'], cta: '查看 AI Agent 文档', href: `${ZH_DOCS}/ai` }
  } },
  docs: { kicker: 'DOCS AS EVIDENCE', title: '文档中心提供协议事实、实现和风险边界', lead: '官网呈现愿景、机会和行动路径；Docs 提供协议细节、实现状态、测试证据、接入流程和安全边界。', links: [
    { label: '理解聪网', desc: 'Bitcoin 原生扩展、资产安全模型、Indexer、STP、合约与 AI Agent', href: `${ZH_DOCS}/learn` },
    { label: '开发者中心', desc: '快速开始、EVM Runtime、Wallet SDK、Indexer、合约模板和 API 源码地图', href: `${ZH_DOCS}/build` },
    { label: '运行网络', desc: 'Mining Node、Core Node、Indexer、Explorer、RPC、监控和去中心化路线', href: `${ZH_DOCS}/run` },
    { label: '协议与安全', desc: 'STP 白皮书、消息模型、威胁模型和第三方接入验收清单', href: `${ZH_DOCS}/protocol` }
  ] },
  final: { kicker: 'JOIN SATOSHINET', title: '参与建设 Bitcoin 原生价值网络', lead: '安装 SAT20 PWA 钱包进入聪网；通过 ordx.market 使用社区 DEX；使用 Explorer 查询和验证交易。开发者、社区、节点运营者、数据服务商、钱包、交易平台、AI Agent 团队和长期资本共同推进网络建设。', actions: { wallet: '安装 PWA 钱包', dex: '进入社区 DEX', explorer: '打开 Explorer', docs: '阅读文档' } },
  footer: { text: 'SAT20 / SatoshiNet builds Bitcoin-native infrastructure for the future value network.', columns: [{ title: 'Explore', links: [{ label: 'Wallet', href: WALLET_URL, external: true }, { label: 'Community DEX', href: DEX_URL, external: true }, { label: 'Explorer', href: EXPLORER_URL, external: true }, { label: 'Stack', href: '#stack' }] }, { title: 'Resources', links: [{ label: 'Docs', href: ZH_DOCS, external: true }, { label: 'GitHub', href: 'https://github.com/sat20-labs', external: true }, { label: 'X', href: 'https://x.com/SAT20Labs', external: true }] }] }
};

const en = {
  docsUrl: EN_DOCS,
  walletUrl: WALLET_URL,
  dexUrl: DEX_URL,
  explorerUrl: EXPLORER_URL,
  walletCta: 'Install Wallet',
  dexCta: 'Community DEX',
  menuLabel: 'Open navigation',
  announcement: { badge: 'Key entry points', text: 'SAT20 PWA Wallet is the entry into SatoshiNet. ordx.market is the community DEX trading platform.', link: 'Install PWA Wallet' },
  navCta: 'Join',
  nav: [{ href: '#vision', label: 'Vision' }, { href: '#principles', label: 'Principles' }, { href: '#architecture', label: 'Architecture' }, { href: '#stack', label: 'Stack' }, { href: '#xap', label: 'XAP' }, { href: '#status', label: 'Status' }, { href: '#participate', label: 'Participate' }],
  hero: {
    eyebrow: 'BITCOIN-NATIVE EXECUTION LAYER', titlePrefix: 'The native execution layer for', titleAccent: 'Bitcoin future value network',
    lead: 'SatoshiNet extends Bitcoin L1 asset facts, user control, and final settlement into a faster, lower-cost, programmable, and automatable execution environment. Users enter through SAT20 PWA Wallet, trade through ordx.market, and verify activity with Explorer.',
    actions: { wallet: 'Install PWA Wallet', dex: 'Open Community DEX', explorer: 'Open Explorer', docs: 'Read docs' },
    entryNote: 'Wallet entry: SAT20 PWA Wallet. Trading entry: ordx.market community DEX. Verification entry: SatoshiNet Explorer.',
    tags: ['Indexer Mainnet', 'STP Mainnet', 'SatoshiNet Mainnet', 'Smart Contracts', 'DKVS / D-Indexer', 'AI Agent Wallet'],
    panelTitle: 'SAT20 STACK', panelStatus: 'OPEN NETWORK',
    layers: [
      { index: '01', title: 'Indexer', desc: 'Mainnet asset fact layer: queryable, traceable, and reviewable', status: 'MAINNET', theme: 'green' },
      { index: '02', title: 'STP', desc: 'Mainnet cross-layer asset control, exits, and punishment protocol', status: 'MAINNET', theme: 'green' },
      { index: '03', title: 'SatoshiNet', desc: 'Mainnet execution network for transactions, assets, blocks, and services', status: 'MAINNET', theme: 'green' },
      { index: '04', title: 'Smart Contracts', desc: 'Template contracts, EVM Runtime testnet, and future Agent contracts', status: 'TESTNET', theme: 'cyan' },
      { index: '05', title: 'DKVS / D-Indexer', desc: 'DKVS is the base; smart contracts plus DKVS enable distributed L1 indexing', status: 'IN DEV', theme: 'violet' },
      { index: '06', title: 'AI Agent Wallet', desc: 'Evolving from SAT20 Wallet; extension and PWA forms already exist and keep iterating', status: 'ITERATING', theme: 'orange' }
    ],
    services: ['Wallet', 'DEX', 'Explorer', 'DAO', 'Launchpad', 'Prediction', 'VSN', 'AI Agent'],
    panelNote: 'The six blocks are progressive: asset facts, cross-layer control, mainnet execution, programmability, distributed data/indexing, and finally authorized Agent interaction.'
  },
  quickStart: {
    kicker: 'START HERE',
    title: 'Enter SatoshiNet in three steps',
    installTitle: 'Scan to install SAT20 PWA Wallet',
    installDesc: 'Open the PWA wallet on mobile. On iOS, use Safari and Add to Home Screen. On Android, use Chrome and Install App. Desktop users can open the wallet entry directly.',
    hints: ['iOS: Safari → Share → Add to Home Screen', 'Android: Chrome → Install App', 'Desktop: open the PWA entry'],
    entries: [
      { step: '01', title: 'Install SAT20 Wallet', desc: 'Entry for SatoshiNet access, asset holding, and authorization', href: WALLET_URL },
      { step: '02', title: 'Open Community DEX', desc: 'Use ordx.market for swaps, trading, and asset markets', href: DEX_URL },
      { step: '03', title: 'Verify with Explorer', desc: 'Query and verify SatoshiNet transactions, assets, and blocks', href: EXPLORER_URL }
    ]
  },
  statusStrip: [
    { title: 'Indexer', status: 'Implemented · Mainnet', desc: 'Mainnet asset fact layer', className: 'status-mainnet' },
    { title: 'STP', status: 'Implemented · Mainnet', desc: 'Cross-layer control and exit paths', className: 'status-mainnet' },
    { title: 'SatoshiNet', status: 'Implemented · Mainnet', desc: 'Mainnet execution network', className: 'status-mainnet' },
    { title: 'Smart Contracts', status: 'Testnet / Iterating', desc: 'EVM Runtime testnet and contract layer iteration', className: 'status-testnet' },
    { title: 'DKVS / D-Indexer', status: 'In Development', desc: 'Open data and distributed indexing infrastructure', className: 'status-dev' },
    { title: 'AI Agent Wallet', status: 'Wallet Implemented · Iterating', desc: 'SAT20 Wallet extension and PWA exist', className: 'status-design' }
  ],
  vision: { kicker: 'LONG-TERM THESIS', title: 'Not another chain, but a way to extend the boundary of Bitcoin value network', lead: 'Bitcoin L1 is well suited for scarce assets, final settlement, and long-term security. It is not designed to carry every high-frequency transaction, complex contract, community governance flow, AI Agent operation, or large-scale application execution. SatoshiNet builds a continuous path from Bitcoin L1 asset facts, to verifiable control, to open execution.', quote: '“Helping BTC communities build their own financial infrastructure” is an important method. “Making Bitcoin the foundation of the future value network” is the long-term narrative.' },
  principles: { kicker: 'BITCOIN-NATIVE PRINCIPLES', title: 'The native extension principles behind SatoshiNet', lead: 'Bitcoin-native extension is defined by asset facts, user control, exit paths, and execution responsibility.', cards: [
    { no: '01', title: 'Asset facts first', desc: 'Indexer is live on mainnet and turns transactions, UTXOs, confirmations, reorgs, and protocol events into traceable asset states for wallets, nodes, contracts, and Agents.' },
    { no: '02', title: 'Cross-layer control is verifiable', desc: 'STP is implemented and live on mainnet. It uses channel state, commitments, force close, CSV sweep, and punishment for revoked states to make protection paths constructible and verifiable.' },
    { no: '03', title: 'The execution network carries applications', desc: 'SatoshiNet is live on mainnet for transactions, assets, blocks, and services. The smart-contract layer provides programmable extension on top.' },
    { no: '04', title: 'Wallets and Agents connect users', desc: 'SAT20 Wallet already exists as browser extension and PWA. AI Agent Wallet continues evolving from that base toward authorized and explainable Agent operations.' }
  ] },
  architecture: { kicker: 'ARCHITECTURE', title: 'Six capabilities progress from asset facts to intelligent services', lead: 'This is not a flat module list. Indexer provides facts, STP provides control, SatoshiNet provides execution, smart contracts provide programmable logic, DKVS / D-Indexer provide distributed data infrastructure, and AI Agent Wallet provides intelligent interaction under user authorization.', layers: [
    { label: 'FACTS', title: 'Indexer', desc: 'Mainnet asset fact layer for Bitcoin L1 and SatoshiNet. It parses transactions, protocol assets, mempool events, confirmations, and reorgs.', evidence: 'asset state · protocol events · reorg handling' },
    { label: 'CONTROL', title: 'STP', desc: 'Mainnet cross-layer asset control protocol using private channels, commitments, revocation, CSV, force close, and punishment paths.', evidence: 'commitments · revoke · force close · punish coverage' },
    { label: 'EXECUTION', title: 'SatoshiNet', desc: 'Mainnet execution network carrying transactions, blocks, enhanced UTXO multi-asset representation, application execution, and basic services.', evidence: 'blocks · result tx · multi-asset UTXO' },
    { label: 'PROGRAMMABILITY', title: 'Smart Contracts', desc: 'Programmability layer on SatoshiNet, including contract templates, EVM Runtime testnet, and future Agent contracts.', evidence: 'contract templates · EVM testnet · ABI direction' },
    { label: 'DATA', title: 'DKVS / D-Indexer', desc: 'DKVS is the base infrastructure. With smart contracts and DKVS, SatoshiNet supports distributed L1 Indexer and lower-barrier asset-fact networks.', evidence: 'distributed key-value state · lightweight indexing' },
    { label: 'AGENT', title: 'AI Agent Wallet', desc: 'Evolves from SAT20 Wallet. SAT20 Wallet already exists as browser extension and PWA, and continues toward Agent-controlled wallet flows.', evidence: 'extension wallet · PWA wallet · wallet authorization' }
  ] },
  stack: { kicker: 'SAT20 TECHNOLOGY STACK', title: 'A six-block progressive stack from asset facts to application execution', lead: 'The six blocks progress as Indexer → STP → SatoshiNet → Smart Contracts → DKVS / D-Indexer → AI Agent Wallet. The first three are live on mainnet. Smart contracts expand through EVM Runtime testnet and templates. DKVS / D-Indexer are in development. AI Agent Wallet evolves from SAT20 Wallet.', cards: [
    { icon: 'F', title: 'Indexer', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'Live on mainnet. It parses Bitcoin L1 transactions, protocol assets, confirmations, and reorgs to provide reviewable asset facts for apps, wallets, and Agents.' },
    { icon: 'S', title: 'STP', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'Live on mainnet. It builds a user-exitable cross-layer asset-control model through channels, commitments, revocation, force close, and punishment paths.' },
    { icon: 'SN', title: 'SatoshiNet', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'Live on mainnet. It carries transactions, blocks, enhanced UTXO multi-asset representation, application execution, and network services.' },
    { icon: '{}', title: 'Smart Contracts', status: 'Testnet / Iterating', className: 'status-testnet', desc: 'Programmability on top of SatoshiNet, including contract templates, EVM Runtime testnet, and future Agent contracts.' },
    { icon: 'D', title: 'DKVS / D-Indexer', status: 'In Development', className: 'status-dev', desc: 'DKVS is the base. Together with smart contracts, it further enables distributed L1 indexing, lightweight verification, and open data coordination.' },
    { icon: 'AI', title: 'AI Agent Wallet', status: 'Wallet Implemented · Iterating', className: 'status-design', desc: 'Evolves from SAT20 Wallet. SAT20 Wallet already has browser extension and PWA forms and keeps iterating toward Agent-authorized operations.' }
  ] },
  status: { kicker: 'CAPABILITY STATUS', title: 'Status labels define capability boundaries', lead: 'The website and docs use Mainnet, Testnet, In Development, and Iterating labels to make capability boundaries clear.', items: [
    { title: 'Indexer', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'Mainnet asset fact layer for Bitcoin L1 and SatoshiNet assets, transactions, confirmations, and protocol events.' },
    { title: 'STP', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'STP has been implemented and deployed to mainnet for cross-layer asset control, exit paths, and punishment coverage.' },
    { title: 'SatoshiNet', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'Mainnet execution network carrying transactions, asset representation, base applications, and services.' },
    { title: 'Smart Contracts / EVM Runtime', status: 'Testnet / Iterating', className: 'status-testnet', desc: 'EVM Runtime has been implemented and deployed to testnet. Contract templates and developer experience continue to iterate.' },
    { title: 'DKVS / Distributed L1 Indexer', status: 'In Development', className: 'status-dev', desc: 'DKVS and distributed L1 indexing are in development for a more open node, indexing, and Agent coordination network.' },
    { title: 'SAT20 Wallet / AI Agent Wallet', status: 'Implemented · Iterating', className: 'status-design', desc: 'SAT20 Wallet already exists as browser extension and PWA. AI Agent Wallet continues evolving from that base.' }
  ] },
  ecosystem: { kicker: 'ECOSYSTEM ADOPTION PATH', title: 'Install the wallet first, then enter community DEX and ecosystem apps', lead: 'The PWA wallet is the critical entry point for ordinary users. ordx.market is the community DEX trading platform. Community financial infrastructure is the first verifiable adoption scenario.', actions: { wallet: 'Install PWA Wallet', market: 'Open Community DEX', explorer: 'Open Explorer' }, items: ['SAT20 PWA Wallet is the most direct entry for mobile and ordinary users.', 'ordx.market is the community DEX trading platform for swaps, trading, and asset markets.', 'SatoshiNet Explorer provides transaction, asset, and block verification.', 'Developers can build through SatoshiNet mainnet, smart contracts, Wallet SDK, and EVM Runtime testnet.', 'Infrastructure teams can provide mainnet Indexer, Explorer, RPC, monitoring, and operations.'] },
  ai: { kicker: 'AI AGENT + VALUE NETWORK', title: 'AI Agent Wallet is the next evolution of SAT20 Wallet', lead: 'SAT20 Wallet already exists as browser extension and PWA. AI Agent Wallet extends the existing wallet with evidence reading, risk explanation, authorization boundaries, and Agent operation flows.', cards: [
    { title: 'SAT20 Wallet', status: 'Implemented · Iterating', className: 'status-mainnet', desc: 'SAT20 Wallet already has extension and PWA forms. It is the base entry for users to enter SatoshiNet, hold assets, and authorize operations.', items: ['Browser extension', 'PWA wallet', 'User signing and authorization'] },
    { title: 'Agent Wallet', status: 'Testnet / Iterating', className: 'status-testnet', desc: 'Agents do not directly hold private keys. They read evidence, explain risk, and act within wallet authorization boundaries.', items: ['Asset-location checks', 'Commitment and punishment coverage checks', 'Wallet authorization and operation explanation'] },
    { title: 'Prediction / VSN', status: 'Design / R&D', className: 'status-design', desc: 'Experimental directions for verifiable signals, prediction contracts, and Agent oracle services with minimal on-chain commitments.', items: ['Verified Signal Network', 'Prediction contract', 'Agent-provided oracle service'] }
  ] },
  roles: { kicker: 'BUILD, OPERATE, INVEST, PARTICIPATE', title: 'Clear paths for Bitcoin ecosystem participants', lead: 'The website provides opportunities, action paths, and key entry points. Docs provide protocol facts, integration details, evidence, and risk boundaries.', tabs: [{ key: 'community', label: 'BTC Communities' }, { key: 'developers', label: 'Developers' }, { key: 'infrastructure', label: 'Infrastructure' }, { key: 'institutions', label: 'Institutions / VC' }, { key: 'agents', label: 'AI Agents' }], data: {
    community: { status: 'ADOPTION PATH', title: 'BTC communities: own your first applications and financial rails', text: 'Community DEX, DAO, wallet, Indexer, and Explorer form the first real scenario, then connect to SatoshiNet shared execution and safety model.', benefits: ['Community brand and user entry', 'Trading, governance, and liquidity tools', 'Independently operated infrastructure'], cta: 'View community path', href: `${EN_DOCS}/start-here/btc-community` },
    developers: { status: 'BUILD', title: 'Developers: build with Bitcoin-native assets', text: 'Developers integrate mainnet Indexer, STP, SatoshiNet, SAT20 Wallet, testnet EVM Runtime, and contract templates to bring existing Web3 development experience into Bitcoin-native asset scenarios.', benefits: ['SatoshiNet mainnet', 'Smart contracts and EVM testnet', 'Wallet SDK and Agent entry'], cta: 'Open developer center', href: `${EN_DOCS}/build` },
    infrastructure: { status: 'OPERATE', title: 'Infrastructure teams: run nodes, Indexers, and Explorers', text: 'Infrastructure teams provide Core Node, Mining Node, Indexer, Explorer, RPC, monitoring, and operations services, and participate in DKVS and distributed L1 Indexer development.', benefits: ['Node services', 'Data services', 'Operations and monitoring'], cta: 'View run docs', href: `${EN_DOCS}/run` },
    institutions: { status: 'EVALUATE', title: 'Institutions / VCs: evaluate a Bitcoin-native extension path', text: 'Institutions and long-term capital evaluate real usage, fee flow, node economics, open-source progress, foundation planning, and long-term network value.', benefits: ['Roadmap and status matrix', 'Ecosystem needs and partnerships', 'Long-term value network thesis'], cta: 'View ecosystem docs', href: `${EN_DOCS}/ecosystem` },
    agents: { status: 'AUTOMATE', title: 'AI Agent builders: build verifiable and authorized value-network services', text: 'Agents act on chain evidence and SAT20 Wallet authorization without bypassing user control or relying on custodial intermediaries.', benefits: ['SAT20 Wallet', 'Agent Wallet Skill', 'VSN and Prediction direction'], cta: 'View AI Agent docs', href: `${EN_DOCS}/ai` }
  } },
  docs: { kicker: 'DOCS AS EVIDENCE', title: 'Docs provide protocol facts, implementation, and risk boundaries', lead: 'The website presents vision, opportunities, and action paths. Docs provide protocol details, implementation status, test evidence, integration flows, and safety boundaries.', links: [
    { label: 'Understand SatoshiNet', desc: 'Bitcoin-native extension, asset safety model, Indexer, STP, contracts, and AI Agents', href: `${EN_DOCS}/learn` },
    { label: 'Developer Center', desc: 'Quickstart, EVM Runtime, Wallet SDK, Indexer, contract templates, and API source map', href: `${EN_DOCS}/build` },
    { label: 'Run the Network', desc: 'Mining Node, Core Node, Indexer, Explorer, RPC, monitoring, and decentralization roadmap', href: `${EN_DOCS}/run` },
    { label: 'Protocol and Security', desc: 'STP whitepaper, message model, threat model, and third-party integration checklist', href: `${EN_DOCS}/protocol` }
  ] },
  final: { kicker: 'JOIN SATOSHINET', title: 'Build the Bitcoin-native value network', lead: 'Install SAT20 PWA Wallet to enter SatoshiNet. Use ordx.market for the community DEX. Use Explorer to query and verify transactions. Developers, communities, node operators, data providers, wallets, exchanges, AI Agent teams, and long-term capital build the network together.', actions: { wallet: 'Install PWA Wallet', dex: 'Open Community DEX', explorer: 'Open Explorer', docs: 'Read docs' } },
  footer: { text: 'SAT20 / SatoshiNet builds Bitcoin-native infrastructure for the future value network.', columns: [{ title: 'Explore', links: [{ label: 'Wallet', href: WALLET_URL, external: true }, { label: 'Community DEX', href: DEX_URL, external: true }, { label: 'Explorer', href: EXPLORER_URL, external: true }, { label: 'Stack', href: '#stack' }] }, { title: 'Resources', links: [{ label: 'Docs', href: EN_DOCS, external: true }, { label: 'GitHub', href: 'https://github.com/sat20-labs', external: true }, { label: 'X', href: 'https://x.com/SAT20Labs', external: true }] }] }
};

const copy = computed(() => (locale.value === 'zh' ? zh : en));
const activeRoleData = computed(() => copy.value.roles.data[activeRole.value] || copy.value.roles.data.community);

onMounted(() => {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { reveals.forEach((item) => item.classList.add('visible')); return; }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
  }, { threshold: 0.14 });
  reveals.forEach((item) => observer.observe(item));
});
</script>

<style scoped>
.homepage{--bg:#050607;--line:rgba(255,255,255,.11);--line-strong:rgba(255,255,255,.18);--text:#f7f8fa;--muted:#a8b1c0;--dim:#727d8d;--orange:#f7931a;--cyan:#38d5ff;--green:#5ee4a8;--violet:#a78bfa;min-height:100vh;overflow-x:hidden;position:relative;color:var(--text);background:linear-gradient(180deg,rgba(255,255,255,.03),transparent 520px),radial-gradient(circle at 12% 8%,rgba(247,147,26,.22),transparent 32rem),radial-gradient(circle at 88% 10%,rgba(56,213,255,.18),transparent 30rem),radial-gradient(circle at 50% 60%,rgba(167,139,250,.08),transparent 36rem),var(--bg)}
.ambient{position:fixed;z-index:0;width:520px;height:520px;pointer-events:none;filter:blur(20px);opacity:.2;border-radius:999px}.ambient-a{top:8vh;left:-260px;background:var(--orange)}.ambient-b{right:-280px;bottom:10vh;background:var(--cyan)}.wrap{width:min(1180px,calc(100% - 40px));margin:0 auto;position:relative;z-index:1}.announcement{position:relative;z-index:22;border-bottom:1px solid var(--line);background:rgba(8,10,13,.86);backdrop-filter:blur(18px);color:#ffe1b2;font-size:14px}.announcement-inner{min-height:42px;display:flex;align-items:center;justify-content:center;gap:11px;text-align:center;flex-wrap:wrap}.announcement a{color:#fff;text-decoration:none;border-bottom:1px solid rgba(255,255,255,.45)}.announce-badge,.status-pill{display:inline-flex;align-items:center;border-radius:999px;border:1px solid var(--line);padding:6px 10px;line-height:1;font-size:11px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}.announce-badge{color:#111;background:var(--orange);border-color:var(--orange)}
.nav{position:sticky;top:0;z-index:20;border-bottom:1px solid var(--line);background:rgba(5,6,7,.78);backdrop-filter:blur(22px)}.nav-inner{height:74px;display:flex;align-items:center;justify-content:space-between;gap:22px}.brand{display:inline-flex;align-items:center;gap:12px;color:var(--text);text-decoration:none;min-width:max-content}.brand-logo{width:42px;height:42px;object-fit:contain;border-radius:12px;box-shadow:0 16px 42px rgba(247,147,26,.18)}.brand strong,.brand small{display:block;line-height:1.08}.brand small{color:var(--muted);font-size:12px;letter-spacing:.1em;text-transform:uppercase}.nav-links{display:flex;align-items:center;gap:22px}.nav-links a,.footer a{color:var(--muted);text-decoration:none;font-size:14px;transition:color .2s ease}.nav-links a:hover,.footer a:hover{color:var(--text)}.nav-actions{display:flex;align-items:center;gap:8px}.lang-btn,.menu-btn{height:36px;min-width:36px;border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--muted);cursor:pointer;font-weight:800}.lang-btn.active{background:var(--text);color:#111}.menu-btn{display:none}.btn{display:inline-flex;min-height:44px;align-items:center;justify-content:center;padding:0 18px;border:1px solid var(--line);border-radius:999px;color:var(--text);background:rgba(255,255,255,.052);text-decoration:none;font-size:14px;font-weight:850;transition:transform .2s ease,background .2s ease,border-color .2s ease}.btn:hover{transform:translateY(-2px);border-color:var(--line-strong);background:rgba(255,255,255,.09)}.btn-small{min-height:36px;padding:0 13px;font-size:13px}.btn-primary{color:#111;background:linear-gradient(135deg,#ffbd5a,var(--orange));border-color:rgba(247,147,26,.86)}.btn-cyan{color:#031014;background:linear-gradient(135deg,#8ae8ff,var(--cyan));border-color:rgba(56,213,255,.8)}.btn-ghost{background:transparent}
.hero{padding:92px 0 52px}.hero-grid{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(390px,.98fr);gap:56px;align-items:center}.eyebrow,.kicker{color:var(--orange);font-size:12px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;margin-bottom:16px}h1,h2,h3,p{margin:0}h1{max-width:820px;font-size:clamp(48px,7vw,88px);line-height:.94;letter-spacing:-.075em;text-wrap:balance}h1 span{display:block;color:transparent;background:linear-gradient(135deg,#fff 0%,#ffbd5a 42%,#38d5ff 100%);-webkit-background-clip:text;background-clip:text}h2{font-size:clamp(32px,4.4vw,58px);line-height:1.05;letter-spacing:-.05em;text-wrap:balance}h3{font-size:22px;line-height:1.22;letter-spacing:-.024em}.hero-lead,.lead,.section-head p,.docs-panel p,.cta-box p{color:var(--muted);font-size:18px;line-height:1.78}.hero-lead{max-width:730px;margin-top:24px}.actions{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:30px}.actions.center{justify-content:center}.hero-primary-actions{margin-top:32px}.entry-note{margin-top:14px;color:#ffe1b2;font-size:14px;line-height:1.5}.hero-tags,.service-cloud{display:flex;flex-wrap:wrap;gap:10px}.hero-tags{margin-top:28px}.hero-tags span,.service-cloud span{padding:8px 12px;border:1px solid var(--line);border-radius:999px;color:var(--muted);background:rgba(255,255,255,.045);font-size:13px}.quick-start-card{margin-top:28px;border:1px solid var(--line);border-radius:24px;padding:18px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.032));box-shadow:0 20px 60px rgba(0,0,0,.22)}.quick-start-head{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-bottom:14px}.quick-start-head span{color:var(--orange);font-size:11px;font-weight:900;letter-spacing:.16em}.quick-start-head strong{font-size:18px}.quick-entry-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.quick-entry{display:grid;gap:8px;border:1px solid var(--line);border-radius:18px;padding:14px;text-decoration:none;background:rgba(255,255,255,.04)}.quick-entry span{width:32px;height:32px;display:grid;place-items:center;border-radius:10px;background:var(--orange);color:#111;font-weight:950;font-size:12px}.quick-entry strong{color:var(--text);font-size:15px}.quick-entry small{color:var(--muted);line-height:1.45}.wallet-install-card{display:grid;grid-template-columns:112px 1fr;gap:16px;align-items:center;margin-top:12px;border:1px solid rgba(247,147,26,.25);border-radius:18px;padding:14px;background:rgba(247,147,26,.07)}.wallet-qr{width:112px;height:112px;border-radius:12px;background:#fff;padding:6px}.wallet-install-card strong{display:block;margin-bottom:7px}.wallet-install-card p{color:var(--muted);line-height:1.55;font-size:14px}.install-hints{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.install-hints span{border:1px solid var(--line);border-radius:999px;padding:6px 9px;color:#ffe1b2;font-size:12px;background:rgba(255,255,255,.04)}
.hero-card,.strip-item,.principle-card,.stack-card,.architecture-board,.status-row,.check-row,.ai-card,.role-panel,.docs-panel,.cta-box{border:1px solid var(--line);background:linear-gradient(180deg,rgba(255,255,255,.072),rgba(255,255,255,.034));box-shadow:0 24px 80px rgba(0,0,0,.26)}.hero-card{border-radius:32px;padding:24px}.hero-card-head{display:flex;justify-content:space-between;gap:18px;color:var(--dim);font-size:12px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;margin-bottom:18px}.hero-card-head b{color:var(--green)}.network-map{display:grid;gap:12px}.network-layer{display:grid;grid-template-columns:42px 1fr auto;gap:14px;align-items:center;padding:15px;border:1px solid var(--line);border-radius:19px;background:rgba(255,255,255,.045)}.network-layer.orange{border-color:rgba(247,147,26,.34)}.network-layer.cyan{border-color:rgba(56,213,255,.32)}.network-layer.green{border-color:rgba(94,228,168,.34)}.network-layer.violet{border-color:rgba(167,139,250,.34)}.layer-index{width:36px;height:36px;display:grid;place-items:center;border-radius:12px;color:#111;background:var(--orange);font-weight:950;font-size:12px}.network-layer p{margin-top:4px;color:var(--muted);font-size:14px;line-height:1.45}.network-layer>span{color:var(--dim);font-size:11px;font-weight:950;letter-spacing:.1em}.service-cloud{margin-top:18px;gap:8px}.hero-card-note{margin-top:18px;padding-top:18px;border-top:1px solid var(--line);color:var(--muted);line-height:1.7}.status-strip{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;margin-top:40px}.strip-item{min-height:152px;border-radius:24px;padding:18px}.strip-item strong{display:block;margin-top:18px;font-size:19px}.strip-item small{display:block;margin-top:8px;color:var(--muted);line-height:1.55}.status-mainnet{color:var(--green);border-color:rgba(94,228,168,.35);background:rgba(94,228,168,.11)}.status-testnet{color:var(--cyan);border-color:rgba(56,213,255,.36);background:rgba(56,213,255,.12)}.status-dev{color:#ffcf8a;border-color:rgba(247,147,26,.36);background:rgba(247,147,26,.14)}.status-design{color:var(--violet);border-color:rgba(167,139,250,.36);background:rgba(167,139,250,.12)}
.section{padding:92px 0}.section.alt{border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:linear-gradient(180deg,rgba(255,255,255,.026),rgba(255,255,255,.012))}.two-col{display:grid;grid-template-columns:.86fr 1.14fr;gap:58px;align-items:start}.quote-card{margin-top:30px;padding:24px;border-left:4px solid var(--orange);border-radius:0 20px 20px 0;background:rgba(247,147,26,.082);color:#ffe1b2;line-height:1.78}.section-head{max-width:820px;margin-bottom:36px}.section-head.wide{max-width:940px}.section-head p{margin-top:18px}.principle-grid,.stack-grid,.ai-grid{display:grid;gap:18px}.principle-grid{grid-template-columns:repeat(4,1fr)}.stack-grid,.ai-grid{grid-template-columns:repeat(3,1fr)}.principle-card,.stack-card,.ai-card{border-radius:26px;padding:24px;min-height:254px}.principle-card span,.stack-icon{color:var(--orange);font-weight:950;letter-spacing:.12em}.principle-card h3,.stack-card h3,.ai-card h3{margin:18px 0 12px}.principle-card p,.stack-card p,.ai-card p,.ai-card li,.status-row p,.architecture-layer p,.role-panel p{color:var(--muted);line-height:1.7}.stack-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.stack-icon{width:46px;height:46px;display:grid;place-items:center;border:1px solid rgba(247,147,26,.42);border-radius:16px;background:rgba(247,147,26,.09);font-size:12px;letter-spacing:0}.architecture-board{position:relative;display:grid;gap:14px;padding:20px;border-radius:30px;overflow:hidden}.architecture-lines{position:absolute;inset:0;opacity:.16;background-image:linear-gradient(rgba(255,255,255,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.22) 1px,transparent 1px);background-size:28px 28px}.architecture-layer{position:relative;z-index:1;display:grid;grid-template-columns:240px 1fr 260px;gap:22px;align-items:center;padding:22px;border:1px solid var(--line);border-radius:22px;background:rgba(5,6,7,.56)}.arch-left span{display:block;color:var(--orange);font-size:12px;font-weight:950;letter-spacing:.14em;margin-bottom:8px}.arch-left strong{font-size:22px}.evidence{color:var(--dim);font-size:13px;line-height:1.55}.status-board{display:grid;gap:14px}.status-row{display:grid;grid-template-columns:340px 1fr;gap:24px;align-items:center;padding:22px;border-radius:22px}.status-row h3{margin-top:14px}.ecosystem-layout{display:grid;grid-template-columns:.93fr 1.07fr;gap:56px;align-items:center}.ecosystem-list{display:grid;gap:12px}.check-row{display:flex;gap:12px;align-items:flex-start;padding:16px;border-radius:18px;color:var(--muted);line-height:1.6}.check-row b{color:var(--green)}.ai-card ul{padding-left:18px;margin:18px 0 0}.role-layout{display:grid;grid-template-columns:260px 1fr;gap:22px}.role-tabs{display:grid;gap:10px}.role-tab{padding:15px 16px;border:1px solid var(--line);border-radius:16px;text-align:left;color:var(--muted);background:rgba(255,255,255,.045);cursor:pointer;font-weight:850}.role-tab.active{color:#111;border-color:var(--orange);background:var(--orange)}.role-panel{border-radius:28px;padding:32px}.role-panel h3{margin:18px 0 14px;font-size:32px}.role-benefits{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:26px 0}.role-benefits span{padding:14px;border:1px solid var(--line);border-radius:14px;color:var(--muted);background:rgba(255,255,255,.035);line-height:1.55}.docs-panel{display:grid;grid-template-columns:.86fr 1.14fr;gap:34px;border-radius:32px;padding:34px}.docs-grid{display:grid;gap:12px}.docs-grid a{display:grid;gap:6px;padding:18px;border:1px solid var(--line);border-radius:18px;text-decoration:none;background:rgba(255,255,255,.045)}.docs-grid strong{color:var(--text)}.docs-grid span{color:var(--muted);line-height:1.52}.final-cta{padding:98px 0 112px}.cta-box{text-align:center;border-radius:36px;padding:58px 34px;background:radial-gradient(circle at 50% 0%,rgba(247,147,26,.23),transparent 28rem),linear-gradient(180deg,rgba(255,255,255,.078),rgba(255,255,255,.035))}.cta-box p{max-width:800px;margin:18px auto 0}.footer{padding:44px 0;border-top:1px solid var(--line);background:rgba(0,0,0,.32)}.footer-grid{display:grid;grid-template-columns:1.35fr .7fr .7fr;gap:34px}.footer p{max-width:440px;margin-top:16px;color:var(--muted);line-height:1.65}.footer h4{margin:0 0 14px}.footer-column a{display:block;margin:9px 0}.reveal{opacity:0;transform:translateY(18px);transition:opacity .55s ease,transform .55s ease}.reveal.visible{opacity:1;transform:translateY(0)}
@media (max-width:1080px){.hero-grid,.two-col,.ecosystem-layout,.docs-panel{grid-template-columns:1fr}.status-strip,.principle-grid,.stack-grid,.ai-grid{grid-template-columns:repeat(2,1fr)}.architecture-layer,.status-row{grid-template-columns:1fr}.quick-entry-grid{grid-template-columns:1fr}.role-layout{grid-template-columns:1fr}.role-tabs{grid-template-columns:repeat(2,1fr)}.nav-links{display:none}.menu-btn{display:inline-flex;align-items:center;justify-content:center}.nav.open .nav-links{position:absolute;left:20px;right:20px;top:74px;display:grid;gap:6px;padding:14px;border:1px solid var(--line);border-radius:18px;background:rgba(5,6,7,.97)}.nav.open .nav-links a{padding:12px}}
@media (max-width:720px){.wrap{width:min(100% - 28px,1180px)}.hero{padding:70px 0 46px}h1{font-size:46px}.section{padding:66px 0}.status-strip,.principle-grid,.stack-grid,.ai-grid,.role-benefits,.footer-grid,.role-tabs{grid-template-columns:1fr}.hero-card,.docs-panel,.cta-box{padding:22px;border-radius:24px}.network-layer{grid-template-columns:38px 1fr}.network-layer>span{grid-column:2}.wallet-install-card{grid-template-columns:1fr}.wallet-qr{width:132px;height:132px}.nav-actions .btn-ghost{display:none}.nav-actions .btn-primary{display:inline-flex}.brand-logo{width:38px;height:38px}}
</style>
