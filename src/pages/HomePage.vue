<template>
  <div class="homepage">
    <div class="ambient ambient-a"></div>
    <div class="ambient ambient-b"></div>

    <div class="announcement">
      <div class="wrap announcement-inner">
        <span class="announce-badge">{{ copy.announcement.badge }}</span>
        <span>{{ copy.announcement.text }}</span>
        <a href="#status">{{ copy.announcement.link }}</a>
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
          <a class="btn btn-small btn-ghost" :href="copy.docsUrl" target="_blank" rel="noopener noreferrer">Docs</a>
          <a class="btn btn-small btn-primary" href="#participate" @click="closeMenu">{{ copy.navCta }}</a>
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
          <div class="actions">
            <a class="btn btn-primary" href="#participate">{{ copy.hero.actions.join }}</a>
            <a class="btn" href="#architecture">{{ copy.hero.actions.architecture }}</a>
            <a class="btn btn-cyan" :href="copy.docsUrl" target="_blank" rel="noopener noreferrer">{{ copy.hero.actions.docs }}</a>
          </div>
          <div class="hero-tags"><span v-for="tag in copy.hero.tags" :key="tag">{{ tag }}</span></div>
        </div>

        <div class="hero-card" aria-label="SatoshiNet value network map">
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
        <div><div class="kicker">{{ copy.ecosystem.kicker }}</div><h2>{{ copy.ecosystem.title }}</h2><p class="lead">{{ copy.ecosystem.lead }}</p><div class="actions"><a class="btn btn-primary" href="#participate">{{ copy.ecosystem.actions.partner }}</a><a class="btn" href="https://ordx.market" target="_blank" rel="noopener noreferrer">{{ copy.ecosystem.actions.market }}</a></div></div>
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
      <div class="wrap reveal"><div class="cta-box"><div class="kicker">{{ copy.final.kicker }}</div><h2>{{ copy.final.title }}</h2><p>{{ copy.final.lead }}</p><div class="actions center"><a class="btn btn-primary" href="https://x.com/SAT20Labs" target="_blank" rel="noopener noreferrer">{{ copy.final.actions.contact }}</a><a class="btn" :href="copy.docsUrl" target="_blank" rel="noopener noreferrer">{{ copy.final.actions.docs }}</a><a class="btn btn-cyan" href="https://github.com/sat20-labs" target="_blank" rel="noopener noreferrer">{{ copy.final.actions.github }}</a></div></div></div>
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
const { locale } = useI18n();
const isMenuOpen = ref(false);
const activeRole = ref('community');
const languages = [{ key: 'zh', label: '中' }, { key: 'en', label: 'EN' }];
const closeMenu = () => { isMenuOpen.value = false; };
const switchLang = async (lang) => { localStorage.setItem('language', lang); locale.value = lang; await nextTick(); };

const zh = {
  docsUrl: ZH_DOCS,
  menuLabel: '打开导航',
  announcement: { badge: '主网与测试网进展', text: 'Indexer、STP、SatoshiNet Core 已上线主网，EVM Runtime 已上线测试网，DKVS 与分布式 L1 Indexer 正在开发中。', link: '查看状态' },
  navCta: '参与建设',
  nav: [{ href: '#vision', label: '愿景' }, { href: '#principles', label: '原则' }, { href: '#architecture', label: '架构' }, { href: '#stack', label: '技术栈' }, { href: '#status', label: '状态' }, { href: '#participate', label: '参与' }],
  hero: {
    eyebrow: 'BITCOIN-NATIVE EXECUTION LAYER', titlePrefix: '比特币未来价值网络的', titleAccent: '原生执行层',
    lead: '聪网把 Bitcoin L1 的资产事实、用户控制权和最终结算能力，延伸到更快、更低成本、可编程、可自动化的执行环境。它不是要替代 Bitcoin，而是让 Bitcoin 原生资产、社区应用和 AI Agent 拥有可验证的服务网络。',
    actions: { join: '参与生态建设', architecture: '查看架构', docs: '阅读文档' },
    tags: ['Bitcoin-native', 'Indexer Mainnet', 'STP Mainnet', 'SatoshiNet Core Mainnet', 'EVM Runtime Testnet'],
    panelTitle: 'SAT20 STACK', panelStatus: 'OPEN NETWORK',
    layers: [
      { index: '01', title: 'Bitcoin L1', desc: '资产来源、UTXO 事实、最终结算和争议边界', status: 'ROOT', theme: 'orange' },
      { index: '02', title: 'Indexer', desc: '主网上线的资产事实层，可查询、可追溯、可复核', status: 'MAINNET', theme: 'green' },
      { index: '03', title: 'STP', desc: '主网上线的跨层资产控制、退出和惩罚协议', status: 'MAINNET', theme: 'green' },
      { index: '04', title: 'SatoshiNet Core', desc: '主网上线的交易、合约、应用和服务执行环境', status: 'MAINNET', theme: 'green' },
      { index: '05', title: 'DKVS / Distributed L1 Indexer', desc: '开发中的开放数据与轻量化验证基础设施', status: 'IN DEV', theme: 'violet' }
    ],
    services: ['DEX', 'DAO', 'Wallet', 'Explorer', 'Launchpad', 'Prediction', 'VSN', 'AI Agent'],
    panelNote: '社区金融基础设施是阶段性落地路径；长期目标是承接未来价值网络中的服务、应用和 Agent。'
  },
  statusStrip: [
    { title: 'Indexer', status: 'Implemented · Mainnet', desc: '主网资产事实层', className: 'status-mainnet' },
    { title: 'STP', status: 'Implemented · Mainnet', desc: '跨层资产控制与退出路径', className: 'status-mainnet' },
    { title: 'SatoshiNet Core', status: 'Implemented · Mainnet', desc: '主网执行网络', className: 'status-mainnet' },
    { title: 'EVM Runtime', status: 'Testnet', desc: 'Solidity / ABI 兼容方向', className: 'status-testnet' },
    { title: 'DKVS / Distributed L1 Indexer', status: 'In Development', desc: '开放数据与轻量化验证基础设施', className: 'status-dev' }
  ],
  vision: { kicker: 'LONG-TERM THESIS', title: '不是再造一条链，而是扩展 Bitcoin 的价值网络边界', lead: 'Bitcoin L1 适合承担稀缺资产、最终结算和长期安全，但不适合承载所有高频交易、复杂合约、社区治理、AI Agent 操作和大规模应用执行。聪网要建立一条从 Bitcoin L1 资产事实，到可验证控制路径，再到开放执行环境的连续路径。', quote: '“让每一个 BTC 社区建设自己的金融基础设施”是重要手段；“让 Bitcoin 成为未来价值网络的基础”才是聪网的长期叙事。' },
  principles: { kicker: 'BITCOIN-NATIVE PRINCIPLES', title: '聪网坚持的原生扩展原则', lead: '判断一个 Bitcoin L2 或执行网络是否足够原生，不应只看是否使用 BTC 作为符号，而要看资产事实、用户控制、退出路径和执行责任是否清晰。', cards: [
    { no: '01', title: '资产来自 Bitcoin', desc: 'BTC、Ordinals、Runes、BRC20、ORDX 等资产入口来自 Bitcoin L1，而不是凭空生成与 Bitcoin 脱钩的资产体系。' },
    { no: '02', title: '事实可以复核', desc: 'Indexer 已上线主网，将交易、UTXO、确认、重组和协议事件表达为可追溯资产状态，为钱包、节点、合约和 Agent 提供证据。' },
    { no: '03', title: '用户保留控制', desc: 'STP 已开发完成并上线主网，通过通道状态、承诺交易、强制关闭、CSV 清扫和旧状态惩罚，让保护路径可构造、可验证。' },
    { no: '04', title: '执行独立扩展', desc: 'SatoshiNet Core 已上线主网，承担高频交易、智能合约、DAO、DEX、Prediction、VSN 和 Agent 服务，让 Bitcoin L1 保持稳健。' }
  ] },
  architecture: { kicker: 'ARCHITECTURE', title: '每一层都必须说明责任、证据和失败路径', lead: '聪网不把所有安全笼统归因于 Bitcoin。资产事实、跨层控制、执行状态和用户保护路径必须分别表达，才能让用户、钱包、开发者和 Agent 做出可验证判断。', layers: [
    { label: 'ROOT', title: 'Bitcoin L1', desc: '提供 UTXO、资产入口、通道资金、最终链上结算和争议边界。', evidence: 'txid · vout · height · confirmations' },
    { label: 'FACTS', title: 'Indexer', desc: '主网上线的 BTC L1 与聪网资产事实层，解析交易、协议资产、mempool、确认与 reorg，为应用提供可复核事实。', evidence: 'asset state · protocol events · reorg handling' },
    { label: 'CONTROL', title: 'STP', desc: '主网上线的跨层资产控制协议，通过私人通道、承诺交易、撤销、CSV、强制关闭和惩罚路径控制跨层资产。', evidence: 'commitments · revoke · force close · punish coverage' },
    { label: 'EXECUTION', title: 'SatoshiNet Core / EVM Runtime', desc: 'SatoshiNet Core 已上线主网，以增强型 UTXO 表达多资产并承载执行；EVM Runtime 已上线测试网。', evidence: 'blocks · result tx · contract state · testnet EVM' }
  ] },
  stack: { kicker: 'SAT20 TECHNOLOGY STACK', title: '从资产事实到应用执行的完整技术栈', lead: 'SAT20 的核心优势不是单一 DEX，也不是单一桥，而是 Indexer、STP、SatoshiNet Core、EVM Runtime、智能合约和正在开发中的数据基础设施共同构成的原生扩展体系。', cards: [
    { icon: 'F', title: 'Indexer', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: '已上线主网，解析 Bitcoin L1 交易、协议资产、确认和重组，为应用、钱包和 Agent 提供可复核资产事实。' },
    { icon: 'S', title: 'STP', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: '已上线主网，通过通道、承诺、撤销、强制关闭和惩罚路径，构建用户可退出的跨层资产控制模型。' },
    { icon: 'SN', title: 'SatoshiNet Core', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: '已上线主网，承担交易、区块、UTXO 多资产表达、应用执行和网络服务，是聪网价值网络的核心执行层。' },
    { icon: 'EVM', title: 'EVM Runtime', status: 'Testnet', className: 'status-testnet', desc: '已开发完成并上线测试网，支持 Solidity / ABI 兼容方向和 UTXO 资产接口验证。' },
    { icon: 'D', title: 'DKVS', status: 'In Development', className: 'status-dev', desc: '开发中的分布式键值基础设施，面向服务发现、状态协作、轻量数据发布和 Agent 可验证信号。' },
    { icon: 'L1', title: 'Distributed L1 Indexer', status: 'In Development', className: 'status-dev', desc: '开发中的分布式 L1 索引方案，面向低存储、低算力节点，让更多普通设备参与资产事实网络。' },
    { icon: 'AI', title: 'AI Agent Layer', status: 'Design / R&D', className: 'status-design', desc: '让 Agent 理解链上证据、解释风险、生成操作计划，并在钱包授权边界内执行任务。' }
  ] },
  status: { kicker: 'CAPABILITY STATUS', title: '用状态表达进展，而不是把研究方向包装成既成事实', lead: '官网和文档中心统一采用 Implemented、Mainnet、Testnet、In Development、Design / R&D 等状态，清楚表达能力边界。', items: [
    { title: 'Indexer', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: '主网上线的资产事实层，为 BTC L1 与聪网资产、交易、确认和协议事件提供可复核状态。' },
    { title: 'STP', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'STP 已开发完成并上线主网，承担跨层资产控制、退出路径和旧状态惩罚覆盖。' },
    { title: 'SatoshiNet Core / Wallet / Explorer', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: '核心网络、钱包入口、浏览器和基础应用已经具备主网可用基础。' },
    { title: 'EVM Runtime', status: 'Testnet', className: 'status-testnet', desc: 'EVM Runtime 已开发完成并上线测试网，继续验证 Solidity / ABI、UTXO 资产接口和开发者体验。' },
    { title: 'DKVS / Distributed L1 Indexer', status: 'In Development', className: 'status-dev', desc: '数据、索引和轻量化验证基础设施正在开发中，服务未来更开放的节点和 Agent 协作网络。' },
    { title: 'VSN / Agent 可控钱包 / 长期治理', status: 'Design / R&D', className: 'status-design', desc: '围绕可验证信号、Agent oracle、账户恢复和未来基金会治理继续设计与验证。' }
  ] },
  ecosystem: { kicker: 'ECOSYSTEM ADOPTION PATH', title: '社区金融基础设施是第一批可验证落地场景', lead: '让 BTC 社区拥有自己的 DEX、DAO、钱包、Indexer、Explorer、节点和运营后台仍然重要。但它应被表达为聪网生态建设的切入点，而不是聪网的全部目标。', actions: { partner: '申请共建', market: '查看生态' }, items: ['社区可以保留品牌、用户关系、运营规则和应用收入。', '开发者可以基于 EVM Runtime 测试网、模板合约和 Wallet SDK 构建应用。', '节点与基础设施团队可以提供主网 Indexer、Explorer、RPC、监控和运维服务。', '流动性伙伴可以参与 AMM、限价单、Launchpad 和社区资产市场。', '机构和 VC 可以观察真实使用、费用流、节点经济和开放路线图。'] },
  ai: { kicker: 'AI AGENT + VALUE NETWORK', title: '聪网与 AI Agent 的结合，不止是交易助手', lead: '如果 Bitcoin 是未来价值网络的根，Agent 需要的不只是聊天界面，而是可验证事实、可授权操作、可恢复账户和可执行服务。', cards: [
    { title: 'Agent Wallet', status: 'Testnet', className: 'status-testnet', desc: 'Agent 不直接持有私钥，而是在钱包授权边界内读取证据、解释风险并执行操作。', items: ['资产位置检查', '承诺交易与惩罚覆盖检查', '钱包授权与操作解释'] },
    { title: 'Prediction / VSN', status: 'Design', className: 'status-design', desc: '面向可验证信号、预测合约和 Agent oracle 的实验方向，强调证据、签名、时间和链上最小化提交。', items: ['Verified Signal Network', 'Prediction contract', 'Agent-provided oracle service'] },
    { title: 'Decentralized Agent Network', status: 'R&D', className: 'status-design', desc: '长期方向是让聪网逐步支持识别用户、辅助密钥管理、账户恢复和服务自动化。', items: ['用户识别', '密钥协助与恢复', '服务发现与状态协作'] }
  ] },
  roles: { kicker: 'BUILD, OPERATE, INVEST, PARTICIPATE', title: '面向 BTC 生态参与者的清晰路径', lead: '不同参与者关心的问题不同。官网负责讲清楚机会，Docs 负责提供协议事实、接入说明、证据和风险边界。', tabs: [{ key: 'community', label: 'BTC 社区' }, { key: 'developers', label: '开发者' }, { key: 'infrastructure', label: '基础设施' }, { key: 'institutions', label: '机构 / VC' }, { key: 'agents', label: 'AI Agent' }], data: {
    community: { status: 'ADOPTION PATH', title: 'BTC 社区：先拥有自己的应用和金融设施', text: '用社区 DEX、DAO、钱包、Indexer 和 Explorer 形成第一批真实场景，并逐步接入聪网共享执行和安全模型。', benefits: ['社区品牌与用户入口', '交易、治理与流动性工具', '可独立运行的基础设施'], cta: '查看社区路径', href: `${ZH_DOCS}/start-here/btc-community` },
    developers: { status: 'BUILD', title: '开发者：基于 Bitcoin 原生资产构建应用', text: '接入主网 Indexer、STP、SatoshiNet Core、Wallet SDK、测试网 EVM Runtime 和模板合约，把现有 Web3 技术栈带入 Bitcoin 原生资产场景。', benefits: ['SatoshiNet 主网', 'EVM Runtime 测试网', '合约模板与 API 地图'], cta: '进入开发者中心', href: `${ZH_DOCS}/build` },
    infrastructure: { status: 'OPERATE', title: '基础设施团队：运行节点、Indexer 和 Explorer', text: '为聪网和社区应用提供 Core Node、Mining Node、Indexer、Explorer、RPC、监控和运维服务，并参与 DKVS 与分布式 L1 Indexer 的开发。', benefits: ['节点服务', '数据服务', '运维和监控服务'], cta: '查看运行网络', href: `${ZH_DOCS}/run` },
    institutions: { status: 'EVALUATE', title: '机构 / VC：评估一条 Bitcoin 原生扩展路线', text: '关注真实使用、费用流、节点经济、开源程度、基金会规划和长期网络价值，而不是只看短期 DEX 叙事。', benefits: ['路线图与状态矩阵', '生态需求与合作入口', '长期价值网络叙事'], cta: '查看生态建设', href: `${ZH_DOCS}/ecosystem` },
    agents: { status: 'AUTOMATE', title: 'AI Agent 开发者：构建可验证、可授权的价值网络服务', text: '让 Agent 基于链上证据和钱包授权执行任务，而不是绕过用户控制或依赖中心化托管。', benefits: ['Agent Wallet Skill', '安全评估规范', 'VSN 与 Prediction 方向'], cta: '查看 AI Agent 文档', href: `${ZH_DOCS}/ai` }
  } },
  docs: { kicker: 'DOCS AS EVIDENCE', title: '文档中心应成为协议事实、实现和风险边界的证据库', lead: '官网负责愿景、机会和行动路径；Docs 负责协议细节、实现状态、测试证据、接入流程和安全边界。', links: [
    { label: '理解聪网', desc: 'Bitcoin 原生扩展、资产安全模型、Indexer、STP、合约与 AI Agent', href: `${ZH_DOCS}/learn` },
    { label: '开发者中心', desc: '快速开始、EVM Runtime、Wallet SDK、Indexer、合约模板和 API 源码地图', href: `${ZH_DOCS}/build` },
    { label: '运行网络', desc: 'Mining Node、Core Node、Indexer、Explorer、RPC、监控和去中心化路线', href: `${ZH_DOCS}/run` },
    { label: '协议与安全', desc: 'STP 白皮书、消息模型、威胁模型和第三方接入验收清单', href: `${ZH_DOCS}/protocol` }
  ] },
  final: { kicker: 'JOIN SATOSHINET', title: '参与建设 Bitcoin 原生价值网络', lead: '我们需要开发者、社区、节点运营者、数据服务商、钱包、交易平台、AI Agent 团队、研究者和长期资本共同推进。', actions: { contact: '联系 SAT20 Labs', docs: '阅读文档', github: '查看 GitHub' } },
  footer: { text: 'SAT20 / SatoshiNet builds Bitcoin-native infrastructure for the future value network.', columns: [{ title: 'Explore', links: [{ label: 'Vision', href: '#vision' }, { label: 'Stack', href: '#stack' }, { label: 'Status', href: '#status' }] }, { title: 'Resources', links: [{ label: 'Docs', href: ZH_DOCS, external: true }, { label: 'GitHub', href: 'https://github.com/sat20-labs', external: true }, { label: 'X', href: 'https://x.com/SAT20Labs', external: true }] }] }
};

const en = {
  docsUrl: EN_DOCS,
  menuLabel: 'Open navigation',
  announcement: { badge: 'Mainnet and testnet progress', text: 'Indexer, STP, and SatoshiNet Core are live on mainnet. EVM Runtime is live on testnet. DKVS and Distributed L1 Indexer are in development.', link: 'View status' },
  navCta: 'Join',
  nav: [{ href: '#vision', label: 'Vision' }, { href: '#principles', label: 'Principles' }, { href: '#architecture', label: 'Architecture' }, { href: '#stack', label: 'Stack' }, { href: '#status', label: 'Status' }, { href: '#participate', label: 'Participate' }],
  hero: {
    eyebrow: 'BITCOIN-NATIVE EXECUTION LAYER', titlePrefix: 'The native execution layer for', titleAccent: 'Bitcoin future value network',
    lead: 'SatoshiNet extends Bitcoin L1 asset facts, user control, and final settlement into a faster, lower-cost, programmable, and automatable execution environment. It does not replace Bitcoin. It gives Bitcoin-native assets, community applications, and AI Agents a verifiable service network.',
    actions: { join: 'Join the ecosystem', architecture: 'View architecture', docs: 'Read docs' },
    tags: ['Bitcoin-native', 'Indexer Mainnet', 'STP Mainnet', 'SatoshiNet Core Mainnet', 'EVM Runtime Testnet'],
    panelTitle: 'SAT20 STACK', panelStatus: 'OPEN NETWORK',
    layers: [
      { index: '01', title: 'Bitcoin L1', desc: 'Asset origin, UTXO facts, final settlement, and dispute boundary', status: 'ROOT', theme: 'orange' },
      { index: '02', title: 'Indexer', desc: 'Mainnet asset fact layer: queryable, traceable, and reviewable', status: 'MAINNET', theme: 'green' },
      { index: '03', title: 'STP', desc: 'Mainnet cross-layer asset control, exits, and punishment protocol', status: 'MAINNET', theme: 'green' },
      { index: '04', title: 'SatoshiNet Core', desc: 'Mainnet execution network for transactions, contracts, applications, and services', status: 'MAINNET', theme: 'green' },
      { index: '05', title: 'DKVS / Distributed L1 Indexer', desc: 'Open data and lightweight verification infrastructure in development', status: 'IN DEV', theme: 'violet' }
    ],
    services: ['DEX', 'DAO', 'Wallet', 'Explorer', 'Launchpad', 'Prediction', 'VSN', 'AI Agent'],
    panelNote: 'Community financial infrastructure is the first adoption path. The long-term goal is to carry services, applications, and Agents in a value network.'
  },
  statusStrip: [
    { title: 'Indexer', status: 'Implemented · Mainnet', desc: 'Mainnet asset fact layer', className: 'status-mainnet' },
    { title: 'STP', status: 'Implemented · Mainnet', desc: 'Cross-layer control and exit paths', className: 'status-mainnet' },
    { title: 'SatoshiNet Core', status: 'Implemented · Mainnet', desc: 'Mainnet execution network', className: 'status-mainnet' },
    { title: 'EVM Runtime', status: 'Testnet', desc: 'Solidity / ABI direction', className: 'status-testnet' },
    { title: 'DKVS / Distributed L1 Indexer', status: 'In Development', desc: 'Open data and lightweight verification infrastructure', className: 'status-dev' }
  ],
  vision: { kicker: 'LONG-TERM THESIS', title: 'Not another chain, but a way to extend the boundary of Bitcoin value network', lead: 'Bitcoin L1 is well suited for scarce assets, final settlement, and long-term security. It is not designed to carry every high-frequency transaction, complex contract, community governance flow, AI Agent operation, or large-scale application execution. SatoshiNet builds a continuous path from Bitcoin L1 asset facts, to verifiable control, to open execution.', quote: '“Helping BTC communities build their own financial infrastructure” is an important method. “Making Bitcoin the foundation of the future value network” is the long-term narrative.' },
  principles: { kicker: 'BITCOIN-NATIVE PRINCIPLES', title: 'The native extension principles behind SatoshiNet', lead: 'A Bitcoin L2 or execution network should be evaluated by asset facts, user control, exit paths, and execution responsibility, not merely by using BTC as a symbol.', cards: [
    { no: '01', title: 'Assets originate from Bitcoin', desc: 'BTC, Ordinals, Runes, BRC20, ORDX and related assets enter from Bitcoin L1 instead of being recreated as detached application assets.' },
    { no: '02', title: 'Facts are reviewable', desc: 'Indexer is live on mainnet and turns transactions, UTXOs, confirmations, reorgs, and protocol events into traceable asset states for wallets, nodes, contracts, and Agents.' },
    { no: '03', title: 'Users keep control', desc: 'STP is implemented and live on mainnet. It uses channel state, commitments, force close, CSV sweep, and punishment for revoked states to make protection paths constructible and verifiable.' },
    { no: '04', title: 'Execution scales independently', desc: 'SatoshiNet Core is live on mainnet and handles high-frequency trading, contracts, DAO, DEX, Prediction, VSN, and Agent services while Bitcoin L1 remains robust.' }
  ] },
  architecture: { kicker: 'ARCHITECTURE', title: 'Each layer must explain responsibility, evidence, and failure paths', lead: 'SatoshiNet does not attribute all security vaguely to Bitcoin. Asset facts, cross-layer control, execution state, and user protection paths must be expressed separately so users, wallets, developers, and Agents can make verifiable judgments.', layers: [
    { label: 'ROOT', title: 'Bitcoin L1', desc: 'Provides UTXOs, asset entry, channel funding, final settlement, and dispute boundaries.', evidence: 'txid · vout · height · confirmations' },
    { label: 'FACTS', title: 'Indexer', desc: 'Mainnet asset fact layer for Bitcoin L1 and SatoshiNet. It parses transactions, protocol assets, mempool events, confirmations, and reorgs.', evidence: 'asset state · protocol events · reorg handling' },
    { label: 'CONTROL', title: 'STP', desc: 'Mainnet cross-layer asset control protocol using private channels, commitments, revocation, CSV, force close, and punishment paths.', evidence: 'commitments · revoke · force close · punish coverage' },
    { label: 'EXECUTION', title: 'SatoshiNet Core / EVM Runtime', desc: 'SatoshiNet Core is live on mainnet for multi-asset execution. EVM Runtime is live on testnet.', evidence: 'blocks · result tx · contract state · testnet EVM' }
  ] },
  stack: { kicker: 'SAT20 TECHNOLOGY STACK', title: 'A complete stack from asset facts to application execution', lead: 'SAT20 is not just a DEX or a bridge. Its core advantage is the combination of Indexer, STP, SatoshiNet Core, EVM Runtime, smart contracts, and data infrastructure in development.', cards: [
    { icon: 'F', title: 'Indexer', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'Live on mainnet. It parses Bitcoin L1 transactions, protocol assets, confirmations, and reorgs to provide reviewable asset facts for apps, wallets, and Agents.' },
    { icon: 'S', title: 'STP', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'Live on mainnet. It builds a user-exitable cross-layer asset-control model through channels, commitments, revocation, force close, and punishment paths.' },
    { icon: 'SN', title: 'SatoshiNet Core', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'Live on mainnet. It carries transactions, blocks, enhanced UTXO multi-asset representation, application execution, and network services.' },
    { icon: 'EVM', title: 'EVM Runtime', status: 'Testnet', className: 'status-testnet', desc: 'Implemented and deployed to testnet for Solidity / ABI compatibility and UTXO asset-interface validation.' },
    { icon: 'D', title: 'DKVS', status: 'In Development', className: 'status-dev', desc: 'Distributed key-value infrastructure in development for service discovery, state coordination, lightweight data publishing, and verifiable Agent signals.' },
    { icon: 'L1', title: 'Distributed L1 Indexer', status: 'In Development', className: 'status-dev', desc: 'Distributed L1 indexing in development for low-storage and low-compute nodes so ordinary devices can join the asset-fact network.' },
    { icon: 'AI', title: 'AI Agent Layer', status: 'Design / R&D', className: 'status-design', desc: 'Allows Agents to understand evidence, explain risk, generate operation plans, and act within wallet authorization boundaries.' }
  ] },
  status: { kicker: 'CAPABILITY STATUS', title: 'Use status labels instead of treating research as finished product', lead: 'The website and docs use Implemented, Mainnet, Testnet, In Development, and Design / R&D labels to make capability boundaries clear.', items: [
    { title: 'Indexer', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'Mainnet asset fact layer for Bitcoin L1 and SatoshiNet assets, transactions, confirmations, and protocol events.' },
    { title: 'STP', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'STP has been implemented and deployed to mainnet for cross-layer asset control, exit paths, and punishment coverage.' },
    { title: 'SatoshiNet Core / Wallet / Explorer', status: 'Implemented · Mainnet', className: 'status-mainnet', desc: 'Core network, wallet entry, explorer, and base applications have mainnet foundations.' },
    { title: 'EVM Runtime', status: 'Testnet', className: 'status-testnet', desc: 'The EVM Runtime has been implemented and deployed to testnet while Solidity / ABI, UTXO asset interfaces, and developer experience continue to improve.' },
    { title: 'DKVS / Distributed L1 Indexer', status: 'In Development', className: 'status-dev', desc: 'Data, indexing, and lightweight verification infrastructure in development for a more open node and Agent coordination network.' },
    { title: 'VSN / Agent-Controlled Wallet / Governance', status: 'Design / R&D', className: 'status-design', desc: 'Design and validation continue around verifiable signals, Agent oracle services, account recovery, and future foundation governance.' }
  ] },
  ecosystem: { kicker: 'ECOSYSTEM ADOPTION PATH', title: 'Community financial infrastructure is the first verifiable adoption scenario', lead: 'It remains important for BTC communities to own their DEX, DAO, wallet, Indexer, Explorer, nodes, and operations backend. But this should be presented as the first adoption path, not the entire SatoshiNet vision.', actions: { partner: 'Apply to build', market: 'View ecosystem' }, items: ['Communities keep their brand, user relationship, rules, and application revenue.', 'Developers can build through testnet EVM Runtime, template contracts, and Wallet SDK.', 'Infrastructure teams can provide mainnet Indexer, Explorer, RPC, monitoring, and operations.', 'Liquidity partners can join AMM, limit orders, Launchpad, and community asset markets.', 'Institutions and VCs can evaluate real usage, fee flow, node economics, and open roadmap.'] },
  ai: { kicker: 'AI AGENT + VALUE NETWORK', title: 'The AI Agent direction is more than a trading assistant', lead: 'If Bitcoin is the root of the future value network, Agents need verifiable facts, authorized actions, recoverable accounts, and executable services.', cards: [
    { title: 'Agent Wallet', status: 'Testnet', className: 'status-testnet', desc: 'Agents do not directly hold private keys. They read evidence, explain risk, and act within wallet authorization boundaries.', items: ['Asset-location checks', 'Commitment and punishment coverage checks', 'Wallet authorization and operation explanation'] },
    { title: 'Prediction / VSN', status: 'Design', className: 'status-design', desc: 'Experimental directions for verifiable signals, prediction contracts, and Agent oracle services with minimal on-chain commitments.', items: ['Verified Signal Network', 'Prediction contract', 'Agent-provided oracle service'] },
    { title: 'Decentralized Agent Network', status: 'R&D', className: 'status-design', desc: 'Long-term direction for user recognition, assisted key management, account recovery, and service automation.', items: ['User recognition', 'Key assistance and recovery', 'Service discovery and state coordination'] }
  ] },
  roles: { kicker: 'BUILD, OPERATE, INVEST, PARTICIPATE', title: 'Clear paths for Bitcoin ecosystem participants', lead: 'Different participants care about different issues. The website explains opportunity and action paths. Docs provide protocol facts, integration details, evidence, and risk boundaries.', tabs: [{ key: 'community', label: 'BTC Communities' }, { key: 'developers', label: 'Developers' }, { key: 'infrastructure', label: 'Infrastructure' }, { key: 'institutions', label: 'Institutions / VC' }, { key: 'agents', label: 'AI Agents' }], data: {
    community: { status: 'ADOPTION PATH', title: 'BTC communities: own your first applications and financial rails', text: 'Use community DEX, DAO, wallet, Indexer, and Explorer as the first real scenario, then connect to SatoshiNet shared execution and safety model.', benefits: ['Community brand and user entry', 'Trading, governance, and liquidity tools', 'Independently operated infrastructure'], cta: 'View community path', href: `${EN_DOCS}/start-here/btc-community` },
    developers: { status: 'BUILD', title: 'Developers: build with Bitcoin-native assets', text: 'Integrate mainnet Indexer, STP, SatoshiNet Core, Wallet SDK, testnet EVM Runtime, and contract templates to bring existing Web3 development experience into Bitcoin-native asset scenarios.', benefits: ['SatoshiNet mainnet', 'EVM Runtime testnet', 'Contract templates and API map'], cta: 'Open developer center', href: `${EN_DOCS}/build` },
    infrastructure: { status: 'OPERATE', title: 'Infrastructure teams: run nodes, Indexers, and Explorers', text: 'Provide Core Node, Mining Node, Indexer, Explorer, RPC, monitoring, and operations services, and participate in DKVS and distributed L1 Indexer development.', benefits: ['Node services', 'Data services', 'Operations and monitoring'], cta: 'View run docs', href: `${EN_DOCS}/run` },
    institutions: { status: 'EVALUATE', title: 'Institutions / VCs: evaluate a Bitcoin-native extension path', text: 'Look at real usage, fee flow, node economics, open-source progress, foundation planning, and long-term network value instead of a short-term DEX narrative.', benefits: ['Roadmap and status matrix', 'Ecosystem needs and partnerships', 'Long-term value network thesis'], cta: 'View ecosystem docs', href: `${EN_DOCS}/ecosystem` },
    agents: { status: 'AUTOMATE', title: 'AI Agent builders: build verifiable and authorized value-network services', text: 'Let Agents act on chain evidence and wallet authorization instead of bypassing user control or relying on custodial intermediaries.', benefits: ['Agent Wallet Skill', 'Safety evaluation standard', 'VSN and Prediction direction'], cta: 'View AI Agent docs', href: `${EN_DOCS}/ai` }
  } },
  docs: { kicker: 'DOCS AS EVIDENCE', title: 'Docs should become the evidence base for protocol facts, implementation, and risk boundaries', lead: 'The website explains vision, opportunities, and action paths. Docs provide protocol details, implementation status, test evidence, integration flows, and safety boundaries.', links: [
    { label: 'Understand SatoshiNet', desc: 'Bitcoin-native extension, asset safety model, Indexer, STP, contracts, and AI Agents', href: `${EN_DOCS}/learn` },
    { label: 'Developer Center', desc: 'Quickstart, EVM Runtime, Wallet SDK, Indexer, contract templates, and API source map', href: `${EN_DOCS}/build` },
    { label: 'Run the Network', desc: 'Mining Node, Core Node, Indexer, Explorer, RPC, monitoring, and decentralization roadmap', href: `${EN_DOCS}/run` },
    { label: 'Protocol and Security', desc: 'STP whitepaper, message model, threat model, and third-party integration checklist', href: `${EN_DOCS}/protocol` }
  ] },
  final: { kicker: 'JOIN SATOSHINET', title: 'Build the Bitcoin-native value network', lead: 'We need developers, communities, node operators, data providers, wallets, exchanges, AI Agent teams, researchers, and long-term capital to move this forward.', actions: { contact: 'Contact SAT20 Labs', docs: 'Read docs', github: 'View GitHub' } },
  footer: { text: 'SAT20 / SatoshiNet builds Bitcoin-native infrastructure for the future value network.', columns: [{ title: 'Explore', links: [{ label: 'Vision', href: '#vision' }, { label: 'Stack', href: '#stack' }, { label: 'Status', href: '#status' }] }, { title: 'Resources', links: [{ label: 'Docs', href: EN_DOCS, external: true }, { label: 'GitHub', href: 'https://github.com/sat20-labs', external: true }, { label: 'X', href: 'https://x.com/SAT20Labs', external: true }] }] }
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
.hero{padding:92px 0 52px}.hero-grid{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(390px,.98fr);gap:56px;align-items:center}.eyebrow,.kicker{color:var(--orange);font-size:12px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;margin-bottom:16px}h1,h2,h3,p{margin:0}h1{max-width:820px;font-size:clamp(48px,7vw,88px);line-height:.94;letter-spacing:-.075em;text-wrap:balance}h1 span{display:block;color:transparent;background:linear-gradient(135deg,#fff 0%,#ffbd5a 42%,#38d5ff 100%);-webkit-background-clip:text;background-clip:text}h2{font-size:clamp(32px,4.4vw,58px);line-height:1.05;letter-spacing:-.05em;text-wrap:balance}h3{font-size:22px;line-height:1.22;letter-spacing:-.024em}.hero-lead,.lead,.section-head p,.docs-panel p,.cta-box p{color:var(--muted);font-size:18px;line-height:1.78}.hero-lead{max-width:730px;margin-top:24px}.actions{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:30px}.actions.center{justify-content:center}.hero-tags,.service-cloud{display:flex;flex-wrap:wrap;gap:10px}.hero-tags{margin-top:30px}.hero-tags span,.service-cloud span{padding:8px 12px;border:1px solid var(--line);border-radius:999px;color:var(--muted);background:rgba(255,255,255,.045);font-size:13px}
.hero-card,.strip-item,.principle-card,.stack-card,.architecture-board,.status-row,.check-row,.ai-card,.role-panel,.docs-panel,.cta-box{border:1px solid var(--line);background:linear-gradient(180deg,rgba(255,255,255,.072),rgba(255,255,255,.034));box-shadow:0 24px 80px rgba(0,0,0,.26)}.hero-card{border-radius:32px;padding:24px}.hero-card-head{display:flex;justify-content:space-between;gap:18px;color:var(--dim);font-size:12px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;margin-bottom:18px}.hero-card-head b{color:var(--green)}.network-map{display:grid;gap:12px}.network-layer{display:grid;grid-template-columns:42px 1fr auto;gap:14px;align-items:center;padding:15px;border:1px solid var(--line);border-radius:19px;background:rgba(255,255,255,.045)}.network-layer.orange{border-color:rgba(247,147,26,.34)}.network-layer.cyan{border-color:rgba(56,213,255,.32)}.network-layer.green{border-color:rgba(94,228,168,.34)}.network-layer.violet{border-color:rgba(167,139,250,.34)}.layer-index{width:36px;height:36px;display:grid;place-items:center;border-radius:12px;color:#111;background:var(--orange);font-weight:950;font-size:12px}.network-layer p{margin-top:4px;color:var(--muted);font-size:14px;line-height:1.45}.network-layer>span{color:var(--dim);font-size:11px;font-weight:950;letter-spacing:.1em}.service-cloud{margin-top:18px;gap:8px}.hero-card-note{margin-top:18px;padding-top:18px;border-top:1px solid var(--line);color:var(--muted);line-height:1.7}.status-strip{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-top:40px}.strip-item{min-height:152px;border-radius:24px;padding:18px}.strip-item strong{display:block;margin-top:18px;font-size:19px}.strip-item small{display:block;margin-top:8px;color:var(--muted);line-height:1.55}.status-mainnet{color:var(--green);border-color:rgba(94,228,168,.35);background:rgba(94,228,168,.11)}.status-testnet{color:var(--cyan);border-color:rgba(56,213,255,.36);background:rgba(56,213,255,.12)}.status-dev{color:#ffcf8a;border-color:rgba(247,147,26,.36);background:rgba(247,147,26,.14)}.status-design{color:var(--violet);border-color:rgba(167,139,250,.36);background:rgba(167,139,250,.12)}
.section{padding:92px 0}.section.alt{border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:linear-gradient(180deg,rgba(255,255,255,.026),rgba(255,255,255,.012))}.two-col{display:grid;grid-template-columns:.86fr 1.14fr;gap:58px;align-items:start}.quote-card{margin-top:30px;padding:24px;border-left:4px solid var(--orange);border-radius:0 20px 20px 0;background:rgba(247,147,26,.082);color:#ffe1b2;line-height:1.78}.section-head{max-width:820px;margin-bottom:36px}.section-head.wide{max-width:940px}.section-head p{margin-top:18px}.principle-grid,.stack-grid,.ai-grid{display:grid;gap:18px}.principle-grid{grid-template-columns:repeat(4,1fr)}.stack-grid,.ai-grid{grid-template-columns:repeat(3,1fr)}.principle-card,.stack-card,.ai-card{border-radius:26px;padding:24px;min-height:254px}.principle-card span,.stack-icon{color:var(--orange);font-weight:950;letter-spacing:.12em}.principle-card h3,.stack-card h3,.ai-card h3{margin:18px 0 12px}.principle-card p,.stack-card p,.ai-card p,.ai-card li,.status-row p,.architecture-layer p,.role-panel p{color:var(--muted);line-height:1.7}.stack-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.stack-icon{width:46px;height:46px;display:grid;place-items:center;border:1px solid rgba(247,147,26,.42);border-radius:16px;background:rgba(247,147,26,.09);font-size:12px;letter-spacing:0}.architecture-board{position:relative;display:grid;gap:14px;padding:20px;border-radius:30px;overflow:hidden}.architecture-lines{position:absolute;inset:0;opacity:.16;background-image:linear-gradient(rgba(255,255,255,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.22) 1px,transparent 1px);background-size:28px 28px}.architecture-layer{position:relative;z-index:1;display:grid;grid-template-columns:240px 1fr 260px;gap:22px;align-items:center;padding:22px;border:1px solid var(--line);border-radius:22px;background:rgba(5,6,7,.56)}.arch-left span{display:block;color:var(--orange);font-size:12px;font-weight:950;letter-spacing:.14em;margin-bottom:8px}.arch-left strong{font-size:22px}.evidence{color:var(--dim);font-size:13px;line-height:1.55}.status-board{display:grid;gap:14px}.status-row{display:grid;grid-template-columns:340px 1fr;gap:24px;align-items:center;padding:22px;border-radius:22px}.status-row h3{margin-top:14px}.ecosystem-layout{display:grid;grid-template-columns:.93fr 1.07fr;gap:56px;align-items:center}.ecosystem-list{display:grid;gap:12px}.check-row{display:flex;gap:12px;align-items:flex-start;padding:16px;border-radius:18px;color:var(--muted);line-height:1.6}.check-row b{color:var(--green)}.ai-card ul{padding-left:18px;margin:18px 0 0}.role-layout{display:grid;grid-template-columns:260px 1fr;gap:22px}.role-tabs{display:grid;gap:10px}.role-tab{padding:15px 16px;border:1px solid var(--line);border-radius:16px;text-align:left;color:var(--muted);background:rgba(255,255,255,.045);cursor:pointer;font-weight:850}.role-tab.active{color:#111;border-color:var(--orange);background:var(--orange)}.role-panel{border-radius:28px;padding:32px}.role-panel h3{margin:18px 0 14px;font-size:32px}.role-benefits{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:26px 0}.role-benefits span{padding:14px;border:1px solid var(--line);border-radius:14px;color:var(--muted);background:rgba(255,255,255,.035);line-height:1.55}.docs-panel{display:grid;grid-template-columns:.86fr 1.14fr;gap:34px;border-radius:32px;padding:34px}.docs-grid{display:grid;gap:12px}.docs-grid a{display:grid;gap:6px;padding:18px;border:1px solid var(--line);border-radius:18px;text-decoration:none;background:rgba(255,255,255,.045)}.docs-grid strong{color:var(--text)}.docs-grid span{color:var(--muted);line-height:1.52}.final-cta{padding:98px 0 112px}.cta-box{text-align:center;border-radius:36px;padding:58px 34px;background:radial-gradient(circle at 50% 0%,rgba(247,147,26,.23),transparent 28rem),linear-gradient(180deg,rgba(255,255,255,.078),rgba(255,255,255,.035))}.cta-box p{max-width:800px;margin:18px auto 0}.footer{padding:44px 0;border-top:1px solid var(--line);background:rgba(0,0,0,.32)}.footer-grid{display:grid;grid-template-columns:1.35fr .7fr .7fr;gap:34px}.footer p{max-width:440px;margin-top:16px;color:var(--muted);line-height:1.65}.footer h4{margin:0 0 14px}.footer-column a{display:block;margin:9px 0}.reveal{opacity:0;transform:translateY(18px);transition:opacity .55s ease,transform .55s ease}.reveal.visible{opacity:1;transform:translateY(0)}
@media (max-width:1080px){.hero-grid,.two-col,.ecosystem-layout,.docs-panel{grid-template-columns:1fr}.status-strip,.principle-grid,.stack-grid,.ai-grid{grid-template-columns:repeat(2,1fr)}.architecture-layer,.status-row{grid-template-columns:1fr}.role-layout{grid-template-columns:1fr}.role-tabs{grid-template-columns:repeat(2,1fr)}.nav-links{display:none}.menu-btn{display:inline-flex;align-items:center;justify-content:center}.nav.open .nav-links{position:absolute;left:20px;right:20px;top:74px;display:grid;gap:6px;padding:14px;border:1px solid var(--line);border-radius:18px;background:rgba(5,6,7,.97)}.nav.open .nav-links a{padding:12px}}
@media (max-width:720px){.wrap{width:min(100% - 28px,1180px)}.hero{padding:70px 0 46px}h1{font-size:46px}.section{padding:66px 0}.status-strip,.principle-grid,.stack-grid,.ai-grid,.role-benefits,.footer-grid,.role-tabs{grid-template-columns:1fr}.hero-card,.docs-panel,.cta-box{padding:22px;border-radius:24px}.network-layer{grid-template-columns:38px 1fr}.network-layer>span{grid-column:2}.nav-actions .btn-primary,.nav-actions .btn-ghost{display:none}.brand-logo{width:38px;height:38px}}
</style>
