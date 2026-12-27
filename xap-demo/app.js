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
  submitted: "已提交",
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
const assetLabel = ({ Ticker, Mode }) =>
  display(Ticker || "—") + (Mode ? " (" + Mode + ")" : "");
const actionLabel = (r, converted = false) =>
  (converted ? "本链资产转换" : actions[r.Kind] || r.Kind) +
  " " +
  assetLabel(r);
const feeAsset = assetLabel({ Ticker: "gas", Mode: "T" });
const walletLabel = (slot, net) =>
  names[slot] + " (" + nameOf(net) + (net === nets[1] ? "" : " 网络") + ")";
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
  funding = false,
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

function error(e) {
  status(
    e?.name === "OperationError"
      ? "口令不正确，无法打开演示钱包"
      : String(e?.message || e),
    true,
  );
}
// A fast operation never shows the floating notice. Work that can occupy
// the browser thread gets a painted frame before calling into WASM.
const tasks = new Set();
function drawWork() {
  const live = [...tasks].filter(
    (t) => t.show && (t.book == null || t.book === exploring),
  );
  const current = live.findLast((t) => t.primary) || live.at(-1);
  $("working").hidden = !current;
  const text = current?.text || "";
  if ($("working").textContent !== text) $("working").textContent = text;
}
function work(text, book = false, primary = false) {
  const item = { text, book, primary, show: false };
  tasks.add(item);
  const timer = setTimeout(() => {
    item.show = true;
    drawWork();
  }, 3000);
  return {
    set(text) {
      item.text = text;
      if (item.show) drawWork();
    },
    async paint(text) {
      clearTimeout(timer);
      item.text = text;
      item.show = true;
      drawWork();
      if (!document.hidden)
        await new Promise((resolve) =>
          requestAnimationFrame(() => setTimeout(resolve, 0)),
        );
    },
    end() {
      clearTimeout(timer);
      tasks.delete(item);
      drawWork();
    },
  };
}
let waterWork, receiptWork;
function showFunding() {
  if (
    !funding ||
    grants.some((g) =>
      Object.values(g).some((p) => ["failed", "uncertain"].includes(p.status)),
    )
  ) {
    waterWork?.end();
    waterWork = null;
    return;
  }
  const text = $("walletProgress").textContent || "正在发放测试资金…";
  waterWork ??= work(text);
  waterWork.set(text);
}
async function run(fn, title) {
  if (busy) return;
  busy = true;
  const task = work(
    title ||
      (fn === openWallet
        ? "正在加载钱包…"
        : fn === sign
          ? "正在签名并提交交易…"
          : "正在准备交易预览…"),
    null,
    true,
  );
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
    await fn(task);
  } catch (e) {
    error(e);
  } finally {
    task.end();
    busy = false;
    if (button) button.textContent = label;
    $("lock").disabled = false;
    $("action").inert = false;
    $("action").removeAttribute("aria-busy");
  }
}
function modal(title, body, wide = false) {
  $("modal").classList.toggle("wide", wide);
  $("modal").scrollTop = 0;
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
// Only the public executable is cached, in one replaceable slot. The
// current release page pins the decoded bytes, independent of cache metadata.
async function walletModule() {
  const pin = document.querySelector('meta[name="xap-wallet-sha256"]').content;
  if (!/^[0-9a-f]{64}$/.test(pin))
    throw Error("请刷新页面，加载当前版本的钱包");
  const path = "/demo.wasm";
  const cache =
    window.CompressionStream && window.DecompressionStream
      ? await window.caches?.open("xap-demo-runtime").catch(() => null)
      : null;
  const previous = await cache?.match(path).catch(() => null);
  if (previous?.headers.get("X-Release") === pin) {
    let raw;
    try {
      raw = await new Response(
        previous.body.pipeThrough(new DecompressionStream("gzip")),
      ).arrayBuffer();
    } catch {
      // A truncated local copy cannot be used. Download this release again.
    }
    if (raw && (await hash(raw)) === pin) return WebAssembly.compile(raw);
  }
  const res = await get(path);
  const [module, raw] = await Promise.all([
    WebAssembly.compileStreaming(res.clone()),
    res.arrayBuffer(),
  ]);
  if ((await hash(raw)) !== pin)
    throw Error("钱包版本已更新，请刷新页面后再试");
  if (cache) {
    const compressed = new Response(raw).body.pipeThrough(
      new CompressionStream("gzip"),
    );
    cache
      .put(path, new Response(compressed, { headers: { "X-Release": pin } }))
      .catch(() => {});
  }
  return module;
}

function prepareSDK() {
  if (!sdkLoad) {
    sdkLoad = Promise.all([walletModule(), json("/demo/verify/bundle")]).catch(
      (e) => {
        sdkLoad = null;
        throw e;
      },
    );
  }
  return sdkLoad;
}
async function initSDK() {
  const [module, bundle] = await prepareSDK();
  const decode = (data) => Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const catalog = decode(bundle.catalog);
  if (!info) {
    const go = new Go();
    const instance = await WebAssembly.instantiate(module, go.importObject);
    go.run(instance).catch(error);
    info = await sdk("info");
  }
  if (info.instance !== saved || String(nets) !== String(info.chains))
    throw Error("演示网络已变化，已停止签名");
  // Do not follow catalog entries before the wallet checks its pinned hash.
  await sdk("file", { file: "parameters.json" }, catalog);
  keys = JSON.parse(new TextDecoder().decode(catalog)).Keys;
  const ids = [...new Set(keys.map((k) => k.Verifier))];
  for (const id of ids) {
    await sdk("file", { file: id + ".vk" }, decode(bundle.files[id]));
  }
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
async function openWallet(task) {
  const pw = $("pass").value;
  if (pw.length < 8) throw Error("请设置至少 8 位的本地口令");
  $("pass").value = "";
  status("正在打开钱包…");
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
  task.set(existing ? "正在解锁两个钱包…" : "正在创建两个钱包…");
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
            "<p><strong>钱包 " +
            names[i] +
            "</strong><br>" +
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
    $("pass").onfocus = () => {
      if (sdkLoad) return;
      const task = work("正在加载钱包…");
      prepareSDK().catch(error).finally(task.end);
    };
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
    button("demot", assetLabel({ Ticker: "demot", Mode: "T" }), "chip") +
    " " +
    button("democ", assetLabel({ Ticker: "democ", Mode: "C" }), "chip");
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
      opts(["T (公开金额)", "C (隐藏金额)"], mode === "T" ? 0 : 1) +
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
        '<div class="formgrid"><div><label for="src">来源链</label><select id="src">' +
        opts(networks, src) +
        '</select></div><div><label for="dst">目的链</label><select id="dst">' +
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
  const claim = $("faucet").querySelector('[data-do="claim"]');
  claim.disabled =
    funding &&
    !grants.some((g) => Object.values(g).some((p) => p.status === "failed"));
  claim.textContent = claim.disabled
    ? "正在发放测试资金…"
    : "为 A 和 B 一起领水";
  const details = asset ?? quote;
  if ($("terms")) {
    $("terms").textContent = choice
      ? "正在查询资产…"
      : details
        ? assetLabel(details) +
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
  activityAt = "";
// The status and single-block query travel together. Verify the actual
// instance, block and replay epoch before reusing any display data.
function replayEpoch(point, page) {
  const chain = nets[0],
    height = point.height;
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
  const p = await json("/demo/status?view=1", null, signal);
  return (
    p.ready &&
    p.instance === saved &&
    JSON.stringify(p.observed) === expected &&
    displayedAt === expected &&
    replayEpoch(p.observed.bitcoin, p.fees) === displayEpoch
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
  showFunding();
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
  if (!funding) walletProgress("正在刷新余额…");
  const task = work(funding ? "正在查询领水进度…" : "正在刷新钱包余额…");
  reading = readWallet(begin, rev, task)
    .catch((e) => {
      if (rev !== revision) return;
      if (syncing(e)) {
        resetViews();
        walletProgress("等待网络同步，稍后自动更新。");
      } else walletProgress("刷新失败，请重试。" + String(e.message || e));
    })
    .finally(() => {
      task.end();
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
async function readWallet(begin, rev, task) {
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
  const recent = history[0];
  const deploy =
    !asset && recent?.kind === "deploy" && recent.ticker === selected
      ? recent.id
      : undefined;
  const page = await json("/demo/explore", {
    wallets: opened,
    ticker: selected,
    recent: history.slice(0, 12).map((h) => h.id),
    deploy,
  });
  if (!current()) return;
  if (page.instance !== saved) throw Error("演示网络已变化，请锁定钱包");
  showNetwork(page);
  if (!page.ready) {
    lastView = "";
    if (!funded() && page.funding && page.water) {
      funding = true;
      grants = page.water;
      const parts = grants.flatMap((g) => Object.values(g));
      const sent = parts.filter((p) => p.tx).length;
      walletProgress(
        "已提交 " + sent + " / " + parts.length + " 项，等待网络确认。",
      );
      updateWallet();
    } else
      walletProgress(
        page.confirmed
          ? "正在同步，可继续查看已确认的区块和交易。余额稍后自动更新。"
          : "等待网络同步，稍后自动更新。",
      );
    return;
  }
  const view = JSON.stringify(page.observed);
  if (displayedAt !== view) {
    displayed.clear();
    displayEpoch = "";
    displayedAt = view;
  }
  const water = page.water;
  const wasFunded = funded();
  grants = water;
  funding = page.funding && !funded();
  if (!funded()) {
    const parts = water.flatMap((g) => Object.values(g));
    const done = parts.filter((p) => p.status === "settled").length;
    const waiting = parts.every((p) => p.status === "waiting");
    walletProgress(
      waiting
        ? funding
          ? "正在准备测试资金…"
          : ""
        : "测试资金已到账 " + done + " / " + parts.length,
    );
    $("activity").textContent = waiting
      ? "领水后可查看收付记录"
      : "等待测试资金到账…";
    lastView = waiting && !funding ? view : "";
    if (wasFunded) {
      balances = [];
      asset = null;
      displayed.clear();
    }
    updateWallet();
    return;
  }
  const epoch = replayEpoch(page.observed.bitcoin, page.fees);
  if (displayEpoch !== epoch) {
    displayEpoch = "";
    displayed.clear();
  }
  activities(page.rows, view);
  if (deploy) {
    const row = page.rows.find((r) => r.Tx === deploy);
    if (!row || row.Failure) {
      if (row?.Failure) {
        if (receiptWork?.id === deploy) {
          receiptWork.task.end();
          receiptWork = null;
        }
        throw Error("部署失败，请查看交易详情并重新选择资产");
      }
      walletProgress("正在等待部署确认…");
      return;
    }
  }
  if (!wasFunded) {
    updateWallet();
    status("两个钱包的测试资金已全部到账。");
  }
  walletProgress("正在核对两个钱包的三链余额，可继续浏览。");
  await task.paint("正在核对 " + selected + " 的三链余额…");
  if (!current()) return;
  const { asset: a, balances: data } = await sdk("snapshot", {
    ticker: selected,
    pages: page.pages,
  });
  if (!current()) return;
  task.set("正在确认余额是否最新…");
  const end = await json("/demo/status?view=1");
  if (!current()) return;
  if (
    !end.ready ||
    end.instance !== saved ||
    view !== JSON.stringify(end.observed) ||
    epoch !== replayEpoch(end.observed.bitcoin, end.fees)
  )
    throw Error("视图已变化，等待重新读取");
  if (receiptWork) {
    const row = page.rows.find((r) => r.Tx === receiptWork.id);
    if (row && ["settled", "failed"].includes(row.status)) {
      receiptWork.task.end();
      if ($("message").textContent.includes(short(receiptWork.id)))
        status(
          short(receiptWork.id) + " · " + labels[row.status],
          row.status === "failed",
        );
      receiptWork = null;
    } else if (row)
      receiptWork.task.set(
        (actions[row.Kind] || "交易") + " · " + labels[row.status] + "…",
      );
  }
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
function activities(items, view) {
  const rows = new Map(items.map((r) => [r.Tx, r]));
  for (const h of history.slice(0, 12)) {
    if (!rows.has(h.id))
      rows.set(h.id, {
        Tx: h.id,
        Kind: h.kind === "send" ? "transfer" : h.kind,
        Chain: h.chain,
        Ticker: h.ticker,
        Mode: h.mode,
        status: "pending",
      });
  }
  const order = new Map(history.map((h, i) => [h.id, i]));
  const list = [...rows.values()].sort(
    (a, b) => (order.get(a.Tx) ?? 999) - (order.get(b.Tx) ?? 999),
  );
  $("activity").className = list.length ? "" : "zero";
  $("activity").innerHTML = records(list.slice(0, 14));
  activityAt = view;
}
async function preview(task) {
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
  if (d.Mode === "C")
    await task.paint("正在核对 " + actions[d.Action] + "信息和费用…");
  let p = await sdk("preview", q);
  if (p.relation) {
    task.set("正在加载 C 模式证明材料…");
    await material(p.relation);
    await task.paint("正在准备 C 模式" + actions[d.Action] + "预览…");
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
      row("签名钱包", walletLabel(q.slot, d.Source)) +
      row("资产", assetLabel(d)) +
      (d.Action === "deploy"
        ? row("发行上限", d.Supply) + row("每批", d.Amount)
        : row("数量", d.Amount) +
          row("收款钱包", walletLabel(to, d.Destination)) +
          row(
            "收款地址",
            pair[to][d.Destination === nets[2] ? "eth" : "btc"],
          )) +
      row("协议费", (v.gasFee || "0") + " " + feeAsset) +
      (v.satFee
        ? row(
            p.feeLimit ? "网络费上限" : "网络费",
            v.satFee + " sat" + (p.btcRate ? "（" + p.btcRate + " sat/vB）" : ""),
          )
        : "") +
      (v.recipientSat ? row("收款输出", v.recipientSat + " sat") : "") +
      (v.maxFee ? row("最高 ETH 费", v.maxFee) : "") +
      '</div><p class="hint">' +
      (p.feeLimit ? "按签名后的实际大小计费，差额退回钱包。" : "") +
      (d.Action === "send" && d.Mode === "C"
        ? "这笔转账的金额不公开，资产名称和双方地址仍然可见。"
        : "本次条款或金额公开可查。") +
      "</p>" +
      button("sign", "确认签名并提交", "primary"),
  );
}
async function sign(task) {
  const p = pending;
  if (!p) return;
  pending = null;
  close();
  status("正在提交交易…");
  await task.paint(
    p.d.Mode === "C" ? "正在生成证明、签名并提交…" : "正在签名并提交交易…",
  );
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
  if (v.state !== "submitted") {
    status("提交结果待核实 " + short(id) + "，请先查询，不要重复提交。", true);
    return;
  }
  status(
    "已提交 " +
      short(id) +
      (v.satFee ? "，网络费 " + v.satFee + " sat" : "") +
      "，等待收录。",
  );
  receiptWork?.task.end();
  receiptWork = { id, task: work(actions[p.d.Action] + "已提交，等待收录…") };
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
function records(rows) {
  if (!rows.length) return '<div class="zero">未找到相关记录</div>';
  return rows
    .map(
      (r) =>
        '<button class="rec" data-do="tx' +
        esc(txKey(r.Tx, r.Chain, r.Height, r.Block)) +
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
        esc(assetLabel(r)) +
        '<small class="concealed">' +
        (r.Mode === "C" && r.Kind === "transfer"
          ? "金额隐藏"
          : r.Credits?.length
            ? r.Credits.length + " 笔收款"
            : esc(r.Value)) +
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
  modal("正在查询…", '<div class="checking" role="status">正在读取详情…</div>');
  try {
    await read(key, request.signal);
  } catch (e) {
    if (!request.signal.aborted) modal("查询未完成", esc(e.message || e));
  } finally {
    if (inspecting === request) inspecting = null;
  }
}
const txKey = (id, net, at, hash) =>
  [net || "", at ?? "", hash || "", id].join("/");
const when = (t) =>
  new Date(1000 * t).toLocaleString("zh-CN", { hour12: false });
const metric = (label, value) =>
  "<div><small>" +
  esc(label) +
  "</small><strong>" +
  esc(value) +
  "</strong></div>";
const stats = (...fields) => '<div class="facts">' + fields.join("") + "</div>";
const rawField = (title, value) =>
  value
    ? '<details class="bytes"><summary>' +
      esc(title) +
      "</summary><code>" +
      esc(value) +
      "</code></details>"
    : "";
const addressText = (s) => '<code class="address">' + esc(s) + "</code>";
const txType = (b, i) =>
  b.chain === nets[2] ? "ETH 交易" : i === 0 ? "出块奖励" : "普通交易";
function copyLine(title, value) {
  return (
    '<div class="hashline"><span>' +
    esc(title) +
    "</span>" +
    addressText(value) +
    button("copy", "复制", "copy") +
    "</div>"
  );
}
function panels(left, right, from = "输入", to = "输出") {
  const part = (title, list) =>
    "<div><h4>" +
    esc(title) +
    " <small>" +
    list.length +
    "</small></h4>" +
    (list.join("") || '<p class="muted">无</p>') +
    "</div>";
  return (
    '<div class="movement">' +
    part(from, left) +
    '<span class="direction" aria-hidden="true">→</span>' +
    part(to, right) +
    "</div>"
  );
}
function card(label, amount, address, more = "") {
  return (
    '<div class="leg"><div class="legHead"><span>' +
    esc(label) +
    "</span><b>" +
    esc(amount) +
    "</b></div>" +
    (address ? addressText(address) : "") +
    more +
    "</div>"
  );
}
function scaled(value, precision) {
  const x = String(value).padStart(precision + 1, "0");
  const f = x.slice(-precision).replace(/0+$/, "");
  return x.slice(0, -precision) + (f ? "." + f : "");
}
function qty(a) {
  return (a.Mode === "C" ? "金额隐藏" : a.Value) + " " + assetLabel(a);
}
function outputCard(b, o, i, input) {
  const h = b.host,
    prev = input && o.prev && o.height != null;
  const name =
    input && h.reward
      ? "Coinbase"
      : input && !prev
        ? b.rows[0]?.Kind === "anchor"
          ? "跨链来源"
          : "特殊输入"
        : o.owner ||
          (o.script?.startsWith("6a") ? "OP_RETURN" : o.kind || "脚本");
  let extra = "";
  if (prev)
    extra += button(
      "tx" + txKey(o.prev, b.chain, o.height),
      "↖ " + short(o.prev) + ":" + o.n,
      "reference",
    );
  if (input && b.rows[0]?.Kind === "anchor")
    extra += button(
      "tx" + b.rows[0].Anchor,
      "↖ " + short(b.rows[0].Anchor) + ":" + b.rows[0].Ordinal,
      "reference",
    );
  for (const a of o.assets || [])
    extra += '<span class="tag">' + esc(qty(a)) + "</span>";
  const scripts =
    (prev ? row("前序输出", o.prev + ":" + o.n) : "") +
    (input ? row("序列号", o.sequence) : "") +
    (o.kind ? row("脚本类型", o.kind) : "") +
    (o.script ? row("锁定脚本", o.script) : "") +
    (o.asm ? row("ASM", o.asm) : "") +
    (o.sig ? row(h.reward ? "Coinbase 数据" : "输入脚本", o.sig) : "") +
    (o.witness || []).map((w, j) => row("见证 " + j, w || "空")).join("");
  if (scripts)
    extra +=
      '<details><summary>脚本与数据</summary><div class="details">' +
      scripts +
      "</div></details>";
  return card("#" + i, o.sats != null ? o.sats + " 聪" : "", name, extra);
}
function hostPanel(b) {
  const h = b.host,
    eth = b.chain === nets[2];
  let meta, flow, other;
  if (eth) {
    const amount = scaled(h.value, 18) + " ETH";
    meta = stats(
      metric("执行状态", h.success ? "成功" : "已回退"),
      metric("网络费", scaled(h.fee, 18) + " ETH"),
      metric("Gas 用量 / 上限", h.used + " / " + h.gas),
      metric("交易大小", h.size + " B"),
    );
    flow = panels(
      [card("Nonce " + h.nonce, amount, h.sender)],
      [
        card(
          h.success ? "到账" : "未到账",
          h.success ? amount : "0 ETH",
          h.to || "创建合约",
        ),
      ],
      "发送账户",
      "接收账户",
    );
    other =
      row("交易类型", "Type " + h.type) +
      (h.chainId ? row("链 ID", h.chainId) : "") +
      row("实际 Gas 价格", scaled(h.price, 9) + " Gwei") +
      (h.maxFeePerGas
        ? row("最高 Gas 价格", scaled(h.maxFeePerGas, 9) + " Gwei")
        : "") +
      (h.maxPriorityFeePerGas
        ? row("最高优先费", scaled(h.maxPriorityFeePerGas, 9) + " Gwei")
        : "") +
      row("转账金额", h.value + " Wei") +
      row("调用数据", (h.data.length - 2) / 2 + " B");
  } else {
    const vb = Math.ceil(h.weight / 4);
    meta = stats(
      metric("交易大小", h.size + " B"),
      metric("虚拟大小", vb + " vB"),
      metric("权重", h.weight + " WU"),
      h.fee != null
        ? metric(
            b.chain === nets[1] ? "聪手续费" : "网络费",
            h.fee +
              " 聪" +
              (b.chain === nets[0]
                ? " · " + (Number(h.fee) / vb).toFixed(2) + " 聪/vB"
                : ""),
          )
        : metric(
            "类型",
            h.reward
              ? "出块奖励"
              : b.rows[0]?.Kind === "anchor"
                ? "跨链登记"
                : "特殊输入",
          ),
    );
    flow = panels(
      h.inputs.map((o, i) => outputCard(b, o, i, true)),
      h.outputs.map((o, i) => outputCard(b, o, i, false)),
    );
    other =
      row("版本", h.version) +
      row("锁定时间", h.locktime) +
      row("见证交易 ID", h.wtxid);
  }
  return (
    '<section class="layer host"><h3>宿主交易 <span class="tag">' +
    esc(nameOf(b.chain)) +
    "</span></h3>" +
    meta +
    flow +
    '<details><summary>更多交易字段</summary><div class="details">' +
    other +
    "</div></details>" +
    (eth ? rawField("调用数据", h.data) : "") +
    rawField("原始交易 · " + h.size + " B", h.raw) +
    "</section>"
  );
}
function routeDetail(r, heads) {
  let s = "";
  if (r.XAP) s += row("XAP 来源", r.XAP + ":" + r.Ordinal);
  if (r.Anchor)
    s += detailLink(
      r.Kind === "anchor" ? "源交易" : "登记交易",
      r.Anchor,
      "tx" + r.Anchor,
    );
  if (r.Target && r.Target !== r.Chain && r.Kind !== "anchor") {
    const blocks = (n) =>
      heads[["bitcoin", "native", "ethereum"][nets.indexOf(n)]].height;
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
          : left
            ? row("目标生效块", "#" + r.At)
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
  return s;
}
function virtualPanel(b) {
  const r = b.rows[0],
    h = b.host;
  if (!r) return "";
  const left = [],
    right = [];
  const leg = (side, a, label, owner = a.Owner) =>
    side.push(card(label, qty(a), owner));
  const fee = h.assetFee || r.Fee;
  let meta = "";
  if (r.Kind === "anchor") {
    leg(left, r, "来源 " + nameOf(r.SourceChain) + " #" + r.Ordinal, r.From);
    leg(right, r, "登记至 " + nameOf(r.Target || b.chain), r.To);
  } else if (b.chain === nets[1]) {
    for (const [ticker, value] of Object.entries(h.converted || {})) {
      const wrap = !value.startsWith("-");
      const original = ticker === "gas" ? "聪" : ticker;
      (wrap ? left : right).push(
        card(
          wrap ? "转入 XAP · enUTXO" : "转回 enUTXO",
          value.replace(/^-/, "") + " " + original,
          "聪网本链转换",
        ),
      );
    }
    for (const o of h.inputs)
      for (const a of o.assets || [])
        if (a.Mode !== "enUTXO")
          leg(left, a, "前序 " + short(o.prev) + ":" + o.n, o.owner);
    for (const o of h.outputs)
      for (const a of o.assets || [])
        if (a.Mode !== "enUTXO") {
          const foreign = o.n === 0 && r.Target && r.Target !== b.chain;
          leg(
            right,
            a,
            nameOf(foreign ? r.Target : b.chain) + " #" + o.n,
            foreign ? r.To : o.owner,
          );
        }
  } else {
    const ledger = b.ledger;
    for (const a of ledger?.Inputs || []) if (!a.Fee) leg(left, a, "账户扣款");
    if (!r.Failure && r.Kind === "mint")
      left.push(card("发行额度", r.Value + " " + assetLabel(r), "本次铸造"));
    for (const a of ledger?.Inputs || []) if (a.Fee) leg(left, a, "协议费扣款");
    for (const a of ledger?.Outputs || [])
      leg(right, a, r.Kind === "mint" ? "铸造收款" : "账户收款");
    for (const x of b.rows)
      if (x.XAP && x.Target && x.Target !== b.chain)
        leg(right, x, "跨出至 " + nameOf(x.Target) + " #" + x.Ordinal, x.To);
    if (!r.Failure && r.Kind === "deploy")
      meta += row("部署人", r.From) + row("发行资产", assetLabel(r));
    if (!r.Failure && r.Kind === "mint")
      meta +=
        row("公开批额", r.Value + " " + assetLabel(r)) +
        row("最早消费区块", "#" + (r.Height + 6));
  }
  if (fee && fee !== "0")
    right.push(
      card("协议费", fee + " " + feeAsset, b.chain === nets[1] ? "出块方" : ""),
    );
  if (r.Failure) meta += row("失败原因", r.Failure);
  if (r.Ticker && r.Ticker !== "gas")
    meta += detailLink("发行条款", assetLabel(r) + " ›", "terms" + r.Ticker);
  for (const x of b.rows) meta += routeDetail(x, b.heads);
  return (
    '<section class="layer virtual"><h3>XAP 虚拟交易 <span class="tag">' +
    esc(actionLabel(r, h.converted)) +
    '</span><span class="small">' +
    esc(labels[r.status] || "已收录") +
    "</span></h3>" +
    panels(left, right, "虚拟输入", "虚拟输出") +
    (meta ? '<div class="details">' + meta + "</div>" : "") +
    "</section>"
  );
}
async function detail(key, signal) {
  const parts = key.split("/");
  const tx = parts.pop(),
    [net, at, hash] = parts;
  const b = await explorer(
    {
      tx,
      ...(net ? { chain: net } : {}),
      ...(at ? { at } : {}),
      ...(hash ? { hash } : {}),
    },
    signal,
  );
  if (signal.aborted) return;
  if (b.pending)
    return modal("等待收录", "请稍后查询，勿重复签名。" + row("交易 ID", tx));
  const top =
    b.heads[["bitcoin", "native", "ethereum"][nets.indexOf(b.chain)]].height;
  modal(
    nameOf(b.chain) + " · 交易详情",
    '<div class="subnav">' +
      button(
        "block" + b.chain + "/" + b.height + "/" + b.hash,
        "‹ 区块 #" + b.height,
        "reference",
      ) +
      "<span>位置 #" +
      b.slot +
      " · " +
      esc(when(b.time)) +
      '</span><span class="tag">' +
      (top - b.height + 1) +
      " 次确认</span></div>" +
      copyLine("交易 ID", b.tx) +
      virtualPanel(b) +
      hostPanel(b),
    true,
  );
}
function blockList(items) {
  return (
    '<div class="blocks"><div class="blockLine lineHead"><span>高度</span><span>出块时间</span><span>区块哈希</span><span>大小</span><span>交易</span><span>XAP</span></div>' +
    items
      .map(
        (b) =>
          '<button class="blockLine" data-do="block' +
          b.chain +
          "/" +
          b.height +
          "/" +
          esc(b.hash) +
          '"><strong>#' +
          b.height +
          "</strong><span>" +
          esc(when(b.time)) +
          "</span><code>" +
          esc(b.hash.slice(0, 12) + "…" + b.hash.slice(-8)) +
          "</code><span>" +
          b.size +
          " B</span><span>" +
          b.count +
          "</span><span>" +
          (b.xap ? '<b class="tag">' + b.xap + "</b>" : "0") +
          " ›</span></button>",
      )
      .join("") +
    "</div>"
  );
}
async function block(code, signal) {
  const [net, block, hash] = code.split("/");
  const b = await explorer(
    { chain: net, block, ...(hash ? { hash } : {}) },
    signal,
  );
  if (signal.aborted) return;
  const tags = new Map(b.rows.map((r) => [r.Tx, r]));
  const go = (n, label, expected = "") =>
    button("block" + net + "/" + n + "/" + expected, label, "reference");
  const list = b.ids
    .map((id, i) => {
      const r = tags.get(id);
      const label = r ? "XAP " + actionLabel(r) : txType(b, i);
      return (
        '<button class="blockTx" data-do="tx' +
        esc(txKey(id, net, b.height, b.hash)) +
        '"><span>#' +
        i +
        "</span>" +
        addressText(id) +
        '<span class="' +
        (r ? "tag" : "small") +
        '">' +
        esc(label) +
        "</span><b>›</b></button>"
      );
    })
    .join("");
  modal(
    nameOf(+net) + " · 区块 #" + b.height,
    '<div class="subnav">' +
      (b.height ? go(b.height - 1, "‹ 上一区块", b.parent) : "<span></span>") +
      "<span>" +
      esc(when(b.time)) +
      "</span>" +
      (b.height < b.top ? go(b.height + 1, "下一区块 ›") : "<span></span>") +
      "</div>" +
      stats(
        metric("交易总数", b.ids.length),
        metric("XAP 交易", tags.size),
        metric("区块大小", b.size + " B"),
        metric("确认数", b.top - b.height + 1),
      ) +
      copyLine("区块哈希", b.hash) +
      '<details><summary>区块字段</summary><div class="details">' +
      (b.height
        ? detailLink(
            "父块",
            b.parent,
            "block" + net + "/" + (b.height - 1) + "/" + b.parent,
          )
        : row("父块", "创世块")) +
      row(b.chain === nets[2] ? "交易树根" : "Merkle 根", b.root) +
      "</div></details>" +
      '<h3 class="txTitle">区块内交易 · ' +
      b.ids.length +
      "</h3>" +
      (list || '<div class="zero">此区块没有交易</div>'),
    true,
  );
}
async function terms(t, signal) {
  const a = await explorer({ ticker: t }, signal);
  if (signal.aborted) return;
  modal(
    "资产条款",
    '<div class="details">' +
      row("资产", assetLabel(a)) +
      row("发行者", a.Issuer) +
      row("每批", a.Batch) +
      row("已发行", a.Issued) +
      row("发行上限", a.Supply) +
      detailLink("部署交易", a.ID, "tx" + a.ID) +
      "</div>",
  );
}
let searchKey = "",
  browsingBlocks = false;
const defaultHint = $("lookup").placeholder;
function browse(mode) {
  if (!nets || browsingBlocks === mode) return;
  browsingBlocks = mode;
  for (const id of ["blocksTab", "assetsTab"]) {
    const selected = (id === "blocksTab") === mode;
    $(id).classList.toggle("active", selected);
    $(id).setAttribute("aria-pressed", String(selected));
  }
  $("net").options[0].disabled = mode;
  $("net").value = mode ? ($("net").value === "0" ? "1" : $("net").value) : "0";
  $("lookup").placeholder = mode
    ? "输入区块高度，留空查看最新区块"
    : defaultHint;
  $("lookup").value = "";
  find();
}
async function find(delta = 0) {
  listing?.abort();
  const q = $("lookup").value.trim(),
    chain = nets?.[+$("net").value - 1] || 0;
  const key = JSON.stringify([browsingBlocks, q, chain]);
  if (browsingBlocks && q && !/^\d+$/.test(q)) {
    $("queryState").textContent = "请输入区块高度。";
    return;
  }
  if (chain && /^\d+$/.test(q)) {
    $("queryState").textContent = "";
    if (heads && Number(q) > heads[nets.indexOf(chain)]) {
      $("queryState").textContent = "当前网络尚未到达该高度。";
      return;
    }
    return inspect(block, chain + "/" + q);
  }
  const more = delta && searchKey === key;
  const start = more ? offset + delta : 0;
  const request = (listing = new AbortController());
  const step = browsingBlocks ? 12 : 36;
  const task = work(
    browsingBlocks ? "正在查询区块…" : "正在查询交易记录…",
    true,
  );
  $("queryState").textContent = "正在查询…";
  $("pages").inert = true;
  if (key !== searchKey) {
    $("results").replaceChildren();
    $("pages").replaceChildren();
  }
  try {
    const p = await explorer(
      {
        ...(browsingBlocks ? { blocks: 1 } : { q }),
        chain,
        start,
        ...(more ? { pin: stamp } : {}),
      },
      request.signal,
    );
    if (request.signal.aborted) return;
    offset = start;
    stamp = p.pin;
    searchKey = key;
    $("results").innerHTML = browsingBlocks
      ? blockList(p.blocks)
      : (p.rows.some((r) => r.Ticker === q)
          ? button("terms" + q, "查看 " + q + " 的发行条款", "outline")
          : "") + records(p.rows);
    $("pages").innerHTML =
      (offset ? button("prev", "上一页") : "<span></span>") +
      "<span>共 " +
      p.total +
      (browsingBlocks ? " 个区块</span>" : " 条</span>") +
      (p.total > offset + step ? button("next", "下一页") : "<span></span>");
    $("queryState").textContent = "";
  } catch (e) {
    if (!request.signal.aborted)
      $("queryState").textContent =
        syncing(e) && more
          ? "记录已更新，请从第一页重新查询。"
          : String(e.message || e);
  } finally {
    task.end();
    if (listing === request) {
      listing = null;
      $("pages").inert = false;
    }
  }
}
function switchView(book) {
  if (exploring === book) return;
  exploring = book;
  drawWork();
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
  const task = work("正在查询资产信息…");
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
    // The sample names are provisioned before the faucet opens. Load
    // their terms with the funded snapshot, with no separate lookup.
    const sample = funded() && (t === "demot" || t === "democ");
    const a =
      cached?.asset ||
      (t === ticker && (asset || quote)) ||
      (sample ? null : await explorer({ ticker: t }, request.signal));
    if (request.signal.aborted) return;
    if (
      (!a && !sample) ||
      (a && (!a.ID || a.Ticker !== t || !["T", "C"].includes(a.Mode)))
    )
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
    task.end();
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
  if (op === "next" || op === "prev") {
    $("lookup").value = JSON.parse(searchKey)[1];
    return find((op === "next" ? 1 : -1) * (browsingBlocks ? 12 : 36));
  }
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
        await Promise.all(
          pair.map((p, i) =>
            json("/demo/claim", { ...p, partner: pair[1 - i].btc }),
          ),
        );
        funding = true;
        status("已申请两份测试资金，到账进度会自动更新。");
      } finally {
        resetViews();
        refresh();
      }
    }, "正在申请两份测试资金…");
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
  if (b?.dataset.do === "copy") {
    const text = b.closest(".hashline").querySelector("code").textContent;
    navigator.clipboard.writeText(text).then(
      () => (b.textContent = "已复制"),
      () => (b.textContent = "请手动复制"),
    );
    return;
  }
  if (b) click(b.dataset.do).catch(error);
});
$("modal").oncancel = () => close();
$("desk").onclick = () => switchView(false);
$("book").onclick = () => switchView(true);
$("assetsTab").onclick = () => browse(false);
$("blocksTab").onclick = () => browse(true);
$("net").onchange = () => {
  if (browsingBlocks) $("lookup").value = "";
  find();
};
$("latest").onclick = () => {
  if (browsingBlocks) $("lookup").value = "";
  find();
};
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
  }, "正在锁定钱包…");
function showNetwork(p) {
  const h = p.ready ? p.observed : p.confirmed;
  if (!p.ready || JSON.stringify(h) !== displayedAt) {
    displayed.clear();
    displayEpoch = "";
  }
  $("health").textContent = p.ready
    ? "三个网络已连接"
    : p.state === "starting"
      ? "正在准备测试资金"
      : h
        ? "同步中，显示已确认区块"
        : "正在同步";
  $("health").classList.toggle("off", !p.ready);
  if (h) {
    heads = [h.bitcoin.height, h.native.height, h.ethereum.height];
    $("tips").innerHTML = heads
      .map((height, i) =>
        button("block" + nets[i] + "/" + height, networks[i] + "  #" + height),
      )
      .join("");
  } else {
    heads = null;
    $("tips").replaceChildren();
  }
}
async function tick() {
  try {
    if (pair && funding && !busy && !reading && !pending) {
      await refresh(true);
      return;
    }
    const p = await json("/demo/status");
    if (saved && saved !== p.instance)
      throw Error("演示网络已变化，请锁定钱包");
    if (!saved) {
      saved = p.instance;
      vault = "sat20.xap.regtest." + saved;
      nets = p.chains;
      $("net").innerHTML = opts(["全部网络", ...networks], 0);
      if (exploring) find();
      render();
    }
    showNetwork(p);
    const h = p.observed;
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
