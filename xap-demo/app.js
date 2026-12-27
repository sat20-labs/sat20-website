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
const grantNames = {
  btc: "BTC",
  eth: "ETH",
  "gas-btc": "BTC 手续费",
  "gas-sat": "聪网手续费",
  "gas-eth": "ETH 手续费",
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
  exploring = false,
  offset = 0,
  stamp = "",
  busy = false,
  reading = null,
  choice = null,
  listing = null,
  inspecting = null,
  quote = null,
  sdkLoad = null,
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
let tickerDraft = null;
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
async function get(path, data, signal) {
  const r = await fetch(
    path,
    data
      ? {
          method: "POST",
          signal,
          body: JSON.stringify(data),
          headers: { "Content-Type": "application/json" },
        }
      : { cache: "no-store", signal },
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
async function json(path, data, signal) {
  return (await get(path, data, signal)).json();
}
const explorer = (args, signal) =>
  json("/demo/explore?" + new URLSearchParams(args), null, signal);

// Limit concurrent reads on the shared demo connection. Keep input order.
async function readBatch(items, read) {
  const values = [];
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      values[i] = await read(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, items.length) }, worker));
  return values;
}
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
  $("lock").disabled = true;
  const button = $("action").querySelector(".primary:focus");
  const label = button?.textContent;
  if (button)
    button.textContent =
      fn === preview
        ? "正在预览…"
        : fn === openWallet
          ? "正在打开钱包…"
          : "正在申请…";
  $("action").inert = true;
  $("action").setAttribute("aria-busy", "true");
  try {
    await fn();
  } catch (e) {
    error(e);
  } finally {
    busy = false;
    if (button) button.textContent = label;
    $("lock").disabled = false;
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
  inspecting?.abort();
  if (pending) {
    sdk("cancel").catch(error);
    pending = null;
  }
  $("modal").close();
}
// Only visitors interacting with the password field need the wallet runtime.
// Start downloading while they type. Never read the passphrase on focus.
function prepareSDK() {
  if (!sdkLoad) {
    sdkLoad = Promise.all([
      WebAssembly.compileStreaming(get("/demo.wasm")),
      get("/demo/verify/parameters.json").then((r) => r.arrayBuffer()),
    ]).catch((e) => {
      sdkLoad = null;
      throw e;
    });
  }
  return sdkLoad;
}
async function initSDK() {
  status("正在打开钱包…");
  const [module, catalog] = await prepareSDK();
  if (!info) {
    const go = new Go();
    const instance = await WebAssembly.instantiate(module, go.importObject);
    go.run(instance).catch(error);
    info = await sdk("info");
  }
  if (info.instance !== saved || String(nets) !== String(info.chains))
    throw Error("演示网络已变化，已停止签名");
  // Do not follow catalog entries before the wallet checks its pinned hash.
  await sdk("file", { file: "parameters.json" }, new Uint8Array(catalog));
  keys = JSON.parse(new TextDecoder().decode(catalog)).Keys;
  const ids = [...new Set(keys.map((k) => k.Verifier))];
  await readBatch(ids, async (id) => {
    const name = id + ".vk";
    const raw = await (await get("/demo/verify/" + name)).arrayBuffer();
    await sdk("file", { file: name }, new Uint8Array(raw));
  });
}
async function material(rel) {
  const k = keys.find((k) => k.Relation === rel);
  if (!k?.WebKey || !k.WebBytes || k.WebBytes > 67108864)
    throw Error("暂时无法准备交易，请稍后再试");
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
    status("首次使用 C 模式，正在准备，请稍候…");
    raw = await read(await get(url));
    if (!raw) throw Error("下载的文件校验失败，请重试");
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
  const [key] = await Promise.all([
    crypto.subtle.deriveKey(
      { name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    ),
    wasm,
  ]);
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
  status("两个钱包已解锁。");
  $("lock").hidden = false;
  activityKey = vault + ".receipts";
  history = JSON.parse(localStorage.getItem(activityKey) || "[]");
  ticker = localStorage.getItem(vault + ".ticker") || "demot";
  render();
  $("activity").textContent = "正在读取钱包活动…";
  refresh();
}
function heading() {
  $("title").textContent = exploring
    ? "XAP 区块浏览器"
    : pair
      ? "双钱包体验室"
      : "XAP 跨链资产协议";
}
function steps() {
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
}
function render() {
  heading();
  steps();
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
        '</span></div><div class="cols"><span>网络</span><span>T 公开</span><span>C 隐藏</span></div>' +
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
        '<div class="fees">手续费余额<br><b>' +
        lines.map((r, j) => networks[j] + " " + esc(r[2])).join(" · ") +
        "</b></div></article>"
      );
    })
    .join("");
  $("water").hidden = !grants.length;
  if (grants.length)
    $("water").innerHTML =
      "<h2>领水进度</h2>" +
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
                  esc(grantNames[k] || k) +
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
      "<h2>" +
      (exists ? "解锁体验钱包" : "创建两个演示钱包") +
      '</h2><p>用同一个口令解锁钱包 A 和 B，试试互相转账。钱包只保存在当前浏览器，忘记口令或清除网站数据后无法恢复。</p><form id="unlock"><label for="pass">演示口令</label><input type="password" id="pass" minlength="8" autocomplete="' +
      (exists ? "current" : "new") +
      '-password" placeholder="至少 8 位，请勿使用真实钱包口令" required><button class="primary" id="open">' +
      (exists ? "解锁两个钱包" : "创建钱包 A 和 B") +
      '</button></form><div class="hint">无需创建钱包，也可以在区块浏览器里查看交易。</div>';
    $("pass").onfocus = () => prepareSDK().catch(error);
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
      opts(["T · 公开金额", "C · 隐藏金额"], mode === "T" ? 0 : 1) +
      "</select></div></div><p>在比特币上部署后，任何人都能铸造。每次 1,000，总量上限 1,000,000。</p>";
  } else {
    inside =
      '<div class="aside">' +
      sample +
      '</div><div class="lookup"><input id="ticker" aria-label="资产简称" value="' +
      esc(tickerDraft ?? ticker) +
      '">' +
      button("asset", "选择", "outline") +
      "</div>";
    inside += '<div class="hint" id="terms"></div>';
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
    else inside += "<p>每次铸造一批到所选钱包。等待确认后即可转账。</p>";
  }
  $("action").innerHTML =
    '<div id="faucet"><h2>领取测试资金</h2><p>每个钱包可领取 10 万聪、0.02 ETH 和支付三条链手续费的测试资金。</p>' +
    button("claim", "为 A 和 B 一起领水", "primary") +
    "</div>" +
    '<div class="tabs">' +
    tabs +
    "</div>" +
    inside +
    button("preview", "预览" + actions[tab], "primary") +
    '<div id="payHint" class="hint"></div>';
  updateForm();
  if ($("ticker"))
    $("ticker").oninput = (e) => {
      choice?.abort();
      tickerDraft = e.target.value;
      updateForm();
    };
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
        if (key === "src" || key === "dst") updateForm();
      };
  if ($("draft")) {
    $("draft").oninput = (e) => (draft = e.target.value);
    $("mode").onchange = (e) => (mode = +e.target.value ? "C" : "T");
  }
}

function updateForm() {
  if (!pair) return;
  const paid = funded();
  $("faucet").hidden = paid;
  const details = asset ?? quote;
  if ($("terms")) {
    $("terms").textContent = choice
      ? "正在查询资产…"
      : details
        ? details.Mode +
          " · 每批 " +
          details.Batch +
          " · 已发行 " +
          details.Issued +
          " / " +
          details.Supply
        : "";
    for (const b of $("action").querySelectorAll(".aside .chip"))
      b.setAttribute("aria-pressed", String(b.dataset.do === ticker));
  }
  const review = $("action").querySelector('[data-do="preview"]');
  review.disabled =
    !paid ||
    (tab !== "deploy" && (!asset || !!choice || $("ticker").value !== ticker));
  $("payHint").textContent = !paid
    ? "测试资金到账后即可预览。"
    : tab !== "deploy" && $("ticker").value !== ticker
      ? "请先选择输入的资产。"
      : tab !== "deploy" && !asset
        ? "正在核对资产，请稍候。"
        : tab === "send" && src !== dst
          ? "跨链到账需要一些时间。扣款后可以关闭页面。"
          : "请核对交易信息后再签名。";
}

// A displayed balance belongs to one unlocked pair and one complete view.
// Only reuse it for rendering. Preview and confirmation always call the SDK.
const displayed = new Map();
let displayedAt = "",
  displayEpoch = "",
  revision = 0,
  activityRead = null,
  activityAt = "";
// The demo status has block hashes but no restart/replay token. Use the
// same one-block live view as the SDK before reusing a displayed snapshot.
async function replayEpoch(point, signal) {
  const chain = nets[0],
    height = point.height;
  const page = await json(
    "/v1/xap/fees/query",
    { scope: "live", chain, from: height, to: height },
    signal,
  );
  const v = page.view;
  const tip = v?.chains?.find((c) => c.chain === chain)?.live;
  if (
    page.chain !== chain ||
    page.from !== height ||
    page.to !== height ||
    v?.instance !== saved ||
    v.scope !== "live" ||
    !/^[a-f0-9]{64}$/.test(v.replay_epoch) ||
    /^0+$/.test(v.replay_epoch) ||
    tip?.height !== height ||
    tip.hash !== point.hash
  )
    throw Error("视图已变化，等待重新读取");
  return v.replay_epoch;
}
async function stillCurrent(signal) {
  if (!displayEpoch || !displayedAt) return false;
  const expected = displayedAt;
  const [p, epoch] = await Promise.all([
    json("/demo/status", null, signal),
    replayEpoch(JSON.parse(expected).bitcoin, signal),
  ]);
  return (
    p.ready &&
    p.instance === saved &&
    JSON.stringify(p.observed) === expected &&
    displayedAt === expected &&
    epoch === displayEpoch
  );
}
function resetViews() {
  revision++;
  displayEpoch = "";
  activityAt = "";
  lastView = "";
  displayed.clear();
}
function walletProgress(message) {
  $("walletProgress").textContent = message;
}
function updateWallet() {
  steps();
  wallets();
  updateForm();
}
function syncing(e) {
  return /正在同步|视图已变化|xap_index_(not_ready|view_changed)/.test(
    String(e),
  );
}
function refresh(begin) {
  if (!pair || reading) return reading;
  const rev = revision,
    selected = ticker;
  $("reload").disabled = true;
  walletProgress("正在刷新余额…");
  reading = readWallet(begin, rev)
    .catch((e) => {
      if (rev !== revision) return;
      if (syncing(e)) {
        resetViews();
        walletProgress("等待网络同步，稍后自动更新。");
      } else walletProgress("刷新失败，请重试。" + String(e.message || e));
    })
    .finally(() => {
      reading = null;
      $("reload").disabled = false;
      if (
        rev !== revision &&
        !lastView &&
        !pending &&
        !busy &&
        ticker !== selected
      )
        refresh();
    });
  return reading;
}
async function readWallet(begin, rev) {
  const opened = pair,
    selected = ticker;
  const current = () => pair === opened && rev === revision;
  if (
    !begin &&
    lastView &&
    activityAt === lastView &&
    asset &&
    funded() &&
    balances.length === 2 &&
    (await stillCurrent())
  ) {
    if (current()) walletProgress("余额已是最新。");
    return;
  }
  begin ??= await json("/demo/status");
  if (!current()) return;
  if (begin.instance !== saved) throw Error("演示网络已变化，请锁定钱包");
  if (!begin.ready) {
    lastView = "";
    walletProgress("等待网络同步，稍后自动更新。");
    return;
  }
  const view = JSON.stringify(begin.observed);
  if (displayedAt !== view) {
    displayed.clear();
    displayEpoch = "";
    displayedAt = view;
  }
  const [water, initialEpoch] = await Promise.all([
    Promise.all(opened.map((p) => explorer({ address: p.btc }))),
    funded() ? replayEpoch(begin.observed.bitcoin) : null,
  ]);
  if (!current()) return;
  const wasFunded = funded();
  grants = water;
  if (!funded()) {
    const parts = water.flatMap((g) => Object.values(g));
    const done = parts.filter((p) => p.status === "settled").length;
    const waiting = parts.every((p) => p.status === "waiting");
    walletProgress(
      waiting ? "" : "测试资金已到账 " + done + " / " + parts.length,
    );
    $("activity").textContent = waiting
      ? "领水后可查看收付记录"
      : "等待测试资金到账…";
    lastView = waiting ? view : "";
    if (wasFunded) {
      balances = [];
      asset = null;
      displayed.clear();
    }
    updateWallet();
    return;
  }
  const epoch = initialEpoch ?? (await replayEpoch(begin.observed.bitcoin));
  if (!current()) return;
  if (displayEpoch !== epoch) {
    displayEpoch = "";
    displayed.clear();
  }
  const recent = history[0];
  if (!asset && recent?.kind === "deploy" && recent.ticker === selected) {
    const v = await explorer({ q: recent.id });
    if (!current()) return;
    const row = v.rows.find((r) => r.Tx === recent.id);
    if (!row || row.Failure) {
      if (row?.Failure) throw Error("部署失败，请查看交易详情并重新选择资产");
      walletProgress("正在等待部署确认…");
      return;
    }
  }
  // Read activity alongside the balances; the slower one must not delay the other.
  activityRead?.abort();
  const signals = new AbortController();
  activityRead = signals;
  activityAt = "";
  activities(signals.signal, view).catch((e) => {
    if (!signals.signal.aborted)
      $("activity").textContent = syncing(e)
        ? "记录正在同步，请稍后刷新。"
        : "暂时无法读取记录，请刷新重试。";
  });
  if (!wasFunded) {
    updateWallet();
    status("两个钱包的测试资金已全部到账。");
  }
  walletProgress("正在核对 " + selected + " 的发行信息…");
  const a = await sdk("asset", { ticker: selected });
  if (!current()) return;
  if (!a.ID || a.Ticker !== selected || !["T", "C"].includes(a.Mode))
    throw Error("该资产未部署或不属于 T、C");
  walletProgress("正在核对两个钱包的三链余额，可继续浏览。");
  const data = await sdk("balance", { ticker: a.Mode === "C" ? selected : "" });
  if (!current()) return;
  const [end, finalEpoch] = await Promise.all([
    json("/demo/status"),
    replayEpoch(begin.observed.bitcoin),
  ]);
  if (!current()) return;
  if (
    epoch !== finalEpoch ||
    end.instance !== saved ||
    !end.ready ||
    view !== JSON.stringify(end.observed)
  )
    throw Error("视图已变化，等待重新读取");
  asset = a;
  quote = null;
  balances = data;
  displayEpoch = epoch;
  lastView = view;
  if (displayedAt === view && ["demot", "democ"].includes(selected))
    displayed.set(selected, { asset, balances });
  walletProgress("");
  updateWallet();
}
async function activities(signal, view) {
  const rows = new Map();
  const read = async (q) => {
    const page = await explorer({ q }, signal);
    if (JSON.stringify(page.heads) !== view) throw Error("视图已变化");
    return page.rows;
  };
  const recent = history.slice(0, 12);
  const pages = await readBatch(
    pair.flatMap((p) => [p.btc, p.eth]),
    read,
  );
  for (const page of pages) for (const r of page) rows.set(r.Tx, r);
  const missing = recent.filter((h) => !rows.has(h.id));
  const found = await readBatch(missing, (h) => read(h.id));
  if (signal.aborted) return;
  missing.forEach((h, i) => {
    rows.set(
      h.id,
      found[i].find((x) => x.Tx === h.id) ?? {
        Tx: h.id,
        Kind: h.kind === "send" ? "transfer" : h.kind,
        Chain: h.chain,
        Ticker: h.ticker,
        Mode: h.mode,
        status: "pending",
      },
    );
  });
  const order = new Map(history.map((h, i) => [h.id, i]));
  const list = [...rows.values()].sort(
    (a, b) => (order.get(a.Tx) ?? 999) - (order.get(b.Tx) ?? 999),
  );
  $("activity").className = list.length ? "" : "zero";
  $("activity").innerHTML = records(list.slice(0, 14));
  activityAt = view;
}
async function preview() {
  if (!funded()) throw Error("请先领水，等待两个钱包的手续费到账");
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
    status("正在准备交易…");
    p = await sdk("preview", { ...q, relation: p.relation });
  }
  if (p.relation || !p.version) throw Error("交易尚未就绪，请稍后再试");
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
        ? "这笔转账的金额不公开，资产名称和双方地址仍然可见。"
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
  status("正在提交交易…");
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
  resetViews();
  activityRead?.abort();
  if (v.state !== "submitted") {
    status("提交结果待核实 " + short(id) + "，请先查询，不要重复提交。", true);
    return;
  }
  status("已提交 " + short(id) + "，等待收录。");
  if (p.d.Action === "deploy") {
    ticker = p.d.Ticker;
    localStorage.setItem(vault + ".ticker", ticker);
    tab = "mint";
    draft = "x" + hex(bytes(4));
    asset = quote = null;
    tickerDraft = null;
    balances = [];
    render();
  }
}
const txNames = (r) => (r.Mode || "") + " · " + display(r.Ticker || "—");
function records(rows) {
  if (!rows.length) return '<div class="zero">未找到相关记录</div>';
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
async function inspect(read, key) {
  if (busy || pending) return;
  inspecting?.abort();
  const request = (inspecting = new AbortController());
  modal("正在查询…", "");
  try {
    await read(key, request.signal);
  } catch (e) {
    if (!request.signal.aborted) modal("查询未完成", esc(e.message || e));
  } finally {
    if (inspecting === request) inspecting = null;
  }
}
async function detail(id, signal) {
  const v = await explorer({ q: id }, signal);
  if (signal.aborted) return;
  const r = v.rows.find((x) => x.Tx === id);
  if (!r)
    return modal("等待收录", "请稍后查询，勿重复签名。" + row("交易 ID", id));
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
  s += row("交易 ID", r.Tx);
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
async function block(code, signal) {
  const [chain, block] = code.split("/");
  const b = await explorer({ chain, block }, signal);
  if (signal.aborted) return;
  modal(
    nameOf(+chain) + " #" + block,
    '<div class="details">' +
      row("块哈希", b.hash) +
      row("父块", b.parent) +
      "</div><h3>XAP 活动</h3>" +
      records(b.rows),
  );
}
async function terms(t, signal) {
  const a = await explorer({ ticker: t }, signal);
  if (signal.aborted) return;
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
let searchKey = "";
async function find(delta = 0) {
  listing?.abort();
  const q = $("lookup").value.trim(),
    chain = nets?.[+$("net").value - 1] || 0;
  const key = JSON.stringify([q, chain]);
  if (chain && /^\d+$/.test(q)) {
    $("queryState").textContent = "";
    return inspect(block, chain + "/" + q);
  }
  const more = delta && searchKey === key;
  const start = more ? offset + delta : 0;
  const request = (listing = new AbortController());
  $("queryState").textContent = "正在查询…";
  $("pages").inert = true;
  if (key !== searchKey) {
    $("results").replaceChildren();
    $("pages").replaceChildren();
  }
  try {
    const p = await explorer(
      { q, chain, start, ...(more ? { pin: stamp } : {}) },
      request.signal,
    );
    if (request.signal.aborted) return;
    offset = start;
    stamp = p.pin;
    searchKey = key;
    $("results").innerHTML =
      (p.rows.some((r) => r.Ticker === q)
        ? button("terms" + q, "查看 " + q + " 的发行条款", "outline")
        : "") + records(p.rows);
    $("pages").innerHTML =
      (offset ? button("prev", "上一页") : "<span></span>") +
      "<span>共 " +
      p.total +
      " 条</span>" +
      (p.total > offset + 36 ? button("next", "下一页") : "<span></span>");
    $("queryState").textContent = "";
  } catch (e) {
    if (!request.signal.aborted)
      $("queryState").textContent =
        syncing(e) && more
          ? "记录已更新，请从第一页重新查询。"
          : String(e.message || e);
  } finally {
    if (listing === request) {
      listing = null;
      $("pages").inert = false;
    }
  }
}
function switchView(book) {
  if (exploring === book) return;
  exploring = book;
  $("desk").classList.toggle("active", !book);
  $("book").classList.toggle("active", book);
  $("explorer").hidden = !book;
  $("lab").hidden = book;
  heading();
  if (book) find();
  else listing?.abort();
}
async function choose(t) {
  choice?.abort();
  const request = (choice = new AbortController());
  updateForm();
  try {
    if (!/^[a-z0-9]{1,16}$/.test(t) || t === "gas")
      throw Error("请使用演示资产简称");
    let cached = displayed.get(t);
    if (
      cached &&
      t !== ticker &&
      (!(await stillCurrent(request.signal)) || displayed.get(t) !== cached)
    ) {
      if (request.signal.aborted) return;
      displayed.clear();
      cached = null;
    }
    // Public terms are for display while the wallet is being funded.
    // Only the SDK's verified result can enable payment.
    const a =
      cached?.asset ||
      (t === ticker && (asset || quote)) ||
      (await explorer({ ticker: t }, request.signal));
    if (request.signal.aborted) return;
    if (!a.ID || a.Ticker !== t || !["T", "C"].includes(a.Mode))
      throw Error("资产不存在");
    tickerDraft = null;
    if ($("ticker")) $("ticker").value = t;
    if (t !== ticker || (!asset && !quote)) {
      ticker = t;
      localStorage.setItem(vault + ".ticker", ticker);
      quote = a;
      asset = cached?.asset;
      balances = cached?.balances || [];
      wallets();
      if (funded() || reading) {
        revision++;
        lastView = cached ? displayedAt : "";
        if (!cached) refresh();
        else walletProgress("");
      }
    }
  } catch (e) {
    if (!request.signal.aborted) error(e);
  } finally {
    if (choice === request) {
      choice = null;
      updateForm();
    }
  }
}

async function click(op) {
  if (op === "close") return close();
  if (op === "sign") return run(sign);
  if (op.startsWith("tx")) return inspect(detail, op.slice(2));
  if (op.startsWith("block")) return inspect(block, op.slice(5));
  if (op.startsWith("terms")) return inspect(terms, op.slice(5));
  if (op === "next" || op === "prev") return find(op === "next" ? 36 : -36);
  if (busy) return;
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
  if (op === "claim")
    return run(async () => {
      status("正在为两个钱包申请测试资金…");
      try {
        for (const p of pair) await json("/demo/claim", p);
        status("已申请两份测试资金，到账进度会自动更新。");
      } finally {
        resetViews();
        refresh();
      }
    });
  if (op === "convert")
    return status("模式转换开发中。请选择与发行模式相同的收款方式。");
  if (op === "preview") {
    choice?.abort();
    return run(preview);
  }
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
  if (b) click(b.dataset.do).catch(error);
});
$("modal").oncancel = () => close();
$("desk").onclick = () => switchView(false);
$("book").onclick = () => switchView(true);
$("latest").onclick = () => find();
$("search").onsubmit = (e) => {
  e.preventDefault();
  find();
};
$("reload").onclick = () => {
  if (pair && !busy) refresh();
};
$("lock").onclick = () =>
  run(async () => {
    await sdk("close");
    location.reload();
  });
async function tick() {
  try {
    const p = await json("/demo/status");
    if (saved && saved !== p.instance)
      throw Error("演示网络已变化，请锁定钱包");
    if (!saved) {
      saved = p.instance;
      vault = "sat20.xap.regtest." + saved;
      nets = p.chains;
      $("net").innerHTML = opts(["全部网络", ...networks], 0);
      render();
    }
    const h = p.observed;
    if (!p.ready || JSON.stringify(h) !== displayedAt) {
      displayed.clear();
      displayEpoch = "";
    }
    $("health").textContent = p.ready
      ? "三个网络已连接"
      : p.state === "starting"
        ? "正在准备测试资金"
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
      refresh(p);
    }
  } catch (e) {
    displayed.clear();
    displayEpoch = "";
    $("health").textContent = "等待连接";
    $("health").classList.add("off");
    if (!saved) error(e);
  } finally {
    setTimeout(tick, 3000);
  }
}
tick();
