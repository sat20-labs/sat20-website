"use strict";
const $ = (id) => document.getElementById(id),
  names = ["A", "B"],
  networks = ["BTC", "SatoshiNet", "ETH"];
const labels = {
  maturing: "Maturing",
  registered: "Registered",
  registering: "Registering",
  settled: "Settled",
  failed: "Failed",
  pending: "Pending",
  submitted: "Submitted",
  uncertain: "Unverified",
  waiting: "Queued",
};
const grantNames = {
  capital: "Trading sats",
  btc: "BTC",
  eth: "ETH",
  "gas-btc": "sat on BTC",
  "gas-sat": "sat on SatoshiNet",
  "gas-eth": "sat on ETH",
};
const actions = {
  market: "Market",
  marketOpen: "Order placed",
  marketCancel: "Order cancelled",
  marketPartial: "Partial fill",
  marketFilled: "Order filled",
  marketDone: "Market execution",
  marketFailed: "Market failure",
  marketReturn: "Market refund",
  settlement: "Market settlement",
  capital: "Trading funds",
  send: "Transfer",
  transfer: "Transfer",
  deploy: "Deploy",
  listing: "Ticker registration",
  mint: "Mint",
  anchor: "Registration",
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
const display = (t) => (t === "gas" || t === "xap::" ? "sat" : t);
const assetLabel = ({ Ticker, Mode }) =>
  !Ticker && Mode === "M" ? "Private asset (M)" : display(Ticker || "—") + (Mode ? " (" + Mode + ")" : "");
const actionLabel = (r, converted = false) =>
  (converted ? "Local conversion" : actions[r.Kind] || r.Kind) +
  " " +
  assetLabel(r);
const protocolFee = (amount) => (amount || "0") + " " + display("gas");
const walletLabel = (slot, net) =>
  names[slot] + " (" + nameOf(net) + ")";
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
  trading = false,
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
  issuance = 0,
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
        ? "Too many requests. Try again shortly."
        : r.status === 503
          ? "Syncing. Refresh in a moment."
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
      ? "Incorrect password. Try again."
      : String(e?.message || e).replaceAll("xap::", "sat"),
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
  const text = $("walletProgress").textContent || "Sending test funds…";
  waterWork ??= work(text);
  waterWork.set(text);
}
async function run(fn, title) {
  if (busy) return;
  busy = true;
  const task = work(
    title ||
      (fn === openWallet
        ? "Loading wallet…"
        : fn === sign
          ? "Signing and submitting…"
          : "Preparing preview…"),
    null,
    true,
  );
  $("lock").disabled = true;
  const button = $("action").querySelector(".primary:focus");
  const label = button?.textContent;
  if (button)
    button.textContent =
      fn === preview
        ? "Preparing preview…"
        : fn === openWallet
          ? "Opening wallets…"
          : "Requesting funds…";
  $("market").inert=true;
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
    $("market").inert=false;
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
    button("close", "Close") +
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
    throw Error("Refresh the page to load the latest wallet.");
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
    throw Error("The wallet has been updated. Refresh and try again.");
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
    throw Error("The demo network changed. Signing stopped.");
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
    throw Error("Unable to prepare the transaction. Try again shortly.");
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
    status("Loading verified proof data…");
    raw = await read(await get(url));
    if (!raw) throw Error("File verification failed. Please try again.");
    await cache?.put(url, new Response(raw)).catch(() => {});
  }
  await sdk("file", { file: k.WebKey + ".webpk" }, raw);
  raw.fill(0);
}
async function openWallet(task) {
  const pw = $("pass").value;
  if (pw.length < 8) throw Error("Use at least 8 characters for your password.");
  $("pass").value = "";
  status("Opening wallets…");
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
  task.set(existing ? "Unlocking both wallets…" : "Creating both wallets…");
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
        throw Error("Wallets were created in another tab. Refresh this page.");
      localStorage.setItem(
        vault,
        JSON.stringify({ salt: [...salt], iv: [...iv], data: [...data] }),
      );
    }
    pair = unlocked;
  } finally {
    raw.fill(0);
  }
  status("Both wallets unlocked.");
  $("lock").hidden = false;
  activityKey = vault + ".receipts";
  history = JSON.parse(localStorage.getItem(activityKey) || "[]");
  ticker = localStorage.getItem(vault + ".ticker") || "demot";
  render();
  $("activity").textContent = "Loading wallet activity…";
  refresh();
}
function heading() {
  $("title").textContent = trading ? "SatoshiNet market" : exploring
    ? "XAP explorer"
    : pair
      ? "Wallets A and B"
      : "XAP cross-chain assets";
}
function steps() {
  $("steps").innerHTML = [
    "Create wallets",
    "Get funds",
    "Deploy or mint",
    "Transfer",
    "Cross-chain",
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
        ? sum.reduce((a, b) => a + BigInt(b), 0n).toLocaleString("en-US")
        : "—";
      return (
        '<article class="card wallet w' +
        n.toLowerCase() +
        (sender === i ? " live" : "") +
        '"><div class="account"><h2><span class="id">' +
        n +
        "</span> Wallet " +
        n +
        "</h2>" +
        (pair
          ? button("addr" + i, short(pair[i].btc))
          : '<span class="small">Locked</span>') +
        '</div><div class="summary"><span class="big">' +
        total +
        '</span> <span class="ticker">' +
        esc(display(ticker)) +
        '</span></div><div class="cols"><span>Network</span><span>T · Public</span><span>' + (asset?.Mode==="M"?"M":"C") + ' · Hidden</span></div>' +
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
        '<div class="fees">Fee balances in sat<br><b>' +
        lines.map((r, j) => networks[j] + " " + esc(r[2])).join(" · ") +
        "</b></div></article>"
      );
    })
    .join("");
  $("water").hidden = !grants.length;
  if (grants.length)
    $("water").innerHTML =
      "<h2>Faucet progress</h2>" +
      grants
        .map(
          (g, i) =>
            "<p><strong>Wallet " +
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
      (exists ? "Unlock your wallets" : "Create two demo wallets") +
      '</h2><p>Use one password for both wallets and send assets between them. These wallets live only in this browser. If you forget the password or clear site data, you lose access.</p><form id="unlock"><label for="pass">Demo password</label><input type="password" id="pass" minlength="8" autocomplete="' +
      (exists ? "current" : "new") +
      '-password" placeholder="8+ characters. Use a new password." required><button class="primary" id="open">' +
      (exists ? "Unlock both wallets" : "Create wallets A and B") +
      '</button></form><div class="hint">You can explore transactions without a wallet.</div>';
    $("pass").onfocus = () => {
      if (sdkLoad) return;
      const task = work("Loading wallet…");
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
    button("democ", assetLabel({ Ticker: "democ", Mode: "C" }), "chip") + " " + button("demom", "demom (M)", "chip");
  const selector =
    '<label for="sender">Wallet</label><select id="sender">' +
    opts(["Wallet A", "Wallet B"], sender) +
    "</select>";
  let inside = "";
  if (tab === "deploy") {
    inside =
      selector +
      '<label for="issuance">Deploy and mint on</label><select id="issuance">' +
      opts(["Bitcoin", "Ethereum"], issuance) +
      '</select><div class="formgrid"><div><label>Ticker</label><input id="draft" maxlength="16" value="' +
      esc(draft) +
      '"></div><div><label>Mint mode</label><select id="mode">' +
      opts(["T (public)", "C (hidden amount)", "M (hidden asset and amount)"], ["T","C","M"].indexOf(mode)) +
      "</select></div></div><p>The demo registers your ticker on SatoshiNet. Once registered, anyone can mint 1,000 per batch on the deployment network, up to 1,000,000.</p>";
  } else {
    inside =
      '<div class="aside">' +
      sample +
      '</div><div class="lookup"><input id="ticker" aria-label="Ticker" value="' +
      esc(tickerDraft ?? ticker) +
      '">' +
      button("asset", "Select", "outline") +
      "</div>";
    inside += '<div class="hint" id="terms"></div>';
    inside += selector;
    if (tab === "send")
      inside +=
        '<div class="formgrid"><div><label for="src">From network</label><select id="src">' +
        opts(networks, src) +
        '</select></div><div><label for="dst">To network</label><select id="dst">' +
        opts(networks, dst) +
        '</select></div></div><div class="formgrid"><div><label>To wallet</label><select id="target">' +
        opts(["Wallet A", "Wallet B"], receiver) +
        '</select></div><div><label>Amount</label><input id="amount" value="' +
        esc(amount) +
        '" inputmode="numeric"></div></div><div class="aside">' +
        button("swap", "⇄ Swap wallets", "outline") +
        " " +
        button("convert", "Mode conversion · Coming soon", "small") +
        "</div>";
    else inside += "<p>Mint one batch to this wallet. You can transfer it once it matures.</p>";
  }
  $("action").innerHTML =
    '<div id="faucet"><h2>Get test funds</h2><p>Each wallet gets 100,000 Bitcoin satoshis, 0.02 ETH, 50,000 native sats for trading and sat for XAP fees on all three networks.</p>' +
    button("claim", "Get funds for A and B", "primary") +
    "</div>" +
    '<div class="tabs">' +
    tabs +
    "</div>" +
    inside +
    button("preview", "Preview " + actions[tab], "primary") +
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
    $("issuance").onchange = (e) => (issuance = +e.target.value);
    $("mode").onchange = (e) => (mode = ["T","C","M"][+e.target.value]);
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
    ? "Sending test funds…"
    : "Get funds for A and B";
  const details = asset ?? quote;
  if ($("terms")) {
    $("terms").textContent = choice
      ? "Looking up asset…"
      : details
        ? assetLabel(details) +
          " · Batch " +
          details.Batch +
          " · Issued " +
          details.Issued +
          " / " +
          details.Supply +
          " · Mint on " + nameOf(details.MintChain) + " from block " + details.Opening
        : "";
    for (const b of $("action").querySelectorAll(".aside .chip"))
      b.setAttribute("aria-pressed", String(b.dataset.do === ticker));
  }
  const review = $("action").querySelector('[data-do="preview"]');
  review.disabled =
    !paid ||
    (tab !== "deploy" && (!asset || !!choice || $("ticker").value !== ticker));
  $("payHint").textContent = !paid
    ? "You can preview once both wallets are funded."
    : tab !== "deploy" && $("ticker").value !== ticker
      ? "Select the ticker you entered first."
      : tab !== "deploy" && !asset
        ? "Checking asset details…"
        : tab === "send" && src !== dst
          ? "Cross-chain transfers take time. You can close this page after the debit."
          : "Review the details before signing.";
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
    throw Error("View changed. Refreshing…");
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
  return /Syncing|View changed|xap_index_(not_ready|view_changed)/.test(
    String(e),
  );
}
function refresh(begin) {
  if (!pair || reading) return reading;
  const rev = revision,
    selected = ticker;
  $("reload").disabled = true;
  if (!funding) walletProgress("Refreshing balances…");
  const task = work(funding ? "Checking faucet progress…" : "Refreshing wallet balances…");
  reading = readWallet(begin, rev, task)
    .catch((e) => {
      if (rev !== revision) return;
      if (syncing(e)) {
        resetViews();
        walletProgress("Waiting for sync. Balances will refresh automatically.");
      } else walletProgress("Refresh failed. Please try again. " + String(e.message || e));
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
    if (current()) walletProgress("Balances are up to date.");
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
  if (page.instance !== saved) throw Error("The demo network changed. Lock both wallets.");
  showNetwork(page);
  if (!page.ready) {
    lastView = "";
    if (!funded() && page.funding && page.water) {
      funding = true;
      grants = page.water;
      const parts = grants.flatMap((g) => Object.values(g));
      const sent = parts.filter((p) => p.tx).length;
      walletProgress(
        "Submitted " + sent + " / " + parts.length + ". Waiting for confirmation.",
      );
      updateWallet();
    } else
      walletProgress(
        page.confirmed
          ? "Syncing. Confirmed blocks and transactions are available. Balances will refresh automatically."
          : "Waiting for sync. Balances will refresh automatically.",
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
          ? "Preparing test funds…"
          : ""
        : "Payments received " + done + " / " + parts.length,
    );
    $("activity").textContent = waiting
      ? "Request funds to see wallet activity."
      : "Waiting for test funds…";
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
    if (!row || row.status !== "settled") {
      if (row?.Failure) {
        if (receiptWork?.id === deploy) {
          receiptWork.task.end();
          receiptWork = null;
        }
        throw Error(row.Failure === "ticker already registered"
          ? "Another deployment registered this ticker first. Select the asset to see its terms."
          : "Deployment failed. Check the transaction and select the asset again.");
      }
      const state = !row ? "Waiting for deployment confirmation…" :
        row.status === "maturing" ? "Waiting for " + nameOf(row.Chain) + " confirmations…" :
        "Registering the ticker on SatoshiNet…";
      walletProgress(state);
      if (receiptWork?.id === deploy) receiptWork.task.set(state);
      return;
    }
  }
  if (!wasFunded) {
    updateWallet();
    status("Both wallets are funded.");
  }
  walletProgress("Checking balances across all three networks. You can keep browsing.");
  await task.paint("Checking " + selected + " balances across all three networks…");
  if (!current()) return;
  const { asset: a, balances: data } = await sdk("snapshot", {
    ticker: selected,
    pages: page.pages,
  });
  if (!current()) return;
  task.set("Checking for balance updates…");
  const end = await json("/demo/status?view=1");
  if (!current()) return;
  if (
    !end.ready ||
    end.instance !== saved ||
    view !== JSON.stringify(end.observed) ||
    epoch !== replayEpoch(end.observed.bitcoin, end.fees)
  )
    throw Error("View changed. Refreshing…");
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
        (actions[row.Kind] || "Transaction") + " · " + labels[row.status] + "…",
      );
  }
  asset = a;
  quote = null;
  balances = data;
  displayEpoch = epoch;
  lastView = view;
  if (displayedAt === view && ["demot", "democ", "demom"].includes(selected))
    displayed.set(selected, { asset, balances });
  walletProgress("");
  updateWallet();
  if(trading)loadMarket();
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
async function preview(task, topup = false) {
  if (!funded()) throw Error("Request funds and wait for both wallets to receive their fees.");
  if (
    !topup && tab !== "deploy" &&
    (!asset || asset.Ticker !== ticker || $("ticker").value !== ticker)
  )
    throw Error("Select an asset and review its terms.");
  if (
    !topup && tab === "send" &&
    (!/^[1-9]\d{0,30}$/.test(amount) || (sender === receiver && src === dst))
  )
    throw Error("Enter a positive whole number and choose a different wallet or network.");
  if (!topup && tab === "deploy" && !/^[a-z0-9]{3,16}$/.test(draft))
    throw Error("Use 3–16 lowercase letters or digits.");
  const host = tab === "deploy" ? nets[issuance ? 2 : 0] : asset.MintChain;
  if (tab === "mint" && host !== nets[0] && host !== nets[2])
    throw Error("Select a registered asset to check its minting network.");
  const d = {
    Action: tab,
    Source: tab === "send" ? nets[src] : host,
    Destination: tab === "send" ? nets[dst] : host,
    Mode: tab === "deploy" ? mode : asset.Mode,
    Ticker: tab === "deploy" ? draft : ticker,
    DeployID: tab === "deploy" ? "" : asset.ID,
    Amount: tab === "deploy" ? "1000" : tab === "mint" ? asset.Batch : amount,
    Supply: tab === "deploy" ? "1000000" : "",
  };
  if(topup){
    const gas=balances[sender][0].public.assets.find(a=>a.ticker==="gas");
    if(!gas)throw Error("No fee balance on Bitcoin.");
    Object.assign(d,{Action:"send",Source:nets[0],Destination:nets[1],Mode:"T",Ticker:"gas",Amount:"12000",Supply:"",DeployID:gas.deploy_id});
  }
  const to = !topup && tab === "send" ? receiver : sender;
  const q = { slot: sender, recipient: to, intent: d };
  status("Checking asset and fees…");
  if (d.Mode !== "T")
    await task.paint("Checking " + actions[d.Action] + " details and fees…");
  let p = await sdk("preview", q);
  if (p.relation) {
    task.set("Loading proof data…");
    await material(p.relation);
    await task.paint("Preparing " + actions[d.Action] + " preview…");
    status("Preparing transaction…");
    p = await sdk("preview", { ...q, relation: p.relation });
  }
  if (p.relation || !p.version) throw Error("Transaction is not ready. Try again shortly.");
  pending = { slot: sender, version: p.version, d };
  const v = p.view;
  status();
  modal(
    "Confirm " + actions[d.Action],
    '<div class="details">' +
      row("Signing wallet", walletLabel(q.slot, d.Source)) +
      row("Asset", assetLabel(d)) +
      (d.Action === "deploy"
        ? row("Supply cap", d.Supply) + row("Batch size", d.Amount)
        : row("Amount", d.Amount) +
          row("Recipient", walletLabel(to, d.Destination)) +
          row(
            "Receiving address",
            pair[to][d.Destination === nets[2] ? "eth" : "btc"],
          )) +
      row("Protocol fee", protocolFee(v.gasFee)) +
      (v.satFee
        ? row(
            p.feeLimit ? "Network fee limit" : "Network fee",
            v.satFee + " sat" + (p.btcRate ? " (" + p.btcRate + " sat/vB)" : ""),
          )
        : "") +
      (v.recipientSat ? row("Recipient output", v.recipientSat + " sat") : "") +
      (v.maxFee ? row("Max ETH fee", v.maxFee) : "") +
      '</div><p class="hint">' +
      (p.feeLimit ? "The fee is based on the signed transaction size. Any difference returns to your wallet. " : "") +
      (d.Action === "send" && d.Mode === "M" ? "The asset and amount are hidden. Addresses remain public." : d.Action === "send" && d.Mode === "C"
        ? "The amount is hidden. The asset name and both addresses are public."
        : "The terms or amount will be public.") +
      "</p>" +
      button("sign", "Sign and submit", "primary"),
  );
}
async function sign(task) {
  const p = pending;
  if (!p || (p.market && !$("disclose")?.checked)) return;
  pending = null;
  close();
  status("Submitting transaction…");
  await task.paint(
    p.d.Mode !== "T" ? "Generating proof, signing and submitting…" : "Signing and submitting…",
  );
  const v = await sdk("confirm", { slot: p.slot, version: p.version });
  const id = v.txid?.replace(/^0x/, "");
  if (!id) throw Error("No transaction ID received. Check the receipt before trying again.");
  if (v.state === "rejected")
    throw Error("The node rejected this transaction. Check your balance and fees.");
  history.unshift({
    id,
    chain: p.d.Source,
    kind: p.d.Action,
    ticker: p.d.Mode==="M" && p.d.Action==="send" ? "" : p.d.Ticker,
    mode: p.d.Mode,
  });
  localStorage.setItem(activityKey, JSON.stringify(history.slice(0, 60)));
  resetViews();
  if (v.state !== "submitted") {
    status("Submission unverified: " + short(id) + ". Check its status before submitting again.", true);
    return;
  }
  status(
    "Submitted " +
      short(id) +
      (v.satFee ? ", network fee " + v.satFee + " sat" : "") +
      ". Waiting for inclusion.",
  );
  receiptWork?.task.end();
  receiptWork = { id, task: work(actions[p.d.Action] + " submitted. Waiting for inclusion…") };
  if (trading) {
    marketView = null;
    marketNote("Submitted. Waiting for confirmed balances and orders…");
  }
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
  if (!rows.length) return '<div class="zero">No matching records</div>';
  return rows
    .map(
      (r) =>
        '<button class="rec" data-do="tx' +
        esc(txKey(r.Tx, r.Chain, r.Height, r.Block)) +
        '"><span>' +
        esc(actions[r.Kind] || r.Kind) +
        "<small>" +
        esc(short(r.Tx)) +
        "</small></span><span>" +
        esc(nameOf(r.Chain)) +
        (r.Target && r.Target !== r.Chain
          ? " → " + esc(nameOf(r.Target))
          : "") +
        "<small>" +
        (r.Height ? "#" + r.Height : "Pending") +
        "</small></span><span>" +
        esc(assetLabel(r)) +
        '<small class="concealed">' +
        (r.Mode === "M" && ["transfer","anchor"].includes(r.Kind) ? "Asset & amount hidden" : r.Mode === "C" && r.Kind === "transfer"
          ? "Amount hidden"
          : r.Credits?.length
            ? r.Credits.length + (r.Credits.length === 1 ? " payment" : " payments")
            : esc(r.Value)) +
        "</small></span><span>" +
        esc(labels[r.status] || "Included") +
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
  modal("Loading…", '<div class="checking" role="status">Loading details…</div>');
  try {
    await read(key, request.signal);
  } catch (e) {
    if (!request.signal.aborted) modal("Unable to load details", esc(e.message || e));
  } finally {
    if (inspecting === request) inspecting = null;
  }
}
const txKey = (id, net, at, hash) =>
  [net || "", at ?? "", hash || "", id].join("/");
const when = (t) =>
  new Date(1000 * t).toLocaleString("en-GB", { hour12: false });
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
  b.chain === nets[2] ? "ETH transaction" : i === 0 ? "Block reward" : "Transaction";
function copyLine(title, value) {
  return (
    '<div class="hashline"><span>' +
    esc(title) +
    "</span>" +
    addressText(value) +
    button("copy", "Copy", "copy") +
    "</div>"
  );
}
function panels(left, right, from = "Inputs", to = "Outputs") {
  const part = (title, list) =>
    "<div><h4>" +
    esc(title) +
    " <small>" +
    list.length +
    "</small></h4>" +
    (list.join("") || '<p class="muted">None</p>') +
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
  if (a.Mode==="M" && !a.Value) return "Asset and amount hidden (M)";
  return (a.Mode === "C" ? "Amount hidden" : a.Value) + " " + assetLabel(a);
}
function outputCard(b, o, i, input) {
  const h = b.host,
    prev = input && o.prev && o.height != null;
  const name =
    input && h.reward
      ? "Coinbase"
      : input && !prev
        ? b.rows[0]?.Kind === "anchor"
          ? "Cross-chain source"
          : "Special input"
        : o.owner ||
          (o.script?.startsWith("6a") ? "OP_RETURN" : o.kind || "Script");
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
    (prev ? row("Previous output", o.prev + ":" + o.n) : "") +
    (input ? row("Sequence", o.sequence) : "") +
    (o.kind ? row("Script type", o.kind) : "") +
    (o.script ? row("Locking script", o.script) : "") +
    (o.asm ? row("ASM", o.asm) : "") +
    (o.sig ? row(h.reward ? "Coinbase data" : "Input script", o.sig) : "") +
    (o.witness || []).map((w, j) => row("Witness " + j, w || "Empty")).join("");
  if (scripts)
    extra +=
      '<details><summary>Scripts and data</summary><div class="details">' +
      scripts +
      "</div></details>";
  return card("#" + i, o.sats != null ? o.sats + " sat" : "", name, extra);
}
function hostPanel(b) {
  const h = b.host,
    eth = b.chain === nets[2];
  let meta, flow, other;
  if (eth) {
    const amount = scaled(h.value, 18) + " ETH";
    meta = stats(
      metric("Status", h.success ? "Success" : "Reverted"),
      metric("Network fee", scaled(h.fee, 18) + " ETH"),
      metric("Gas used / limit", h.used + " / " + h.gas),
      metric("Size", h.size + " B"),
    );
    flow = panels(
      [card("Nonce " + h.nonce, amount, h.sender)],
      [
        card(
          h.success ? "Received" : "Not received",
          h.success ? amount : "0 ETH",
          h.to || "Contract creation",
        ),
      ],
      "Sender",
      "Recipient",
    );
    other =
      row("Transaction type", "Type " + h.type) +
      (h.chainId ? row("Chain ID", h.chainId) : "") +
      row("Effective gas price", scaled(h.price, 9) + " Gwei") +
      (h.maxFeePerGas
        ? row("Max gas price", scaled(h.maxFeePerGas, 9) + " Gwei")
        : "") +
      (h.maxPriorityFeePerGas
        ? row("Max priority fee", scaled(h.maxPriorityFeePerGas, 9) + " Gwei")
        : "") +
      row("Amount", h.value + " Wei") +
      row("Call data", (h.data.length - 2) / 2 + " B");
  } else {
    const vb = Math.ceil(h.weight / 4);
    meta = stats(
      metric("Size", h.size + " B"),
      metric("Virtual size", vb + " vB"),
      metric("Weight", h.weight + " WU"),
      h.fee != null
        ? metric(
            b.chain === nets[1] ? "Native fee" : "Network fee",
            h.fee +
              " sat" +
              (b.chain === nets[0]
                ? " · " + (Number(h.fee) / vb).toFixed(2) + " sat/vB"
                : ""),
          )
        : metric(
            "Type",
            h.reward
              ? "Block reward"
              : b.rows[0]?.Kind === "anchor"
                ? "Cross-chain registration"
                : b.rows[0]?.Kind === "listing"
                  ? "Ticker registration"
                  : "Special input",
          ),
    );
    flow = panels(
      h.inputs.map((o, i) => outputCard(b, o, i, true)),
      h.outputs.map((o, i) => outputCard(b, o, i, false)),
    );
    other =
      row("Version", h.version) +
      row("Locktime", h.locktime) +
      row("Witness transaction ID", h.wtxid);
  }
  return (
    '<section class="layer host"><h3>Host transaction <span class="tag">' +
    esc(nameOf(b.chain)) +
    "</span></h3>" +
    meta +
    flow +
    '<details><summary>More transaction details</summary><div class="details">' +
    other +
    "</div></details>" +
    (eth ? rawField("Call data", h.data) : "") +
    rawField("Raw transaction · " + h.size + " B", h.raw) +
    "</section>"
  );
}
function routeDetail(r, heads) {
  let s = "";
  if (r.XAP) s += row("XAP source", r.XAP + ":" + r.Ordinal);
  if (r.Anchor)
    s += detailLink(
      r.Kind === "anchor" || r.Kind === "listing" ? "Source transaction" : "Registration transaction",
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
    s += row("Destination network", nameOf(r.Target));
    if (r.Chain !== nets[1])
      s += row(
        "SatoshiNet registration",
        r.Registered
          ? "#" + r.Registered
          : left
            ? "Source blocks remaining: " + left
            : "Awaiting verification",
      );
    if (r.At) {
      s +=
        r.Target === nets[1]
          ? row("Spendable from block", "#" + (r.At + 1))
          : left
            ? row("Settlement block", "#" + r.At)
            : detailLink(
                "Settlement block",
                "#" + r.At,
                "block" + r.Target + "/" + r.At,
              );
      s += row(
        "Progress",
        left
          ? "Blocks remaining: " + left
          : "Settled. Spendable from block #" + (r.At + 1),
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
  if (r.Kind === "listing") {
    leg(left, r, "Deployment on " + nameOf(r.SourceChain), r.Anchor);
    leg(right, r, "Ticker registered", r.Ticker);
    meta += row("Mint from block", nameOf(r.SourceChain) + " #" + r.At);
  } else if (r.Kind === "anchor") {
    leg(left, r, "From " + nameOf(r.SourceChain) + " #" + r.Ordinal, r.From);
    leg(right, r, "Register on " + nameOf(r.Target || b.chain), r.To);
  } else if (b.chain === nets[1]) {
    for (const [ticker, value] of Object.entries(h.converted || {})) {
      const wrap = !value.startsWith("-");
      const original = ticker === "gas" ? "native sat" : ticker;
      (wrap ? left : right).push(
        card(
          wrap ? "Wrap into XAP · enUTXO" : "Unwrap to enUTXO",
          value.replace(/^-/, "") + " " + original,
          "SatoshiNet conversion",
        ),
      );
    }
    for (const o of h.inputs)
      for (const a of o.assets || [])
        if (a.Mode !== "enUTXO")
          leg(left, a, "Previous output " + short(o.prev) + ":" + o.n, o.owner);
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
    for (const a of ledger?.Inputs || []) if (!a.Fee) leg(left, a, "Account debit");
    if (!r.Failure && r.Kind === "mint")
      left.push(card("Mint allowance", r.Value + " " + assetLabel(r), "Minted in this transaction"));
    for (const a of ledger?.Inputs || [])
      if (a.Fee) left.push(card("Protocol fee debit", protocolFee(a.Value), a.Owner));
    for (const a of ledger?.Outputs || [])
      leg(right, a, r.Kind === "mint" ? "Mint credit" : "Account credit");
    for (const x of b.rows)
      if (x.XAP && x.Target && x.Target !== b.chain)
        leg(right, x, "Send to " + nameOf(x.Target) + " #" + x.Ordinal, x.To);
    if (!r.Failure && r.Kind === "deploy")
      meta += row("Deployer", r.From) + row("Asset", assetLabel(r));
    if (!r.Failure && r.Kind === "mint")
      meta +=
        row("Public batch size", r.Value + " " + assetLabel(r)) +
        row("Spendable from block", "#" + (r.Height + (r.Chain === nets[2] ? 128 : 6)));
  }
  if (fee && fee !== "0")
    right.push(
      card("Protocol fee", protocolFee(fee), b.chain === nets[1] ? "Block producer" : ""),
    );
  if (r.Failure) meta += row("Failure reason", r.Failure.replaceAll("xap::", "sat"));
  if (r.Ticker && r.Ticker !== "gas" && r.Ticker !== "xap::")
    meta += detailLink("Asset terms", assetLabel(r) + " ›", "terms" + r.Ticker);
  for (const x of b.rows) meta += routeDetail(x, b.heads);
  return (
    '<section class="layer virtual"><h3>XAP virtual transaction <span class="tag">' +
    esc(actionLabel(r, h.converted)) +
    '</span><span class="small">' +
    esc(labels[r.status] || "Included") +
    "</span></h3>" +
    panels(left, right, "Virtual inputs", "Virtual outputs") +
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
    return modal("Pending", "Check again later. Do not sign again." + row("Transaction ID", tx));
  const top =
    b.heads[["bitcoin", "native", "ethereum"][nets.indexOf(b.chain)]].height;
  modal(
    nameOf(b.chain) + " · Transaction details",
    '<div class="subnav">' +
      button(
        "block" + b.chain + "/" + b.height + "/" + b.hash,
        "‹ Block #" + b.height,
        "reference",
      ) +
      "<span>Position #" +
      b.slot +
      " · " +
      esc(when(b.time)) +
      '</span><span class="tag">' +
      (top - b.height + 1) +
      (top === b.height ? " confirmation" : " confirmations") +
      "</span></div>" +
      copyLine("Transaction ID", b.tx) +
      virtualPanel(b) +
      hostPanel(b),
    true,
  );
}
function blockList(items) {
  return (
    '<div class="blocks"><div class="blockLine lineHead"><span>Height</span><span>Time</span><span>Block hash</span><span>Size</span><span>Txs</span><span>XAP</span></div>' +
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
    nameOf(+net) + " · Block #" + b.height,
    '<div class="subnav">' +
      (b.height ? go(b.height - 1, "‹ Previous", b.parent) : "<span></span>") +
      "<span>" +
      esc(when(b.time)) +
      "</span>" +
      (b.height < b.top ? go(b.height + 1, "Next ›") : "<span></span>") +
      "</div>" +
      stats(
        metric("Transactions", b.ids.length),
        metric("XAP transactions", tags.size),
        metric("Block size", b.size + " B"),
        metric("Confirmations", b.top - b.height + 1),
      ) +
      copyLine("Block hash", b.hash) +
      '<details><summary>Block details</summary><div class="details">' +
      (b.height
        ? detailLink(
            "Parent block",
            b.parent,
            "block" + net + "/" + (b.height - 1) + "/" + b.parent,
          )
        : row("Parent block", "Genesis")) +
      row(b.chain === nets[2] ? "Transactions root" : "Merkle root", b.root) +
      "</div></details>" +
      '<h3 class="txTitle">Transactions in block · ' +
      b.ids.length +
      "</h3>" +
      (list || '<div class="zero">No transactions in this block</div>'),
    true,
  );
}
async function terms(t, signal) {
  const a = await explorer({ ticker: t }, signal);
  if (signal.aborted) return;
  modal(
    "Asset terms",
    '<div class="details">' +
      row("Asset", assetLabel(a)) +
      row("Mint on", nameOf(a.MintChain)) +
      row("Mint from block", a.Opening) +
      detailLink("Ticker registration", a.Registration, "tx" + a.Registration) +
      row("Issuer", a.Issuer) +
      row("Batch size", a.Batch) +
      row("Issued", a.Issued) +
      row("Supply cap", a.Supply) +
      detailLink("Deployment transaction", a.ID, "tx" + a.ID) +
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
    ? "Block height or leave blank for the latest blocks"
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
    $("queryState").textContent = "Enter a block height.";
    return;
  }
  if (chain && /^\d+$/.test(q)) {
    $("queryState").textContent = "";
    if (heads && Number(q) > heads[nets.indexOf(chain)]) {
      $("queryState").textContent = "This network has not reached that height yet.";
      return;
    }
    return inspect(block, chain + "/" + q);
  }
  const more = delta && searchKey === key;
  const start = more ? offset + delta : 0;
  const request = (listing = new AbortController());
  const step = browsingBlocks ? 12 : 36;
  const task = work(
    browsingBlocks ? "Loading blocks…" : "Loading transactions…",
    true,
  );
  $("queryState").textContent = "Loading…";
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
      : (q !== "gas" && p.rows.some((r) => r.Ticker === q)
          ? button("terms" + q, "View " + q + " terms", "outline")
          : "") + records(p.rows);
    $("pages").innerHTML =
      (offset ? button("prev", "Previous") : "<span></span>") +
      "<span>Total " +
      p.total +
      (browsingBlocks ? " blocks</span>" : " records</span>") +
      (p.total > offset + step ? button("next", "Next") : "<span></span>");
    $("queryState").textContent = "";
  } catch (e) {
    if (!request.signal.aborted)
      $("queryState").textContent =
        syncing(e) && more
          ? "Records changed. Start again from the first page."
          : String(e.message || e);
  } finally {
    task.end();
    if (listing === request) {
      listing = null;
      $("pages").inert = false;
    }
  }
}
function switchView(book, market=false) {
  if (busy || pending) return;
  trading=market;
  $("market").hidden=!market;
  $("trade").classList.toggle("active",market);
  exploring = book;
  drawWork();
  $("desk").classList.toggle("active", !book && !market);
  $("book").classList.toggle("active", book);
  $("explorer").hidden = !book;
  $("lab").hidden = book || market;
  if(market){$("trader").value=String(sender);$("marketTicker").value=ticker;loadMarket();}
  heading();
  if (book) find();
  else listing?.abort();
}
async function choose(t) {
  choice?.abort();
  const request = (choice = new AbortController());
  const task = work("Loading asset details…");
  updateForm();
  try {
    if (!/^[a-z0-9]{1,16}$/.test(t) || t === "gas")
      throw Error("Enter a demo asset ticker.");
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
    const sample = funded() && (t === "demot" || t === "democ" || t === "demom");
    const a =
      cached?.asset ||
      (t === ticker && (asset || quote)) ||
      (sample ? null : await explorer({ ticker: t }, request.signal));
    if (request.signal.aborted) return;
    if (
      (!a && !sample) ||
      (a && (!a.ID || a.Ticker !== t || !["T", "C", "M"].includes(a.Mode)))
    )
      throw Error("Asset not found.");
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
  if (op.startsWith("mk-")) return marketClick(op.slice(3));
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
      status("Requesting funds for both wallets…");
      try {
        await Promise.all(
          pair.map((p, i) =>
            json("/demo/claim", { ...p, partner: pair[1 - i].btc }),
          ),
        );
        funding = true;
        status("Funds requested for both wallets. Progress updates automatically.");
      } finally {
        resetViews();
        refresh();
      }
    }, "Requesting funds for both wallets…");
  if (op === "convert")
    return status("Mode conversion is in development. Use the same mode as the issued asset.");
  if (op === "preview") {
    choice?.abort();
    return run(preview);
  }
  if (op === "asset") return choose($("ticker").value.trim());
  if (op === "demot" || op === "democ" || op === "demom") return choose(op);
  if (op.startsWith("addr")) {
    const p = pair[+op.slice(4)];
    return modal(
      "Demo addresses",
      '<div class="details">' +
        row("BTC / SatoshiNet", p.btc) +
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
      () => (b.textContent = "Copied"),
      () => (b.textContent = "Copy manually"),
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
  }, "Locking wallets…");
function showNetwork(p) {
  const h = p.ready ? p.observed : p.confirmed;
  if (!p.ready || JSON.stringify(h) !== displayedAt) {
    displayed.clear();
    displayEpoch = "";
  }
  $("health").textContent = p.ready
    ? "All networks connected"
    : p.state === "starting"
      ? "Preparing test funds"
      : h
        ? "Syncing · Confirmed blocks only"
        : "Syncing";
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
      throw Error("The demo network changed. Lock both wallets.");
    if (!saved) {
      saved = p.instance;
      vault = "sat20.xap.regtest." + saved;
      nets = p.chains;
      $("net").innerHTML = opts(["All networks", ...networks], 0);
      if (exploring) find();
      if(trading)loadMarket();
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
    $("health").textContent = "Connecting…";
    $("health").classList.add("off");
    if (!saved) error(e);
  } finally {
    setTimeout(tick, 3000);
  }
}
tick();

// The market uses the same two wallets, approval ticket and confirmed
// balances as transfers. Only the SDK selects inputs and payout scripts.
let poolTab = true,
  marketSeq = 0,
  marketView,
  side = "";
const marketLabels = {
  deploy: "Create",
  buy: "Buy",
  sell: "Sell",
  add: "Add liquidity",
  remove: "Remove liquidity",
  cancel: "Cancel order",
  close: "Close market",
};
$("trade").onclick = () => switchView(false, true);
$("marketRefresh").onclick = () => {
  if (!busy) {
    resetViews();
    refresh();
    loadMarket();
  }
};
for (const id of ["amm", "limit"])
  $(id).onclick = () => {
    poolTab = id === "amm";
    side = "";
    loadMarket();
  };
$("trader").onchange = () => {
  sender = +$("trader").value;
  receiver = 1 - sender;
  render();
  loadMarket();
};
$("marketSelect").onclick = async () => {
  if (!pair || !funded()) return loadMarket();
  const selected = $("marketTicker").value.trim().toLowerCase();
  await choose(selected);
  if (selected !== ticker) return;
  $("marketTicker").value = ticker;
  loadMarket();
};
$("marketTicker").onkeydown = (e) => {
  if (e.key === "Enter") $("marketSelect").click();
};
function marketNote(text) {
  $("marketBody").innerHTML = '<div class="card zero">' + esc(text) + "</div>";
}
async function loadMarket() {
  if (!trading || pending) return;
  const seq = ++marketSeq,
    slot = sender,
    name = ticker;
  marketView = null;
  $("amm").classList.toggle("active", poolTab);
  $("limit").classList.toggle("active", !poolTab);
  $("trader").disabled = !pair;
  $("tape").hidden = true;
  $("marketList").replaceChildren();
  marketList(seq).catch(() => {
    if (seq === marketSeq)
      $("marketList").textContent = "Market list unavailable. Use Refresh to try again.";
  });
  if (!pair || !funded()) {
    $("marketBody").innerHTML =
      '<div class="card zero"><h2>Trade with your two demo wallets</h2><p>Get test funds, mint an asset and transfer it to SatoshiNet.</p>' +
      button("mk-wallet", "Open wallets", "primary") +
      "</div>";
    return;
  }
  if (receiptWork) return marketNote("Waiting for the last transaction to settle…");
  if (!asset || !balances[slot]?.[1]) return marketNote("Reading wallet balances…");
  marketNote("Loading market…");
  const task = work("Reading confirmed orders and balances…");
  try {
    const data = await sdk("markets", { slot, ticker: name });
    if (!trading || seq !== marketSeq || slot !== sender || ticker !== name) return;
    if (!data.enabled) throw Error("The market is unavailable.");
    if (!lastView || JSON.parse(lastView).native.height !== data.height)
      return marketNote("Market changed. Refresh your balances.");
    const template = poolTab ? "amm.tc" : "limitorder.tc";
    const rows = (data.rows || []).filter((x) => x.Template === template && !x.Closed);
    const main = rows.find((x) => !x.Order);
    marketView = {
      slot,
      name,
      template,
      main,
      height: data.height,
      orders: rows.filter((x) => x.Order && x.Contract === main?.Contract),
    };
    renderMarket();
  } catch (e) {
    if (seq === marketSeq)
      marketNote("Market unavailable. Refresh after the next block. " + String(e));
  } finally {
    task.end();
  }
}
function orderDepth(orders, personal = true) {
  const stack = (key, label) => {
    const rows = orders
      .filter((o) => o.Side === key)
      .sort((a, b) => (key === "buy" ? -1 : 1) * (Number(a.Price) - Number(b.Price)));
    return (
      '<div class="depth ' +
      key +
      '"><h3>' +
      label +
      '</h3><div class="row"><small>Price (sat)</small><small>Quantity</small></div>' +
      (rows
        .map(
          (o) =>
            '<div class="row"><b>' +
            esc(o.Price) +
            "</b><span>" +
            esc(o.Amount) +
            (o.Mine ? " · Yours" : "") +
            "</span></div>",
        )
        .join("") || "<p>No open orders</p>") +
      "</div>"
    );
  };
  const depth = '<div class="formgrid">' + stack("buy", "Bids") + stack("sell", "Asks") + "</div>";
  if (!personal) return depth;
  return (
    depth +
    "<h3>Your open orders</h3>" +
    (orders
      .filter((o) => o.Mine)
      .map(
        (o) =>
          '<div class="row"><span>#' +
          esc(o.Order) +
          " · " +
          esc(o.Side) +
          " " +
          esc(o.Amount) +
          " @ " +
          esc(o.Price) +
          " sat</span>" +
          button("mk-cancel-" + o.Order, "Cancel", "outline") +
          "</div>",
      )
      .join("") || "<p>No orders from this wallet.</p>")
  );
}
function fieldsFor(a) {
  const fields = [];
  if (a === "remove") fields.push(["Amount", "LP shares"]);
  if (["sell", "add"].includes(a) || (!poolTab && a === "buy") || (poolTab && a === "deploy"))
    fields.push(["Amount", ticker + " quantity"]);
  if (poolTab && ["deploy", "add", "buy"].includes(a)) fields.push(["Sats", "Native sats"]);
  if (["buy", "sell"].includes(a))
    fields.push(
      poolTab
        ? ["Minimum", a === "buy" ? "Minimum " + ticker + " received" : "Minimum sats received"]
        : ["Price", "Limit price in sat"],
    );
  return fields;
}
function renderMarket() {
  const { slot, name, main: m, height, orders } = marketView;
  const kind = poolTab ? "AMM pool" : "limit order book";
  const options = [];
  if (!m) options.push("deploy");
  else {
    if (!poolTab || m.Ready) options.push("buy", "sell");
    if (poolTab) {
      options.push("add");
      if (m.Owned && m.Owned !== "0") options.push("remove");
    }
    if (m.Creator) options.push("close");
  }
  if (!options.includes(side)) side = options[0];
  const hold = holding(slot, 1),
    unit = asset.Mode,
    value = hold[unit === "T" ? 0 : 1];
  const metrics = m
    ? poolTab
      ? "<h3>Liquidity</h3>" +
        row("Token reserve", (m.Reserve || "0") + " " + name) +
        row("Native reserve", (m.Sats || "0") + " sat") +
        row("Total LP shares", m.Shares || "0") +
        row("Your LP shares", m.Owned || "0") +
        (m.Ready ? "" : "<p>Add the first liquidity to start trading.</p>")
      : orderDepth(orders)
    : "<p>No active " + kind + " for this asset. Create one with either wallet.</p>";
  const edits = fieldsFor(side)
    .map(
      ([key, label]) =>
        "<label>" +
        esc(label) +
        '<input id="mk' +
        key +
        '" inputmode="decimal" autocomplete="off" placeholder="0" maxlength="40"></label>',
    )
    .join("");
  const feeHelp =
    BigInt(hold[2] || 0) < (side === "deploy" ? 5100n : 250n)
      ? '<div class="feeHelp">Low fee balance. ' +
        button("mk-topup", "Transfer 12,000 sat from BTC", "outline") +
        "</div>"
      : "";
  const notes = {
    deploy: poolTab
      ? "Set the initial ratio. Deposit funds after creation."
      : "Create a shared order book for this asset.",
    add: "Both assets go into the pool. Keep the current reserve ratio.",
    remove: "Receive both assets for the LP shares you return.",
    buy: poolTab
      ? "Set the minimum tokens you will accept."
      : "Any unfilled quantity stays on the book.",
    sell: poolTab
      ? "Set the minimum native sats you will accept."
      : "Unfilled tokens stay in escrow until filled or cancelled.",
    close: "Close this market for everyone and return the remaining funds.",
  };
  $("marketBody").innerHTML =
    '<div class="grid"><div class="left"><article class="card"><div class="bar"><h2>' +
    esc(name) +
    ' / sat</h2><span class="pill">SatoshiNet #' +
    esc(height) +
    "</span></div>" +
    (m ? '<p title="' + esc(m.Contract) + '">Contract ' + esc(short(m.Contract)) + "</p>" : "") +
    metrics +
    "</article>" +
    '<article class="card"><h2>Wallet ' +
    names[slot] +
    "</h2>" +
    row(assetLabel(asset), value) +
    row("Trading funds", balances[slot][1].sats + " native sat") +
    row("Fee balance", hold[2] + " sat") +
    feeHelp +
    "<p>Mint on " +
    esc(nameOf(asset.MintChain)) +
    " and transfer to SatoshiNet to sell or add liquidity.</p>" +
    button("mk-wallet", "Open wallets", "outline") +
    "</article></div>" +
    '<article class="card marketForm"><div class="tabs">' +
    options
      .map((a) => button("mk-act-" + a, marketLabels[a], a === side ? "selected" : ""))
      .join("") +
    "</div><p>" +
    notes[side] +
    "</p>" +
    edits +
    '<p class="hint">Market orders, prices, quantities and addresses are public, including C and M trades.</p>' +
    button("mk-review", "Preview " + marketLabels[side].toLowerCase(), "primary") +
    "</article></div>";
}
async function marketClick(key) {
  if (busy || pending) return;
  if (key === "wallet") return switchView(false);
  if (key.startsWith("pick-")) {
    $("marketTicker").value = key.slice(5);
    $("marketSelect").click();
    return;
  }
  const m = marketView;
  if (!m || m.name !== ticker || m.slot !== sender || !trading || receiptWork) return;
  if ($("marketTicker").value.trim().toLowerCase() !== ticker)
    throw Error("Select the new ticker before trading.");
  if (key === "topup") return run((task) => preview(task, true));
  if (key.startsWith("act-")) {
    side = key.slice(4);
    renderMarket();
    return;
  }
  const cancel = key.startsWith("cancel-")
    ? m.orders.find((o) => o.Mine && o.Order === key.slice(7))
    : null;
  if (key !== "review" && !cancel) return;
  const a = cancel ? "cancel" : side,
    fields = fieldsFor(a);
  const order = {
    Action: a,
    Ticker: ticker,
    Template: m.template,
    Contract: m.main?.Contract || "",
    Order: cancel?.Order || "",
    Mode: cancel?.Mode || (["deploy", "close"].includes(a) ? "T" : asset.Mode),
  };
  for (const [key, label] of fields) {
    const val = $("mk" + key).value.trim();
    if (
      !/^(0|[1-9]\d*)(\.\d+)?$/.test(val) ||
      !/[1-9]/.test(val) ||
      (key === "Sats" && val.includes("."))
    )
      throw Error("Check " + label + ".");
    order[key] = val;
  }
  await run(async (task) => {
    status("Checking the market and wallet…");
    const q = await sdk("quote", { slot: m.slot, order });
    const v = q.view;
    if (q.download) {
      task.set("Loading market proof data…");
      await material(v.Relation);
    }
    if (m !== marketView || m.slot !== sender || !trading) {
      await sdk("cancel");
      throw Error("Market changed. Preview again.");
    }
    pending = {
      slot: m.slot,
      version: q.version,
      market: true,
      d: { Action: "market", Ticker: v.Ticker, Mode: v.Mode, Source: nets[1] },
    };
    status();
    modal(
      "Confirm " + marketLabels[a].toLowerCase(),
      '<div class="details">' +
        row("Wallet", walletLabel(m.slot, nets[1])) +
        row(poolTab ? "AMM" : "Limit Order", v.Ticker + " / sat") +
        row("Contract", v.ContractID) +
        (["deploy", "close"].includes(a) ? "" : row("Holding mode", v.Mode)) +
        fields.map(([key, label]) => row(label, v[key])).join("") +
        (cancel
          ? row("Order #" + v.Order, v.Side + " " + v.Remaining + " @ " + v.UnitPrice + " sat")
          : "") +
        (v.FundingSats !== "0" ? row("Native funding", v.FundingSats + " sat") : "") +
        (v.ServiceSats !== "0" ? row("Service fee included", v.ServiceSats + " sat") : "") +
        row("Network fee", v.NetworkGas + " sat") +
        row("Execution fee", v.ExecutionGas + " sat") +
        row("Settlement reserve", v.ResultGas + " sat") +
        '</div><label class="risk"><input type="checkbox" id="disclose"> I understand the trading addresses, asset, price and quantity are public.</label>' +
        button("sign", "Sign and submit", "primary"),
    );
    const confirm = $("modal").querySelector('[data-do="sign"]');
    confirm.disabled = true;
    $("disclose").onchange = (e) => (confirm.disabled = !e.target.checked);
  }, "Reviewing market order…");
}
async function marketList(seq) {
  const kind = poolTab ? "amm.tc" : "limitorder.tc";
  let rows = [],
    pin = "",
    branch;
  for (;;) {
    const page = await json(
      "/demo/explore?markets=1" + (pin ? "&view=" + pin + "&offset=" + rows.length : ""),
    );
    if (seq !== marketSeq || !trading) return;
    if (page.Instance !== saved || (pin && pin !== page.View)) throw Error("Network changed");
    pin = page.View;
    branch = page.Branch;
    rows.push(...page.Markets);
    if (rows.length >= page.Total) break;
    if (!page.Markets.length) throw Error("Empty market page");
  }
  const active = rows.filter((r) => r.Template === kind && !r.Closed);
  $("marketList").innerHTML = active
    .map((r) =>
      button(
        "mk-pick-" + r.Ticker,
        esc(r.Ticker) + " / sat" + (r.Last ? " · " + esc(r.Last) : ""),
        "chip",
      ),
    )
    .join(" ");
  const item = active.find((r) => r.Ticker === $("marketTicker").value.trim());
  if (!item) {
    if (!active.length) $("marketList").textContent = "No active markets yet.";
    else if (!pair || !funded()) marketNote("Select a market above to see its details.");
    return;
  }
  const detail = await json(
    "/demo/explore?markets=1&contract=" + encodeURIComponent(item.Contract),
  );
  if (seq !== marketSeq || !trading || detail.Branch !== branch || detail.Instance !== saved)
    return;
  const title = esc(item.Ticker) + " / sat";
  if (!pair || !funded()) {
    $("marketBody").innerHTML =
      '<div class="card"><h2>' +
      title +
      "</h2>" +
      (poolTab
        ? row("Token reserve", (item.Reserve || "0") + " " + item.Ticker) +
          row("Native reserve", (item.Sats || "0") + " sat")
        : orderDepth(
            [
              ...(detail.Bids || []).map((x) => ({ ...x, Side: "buy" })),
              ...(detail.Asks || []).map((x) => ({ ...x, Side: "sell" })),
            ],
            false,
          )) +
      button("mk-wallet", "Open wallets to trade", "primary") +
      "</div>";
  }
  $("tape").hidden = false;
  $("tape").innerHTML =
    "<h2>Recent trades · " +
    title +
    "</h2>" +
    (detail.Trades.length
      ? '<div class="tradeRow"><b>Block</b><b>Price (sat)</b><b>Quantity</b><b>Total (sat)</b></div>' +
        detail.Trades.slice(0, 10)
          .map(
            (t) =>
              '<div class="tradeRow">' +
              [t.Height, t.Price, t.Amount, t.Sats]
                .map((x) => "<span>" + esc(x) + "</span>")
                .join("") +
              "</div>",
          )
          .join("")
      : "<p>No trades yet.</p>");
}
