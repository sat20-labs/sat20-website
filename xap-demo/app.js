"use strict";
const $ = (id) => document.getElementById(id),
  names = ["A", "B"],
  networks = ["BTC", "聪网", "ETH"];
const labels = {
  maturing: "等待成熟",
  registered: "已登记",
  registering: "等待登记",
  settled: "已生效",
  failed: "执行失败",
  pending: "待收录",
  uncertain: "待核实",
  waiting: "等待发放",
};
const actions = {
  send: "转账",
  transfer: "转账",
  deploy: "部署",
  mint: "铸造",
  anchor: "跨链登记",
};
const esc = (s) =>
  String(s ?? "").replace(/[&<>'"]/g, (x) => "&#" + x.charCodeAt(0) + ";");
const short = (s) => (s ? s.slice(0, 7) + "…" + s.slice(-5) : "—");
const chain = (i) =>
  '<span class="chain"><i class="' +
  ["b", "s", "e"][i] +
  '">' +
  ["₿", "S", "♦"][i] +
  "</i>" +
  networks[i] +
  "</span>";
const opts = (list, p) =>
  list
    .map(
      (v, i) =>
        '<option value="' +
        i +
        '" ' +
        (p === i ? "selected" : "") +
        ">" +
        esc(v) +
        "</option>",
    )
    .join("");
const row = (a, b) =>
  '<div class="row"><span>' + esc(a) + "</span><b>" + esc(b) + "</b></div>";
const button = (op, s, style = "") =>
  '<button type="button" data-do="' +
  esc(op) +
  '" class="' +
  style +
  '">' +
  esc(s) +
  "</button>";
const display = (t) => (t === "gas" ? "xap::" : t);
const bytes = (n) => crypto.getRandomValues(new Uint8Array(n));
const hex = (b) =>
  Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join(
    "",
  );
const hash = async (b) => hex(await crypto.subtle.digest("SHA-256", b));
const unpack = (a) => new Uint8Array(a);
let info,
  pair,
  asset,
  grants = [],
  balances = [],
  heads,
  nets,
  wasm,
  keys,
  pending,
  history = [],
  search = [],
  exploring = false,
  offset = 0,
  stamp = "",
  busy = false,
  reading = false,
  shown = "",
  lastView = "";
let tab = "mint",
  sender = 0,
  receiver = 1,
  src = 0,
  dst = 0,
  ticker = "demot",
  amount = "300",
  draft = "x" + hex(bytes(4)),
  mode = "T";
let saved = "",
  vault = "",
  activityKey = "";
const nameOf = (n) => networks[nets.indexOf(n)] || "—";
const sdk = async (op, q = {}, buf = null) =>
  JSON.parse(await demoSDK(JSON.stringify({ op, ...q }), buf));
const status = (text = "", warning = false) => {
  $("message").textContent = text;
  $("message").classList.toggle("warn", warning);
};
async function get(path, data) {
  const r = await fetch(
    path,
    data
      ? {
          method: "POST",
          body: JSON.stringify(data),
          headers: { "Content-Type": "application/json" },
        }
      : { cache: "no-store" },
  );
  if (!r.ok)
    throw Error(
      r.status === 429
        ? "请求过于频繁，请稍后再试"
        : r.status === 503
          ? "正在同步，请稍后刷新"
          : path + " · " + r.status,
    );
  return r;
}
async function json(path, data) {
  return (await get(path, data)).json();
}
const explorer = (args) => json("/demo/explore?" + new URLSearchParams(args));
function error(e) {
  status(
    e?.name === "OperationError"
      ? "口令不正确，无法打开演示钱包"
      : String(e?.message || e),
    true,
  );
}
async function run(fn) {
  if (busy) return;
  busy = true;
  $("action").inert = true;
  $("action").setAttribute("aria-busy", "true");
  try {
    await fn();
  } catch (e) {
    error(e);
  } finally {
    busy = false;
    $("action").inert = false;
    $("action").removeAttribute("aria-busy");
  }
}
function modal(title, body) {
  $("modal").innerHTML =
    '<div class="bar"><h2>' +
    esc(title) +
    "</h2>" +
    button("close", "关闭") +
    '</div><div class="dialogText">' +
    body +
    "</div>";
  if (!$("modal").open) $("modal").showModal();
}
function close() {
  if (pending) {
    sdk("cancel").catch(error);
    pending = null;
  }
  $("modal").close();
}
async function initSDK() {
  status("正在载入本地签名模块…");
  const go = new Go();
  const r = await get("/demo.wasm");
  const { instance } = await WebAssembly.instantiateStreaming(
    r,
    go.importObject,
  );
  go.run(instance).catch(error);
  info = await sdk("info");
  if (info.instance !== saved || String(nets) !== String(info.chains))
    throw Error("实例不匹配，停止签名");
  const fetchFile = async (name) => {
    const raw = new Uint8Array(
      await (await get("/demo/verify/" + name)).arrayBuffer(),
    );
    await sdk("file", { file: name }, raw);
    return raw;
  };
  const catalog = await fetchFile("parameters.json");
  keys = JSON.parse(new TextDecoder().decode(catalog)).Keys;
  for (const id of new Set(keys.map((k) => k.Verifier)))
    await fetchFile(id + ".vk");
}
async function material(rel) {
  const k = keys.find((k) => k.Relation === rel);
  if (!k?.WebKey || !k.WebBytes || k.WebBytes > 67108864)
    throw Error("此笔付款所需的浏览器证明参数未就绪");
  const url = "/v1/xap/account/proving-key/" + k.WebKey;
  const cache = await window.caches
    ?.open("xap-demo-" + info.proofs)
    .catch(() => null);
  const read = async (r) => {
    if (!r?.ok) return;
    const bytes = new Uint8Array(await r.arrayBuffer());
    if (bytes.length === k.WebBytes && (await hash(bytes)) === k.WebKey)
      return bytes;
  };
  let raw = await read(await cache?.match(url));
  if (!raw) {
    status(
      "首次使用，正在下载并核对 " +
        (k.WebBytes / 1048576).toFixed(1) +
        " MB 证明参数…",
    );
    raw = await read(await get(url));
    if (!raw) throw Error("证明文件校验失败");
    await cache?.put(url, new Response(raw)).catch(() => {});
  }
  await sdk("file", { file: k.WebKey + ".webpk" }, raw);
  raw.fill(0);
}
async function openWallet() {
  const pw = $("pass").value;
  if (pw.length < 8) throw Error("请设置至少 8 位的本地口令");
  $("pass").value = "";
  if (!wasm)
    wasm = initSDK().catch((e) => {
      wasm = null;
      throw e;
    });
  await wasm;
  const existing = JSON.parse(localStorage.getItem(vault) || "null");
  const salt = existing ? unpack(existing.salt) : bytes(16),
    iv = existing ? unpack(existing.iv) : bytes(12);
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey(
    "raw",
    enc.encode(pw),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  const opts = { name: "AES-GCM", iv, additionalData: enc.encode(vault) };
  const raw = existing
    ? new Uint8Array(
        await crypto.subtle.decrypt(opts, key, unpack(existing.data)),
      )
    : bytes(64);
  try {
    const unlocked = await sdk("open", {}, raw);
    if (!existing) {
      const data = new Uint8Array(await crypto.subtle.encrypt(opts, key, raw));
      if (localStorage.getItem(vault))
        throw Error("另一个标签页已创建钱包，请刷新");
      localStorage.setItem(
        vault,
        JSON.stringify({ salt: [...salt], iv: [...iv], data: [...data] }),
      );
    }
    pair = unlocked;
  } finally {
    raw.fill(0);
  }
  status("两只钱包已解锁，密钥只保存在本机。");
  $("lock").hidden = false;
  activityKey = vault + ".receipts";
  history = JSON.parse(localStorage.getItem(activityKey) || "[]");
  ticker = localStorage.getItem(vault + ".ticker") || "demot";
  render();
  await refresh();
}
function render() {
  $("title").textContent = exploring
    ? "XAP 区块浏览器"
    : pair
      ? "双钱包体验室"
      : "两个钱包，体验一笔 XAP 转账";
  $("steps").innerHTML = [
    "创建钱包",
    "一起领水",
    "部署或铸造",
    "双向转账",
    "跨链",
  ]
    .map(
      (s, i) =>
        '<button data-do="step' +
        i +
        '" class="step ' +
        (i ===
        (pair
          ? funded()
            ? tab === "send"
              ? src === dst
                ? 3
                : 4
              : 2
            : 1
          : 0)
          ? "on"
          : "") +
        '"><i>' +
        (i + 1) +
        "</i>" +
        s +
        "</button>",
    )
    .join("");
  wallets();
  form();
}
function funded() {
  return (
    grants.length === 2 &&
    grants.every((g) => Object.values(g).every((p) => p.status === "settled"))
  );
}
function holding(i, j) {
  const h = balances[i]?.[j];
  if (!h) return ["—", "—", "—"];
  const publicRows = h.public.assets || [];
  const t = publicRows.find((v) => v.ticker === ticker);
  const c = h.hidden?.find((v) => v.ticker === ticker);
  const tip = (x) => (x && x.immature !== "0" ? " (+" + x.immature + ")" : "");
  return [
    (t?.spendable || "0") + tip(t),
    (c?.spendable || "0") + tip(c),
    publicRows.find((v) => v.ticker === "gas")?.spendable || "0",
  ];
}
function wallets() {
  $("pair").innerHTML = names
    .map((n, i) => {
      const lines = networks.map((_, j) => holding(i, j));
      const sum = lines
        .flatMap((r) => r.slice(0, 2))
        .map((v) => v.split(" ")[0]);
      const total = sum.every((x) => /^\d+$/.test(x))
        ? sum.reduce((a, b) => a + BigInt(b), 0n).toLocaleString()
        : "—";
      return (
        '<article class="card wallet w' +
        n.toLowerCase() +
        (sender === i ? " live" : "") +
        '"><div class="account"><h2><span class="id">' +
        n +
        "</span> 钱包 " +
        n +
        "</h2>" +
        (pair
          ? button("addr" + i, short(pair[i].btc))
          : '<span class="small">未解锁</span>') +
        '</div><div class="summary"><span class="big">' +
        total +
        '</span> <span class="ticker">' +
        esc(ticker) +
        '</span></div><div class="cols"><span>网络</span><span>T 公开</span><span>C 私密</span></div>' +
        lines
          .map(
            (r, j) =>
              '<div class="line">' +
              chain(j) +
              "<b>" +
              esc(r[0]) +
              "</b><b>" +
              esc(r[1]) +
              "</b></div>",
          )
          .join("") +
        '<div class="fees">费用余额 · xap::<br><b>' +
        lines.map((r, j) => networks[j] + " " + esc(r[2])).join(" · ") +
        "</b></div></article>"
      );
    })
    .join("");
  $("water").hidden = !grants.length;
  if (grants.length)
    $("water").innerHTML =
      "<h2>水龙头回执</h2>" +
      grants
        .map(
          (g, i) =>
            "<p>" +
            names[i] +
            " · " +
            Object.entries(g)
              .map(
                ([k, r]) =>
                  '<span title="' +
                  esc(r.tx) +
                  '">' +
                  esc(k.replace("gas-", "xap:: ")) +
                  " " +
                  labels[r.status] +
                  "</span>",
              )
              .join(" / ") +
            "</p>",
        )
        .join("");
}
function form() {
  const exists = localStorage.getItem(vault);
  if (!pair) {
    $("action").innerHTML =
      '<div class="eyebrow">LOCAL · REGTEST</div><h2>' +
      (exists ? "解锁体验钱包" : "创建两只独立钱包") +
      '</h2><p>每只钱包都有 BTC、聪网和 ETH 地址。两只钱包用同一个本地口令解锁。清除本站数据或遗忘口令将无法恢复。</p><form id="unlock"><label for="pass">演示口令</label><input type="password" id="pass" minlength="8" autocomplete="' +
      (exists ? "current" : "new") +
      '-password" placeholder="至少 8 位，请勿使用真实钱包口令" required><button class="primary" id="open">' +
      (exists ? "解锁两只钱包" : "创建钱包 A 和 B") +
      '</button></form><div class="hint">不导入真实助记词。无需钱包也能打开区块浏览器。</div>';
    $("unlock").onsubmit = (e) => {
      e.preventDefault();
      run(openWallet);
    };
    return;
  }
  const tabs = ["mint", "deploy", "send"]
    .map((t) => button(t, actions[t], tab === t ? "selected" : ""))
    .join("");
  const sample =
    button("demot", "demot · T", "chip") +
    " " +
    button("democ", "democ · C", "chip");
  const selector =
    '<label>使用钱包</label><select id="sender">' +
    opts(["钱包 A", "钱包 B"], sender) +
    "</select>";
  let inside = "";
  if (tab === "deploy") {
    inside =
      selector +
      '<div class="formgrid"><div><label>资产简称</label><input id="draft" maxlength="16" value="' +
      esc(draft) +
      '"></div><div><label>铸造模式</label><select id="mode">' +
      opts(["T · 公开", "C · 隐藏"], mode === "T" ? 0 : 1) +
      "</select></div></div><p>BTC 公开铸造，每批 1,000，总量 1,000,000，精度 0。部署后需再铸造。</p>";
  } else {
    inside =
      '<div class="aside">' +
      sample +
      '</div><div class="lookup"><input id="ticker" aria-label="资产简称" value="' +
      esc(ticker) +
      '">' +
      button("asset", "选择", "outline") +
      "</div>";
    if (asset)
      inside +=
        '<div class="hint">' +
        esc(asset.Mode) +
        " · 每批 " +
        esc(asset.Batch) +
        " · 已发行 " +
        esc(asset.Issued) +
        " / " +
        esc(asset.Supply) +
        "</div>";
    inside += selector;
    if (tab === "send")
      inside +=
        '<div class="formgrid"><div><label>从</label><select id="src">' +
        opts(networks, src) +
        '</select></div><div><label>到</label><select id="dst">' +
        opts(networks, dst) +
        '</select></div></div><div class="formgrid"><div><label>收款钱包</label><select id="target">' +
        opts(["钱包 A", "钱包 B"], receiver) +
        '</select></div><div><label>数量</label><input id="amount" value="' +
        esc(amount) +
        '" inputmode="numeric"></div></div><div class="aside">' +
        button("swap", "⇄ 交换收付方", "outline") +
        " " +
        button("convert", "模式转换 · 开发中", "small") +
        "</div>";
    else
      inside +=
        "<p>每次向所选钱包铸造一批，等 BTC 后续区块达到协议要求后即可转账。</p>";
  }
  $("action").innerHTML =
    (!funded()
      ? "<h2>领取测试资金</h2><p>每只钱包获得 10 万 sat、0.02 ETH，以及三条链的 xap:: 手续费余额。</p>" +
        button("claim", "为 A 和 B 一起领水", "primary")
      : "") +
    '<div class="tabs">' +
    tabs +
    "</div>" +
    inside +
    button("preview", "预览" + actions[tab], "primary") +
    '<div class="hint">' +
    (tab === "send" && src !== dst
      ? "已扣款后可关闭页面，服务会根据原始授权继续登记。"
      : "每笔交易都需要你在本机确认签名。") +
    "</div>";
  if ($("sender"))
    $("sender").onchange = (e) => {
      sender = +e.target.value;
      receiver = 1 - sender;
      render();
    };
  if ($("src"))
    for (const key of ["src", "dst", "target", "amount"])
      $(key).oninput = () => {
        src = +$("src").value;
        dst = +$("dst").value;
        receiver = +$("target").value;
        amount = $("amount").value;
      };
  if ($("draft")) {
    $("draft").oninput = (e) => (draft = e.target.value);
    $("mode").onchange = (e) => (mode = +e.target.value ? "C" : "T");
  }
}

async function refresh() {
  if (!pair || reading) return;
  reading = true;
  try {
    const begin = await json("/demo/status");
    if (!begin.ready) return;
    const selected = ticker,
      opened = pair;
    const water = await Promise.all(
      opened.map((p) => explorer({ address: p.btc })),
    );
    // Intermediate faucet receipts should remain visible even while
    // the next funding transaction changes the chain head.
    if (
      !funded() &&
      water.some((g) => Object.values(g).some((p) => p.status !== "settled"))
    ) {
      if (pair !== opened || ticker !== selected) return;
      grants = water;
      wallets();
      lastView = "";
      return;
    }
    const recent = history[0];
    if (!asset && recent?.kind === "deploy" && recent.ticker === selected) {
      const v = await explorer({ q: recent.id });
      const row = v.rows.find((r) => r.Tx === recent.id);
      if (!row || row.Failure) {
        await activities();
        if (row?.Failure) throw Error("部署失败，请查看交易详情并重新选择资产");
        return;
      }
    }
    const a = await sdk("asset", { ticker: selected });
    if (!a.ID || !["T", "C"].includes(a.Mode))
      throw Error("该资产未部署或不属于 T、C");
    const data = await sdk("balance", {
      ticker: a.Mode === "C" ? selected : "",
    });
    const end = await json("/demo/status");
    if (
      opened !== pair ||
      selected !== ticker ||
      !end.ready ||
      JSON.stringify(begin.observed) !== JSON.stringify(end.observed)
    )
      throw Error("视图已变化，等待重新读取");
    asset = a;
    balances = data;
    grants = water;
    lastView = JSON.stringify(end.observed);
    render();
    await activities();
  } finally {
    reading = false;
  }
}
async function activities() {
  if (!pair) return;
  const rows = new Map();
  for (const p of pair)
    for (const id of [p.btc, p.eth]) {
      const view = await explorer({ q: id });
      for (const r of view.rows) rows.set(r.Tx, r);
    }
  for (const h of history.slice(0, 12)) {
    if (rows.has(h.id)) continue;
    const view = await explorer({ q: h.id });
    const r = view.rows.find((x) => x.Tx === h.id);
    if (r) rows.set(r.Tx, r);
    else
      rows.set(h.id, {
        Tx: h.id,
        Kind: h.kind === "send" ? "transfer" : h.kind,
        Chain: h.chain,
        Ticker: h.ticker,
        Mode: h.mode,
        status: "pending",
      });
  }
  const ids = history.map((h) => h.id);
  const list = [...rows.values()].sort(
    (a, b) =>
      (ids.includes(a.Tx) ? ids.indexOf(a.Tx) : 999) -
      (ids.includes(b.Tx) ? ids.indexOf(b.Tx) : 999),
  );
  $("activity").className = list.length ? "" : "zero";
  $("activity").innerHTML = records(list.slice(0, 14));
}
async function preview() {
  if (!funded()) throw Error("请先领水，等待两只钱包的手续费到账");
  if (
    tab !== "deploy" &&
    (!asset || asset.Ticker !== ticker || $("ticker").value !== ticker)
  )
    throw Error("请先选择资产并核对条款");
  if (
    tab === "send" &&
    (!/^[1-9]\d{0,30}$/.test(amount) || (sender === receiver && src === dst))
  )
    throw Error("请填写正整数，并选择另一只钱包或另一条链");
  if (tab === "deploy" && !/^[a-z][a-z0-9]{2,15}$/.test(draft))
    throw Error("资产简称须为 3–16 位小写字母或数字，以字母开头");
  const d = {
    Action: tab,
    Source: nets[tab === "send" ? src : 0],
    Destination: nets[tab === "send" ? dst : 0],
    Mode: tab === "deploy" ? mode : asset.Mode,
    Ticker: tab === "deploy" ? draft : ticker,
    DeployID: tab === "deploy" ? "" : asset.ID,
    Amount: tab === "deploy" ? "1000" : tab === "mint" ? asset.Batch : amount,
    Supply: tab === "deploy" ? "1000000" : "",
  };
  const to = tab === "send" ? receiver : sender;
  const q = { slot: sender, recipient: to, intent: d };
  status("正在核对资产和费用…");
  let p = await sdk("preview", q);
  if (p.relation) {
    await material(p.relation);
    status("正在本地构建证明…");
    p = await sdk("preview", { ...q, relation: p.relation });
  }
  if (p.relation || !p.version) throw Error("证明参数未就绪");
  pending = { slot: sender, version: p.version, d };
  const v = p.view;
  status();
  modal(
    "确认" + actions[d.Action],
    '<div class="details">' +
      row("签名钱包", names[q.slot] + " · " + nameOf(d.Source)) +
      row("资产", d.Ticker + " · " + d.Mode) +
      (d.Action === "deploy"
        ? row("发行上限", d.Supply) + row("每批", d.Amount)
        : row("数量", d.Amount) +
          row("收款人", names[to] + " · " + nameOf(d.Destination)) +
          row("地址", pair[to][d.Destination === nets[2] ? "eth" : "btc"])) +
      row("协议费", (v.gasFee || "0") + " xap::") +
      (v.satFee ? row("网络费", v.satFee + " sat") : "") +
      (v.recipientSat ? row("收款输出", v.recipientSat + " sat") : "") +
      (v.maxFee ? row("最高 ETH 费", v.maxFee) : "") +
      '</div><p class="hint">' +
      (d.Action === "send" && d.Mode === "C"
        ? "金额仅在本机展示，链上使用承诺和证明。"
        : "本次条款或金额公开可查。") +
      "</p>" +
      button("sign", "确认签名并提交", "primary"),
  );
}
async function sign() {
  const p = pending;
  if (!p) return;
  pending = null;
  close();
  status("本地签名，正在提交原件…");
  const v = await sdk("confirm", { slot: p.slot, version: p.version });
  const id = v.txid?.replace(/^0x/, "");
  if (!id) throw Error("未取得交易 ID，请查询回执，勿重复提交");
  if (v.state === "rejected")
    throw Error("节点拒绝了此笔交易，请检查余额和费用。");
  history.unshift({
    id,
    chain: p.d.Source,
    kind: p.d.Action,
    ticker: p.d.Ticker,
    mode: p.d.Mode,
  });
  localStorage.setItem(activityKey, JSON.stringify(history.slice(0, 60)));
  if (v.state !== "submitted") {
    lastView = "";
    status("提交结果待核实 " + short(id) + "，请先查询，不要重复提交。", true);
    return;
  }
  status("已提交 " + short(id) + "，等待收录。");
  if (p.d.Action === "deploy") {
    ticker = p.d.Ticker;
    localStorage.setItem(vault + ".ticker", ticker);
    tab = "mint";
    draft = "x" + hex(bytes(4));
    asset = null;
    balances = [];
  }
  lastView = "";
  render();
}
const txNames = (r) => (r.Mode || "") + " · " + display(r.Ticker || "—");
function records(rows) {
  if (!rows.length) return '<div class="zero">当前视图没有匹配的记录</div>';
  return rows
    .map(
      (r) =>
        '<button class="rec" data-do="tx' +
        esc(r.Tx) +
        '"><span>' +
        esc(actions[r.Kind]) +
        "<small>" +
        esc(short(r.Tx)) +
        "</small></span><span>" +
        esc(nameOf(r.Chain)) +
        (r.Target && r.Target !== r.Chain
          ? " → " + esc(nameOf(r.Target))
          : "") +
        "<small>" +
        (r.Height ? "#" + r.Height : "等待区块") +
        "</small></span><span>" +
        esc(txNames(r)) +
        '<small class="concealed">' +
        (r.Mode === "C" && r.Kind === "transfer" ? "金额隐藏" : esc(r.Value)) +
        "</small></span><span>" +
        esc(labels[r.status] || "已收录") +
        " ›</span></button>",
    )
    .join("");
}
function detailLink(a, v, action) {
  return (
    '<div class="row"><span>' +
    esc(a) +
    "</span>" +
    button(action, v) +
    "</div>"
  );
}
async function detail(id) {
  const v = await explorer({ q: id }),
    r = v.rows.find((x) => x.Tx === id);
  if (!r)
    return modal("等待收录", "请稍后查询，勿重复签名。" + row("宿主交易", id));
  let s =
    row("执行结果", labels[r.status] || "已收录") + row("资产", txNames(r));
  if (r.Height)
    s += detailLink(
      "所在区块",
      nameOf(r.Chain) + " #" + r.Height + " · " + r.Slot,
      "block" + r.Chain + "/" + r.Height,
    );
  if (r.From) s += row("付款方", r.From);
  if (r.To) s += row("接收方", r.To);
  if (r.Value || r.Mode === "C") s += row("数量", r.Value || "隐藏");
  if (r.Fee) s += row("协议费", r.Fee + " xap::");
  if (r.Failure) s += row("原因", r.Failure);
  if (r.Ticker && r.Ticker !== "gas")
    s += detailLink("发行条款", r.Ticker, "terms" + r.Ticker);
  s += row("宿主交易", r.Tx);
  if (r.XAP) s += row("XAP 来源", r.XAP + ":" + r.Ordinal);
  if (r.Anchor)
    s += detailLink(
      r.Kind === "anchor" ? "源交易" : "登记交易",
      r.Anchor,
      "tx" + r.Anchor,
    );
  if (r.Target && r.Target !== r.Chain && r.Kind !== "anchor") {
    const blocks = (n) =>
      v.heads[["bitcoin", "native", "ethereum"][nets.indexOf(n)]].height;
    const left = r.At
      ? Math.max(0, r.At - blocks(r.Target))
      : Math.max(
          0,
          r.Height + (r.Chain === nets[0] ? 6 : 128) - blocks(r.Chain),
        );
    s += row("目的链", nameOf(r.Target));
    if (r.Chain !== nets[1])
      s += row(
        "聪网登记",
        r.Registered
          ? "#" + r.Registered
          : left
            ? "来源还需 " + left + " 块"
            : "待核验登记",
      );
    if (r.At) {
      s +=
        r.Target === nets[1]
          ? row("最早消费区块", "#" + (r.At + 1))
          : detailLink(
              "目标生效块",
              "#" + r.At,
              "block" + r.Target + "/" + r.At,
            );
      s += row(
        "进度",
        left
          ? "还需 " + left + " 块"
          : "已生效，第 " + (r.At + 1) + " 块起可花",
      );
    }
  }
  modal(
    actions[r.Kind] + " · 交易详情",
    '<div class="details">' + s + "</div>",
  );
}
async function block(code) {
  const [chain, block] = code.split("/");
  const b = await explorer({ chain, block });
  modal(
    nameOf(+chain) + " #" + block,
    '<div class="details">' +
      row("块哈希", b.hash) +
      row("父块", b.parent) +
      "</div><h3>XAP 活动</h3>" +
      records(b.rows),
  );
}
async function terms(t) {
  const a = await explorer({ ticker: t });
  modal(
    "资产条款",
    '<div class="details">' +
      row("资产", a.Ticker + " · " + a.Mode) +
      row("发行者", a.Issuer) +
      row("每批", a.Batch) +
      row("已发行", a.Issued) +
      row("发行上限", a.Supply) +
      detailLink("部署交易", a.ID, "tx" + a.ID) +
      "</div>",
  );
}
async function find(reset = true) {
  if (reset) {
    offset = 0;
    stamp = "";
  }
  const q = $("lookup").value.trim(),
    n = +$("net").value - 1,
    chain = nets[n] || 0;
  if (chain && /^\d+$/.test(q)) return block(chain + "/" + q);
  const p = await explorer({
    q,
    chain,
    start: offset,
    ...(stamp ? { pin: stamp } : {}),
  });
  stamp = p.pin;
  search = p.rows;
  $("results").innerHTML =
    (p.rows.some((r) => r.Ticker === q)
      ? button("terms" + q, "查看 " + q + " 的发行条款", "outline")
      : "") + records(search);
  $("pages").innerHTML =
    (offset ? button("prev", "上一页") : "<span></span>") +
    "<span>共 " +
    p.total +
    " 条</span>" +
    (p.total > offset + 36 ? button("next", "下一页") : "<span></span>");
}
function switchView(book) {
  exploring = book;
  $("desk").classList.toggle("active", !book);
  $("book").classList.toggle("active", book);
  $("explorer").hidden = !book;
  $("lab").hidden = book;
  render();
  if (book) return find();
}
async function choose(t) {
  if (!/^[a-z0-9]{1,16}$/.test(t) || t === "gas")
    throw Error("请使用演示资产简称");
  const a = await sdk("asset", { ticker: t });
  if (!a.ID || !["T", "C"].includes(a.Mode)) throw Error("资产不存在");
  ticker = t;
  localStorage.setItem(vault + ".ticker", t);
  asset = a;
  balances = [];
  lastView = "";
  render();
  status();
  await refresh();
}

async function click(op) {
  if (op === "close") return close();
  if (op === "sign") return sign();
  if (op.startsWith("tx")) return detail(op.slice(2));
  if (op.startsWith("block")) return block(op.slice(5));
  if (op.startsWith("terms")) return terms(op.slice(5));
  if (op === "next" || op === "prev") {
    offset += op === "next" ? 36 : -36;
    return find(false);
  }
  if (op.startsWith("step")) {
    if (!pair) return $("pass").focus();
    if (op === "step1")
      return $("action").scrollIntoView({ behavior: "smooth" });
    tab = op === "step2" ? "mint" : "send";
    src = 0;
    dst = op === "step4" ? 1 : 0;
    render();
    return;
  }
  if (!pair) return;
  if (op === "claim") {
    for (const p of pair) await json("/demo/claim", p);
    status("已申请两份测试资金。每笔分开发放，重复点击可查进度。");
    lastView = "";
    return;
  }
  if (op === "convert")
    return status("模式转换开发中。请选择与发行模式相同的收款方式。");
  if (op === "preview") return preview();
  if (op === "asset") return choose($("ticker").value.trim());
  if (op === "demot" || op === "democ") return choose(op);
  if (op.startsWith("addr")) {
    const p = pair[+op.slice(4)];
    return modal(
      "本地测试地址",
      '<div class="details">' +
        row("BTC / 聪网", p.btc) +
        row("ETH", p.eth) +
        "</div>",
    );
  }
  if (op === "swap") {
    [sender, receiver] = [receiver, sender];
    [src, dst] = [dst, src];
  }
  if (["deploy", "mint", "send"].includes(op)) tab = op;
  render();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-do]");
  if (b) run(() => click(b.dataset.do));
});
$("modal").oncancel = () => close();
$("desk").onclick = () => run(() => switchView(false));
$("book").onclick = () => run(() => switchView(true));
$("latest").onclick = () => run(() => find());
$("search").onsubmit = (e) => {
  e.preventDefault();
  run(() => find());
};
$("reload").onclick = () =>
  run(async () => {
    await refresh();
    status("余额已刷新。");
  });
$("lock").onclick = () =>
  run(async () => {
    await sdk("close");
    location.reload();
  });
async function tick() {
  try {
    const p = await json("/demo/status");
    if (saved && saved !== p.instance)
      throw Error("演示实例已变化，请锁定钱包");
    if (!saved) {
      saved = p.instance;
      vault = "sat20.xap.regtest." + saved;
      nets = p.chains;
      $("net").innerHTML = opts(["全部网络", ...networks], 0);
      render();
    }
    const h = p.observed;
    $("health").textContent = p.ready
      ? "三链就绪"
      : p.state === "starting"
        ? "正在准备领水库存"
        : "正在同步";
    $("health").classList.toggle("off", !p.ready);
    if (h) {
      heads = [h.bitcoin.height, h.native.height, h.ethereum.height];
      $("tips").innerHTML = heads
        .map((height, i) =>
          button(
            "block" + nets[i] + "/" + height,
            networks[i] + "  #" + height,
          ),
        )
        .join("");
    }
    if (
      !busy &&
      !pending &&
      !reading &&
      pair &&
      p.ready &&
      JSON.stringify(h) !== lastView
    ) {
      try {
        await refresh();
      } catch (e) {
        // A receipt can advance while reading. Keep accepted IDs visible
        // until a coherent view is available, and surface other failures.
        if (/正在同步|视图已变化|xap_index_(not_ready|view_changed)/.test(String(e))) {
          $("health").textContent = "正在同步";
          $("health").classList.add("off");
        } else error(e);
      }
    }
  } catch (e) {
    $("health").textContent = "等待连接";
    $("health").classList.add("off");
    if (!saved) error(e);
  } finally {
    setTimeout(tick, 3000);
  }
}
tick();
