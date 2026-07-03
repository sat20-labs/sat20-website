<template>
  <div class="homepage">
    <div class="announcement">
      <div class="wrap announcement-inner">
        <span class="pill">{{ copy.announcement.badge }}</span>
        <span>{{ copy.announcement.text }}</span>
        <a href="#participate">{{ copy.announcement.link }}</a>
      </div>
    </div>

    <nav class="nav" :class="{ open: isMenuOpen }">
      <div class="wrap nav-inner">
        <a class="brand" href="#top" @click="closeMenu">
          <span class="brand-mark">S</span>
          <span><strong>SAT20</strong><small>SatoshiNet</small></span>
        </a>

        <div class="nav-links">
          <a v-for="item in copy.nav" :key="item.href" :href="item.href" @click="closeMenu">{{ item.label }}</a>
        </div>

        <div class="nav-actions">
          <button
            v-for="lang in languages"
            :key="lang.key"
            class="lang-btn"
            :class="{ active: locale === lang.key }"
            @click="switchLang(lang.key)"
          >
            {{ lang.label }}
          </button>
          <a class="btn small ghost" :href="copy.docsUrl" target="_blank" rel="noreferrer">Docs</a>
          <a class="btn small primary" href="#participate">{{ copy.navCta }}</a>
          <button class="menu-btn" type="button" aria-label="Open navigation" @click="isMenuOpen = !isMenuOpen">☰</button>
        </div>
      </div>
    </nav>

    <header id="top" class="hero">
      <div class="wrap hero-grid reveal">
        <div class="hero-copy">
          <div class="eyebrow">{{ copy.hero.eyebrow }}</div>
          <h1>
            {{ copy.hero.titlePrefix }}
            <span>{{ copy.hero.titleAccent }}</span>
            {{ copy.hero.titleSuffix }}
          </h1>
          <p class="lead">{{ copy.hero.lead }}</p>
          <div class="actions">
            <a class="btn primary" href="#participate">{{ copy.hero.actions.join }}</a>
            <a class="btn" href="#stack">{{ copy.hero.actions.stack }}</a>
            <a class="btn cyan" :href="copy.docsUrl" target="_blank" rel="noreferrer">{{ copy.hero.actions.docs }}</a>
          </div>
          <div class="chips">
            <span v-for="chip in copy.hero.chips" :key="chip">{{ chip }}</span>
          </div>
        </div>

        <div class="network-card" aria-label="SAT20 stack">
          <div class="panel-head">
            <span>{{ copy.hero.panelTitle }}</span>
            <b>{{ copy.hero.panelStatus }}</b>
          </div>
          <div class="stack-flow">
            <div v-for="layer in copy.hero.layers" :key="layer.title" class="flow-layer" :class="layer.theme">
              <div>
                <strong>{{ layer.title }}</strong>
                <p>{{ layer.desc }}</p>
              </div>
              <span>{{ layer.tag }}</span>
            </div>
          </div>
          <div class="service-grid">
            <span v-for="service in copy.hero.services" :key="service">{{ service }}</span>
          </div>
          <p class="panel-note">{{ copy.hero.panelNote }}</p>
        </div>
      </div>
    </header>

    <section id="vision" class="section">
      <div class="wrap two-col reveal">
        <div>
          <div class="kicker">{{ copy.vision.kicker }}</div>
          <h2>{{ copy.vision.title }}</h2>
        </div>
        <div>
          <p class="lead">{{ copy.vision.lead }}</p>
          <div class="quote">{{ copy.vision.quote }}</div>
        </div>
      </div>
    </section>

    <section id="principles" class="section alt">
      <div class="wrap reveal">
        <div class="section-head">
          <div class="kicker">{{ copy.principles.kicker }}</div>
          <h2>{{ copy.principles.title }}</h2>
          <p>{{ copy.principles.lead }}</p>
        </div>
        <div class="grid four">
          <div v-for="card in copy.principles.cards" :key="card.title" class="card principle-card">
            <span class="card-no">{{ card.no }}</span>
            <h3>{{ card.title }}</h3>
            <p>{{ card.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section id="stack" class="section">
      <div class="wrap reveal">
        <div class="section-head wide">
          <div class="kicker">{{ copy.stack.kicker }}</div>
          <h2>{{ copy.stack.title }}</h2>
          <p>{{ copy.stack.lead }}</p>
        </div>
        <div class="grid three">
          <div v-for="card in copy.stack.cards" :key="card.title" class="card stack-card">
            <div class="card-top">
              <span class="icon">{{ card.icon }}</span>
              <span class="status" :class="card.statusClass">{{ card.status }}</span>
            </div>
            <h3>{{ card.title }}</h3>
            <p>{{ card.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section id="architecture" class="section alt">
      <div class="wrap reveal">
        <div class="section-head wide">
          <div class="kicker">{{ copy.architecture.kicker }}</div>
          <h2>{{ copy.architecture.title }}</h2>
          <p>{{ copy.architecture.lead }}</p>
        </div>
        <div class="architecture">
          <div v-for="layer in copy.architecture.layers" :key="layer.label" class="arch-layer">
            <div class="arch-label">{{ layer.label }}</div>
            <h3>{{ layer.title }}</h3>
            <p>{{ layer.desc }}</p>
            <span>{{ layer.evidence }}</span>
          </div>
        </div>
      </div>
    </section>

    <section id="community" class="section">
      <div class="wrap two-col reveal">
        <div>
          <div class="kicker">{{ copy.community.kicker }}</div>
          <h2>{{ copy.community.title }}</h2>
          <p class="lead">{{ copy.community.lead }}</p>
          <div class="actions">
            <a class="btn primary" href="#participate">{{ copy.community.actions.partner }}</a>
            <a class="btn" href="https://ordx.market" target="_blank" rel="noreferrer">{{ copy.community.actions.ecosystem }}</a>
          </div>
        </div>
        <div class="check-list">
          <div v-for="item in copy.community.items" :key="item" class="check-row">
            <b>✓</b>
            <span>{{ item }}</span>
          </div>
        </div>
      </div>
    </section>

    <section id="ai" class="section alt">
      <div class="wrap reveal">
        <div class="section-head wide">
          <div class="kicker">{{ copy.ai.kicker }}</div>
          <h2>{{ copy.ai.title }}</h2>
          <p>{{ copy.ai.lead }}</p>
        </div>
        <div class="grid three">
          <div v-for="card in copy.ai.cards" :key="card.title" class="card ai-card">
            <span class="status" :class="card.statusClass">{{ card.status }}</span>
            <h3>{{ card.title }}</h3>
            <p>{{ card.desc }}</p>
            <ul>
              <li v-for="item in card.items" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section id="participate" class="section">
      <div class="wrap reveal">
        <div class="section-head wide">
          <div class="kicker">{{ copy.roles.kicker }}</div>
          <h2>{{ copy.roles.title }}</h2>
          <p>{{ copy.roles.lead }}</p>
        </div>
        <div class="role-layout">
          <div class="role-tabs" role="tablist">
            <button
              v-for="role in copy.roles.tabs"
              :key="role.key"
              type="button"
              class="role-tab"
              :class="{ active: activeRole === role.key }"
              @click="activeRole = role.key"
            >
              {{ role.label }}
            </button>
          </div>
          <div class="role-panel">
            <span class="status impl">{{ activeRoleData.status }}</span>
            <h3>{{ activeRoleData.title }}</h3>
            <p>{{ activeRoleData.text }}</p>
            <div class="role-benefits">
              <div v-for="benefit in activeRoleData.benefits" :key="benefit">{{ benefit }}</div>
            </div>
            <a class="btn primary" :href="activeRoleData.href" target="_blank" rel="noreferrer">{{ activeRoleData.cta }}</a>
          </div>
        </div>
      </div>
    </section>

    <section id="roadmap" class="section alt">
      <div class="wrap reveal">
        <div class="section-head wide">
          <div class="kicker">{{ copy.roadmap.kicker }}</div>
          <h2>{{ copy.roadmap.title }}</h2>
          <p>{{ copy.roadmap.lead }}</p>
        </div>
        <div class="roadmap">
          <div v-for="item in copy.roadmap.items" :key="item.title" class="road-item">
            <span class="status" :class="item.statusClass">{{ item.status }}</span>
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section id="docs" class="section">
      <div class="wrap reveal">
        <div class="docs-panel">
          <div>
            <div class="kicker">{{ copy.docs.kicker }}</div>
            <h2>{{ copy.docs.title }}</h2>
            <p>{{ copy.docs.lead }}</p>
          </div>
          <div class="doc-links">
            <a v-for="link in copy.docs.links" :key="link.label" :href="link.href" target="_blank" rel="noreferrer">
              <strong>{{ link.label }}</strong>
              <span>{{ link.desc }}</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="cta">
      <div class="wrap reveal">
        <div class="cta-box">
          <div class="kicker">{{ copy.final.kicker }}</div>
          <h2>{{ copy.final.title }}</h2>
          <p>{{ copy.final.lead }}</p>
          <div class="actions center">
            <a class="btn primary" href="https://x.com/SAT20Labs" target="_blank" rel="noreferrer">{{ copy.final.actions.contact }}</a>
            <a class="btn" :href="copy.docsUrl" target="_blank" rel="noreferrer">{{ copy.final.actions.docs }}</a>
            <a class="btn cyan" href="https://github.com/sat20-labs" target="_blank" rel="noreferrer">{{ copy.final.actions.github }}</a>
          </div>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div class="wrap footer-grid">
        <div>
          <a class="brand" href="#top">
            <span class="brand-mark">S</span>
            <span><strong>SAT20</strong><small>SatoshiNet</small></span>
          </a>
          <p>{{ copy.footer.text }}</p>
        </div>
        <div v-for="col in copy.footer.columns" :key="col.title">
          <h4>{{ col.title }}</h4>
          <a v-for="link in col.links" :key="link.label" :href="link.href" :target="link.external ? '_blank' : null" :rel="link.external ? 'noreferrer' : null">{{ link.label }}</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const { locale } = useI18n();
const isMenuOpen = ref(false);
const activeRole = ref('community');

const languages = [
  { key: 'zh', label: '中' },
  { key: 'en', label: 'EN' }
];

const closeMenu = () => {
  isMenuOpen.value = false;
};

const switchLang = async (lang) => {
  localStorage.setItem('language', lang);
  locale.value = lang;
  await nextTick();
};

const zh = {
  docsUrl: 'https://docs.sat20.org',
  announcement: {
    badge: '官网更新',
    text: '聪网正在从社区金融基础设施，走向比特币未来价值网络的原生执行层。',
    link: '查看参与路径'
  },
  nav: [
    { href: '#vision', label: '愿景' },
    { href: '#principles', label: '原则' },
    { href: '#stack', label: '技术栈' },
    { href: '#community', label: '生态路径' },
    { href: '#ai', label: 'AI Agent' },
    { href: '#roadmap', label: '路线图' }
  ],
  navCta: '参与建设',
  hero: {
    eyebrow: 'BITCOIN-NATIVE EXECUTION LAYER',
    titlePrefix: '比特币未来价值网络的',
    titleAccent: '原生执行层',
    titleSuffix: '',
    lead: 'Bitcoin L1 提供资产来源、UTXO 事实、最终结算和争议边界。聪网通过 Indexer、STP、智能合约、DKVS 与分布式 L1 Indexer，把这些能力延伸到更快、更低成本、可编程、可自动化的服务网络。',
    actions: { join: '参与生态建设', stack: '理解技术栈', docs: '阅读文档' },
    chips: ['Bitcoin-native', 'Indexer + STP', 'Smart Contracts', 'DKVS R&D', 'Distributed L1 Indexer'],
    panelTitle: 'SAT20 STACK',
    panelStatus: 'OPEN NETWORK',
    layers: [
      { title: 'Bitcoin L1', desc: '资产来源、UTXO 事实、最终结算与争议边界', tag: 'ROOT', theme: 'orange' },
      { title: 'Indexer', desc: '可查询、可追溯、可复核的资产事实层', tag: 'FACTS', theme: 'cyan' },
      { title: 'STP', desc: '跨层资产控制、退出路径和旧状态惩罚', tag: 'CONTROL', theme: 'cyan' },
      { title: 'SatoshiNet', desc: '交易、智能合约、应用与服务执行环境', tag: 'EXECUTE', theme: 'orange' },
      { title: 'DKVS / Distributed Indexer', desc: '研发中的开放数据与轻量化验证基础设施', tag: 'R&D', theme: 'violet' }
    ],
    services: ['DEX', 'DAO', 'Wallet', 'Explorer', 'Prediction', 'VSN', 'AI Agent', 'Community Stack'],
    panelNote: '社区金融基础设施是阶段性落地路径；长期目标是承接价值网络中的服务、应用和 Agent。'
  },
  vision: {
    kicker: 'LONG-TERM THESIS',
    title: '不是再造一个新的加密网络，而是扩展 Bitcoin 的价值网络边界',
    lead: '聪网的目标不是让所有社区依赖 SAT20 Labs，也不是把 Bitcoin 原生资产重新带回托管平台。真正需要构建的是一条从 Bitcoin L1 资产事实，到可验证控制路径，再到开放执行环境的连续路径。',
    quote: '让每一个 BTC 社区建设自己的金融基础设施是重要手段；让 Bitcoin 成为未来价值网络的基础，才是聪网的长期叙事。'
  },
  principles: {
    kicker: 'BITCOIN-NATIVE PRINCIPLES',
    title: '聪网坚持的原生扩展原则',
    lead: '判断一个 Bitcoin L2 或执行网络是否足够原生，不应只看是否使用 BTC 作为符号，而要看资产事实、用户控制、退出路径和执行责任是否清晰。',
    cards: [
      { no: '01', title: '资产来自 Bitcoin', desc: 'BTC、Ordinals、Runes、BRC20、ORDX 等资产入口来自 Bitcoin L1，而不是凭空生成与 Bitcoin 脱钩的资产体系。' },
      { no: '02', title: '事实可以复核', desc: 'Indexer 把交易、UTXO、确认、重组和协议事件表达为可追溯资产状态，为钱包、节点、合约和 Agent 提供证据。' },
      { no: '03', title: '用户保留控制', desc: 'STP 通过通道状态、承诺交易、强制关闭、CSV 清扫和旧状态惩罚，让异常情况下的保护路径可以被构造和验证。' },
      { no: '04', title: '执行独立扩展', desc: 'SatoshiNet 承担高频交易、智能合约、DAO、DEX、Prediction、VSN 和 Agent 服务，让 Bitcoin L1 保持稳健。' }
    ]
  },
  stack: {
    kicker: 'SAT20 TECHNOLOGY STACK',
    title: '从资产事实到应用执行的完整技术栈',
    lead: 'SAT20 的核心优势不是单一 DEX，也不是单一桥，而是 Indexer、STP、智能合约和正在研发中的数据基础设施共同构成的原生扩展体系。',
    cards: [
      { icon: 'F', title: 'Indexer', status: 'Implemented', statusClass: 'impl', desc: '解析 Bitcoin L1 交易、协议资产、确认和重组，为应用和 Agent 提供可复核资产事实。' },
      { icon: 'S', title: 'STP', status: 'Testnet', statusClass: 'test', desc: '通过通道、承诺、撤销、强制关闭和惩罚路径，构建用户可退出的跨层资产控制模型。' },
      { icon: '{ }', title: 'Smart Contracts', status: 'In Development', statusClass: 'dev', desc: '支持模板合约、EVM 合约和自然语言合约，服务 DEX、DAO、Prediction、VSN 与 Agent 自动化。' },
      { icon: 'D', title: 'DKVS', status: 'R&D', statusClass: 'rd', desc: '研发中的分布式键值基础设施，面向服务发现、状态协作、轻量数据发布和 Agent 可验证信号。' },
      { icon: 'L1', title: 'Distributed L1 Indexer', status: 'R&D', statusClass: 'rd', desc: '面向低存储、低算力节点的分布式 L1 索引方案，让更多普通设备参与资产事实网络。' },
      { icon: 'AI', title: 'AI Agent Layer', status: 'Design', statusClass: 'design', desc: '让 Agent 理解链上证据、解释风险、生成操作计划，并在钱包授权边界内执行任务。' }
    ]
  },
  architecture: {
    kicker: 'ARCHITECTURE',
    title: '不同层承担不同责任，安全边界必须可解释',
    lead: '聪网不把所有安全笼统归因于 Bitcoin。每一层都需要清楚说明自己负责什么、输出什么证据、失败时如何处理。',
    layers: [
      { label: '01 · ROOT', title: 'Bitcoin L1', desc: '提供 UTXO、资产入口、通道资金、最终链上结算和争议边界。', evidence: 'Evidence: txid · vout · height · confirmations' },
      { label: '02 · FACTS', title: 'Indexer', desc: '解析 BTC L1 交易、协议资产、mempool、确认与 reorg，为应用提供可复核事实。', evidence: 'Evidence: asset state · protocol events' },
      { label: '03 · CONTROL', title: 'STP', desc: '通过私人通道、承诺交易、撤销、CSV、强制关闭和惩罚路径控制跨层资产。', evidence: 'Evidence: commitments · punish coverage' },
      { label: '04 · EXECUTION', title: 'SatoshiNet', desc: '以增强型 UTXO 表达多资产，承载模板合约、EVM、DEX、DAO 和 Agent 合约。', evidence: 'Evidence: blocks · result tx · state root' }
    ]
  },
  community: {
    kicker: 'ECOSYSTEM ADOPTION PATH',
    title: '社区金融基础设施是第一批可验证落地场景',
    lead: '让 BTC 社区拥有自己的 DEX、DAO、钱包、Indexer、Explorer、节点和运营后台仍然重要。但它应被表达为聪网生态建设的切入点，而不是聪网的全部目标。',
    actions: { partner: '申请共建', ecosystem: '查看生态' },
    items: [
      '社区可以保留品牌、用户关系、运营规则和应用收入',
      '开发者可以基于 EVM、模板合约和 Wallet SDK 构建应用',
      '节点与基础设施团队可以提供 Indexer、Explorer、RPC、监控和运维服务',
      '流动性伙伴可以参与 AMM、限价单、Launchpad 和社区资产市场',
      '机构和 VC 可以观察真实使用、费用流、节点经济和开放路线图'
    ]
  },
  ai: {
    kicker: 'AI AGENT + VALUE NETWORK',
    title: '聪网与 AI Agent 的结合，不止是交易助手',
    lead: '如果 Bitcoin 是未来价值网络的根，Agent 需要的不只是聊天界面，而是可验证事实、可授权操作、可恢复账户和可执行服务。',
    cards: [
      { title: 'Agent Wallet', status: 'Testnet', statusClass: 'test', desc: 'Agent 不直接持有私钥，而是在钱包授权边界内读取证据、解释风险并执行操作。', items: ['资产位置检查', '承诺交易与惩罚覆盖检查', '钱包授权与操作解释'] },
      { title: 'Prediction / VSN', status: 'Design', statusClass: 'design', desc: '面向可验证信号、预测合约和 Agent oracle 的实验方向，强调证据、签名、时间和链上最小化提交。', items: ['Verified Signal Network', 'Prediction contract', 'Agent-provided oracle service'] },
      { title: 'Decentralized Agent Network', status: 'R&D', statusClass: 'rd', desc: '长期方向是让聪网逐步支持识别用户、辅助密钥管理、账户恢复和服务自动化。', items: ['用户识别', '密钥协助与恢复', '服务发现与状态协作'] }
    ]
  },
  roles: {
    kicker: 'BUILD, OPERATE, INVEST, PARTICIPATE',
    title: '面向 BTC 生态参与者的清晰路径',
    lead: '不同参与者关心的问题不同。官网负责讲清楚机会，Docs 负责提供协议事实、接入说明、证据和风险边界。',
    tabs: [
      { key: 'community', label: 'BTC 社区' },
      { key: 'developers', label: '开发者' },
      { key: 'infrastructure', label: '基础设施' },
      { key: 'institutions', label: '机构 / VC' },
      { key: 'agents', label: 'AI Agent' }
    ],
    data: {
      community: { status: 'ADOPTION PATH', title: 'BTC 社区：先拥有自己的应用和金融设施', text: '用社区 DEX、DAO、钱包、Indexer 和 Explorer 形成第一批真实场景，并逐步接入聪网共享执行和安全模型。', benefits: ['社区品牌与用户入口', '交易、治理与流动性工具', '可独立运行的基础设施'], cta: '查看社区路径', href: 'https://docs.sat20.org/start-here/btc-community.html' },
      developers: { status: 'BUILD', title: '开发者：基于 Bitcoin 原生资产构建应用', text: '接入 Indexer、STP、Wallet SDK、EVM 和模板合约，把现有 Web3 技术栈带入 Bitcoin 原生资产场景。', benefits: ['EVM 开发者预览', '合约模板与 API 地图', 'DEX、DAO、Prediction、Agent 应用'], cta: '进入开发者中心', href: 'https://docs.sat20.org/build/' },
      infrastructure: { status: 'OPERATE', title: '基础设施团队：运行节点、Indexer 和 Explorer', text: '为聪网和社区应用提供 Core Node、Mining Node、Indexer、Explorer、RPC、监控和运维服务。', benefits: ['节点服务', '数据服务', '运维和监控服务'], cta: '查看运行网络', href: 'https://docs.sat20.org/run/' },
      institutions: { status: 'EVALUATE', title: '机构 / VC：评估一条 Bitcoin 原生扩展路线', text: '关注真实使用、费用流、节点经济、开源程度、基金会规划和长期网络价值，而不是只看短期 DEX 叙事。', benefits: ['路线图与状态矩阵', '生态需求与合作入口', '长期价值网络叙事'], cta: '查看生态建设', href: 'https://docs.sat20.org/ecosystem/' },
      agents: { status: 'AUTOMATE', title: 'AI Agent 开发者：构建可验证、可授权的价值网络服务', text: '让 Agent 基于链上证据和钱包授权执行任务，而不是绕过用户控制或依赖中心化托管。', benefits: ['Agent Wallet Skill', '安全评估规范', 'VSN 与 Prediction 方向'], cta: '查看 AI Agent 文档', href: 'https://docs.sat20.org/ai/' }
    }
  },
  roadmap: {
    kicker: 'ROADMAP',
    title: '用状态表达进展，避免把研究方向包装成既成事实',
    lead: '官网和文档中心统一采用 Implemented、Testnet、In Development、Design、R&D 等状态，清楚表达能力边界。',
    items: [
      { title: 'SatoshiNet Core / Indexer / Wallet / Explorer', status: 'Implemented', statusClass: 'impl', desc: '核心流程、钱包入口、浏览器和基础应用已经具备可展示基础。' },
      { title: 'STP 通道生命周期和安全证据', status: 'Testnet', statusClass: 'test', desc: '重点呈现通道状态、承诺交易、强制关闭、惩罚覆盖和故障恢复路径。' },
      { title: 'EVM Runtime 与合约开发者体验', status: 'In Development', statusClass: 'dev', desc: '推进 Solidity / ABI、UTXO 资产接口和合约模板目录。' },
      { title: 'DKVS、分布式 L1 Indexer、VSN', status: 'R&D', statusClass: 'rd', desc: '服务更开放的数据、信号、索引和 Agent 协作网络。' }
    ]
  },
  docs: {
    kicker: 'DOCS AS EVIDENCE',
    title: '文档中心应成为协议事实、实现和风险边界的证据库',
    lead: '官网负责愿景、机会和行动路径；Docs 负责协议细节、实现状态、测试证据、接入流程和安全边界。',
    links: [
      { label: '理解聪网', desc: 'Bitcoin 原生扩展、资产安全模型、Indexer、STP、合约与 AI Agent', href: 'https://docs.sat20.org/learn/' },
      { label: '开发者中心', desc: '快速开始、EVM、Wallet SDK、Indexer、合约模板和 API 源码地图', href: 'https://docs.sat20.org/build/' },
      { label: '运行网络', desc: 'Mining Node、Core Node、Indexer、Explorer、RPC、监控和去中心化路线', href: 'https://docs.sat20.org/run/' },
      { label: '协议与安全', desc: 'STP 白皮书、消息模型、威胁模型和第三方接入验收清单', href: 'https://docs.sat20.org/protocol/' }
    ]
  },
  final: {
    kicker: 'JOIN SATOSHINET',
    title: '参与建设 Bitcoin 原生价值网络',
    lead: '我们需要开发者、社区、节点运营者、数据服务商、钱包、交易平台、AI Agent 团队、研究者和长期资本共同推进。',
    actions: { contact: '联系 SAT20 Labs', docs: '阅读文档', github: '查看 GitHub' }
  },
  footer: {
    text: 'SAT20 / SatoshiNet builds Bitcoin-native infrastructure for the future value network.',
    columns: [
      { title: 'Explore', links: [{ label: 'Vision', href: '#vision' }, { label: 'Stack', href: '#stack' }, { label: 'Roadmap', href: '#roadmap' }] },
      { title: 'Resources', links: [{ label: 'Docs', href: 'https://docs.sat20.org', external: true }, { label: 'GitHub', href: 'https://github.com/sat20-labs', external: true }, { label: 'X', href: 'https://x.com/SAT20Labs', external: true }] }
    ]
  }
};

const en = {
  docsUrl: 'https://docs.sat20.org',
  announcement: {
    badge: 'Updated narrative',
    text: 'SatoshiNet is moving from community financial infrastructure toward the native execution layer for Bitcoin future value network.',
    link: 'See participation paths'
  },
  nav: [
    { href: '#vision', label: 'Vision' },
    { href: '#principles', label: 'Principles' },
    { href: '#stack', label: 'Stack' },
    { href: '#community', label: 'Adoption' },
    { href: '#ai', label: 'AI Agents' },
    { href: '#roadmap', label: 'Roadmap' }
  ],
  navCta: 'Join',
  hero: {
    eyebrow: 'BITCOIN-NATIVE EXECUTION LAYER',
    titlePrefix: 'The native execution layer for',
    titleAccent: 'Bitcoin future value network',
    titleSuffix: '',
    lead: 'Bitcoin L1 provides asset origin, UTXO facts, final settlement, and dispute boundaries. SatoshiNet extends them into a faster, lower-cost, programmable, and automatable service network through Indexer, STP, smart contracts, DKVS, and distributed L1 indexing.',
    actions: { join: 'Join the ecosystem', stack: 'Understand the stack', docs: 'Read docs' },
    chips: ['Bitcoin-native', 'Indexer + STP', 'Smart Contracts', 'DKVS R&D', 'Distributed L1 Indexer'],
    panelTitle: 'SAT20 STACK',
    panelStatus: 'OPEN NETWORK',
    layers: [
      { title: 'Bitcoin L1', desc: 'Asset origin, UTXO facts, final settlement, and dispute boundary', tag: 'ROOT', theme: 'orange' },
      { title: 'Indexer', desc: 'Queryable, traceable, and reviewable asset fact layer', tag: 'FACTS', theme: 'cyan' },
      { title: 'STP', desc: 'Cross-layer asset control, exit paths, and punishment coverage', tag: 'CONTROL', theme: 'cyan' },
      { title: 'SatoshiNet', desc: 'Transactions, smart contracts, applications, and service execution', tag: 'EXECUTE', theme: 'orange' },
      { title: 'DKVS / Distributed Indexer', desc: 'Open data and lightweight verification infrastructure under R&D', tag: 'R&D', theme: 'violet' }
    ],
    services: ['DEX', 'DAO', 'Wallet', 'Explorer', 'Prediction', 'VSN', 'AI Agent', 'Community Stack'],
    panelNote: 'Community financial infrastructure is the first adoption path. The long-term goal is to carry services, applications, and Agents in a value network.'
  },
  vision: {
    kicker: 'LONG-TERM THESIS',
    title: 'Not another crypto network, but a way to extend the boundary of Bitcoin value network',
    lead: 'SatoshiNet is not designed to make every community depend on SAT20 Labs, nor to move Bitcoin-native assets back into custodial platforms. The goal is a continuous path from Bitcoin L1 asset facts, to verifiable control, to open execution.',
    quote: 'Helping BTC communities build their own financial infrastructure is an important method. Making Bitcoin the foundation of the future value network is the long-term narrative.'
  },
  principles: {
    kicker: 'BITCOIN-NATIVE PRINCIPLES',
    title: 'The native extension principles behind SatoshiNet',
    lead: 'A Bitcoin L2 or execution network should be evaluated by asset facts, user control, exit paths, and execution responsibility, not merely by using BTC as a symbol.',
    cards: [
      { no: '01', title: 'Assets originate from Bitcoin', desc: 'BTC, Ordinals, Runes, BRC20, ORDX and related assets enter from Bitcoin L1 instead of being recreated as detached application assets.' },
      { no: '02', title: 'Facts are reviewable', desc: 'Indexer turns transactions, UTXOs, confirmations, reorgs, and protocol events into traceable asset states for wallets, nodes, contracts, and Agents.' },
      { no: '03', title: 'Users keep control', desc: 'STP uses channel state, commitments, force close, CSV sweep, and punishment for revoked states to make protection paths constructible and verifiable.' },
      { no: '04', title: 'Execution scales independently', desc: 'SatoshiNet handles high-frequency trading, contracts, DAO, DEX, Prediction, VSN, and Agent services while Bitcoin L1 remains robust.' }
    ]
  },
  stack: {
    kicker: 'SAT20 TECHNOLOGY STACK',
    title: 'A complete stack from asset facts to application execution',
    lead: 'SAT20 is not just a DEX or a bridge. Its core advantage is the combination of Indexer, STP, smart contracts, and data infrastructure under R&D.',
    cards: [
      { icon: 'F', title: 'Indexer', status: 'Implemented', statusClass: 'impl', desc: 'Parses Bitcoin L1 transactions, protocol assets, confirmations, and reorgs to provide reviewable asset facts.' },
      { icon: 'S', title: 'STP', status: 'Testnet', statusClass: 'test', desc: 'Builds a user-exitable cross-layer asset-control model through channels, commitments, revocation, force close, and punishment paths.' },
      { icon: '{ }', title: 'Smart Contracts', status: 'In Development', statusClass: 'dev', desc: 'Supports template contracts, EVM contracts, and natural-language contracts for DEX, DAO, Prediction, VSN, and Agent automation.' },
      { icon: 'D', title: 'DKVS', status: 'R&D', statusClass: 'rd', desc: 'Distributed key-value infrastructure direction for service discovery, state coordination, lightweight data publishing, and verifiable Agent signals.' },
      { icon: 'L1', title: 'Distributed L1 Indexer', status: 'R&D', statusClass: 'rd', desc: 'A distributed L1 indexing direction for low-storage and low-compute nodes so ordinary devices can join the asset-fact network.' },
      { icon: 'AI', title: 'AI Agent Layer', status: 'Design', statusClass: 'design', desc: 'Allows Agents to understand evidence, explain risk, generate operation plans, and act within wallet authorization boundaries.' }
    ]
  },
  architecture: {
    kicker: 'ARCHITECTURE',
    title: 'Each layer has a clear responsibility and evidence boundary',
    lead: 'SatoshiNet does not attribute all security vaguely to Bitcoin. Each layer must explain what it does, what evidence it outputs, and what happens when it fails.',
    layers: [
      { label: '01 · ROOT', title: 'Bitcoin L1', desc: 'Provides UTXOs, asset entry, channel funding, final settlement, and dispute boundaries.', evidence: 'Evidence: txid · vout · height · confirmations' },
      { label: '02 · FACTS', title: 'Indexer', desc: 'Parses Bitcoin L1 transactions, protocol assets, mempool events, confirmations, and reorgs.', evidence: 'Evidence: asset state · protocol events' },
      { label: '03 · CONTROL', title: 'STP', desc: 'Controls cross-layer assets through private channels, commitments, revocation, CSV, force close, and punishment paths.', evidence: 'Evidence: commitments · punish coverage' },
      { label: '04 · EXECUTION', title: 'SatoshiNet', desc: 'Uses enhanced UTXO to express multi-assets and run template contracts, EVM, DEX, DAO, and Agent contracts.', evidence: 'Evidence: blocks · result tx · state root' }
    ]
  },
  community: {
    kicker: 'ECOSYSTEM ADOPTION PATH',
    title: 'Community financial infrastructure is the first verifiable adoption scenario',
    lead: 'It remains important for BTC communities to own their DEX, DAO, wallet, Indexer, Explorer, nodes, and operations backend. But this should be presented as the first adoption path, not the entire SatoshiNet vision.',
    actions: { partner: 'Apply to build', ecosystem: 'View ecosystem' },
    items: [
      'Communities keep their brand, user relationship, rules, and application revenue',
      'Developers can build through EVM, template contracts, and Wallet SDK',
      'Infrastructure teams can provide Indexer, Explorer, RPC, monitoring, and operations',
      'Liquidity partners can join AMM, limit orders, Launchpad, and community asset markets',
      'Institutions and VCs can evaluate real usage, fee flow, node economics, and open roadmap'
    ]
  },
  ai: {
    kicker: 'AI AGENT + VALUE NETWORK',
    title: 'The AI Agent direction is more than a trading assistant',
    lead: 'If Bitcoin is the root of the future value network, Agents need verifiable facts, authorized actions, recoverable accounts, and executable services.',
    cards: [
      { title: 'Agent Wallet', status: 'Testnet', statusClass: 'test', desc: 'Agents do not directly hold private keys. They read evidence, explain risk, and act within wallet authorization boundaries.', items: ['Asset-location checks', 'Commitment and punishment coverage checks', 'Wallet authorization and operation explanation'] },
      { title: 'Prediction / VSN', status: 'Design', statusClass: 'design', desc: 'Experimental directions for verifiable signals, prediction contracts, and Agent oracle services with minimal on-chain commitments.', items: ['Verified Signal Network', 'Prediction contract', 'Agent-provided oracle service'] },
      { title: 'Decentralized Agent Network', status: 'R&D', statusClass: 'rd', desc: 'Long-term direction for user recognition, assisted key management, account recovery, and service automation.', items: ['User recognition', 'Key assistance and recovery', 'Service discovery and state coordination'] }
    ]
  },
  roles: {
    kicker: 'BUILD, OPERATE, INVEST, PARTICIPATE',
    title: 'Clear paths for Bitcoin ecosystem participants',
    lead: 'Different participants care about different issues. The website explains opportunity and action paths. Docs provide protocol facts, integration details, evidence, and risk boundaries.',
    tabs: [
      { key: 'community', label: 'BTC Communities' },
      { key: 'developers', label: 'Developers' },
      { key: 'infrastructure', label: 'Infrastructure' },
      { key: 'institutions', label: 'Institutions / VC' },
      { key: 'agents', label: 'AI Agents' }
    ],
    data: {
      community: { status: 'ADOPTION PATH', title: 'BTC communities: own your first applications and financial rails', text: 'Use community DEX, DAO, wallet, Indexer, and Explorer as the first real scenario, then connect to SatoshiNet shared execution and safety model.', benefits: ['Community brand and user entry', 'Trading, governance, and liquidity tools', 'Independently operated infrastructure'], cta: 'View community path', href: 'https://docs.sat20.org/start-here/btc-community.html' },
      developers: { status: 'BUILD', title: 'Developers: build with Bitcoin-native assets', text: 'Integrate Indexer, STP, Wallet SDK, EVM, and contract templates to bring existing Web3 development experience into Bitcoin-native asset scenarios.', benefits: ['EVM developer preview', 'Contract templates and API map', 'DEX, DAO, Prediction, and Agent apps'], cta: 'Open developer center', href: 'https://docs.sat20.org/build/' },
      infrastructure: { status: 'OPERATE', title: 'Infrastructure teams: run nodes, Indexers, and Explorers', text: 'Provide Core Node, Mining Node, Indexer, Explorer, RPC, monitoring, and operations services for SatoshiNet and community apps.', benefits: ['Node services', 'Data services', 'Operations and monitoring'], cta: 'View run docs', href: 'https://docs.sat20.org/run/' },
      institutions: { status: 'EVALUATE', title: 'Institutions / VCs: evaluate a Bitcoin-native extension path', text: 'Look at real usage, fee flow, node economics, open-source progress, foundation planning, and long-term network value instead of a short-term DEX narrative.', benefits: ['Roadmap and status matrix', 'Ecosystem needs and partnerships', 'Long-term value network thesis'], cta: 'View ecosystem docs', href: 'https://docs.sat20.org/ecosystem/' },
      agents: { status: 'AUTOMATE', title: 'AI Agent builders: build verifiable and authorized value-network services', text: 'Let Agents act on chain evidence and wallet authorization instead of bypassing user control or relying on custodial intermediaries.', benefits: ['Agent Wallet Skill', 'Safety evaluation standard', 'VSN and Prediction direction'], cta: 'View AI Agent docs', href: 'https://docs.sat20.org/ai/' }
    }
  },
  roadmap: {
    kicker: 'ROADMAP',
    title: 'Use status labels instead of treating research as finished product',
    lead: 'The website and docs use Implemented, Testnet, In Development, Design, and R&D labels to make capability boundaries clear.',
    items: [
      { title: 'SatoshiNet Core / Indexer / Wallet / Explorer', status: 'Implemented', statusClass: 'impl', desc: 'Core flow, wallet entry, explorer, and basic applications have demonstrable foundations.' },
      { title: 'STP channel lifecycle and safety evidence', status: 'Testnet', statusClass: 'test', desc: 'Focus on channel state, commitments, force close, punishment coverage, and recovery paths.' },
      { title: 'EVM Runtime and developer experience', status: 'In Development', statusClass: 'dev', desc: 'Solidity / ABI, UTXO asset interfaces, and contract template catalog are being advanced.' },
      { title: 'DKVS, distributed L1 Indexer, and VSN', status: 'R&D', statusClass: 'rd', desc: 'Directions for a more open data, signal, indexing, and Agent coordination network.' }
    ]
  },
  docs: {
    kicker: 'DOCS AS EVIDENCE',
    title: 'Docs should become the evidence base for protocol facts, implementation, and risk boundaries',
    lead: 'The website explains vision, opportunities, and action paths. Docs provide protocol details, implementation status, test evidence, integration flows, and safety boundaries.',
    links: [
      { label: 'Understand SatoshiNet', desc: 'Bitcoin-native extension, asset safety model, Indexer, STP, contracts, and AI Agents', href: 'https://docs.sat20.org/learn/' },
      { label: 'Developer Center', desc: 'Quickstart, EVM, Wallet SDK, Indexer, contract templates, and API source map', href: 'https://docs.sat20.org/build/' },
      { label: 'Run the Network', desc: 'Mining Node, Core Node, Indexer, Explorer, RPC, monitoring, and decentralization roadmap', href: 'https://docs.sat20.org/run/' },
      { label: 'Protocol and Security', desc: 'STP whitepaper, message model, threat model, and third-party integration checklist', href: 'https://docs.sat20.org/protocol/' }
    ]
  },
  final: {
    kicker: 'JOIN SATOSHINET',
    title: 'Build the Bitcoin-native value network',
    lead: 'We need developers, communities, node operators, data providers, wallets, exchanges, AI Agent teams, researchers, and long-term capital to move this forward.',
    actions: { contact: 'Contact SAT20 Labs', docs: 'Read docs', github: 'View GitHub' }
  },
  footer: {
    text: 'SAT20 / SatoshiNet builds Bitcoin-native infrastructure for the future value network.',
    columns: [
      { title: 'Explore', links: [{ label: 'Vision', href: '#vision' }, { label: 'Stack', href: '#stack' }, { label: 'Roadmap', href: '#roadmap' }] },
      { title: 'Resources', links: [{ label: 'Docs', href: 'https://docs.sat20.org', external: true }, { label: 'GitHub', href: 'https://github.com/sat20-labs', external: true }, { label: 'X', href: 'https://x.com/SAT20Labs', external: true }] }
    ]
  }
};

const copy = computed(() => (locale.value === 'zh' ? zh : en));
const activeRoleData = computed(() => copy.value.roles.data[activeRole.value] || copy.value.roles.data.community);

onMounted(() => {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((item) => item.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  reveals.forEach((item) => observer.observe(item));
});
</script>

<style scoped>
.homepage {
  --bg: #070809;
  --bg-soft: #0c0f12;
  --panel: rgba(17, 21, 27, 0.78);
  --panel-strong: rgba(23, 29, 38, 0.92);
  --line: rgba(255, 255, 255, 0.11);
  --text: #f7f8fa;
  --muted: #a8b0bd;
  --dim: #747d8c;
  --orange: #f7931a;
  --cyan: #38d5ff;
  --violet: #a78bfa;
  --green: #5ee4a8;
  min-height: 100vh;
  background:
    radial-gradient(circle at 12% 12%, rgba(247, 147, 26, 0.18), transparent 32rem),
    radial-gradient(circle at 88% 8%, rgba(56, 213, 255, 0.16), transparent 30rem),
    linear-gradient(180deg, #050607 0%, #090b0f 45%, #050607 100%);
  color: var(--text);
}

.wrap {
  width: min(1180px, calc(100% - 40px));
  margin: 0 auto;
}

.announcement {
  border-bottom: 1px solid var(--line);
  background: rgba(247, 147, 26, 0.08);
  color: #ffe1b2;
  font-size: 14px;
}

.announcement-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 42px;
  text-align: center;
  flex-wrap: wrap;
}

.announcement a {
  color: #fff;
  text-decoration: none;
  border-bottom: 1px solid rgba(255, 255, 255, 0.5);
}

.pill,
.status {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 5px 10px;
  font-size: 11px;
  line-height: 1;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.pill {
  color: #111;
  background: var(--orange);
  border-color: var(--orange);
}

.nav {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(7, 8, 9, 0.82);
  border-bottom: 1px solid var(--line);
  backdrop-filter: blur(20px);
}

.nav-inner {
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--text);
  text-decoration: none;
  min-width: max-content;
}

.brand-mark {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: inline-grid;
  place-items: center;
  color: #111;
  background: linear-gradient(135deg, #ffb24a, var(--orange));
  font-weight: 900;
  box-shadow: 0 10px 30px rgba(247, 147, 26, 0.25);
}

.brand strong,
.brand small {
  display: block;
  line-height: 1.1;
}

.brand small {
  color: var(--muted);
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 22px;
}

.nav-links a,
.footer a {
  color: var(--muted);
  text-decoration: none;
  font-size: 14px;
}

.nav-links a:hover,
.footer a:hover {
  color: var(--text);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.lang-btn,
.menu-btn {
  color: var(--muted);
  background: transparent;
  border: 1px solid var(--line);
  border-radius: 999px;
  min-width: 36px;
  height: 36px;
  cursor: pointer;
}

.lang-btn.active {
  color: #111;
  background: var(--text);
}

.menu-btn {
  display: none;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid var(--line);
  color: var(--text);
  background: rgba(255, 255, 255, 0.05);
  text-decoration: none;
  font-size: 14px;
  font-weight: 800;
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}

.btn:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 255, 255, 0.28);
  background: rgba(255, 255, 255, 0.1);
}

.btn.small {
  min-height: 36px;
  padding: 0 13px;
  font-size: 13px;
}

.btn.primary {
  color: #111;
  background: linear-gradient(135deg, #ffbd5a, var(--orange));
  border-color: rgba(247, 147, 26, 0.85);
}

.btn.cyan {
  color: #031014;
  background: linear-gradient(135deg, #8ae8ff, var(--cyan));
  border-color: rgba(56, 213, 255, 0.8);
}

.btn.ghost {
  background: transparent;
}

.hero {
  padding: 98px 0 82px;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(360px, 0.95fr);
  gap: 56px;
  align-items: center;
}

.eyebrow,
.kicker {
  color: var(--orange);
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  margin-bottom: 16px;
}

h1,
h2,
h3,
p {
  margin: 0;
}

h1 {
  font-size: clamp(48px, 7vw, 86px);
  line-height: 0.95;
  letter-spacing: -0.07em;
  text-wrap: balance;
}

h1 span {
  display: block;
  color: transparent;
  background: linear-gradient(135deg, #fff 0%, #ffbd5a 44%, #38d5ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
}

h2 {
  font-size: clamp(32px, 4vw, 56px);
  line-height: 1.05;
  letter-spacing: -0.045em;
  text-wrap: balance;
}

h3 {
  font-size: 22px;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.lead,
.section-head p,
.docs-panel p,
.cta-box p {
  color: var(--muted);
  font-size: 18px;
  line-height: 1.8;
}

.hero .lead {
  margin-top: 24px;
  max-width: 720px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 28px;
}

.actions.center {
  justify-content: center;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 28px;
}

.chips span,
.service-grid span {
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--muted);
  background: rgba(255, 255, 255, 0.04);
  padding: 8px 12px;
  font-size: 13px;
}

.network-card,
.card,
.role-panel,
.docs-panel,
.cta-box,
.arch-layer,
.road-item {
  border: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.035));
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.25);
}

.network-card {
  border-radius: 30px;
  padding: 24px;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  color: var(--dim);
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin-bottom: 16px;
}

.panel-head b {
  color: var(--green);
}

.stack-flow {
  display: grid;
  gap: 12px;
}

.flow-layer {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.045);
}

.flow-layer strong {
  font-size: 17px;
}

.flow-layer p {
  color: var(--muted);
  margin-top: 4px;
  font-size: 14px;
  line-height: 1.5;
}

.flow-layer > span {
  align-self: start;
  color: var(--dim);
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.1em;
}

.flow-layer.orange {
  border-color: rgba(247, 147, 26, 0.35);
}

.flow-layer.cyan {
  border-color: rgba(56, 213, 255, 0.3);
}

.flow-layer.violet {
  border-color: rgba(167, 139, 250, 0.35);
}

.service-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}

.panel-note {
  color: var(--muted);
  line-height: 1.7;
  margin-top: 18px;
  border-top: 1px solid var(--line);
  padding-top: 16px;
}

.section {
  padding: 90px 0;
}

.section.alt {
  background: rgba(255, 255, 255, 0.025);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.two-col {
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  gap: 56px;
  align-items: start;
}

.quote {
  margin-top: 28px;
  padding: 24px;
  border-left: 4px solid var(--orange);
  background: rgba(247, 147, 26, 0.08);
  color: #ffe1b2;
  line-height: 1.75;
  border-radius: 0 18px 18px 0;
}

.section-head {
  max-width: 780px;
  margin-bottom: 34px;
}

.section-head.wide {
  max-width: 900px;
}

.section-head p {
  margin-top: 18px;
}

.grid {
  display: grid;
  gap: 18px;
}

.grid.four {
  grid-template-columns: repeat(4, 1fr);
}

.grid.three {
  grid-template-columns: repeat(3, 1fr);
}

.card {
  border-radius: 24px;
  padding: 24px;
  min-height: 250px;
}

.card p,
.card li,
.arch-layer p,
.road-item p,
.role-panel p {
  color: var(--muted);
  line-height: 1.7;
}

.card h3 {
  margin: 16px 0 12px;
}

.card-no,
.icon {
  color: var(--orange);
  font-weight: 900;
  letter-spacing: 0.12em;
}

.icon {
  display: inline-grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  border: 1px solid rgba(247, 147, 26, 0.45);
  background: rgba(247, 147, 26, 0.1);
  letter-spacing: 0;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.status.impl {
  color: var(--green);
  border-color: rgba(94, 228, 168, 0.35);
  background: rgba(94, 228, 168, 0.08);
}

.status.test {
  color: var(--cyan);
  border-color: rgba(56, 213, 255, 0.35);
  background: rgba(56, 213, 255, 0.08);
}

.status.dev {
  color: #ffcf8a;
  border-color: rgba(247, 147, 26, 0.35);
  background: rgba(247, 147, 26, 0.08);
}

.status.design,
.status.rd {
  color: var(--violet);
  border-color: rgba(167, 139, 250, 0.35);
  background: rgba(167, 139, 250, 0.08);
}

.architecture {
  display: grid;
  gap: 14px;
}

.arch-layer {
  display: grid;
  grid-template-columns: 150px 220px 1fr 220px;
  gap: 22px;
  align-items: center;
  border-radius: 22px;
  padding: 22px;
}

.arch-label {
  color: var(--orange);
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.12em;
}

.arch-layer span {
  color: var(--dim);
  font-size: 13px;
}

.check-list {
  display: grid;
  gap: 12px;
}

.check-row {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.045);
  color: var(--muted);
  line-height: 1.6;
}

.check-row b {
  color: var(--green);
}

.ai-card ul {
  padding-left: 18px;
  margin: 16px 0 0;
}

.role-layout {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 20px;
}

.role-tabs {
  display: grid;
  gap: 10px;
}

.role-tab {
  text-align: left;
  color: var(--muted);
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.045);
  border-radius: 16px;
  padding: 15px 16px;
  cursor: pointer;
  font-weight: 800;
}

.role-tab.active {
  color: #111;
  background: var(--orange);
  border-color: var(--orange);
}

.role-panel {
  border-radius: 24px;
  padding: 30px;
}

.role-panel h3 {
  font-size: 30px;
  margin: 18px 0 14px;
}

.role-benefits {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin: 24px 0;
}

.role-benefits div {
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 14px;
  color: var(--muted);
  background: rgba(255, 255, 255, 0.035);
}

.roadmap {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.road-item {
  border-radius: 22px;
  padding: 22px;
}

.road-item h3 {
  margin: 16px 0 12px;
}

.docs-panel {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 32px;
  border-radius: 30px;
  padding: 32px;
}

.doc-links {
  display: grid;
  gap: 12px;
}

.doc-links a {
  display: grid;
  gap: 6px;
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 18px;
  text-decoration: none;
  background: rgba(255, 255, 255, 0.045);
}

.doc-links strong {
  color: var(--text);
}

.doc-links span {
  color: var(--muted);
  line-height: 1.5;
}

.cta {
  padding: 96px 0 110px;
}

.cta-box {
  text-align: center;
  border-radius: 34px;
  padding: 56px 32px;
  background:
    radial-gradient(circle at 50% 0%, rgba(247, 147, 26, 0.22), transparent 28rem),
    linear-gradient(180deg, rgba(255,255,255,0.075), rgba(255,255,255,0.035));
}

.cta-box p {
  max-width: 780px;
  margin: 18px auto 0;
}

.footer {
  border-top: 1px solid var(--line);
  padding: 42px 0;
  background: rgba(0, 0, 0, 0.3);
}

.footer-grid {
  display: grid;
  grid-template-columns: 1.3fr 0.7fr 0.7fr;
  gap: 32px;
}

.footer p {
  color: var(--muted);
  margin-top: 16px;
  max-width: 440px;
}

.footer h4 {
  margin: 0 0 14px;
}

.footer a {
  display: block;
  margin: 9px 0;
}

.reveal {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity 0.5s ease, transform 0.5s ease;
}

.reveal.visible {
  opacity: 1;
  transform: translateY(0);
}

@media (max-width: 1024px) {
  .hero-grid,
  .two-col,
  .docs-panel {
    grid-template-columns: 1fr;
  }

  .grid.four,
  .grid.three,
  .roadmap {
    grid-template-columns: repeat(2, 1fr);
  }

  .arch-layer {
    grid-template-columns: 1fr;
  }

  .role-layout {
    grid-template-columns: 1fr;
  }

  .role-tabs {
    grid-template-columns: repeat(2, 1fr);
  }

  .nav-links {
    display: none;
  }

  .menu-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .nav.open .nav-links {
    position: absolute;
    left: 20px;
    right: 20px;
    top: 72px;
    display: grid;
    gap: 6px;
    padding: 14px;
    border: 1px solid var(--line);
    border-radius: 18px;
    background: rgba(7, 8, 9, 0.96);
  }

  .nav.open .nav-links a {
    padding: 12px;
  }
}

@media (max-width: 720px) {
  .wrap {
    width: min(100% - 28px, 1180px);
  }

  .hero {
    padding: 70px 0 58px;
  }

  h1 {
    font-size: 46px;
  }

  .section {
    padding: 64px 0;
  }

  .grid.four,
  .grid.three,
  .roadmap,
  .role-benefits,
  .footer-grid,
  .role-tabs {
    grid-template-columns: 1fr;
  }

  .nav-actions .btn.primary,
  .nav-actions .btn.ghost {
    display: none;
  }

  .network-card,
  .docs-panel,
  .cta-box {
    padding: 22px;
    border-radius: 24px;
  }
}
</style>
