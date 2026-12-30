// Run against the dedicated loopback demo using the existing PWA dependency.
const {
  chromium,
} = require("../../sat20wallet_dev/pwa/node_modules/playwright");
const { randomBytes } = require("node:crypto");
const assert = require("node:assert/strict");
const host = "http://127.0.0.1:18480";
const balanceTimeout = 240000;
async function accept(only) {
  if (
    process.argv.length > 3 ||
    (only !== undefined && !["--c", "--t", "--m", "--market-t", "--market-c"].includes(only))
  )
    throw Error("usage: node accept.cjs [--c | --t | --m | --market-t | --market-c]");
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const p = await browser.newPage();
  p.setDefaultTimeout(90000);
  const code = "a" + randomBytes(4).toString("hex"),
    pass = randomBytes(20).toString("hex");
  const button = (op) => p.locator('[data-do="' + op + '"]').first();
  const stage = (msg) => console.log(new Date().toISOString(), msg);
  let broadcasts = 0;
  p.on("request", (r) => {
    if (r.url() === host + "/v1/xap/broadcast" && r.method() === "POST")
      broadcasts++;
  });
  p.on("pageerror", (e) => console.log("page error", e.message.slice(0, 160)));
  p.on("console", (m) => {
    if (m.type() === "error") console.log("browser", m.text().slice(0, 160));
  });
  p.on("response", (r) => {
    if (!r.ok())
      console.log("http", r.status(), new URL(r.url()).pathname.slice(0, 52));
  });
  // render() can replace the form before run() and the balance read finish.
  async function ready(want = {}, timeout = 90000, page = p) {
    const done = await page.waitForFunction(
      (want) => {
        const $ = (s) => document.querySelector(s);
        const warning = $("#message.warn");
        if (warning) throw Error(warning.innerText);
        for (const row of document.querySelectorAll(
          "#water p, #activity .rec",
        )) {
          if (/Failed|Unverified/.test(row.innerText)) throw Error(row.innerText);
        }
        const form = $("#action");
        if (
          !form ||
          form.inert ||
          form.hasAttribute("aria-busy") ||
          (typeof reading !== "undefined" && reading)
        )
          return false;
        if (!$(want.selector || '#action [data-do="preview"]')) return false;
        if (want.submitted)
          return (
            !$("dialog[open]") && $("#message").innerText.includes("Submitted")
          );
        if (
          want.ticker &&
          ($("#ticker")?.value !== want.ticker ||
            !$("#action .hint")?.innerText.startsWith(
              want.ticker + " (" + want.mode + ") · Batch",
            ))
        )
          return false;
        if (want.funded)
          return $("#water").innerText.split("Settled").length === 13;
        if (want.balance) {
          const [i, j, t, c] = want.balance;
          const cells = document
            .querySelectorAll(".wallet")
            [i]?.querySelectorAll(".line")
            [j]?.querySelectorAll("b");
          return (
            cells?.[0]?.innerText === String(t) &&
            cells?.[1]?.innerText === String(c)
          );
        }
        return true;
      },
      want,
      { timeout },
    );
    await done.dispose();
  }
  async function unlock() {
    await ready({ selector: "#open" });
    await p.fill("#pass", pass).catch(() => {
      throw Error("Could not fill the wallet passphrase");
    });
    await p.click("#open");
    await ready({}, balanceTimeout);
  }
  async function claim() {
    const receipts = [];
    const collect = (r) => {
      if (r.url() === host + "/demo/claim" && r.request().method() === "POST")
        receipts.push(r);
    };
    p.on("response", collect);
    try {
      await button("claim").click();
      await ready();
    } finally {
      p.off("response", collect);
    }
    assert.equal(receipts.length, 2, "expected two /demo/claim responses");
    for (const [i, r] of receipts.entries()) {
      assert.equal(r.status(), 200, "claim " + (i + 1) + " HTTP " + r.status());
      assert.equal(
        (await r.json()).accepted,
        true,
        "claim " + (i + 1) + " not accepted",
      );
    }
    stage("both claims accepted");
    await ready({ funded: true }, 180000);
  }
  async function tab(op) {
    await button(op).click();
    await ready({ selector: '#action [data-do="' + op + '"].selected' });
  }
  async function sender(who) {
    const value = String(who);
    if ((await p.inputValue("#sender")) !== value)
      await p.selectOption("#sender", value);
    await ready();
    assert.equal(await p.inputValue("#sender"), value);
  }
  let btcQuote;
  async function pay(label) {
    await ready();
    const prev = await p.locator("#message").textContent();
    assert.equal(await button("preview").innerText(), "Preview " + label);
    await button("preview").click();
    await ready({ selector: 'dialog[open] [data-do="sign"]' }, 150000);
    assert.equal(
      await p.locator("dialog[open] h2").innerText(),
      "Confirm " + label,
    );
    const protocol = await p.locator("dialog[open] .row").filter({
      hasText: "Protocol fee",
    }).innerText();
    assert.match(protocol, /\d+ sat$/, protocol);
    const btc = await p.evaluate(() => {
      if (pending.d.Source !== nets[0]) return null;
      return { mode: pending.d.Mode, action: pending.d.Action };
    });
    if (btc) {
      const line = await p.locator("dialog[open] .row").filter({
        hasText: "Network fee",
      }).innerText();
      const match = /Network fee( limit)?\s*(\d+) sat \((\d+) sat\/vB\)/.exec(line);
      assert(match, line);
      const limit = btc.mode === "M" || btc.mode === "C" && btc.action === "mint";
      assert.equal(Boolean(match[1]), limit);
      assert.equal(Number(match[3]), 1);
      btcQuote = { ...btc, limit, sats: Number(match[2]) };
    }
    await button("sign").click();
    await ready({ submitted: true }, 150000);
    assert.notEqual(await p.locator("#message").textContent(), prev);
  }
  async function balance(i, j, t, c) {
    const card = p
      .locator(".wallet")
      .nth(i)
      .locator(".line")
      .nth(j)
      .locator("b");
    await ready({ balance: [i, j, t, c] }, balanceTimeout);
    assert.deepEqual(await card.allTextContents(), [String(t), String(c)]);
    if (btcQuote) {
      const { id, chain } = await p.evaluate(() => history[0]);
      const res = await p.request.get(host + "/demo/explore?chain=" + chain + "&tx=" + id);
      assert.equal(res.status(), 200);
      const { host: tx, tx: txid } = await res.json();
      assert.equal(txid, id);
      const sum = (items) => items.reduce((v, x) => v + Number(x.sats), 0);
      const paid = sum(tx.inputs) - sum(tx.outputs);
      const vbytes = Math.ceil(tx.weight / 4);
      assert.equal(paid, Number(tx.fee));
      assert.equal(paid, vbytes);
      if (btcQuote.limit) assert(paid <= btcQuote.sats);
      else assert.equal(paid, btcQuote.sats);
      stage(`${btcQuote.mode} ${btcQuote.action} preview=${btcQuote.sats} paid=${paid} vB=${vbytes}`);
      btcQuote = null;
    }
  }
  async function send(who, from, to, n) {
    assert.equal(await button("send").innerText(), "Transfer");
    await tab("send");
    await sender(who);
    assert.equal(await p.inputValue("#target"), String(1 - who));
    await p.selectOption("#src", String(from));
    await p.selectOption("#dst", String(to));
    await p.fill("#amount", String(n));
    if (from === 0 && to === 0) {
      const submitted = broadcasts;
      const before = await p.evaluate(() => history.length);
      assert.equal(await button("convert").innerText(), "Mode conversion · Coming soon");
      await button("convert").click();
      await ready();
      assert.match(await p.locator("#message").innerText(), /Mode conversion is in development/);
      assert.equal(await p.locator("dialog[open]").count(), 0);
      assert.equal(await button("sign").isVisible(), false);
      assert.equal(await p.evaluate(() => pending == null), true);
      assert.equal(await p.evaluate(() => history.length), before);
      assert.equal(broadcasts, submitted);
    }
    await pay("Transfer");
  }
  async function inspect(q) {
    const res = await p.request.get(host + "/demo/explore?q=" + q);
    assert(res.ok());
    return (await res.json()).rows;
  }
  async function marketFlow(mode) {
    const col = mode === "T" ? 0 : 1;
    const amountAt = (i, j, n) => balance(i, j, col ? 0 : n, col ? n : 0);
    const snapshot = () => p.evaluate(k => balances.map((r,i) => [r[1].sats, holding(i,1)[k]]), col);
    if (mode === "M") {
      await tab("mint");
      await button("demom").click();
      await ready({ ticker: "demom", mode }, balanceTimeout);
    }
    // A fresh ticker makes this flow repeatable on an existing chain.
    await tab("deploy");
    await p.selectOption("#issuance", "0");
    await p.selectOption("#mode", String(["T","C","M"].indexOf(mode)));
    await p.fill("#draft", code);
    await pay("Deploy");
    await ready({ ticker: code, mode }, balanceTimeout);
    await tab("mint");
    await pay("Mint");
    await amountAt(0, 0, 1000);
    await send(0, 0, 0, 600);
    await amountAt(1, 0, 600);
    const native = mode === "M" ? 500 : 440;
    await send(1, 0, 1, native);
    await amountAt(0, 1, native);
    if (mode === "M") {
      await send(0, 1, 2, 60);
      await balance(1, 2, 0, 60);
      const rows = (await inspect("")).filter((r) => r.Kind === "transfer" && r.Mode === "M");
      assert(rows.length >= 3 && rows.every((r) => !("Ticker" in r) && !("Value" in r)));
      await p.reload();
      await unlock();
      await ready({ ticker: code, mode: "M" }, balanceTimeout);
      await balance(0, 1, 0, 440);
      await balance(1, 2, 0, 60);
      stage("M mint, local payment, BTC to SatoshiNet to ETH, privacy and recovery");
    } else {
      await sender(0);
    }
    await p.click("#trade");
    const waitMarket = () => ready({ selector: '#marketBody [data-do="mk-review"]' }, balanceTimeout);
    const trader = async (i) => {
      await p.selectOption("#trader", String(i));
      await waitMarket();
    };
    const settled = async (before) => {
      await p.waitForFunction(
        (n) => {
          const warn = document.querySelector("#message.warn");
          if (warn) throw Error(warn.textContent);
          return (
            !busy &&
            !reading &&
            !pending &&
            !receiptWork &&
            history[0]?.id !== n &&
            marketView &&
            heads &&
            marketView.height >= heads[1] &&
            lastView
          );
        },
        before,
        { timeout: balanceTimeout },
      );
      await waitMarket();
    };
    const execute = async (op, values = {}) => {
      stage("review " + op);
      const before = await p.evaluate(() => history[0]?.id);
      const count = broadcasts;
      if (op === "cancel") await p.locator('[data-do^="mk-cancel-"]').first().click();
      else {
        await button("mk-act-" + op).click();
        for (const [key, v] of Object.entries(values)) await p.fill("#mk" + key, v);
        await button("mk-review").click();
      }
      await ready({ selector: "dialog[open] #disclose" }, balanceTimeout);
      assert(await button("sign").isDisabled());
      await p.check("#disclose");
      await button("sign").click();
      await settled(before);
      assert.equal(broadcasts, count + 1);
      stage("settled " + op);
    };
    await trader(0);
    assert.deepEqual(await p.evaluate(() => balances.map((r) => r[1].sats)), [50000, 50000]);
    const before = await p.evaluate(() => history[0]?.id);
    await button("mk-topup").click();
    await ready({ selector: 'dialog[open] [data-do="sign"]' });
    await button("sign").click();
    await settled(before);
    await p.click("#limit");
    await waitMarket();
    // Dismissing a reviewed market action must discard the signing ticket.
    const count = broadcasts;
    await button("mk-review").click();
    await ready({ selector: "dialog[open] #disclose" }, balanceTimeout);
    await button("close").click();
    assert.equal(await p.evaluate(() => pending), null);
    assert.equal(broadcasts, count);
    await execute("deploy");
    await execute("sell", { Amount: "100", Price: "100" });
    await trader(1);
    await execute("buy", { Amount: "10", Price: "100" });
    await amountAt(1, 1, 10);
    await trader(0);
    assert.equal(await p.evaluate(() => marketView.orders.find((x) => x.Mine).Amount), "90");
    await execute("cancel");
    await amountAt(0, 1, 430);
    assert.equal(await p.evaluate(() => marketView.orders.length), 0);
    await p.click("#amm");
    await waitMarket();
    await execute("deploy", { Amount: "250", Sats: "25000" });
    await execute("add", { Amount: "250", Sats: "25000" });
    assert.equal(await p.evaluate(() => marketView.main.Reserve), "250");
    await trader(1);
    await execute("buy", { Sats: "2000", Minimum: "1" });
    const after = BigInt((await snapshot())[1][1]);
    assert(after > 10n);
    await execute("sell", { Amount: "1", Minimum: "1" });
    await trader(0);
    const shares = await p.evaluate(() => marketView.main.Owned);
    assert(BigInt(shares.split(".")[0]) > 0n);
    await execute("remove", { Amount: shares });
    assert(!Number(await p.evaluate(() => marketView.main.Owned)));
    if (mode !== "M") {
      stage("PASS " + mode + " order book and AMM");
      return;
    }
    const restored = await snapshot();
    await p.reload();
    await unlock();
    await ready({ ticker: code, mode }, balanceTimeout);
    assert.deepEqual(await snapshot(), restored);
    const visitor = await browser.newPage();
    try {
      await visitor.goto(host);
      await visitor.locator("#trade").click();
      const pick = visitor.locator('[data-do="mk-pick-' + code + '"]');
      await pick.click();
      await visitor.locator("#tape .tradeRow").nth(2).waitFor();
      assert.match(await visitor.locator("#marketBody").innerText(), /Token reserve/);
      await visitor.locator("#limit").click();
      await pick.click();
      await visitor.locator("#tape .tradeRow").nth(1).waitFor();
      assert.match(await visitor.locator("#marketBody").innerText(), /Asks/);
      assert.equal(await visitor.locator('[data-do="mk-review"]').count(), 0);
      stage("unlocked signing not required to see public markets");
    } finally {
      await visitor.close();
    }
    await issueETH("M", 0);
    stage("PASS M wallets, order book and AMM");
  }
  async function publicTransfers() {
    await tab("deploy");
    await p.fill("#draft", code);
    await pay("Deploy");
    await ready({ ticker: code, mode: "T" }, balanceTimeout);
    await tab("mint");
    await pay("Mint");
    await balance(0, 0, 1000, 0);
    stage("T mint settled");
    await send(0, 0, 0, 300);
    await balance(1, 0, 300, 0);
    await balance(0, 0, 700, 0);
    assert(
      (await inspect(code)).some(
        (r) => r.Value === "300" && r.Kind === "transfer" && r.From && r.To,
      ),
    );
    await send(1, 0, 1, 100);
    await balance(0, 1, 100, 0);
    stage("native registration settled");
    await send(0, 1, 2, 40);
    await balance(1, 2, 40, 0);
    await send(0, 0, 2, 30);
    // Reopen during registration. No wallet is needed for the background
    // relay and reopening must not repeat the signed host transaction.
    const submitted = broadcasts;
    await p.reload();
    await unlock();
    await balance(1, 2, 70, 0);
    assert.equal(broadcasts, submitted);
    assert.equal(
      (await inspect(code)).filter((r) => r.Kind === "transfer" && r.Value === "30").length,
      1,
    );
    stage("direct and native ETH arrivals settled");
    await send(1, 2, 0, 10);
    await balance(0, 0, 680, 0);
    stage("ETH return to BTC settled");

    await issueETH("T", 0);
  }
  async function issueETH(mode, who) {
    const ethName = "7" + randomBytes(4).toString("hex");
    await tab("deploy");
    await sender(who);
    await p.selectOption("#issuance", "1");
    await p.selectOption("#mode", String(["T","C","M"].indexOf(mode)));
    await p.fill("#draft", ethName);
    await pay("Deploy");
    const count = broadcasts;
    await p.reload();
    await unlock();
    await ready({ ticker: ethName, mode }, balanceTimeout);
    assert.equal(broadcasts, count);
    await tab("mint");
    await sender(who);
    await pay("Mint");
    await balance(who, 2, mode === "T" ? 1000 : 0, mode !== "T" ? 1000 : 0);
    const history = await inspect(ethName);
    const single = (kind) => {
      const rows = history.filter((r) => r.Kind === kind);
      assert.equal(rows.length, 1, kind);
      return rows[0];
    };
    const deploy = single("deploy"), listing = single("listing"), mint = single("mint");
    assert.equal(listing.Anchor, deploy.Tx);
    assert.equal(deploy.Anchor, listing.Tx);
    assert.equal(listing.SourceChain, deploy.Chain);
    assert.notEqual(listing.Chain, deploy.Chain);
    assert.equal(mint.Chain, deploy.Chain);
    assert(mint.Height >= deploy.At && deploy.At >= deploy.Height + 129);
    assert.equal(mint.Mode, mode);
    stage("ETH " + mode + " ticker registered and minted on the original chain");
  }
  try {
    await p.goto(host);
    assert.equal(await p.locator("html").getAttribute("lang"), "en");
    await unlock();
    stage("wallets created");
    await claim();
    stage("funded");
    if (only === "--m" || only?.startsWith("--market-")) {
      await marketFlow(only.slice(-1).toUpperCase());
      return;
    }
    if (only !== "--c") await publicTransfers();
    if (only === "--t") {
      stage("PASS T transfers");
      return;
    }
    await tab("mint");
    await button("democ").click();
    await ready({ ticker: "democ", mode: "C" }, balanceTimeout);
    await sender(0);
    await pay("Mint");
    await balance(0, 0, 0, 1000);
    stage("C mint settled");
    await send(0, 0, 0, 35);
    await balance(1, 0, 0, 35);
    await send(1, 0, 1, 15);
    await balance(0, 1, 0, 15);
    stage("C transfer to native settled");
    await p.reload();
    await unlock();
    await ready({ ticker: "democ", mode: "C" }, balanceTimeout);
    await balance(0, 0, 0, 965);
    await balance(1, 0, 0, 20);
    await issueETH("C", 1);
    const guest = await browser.newPage();
    await guest.goto(host);
    await ready({ selector: "#open" }, 90000, guest);
    await guest.click("#book");
    await ready({ selector: "#book.active" }, 90000, guest);
    await guest.fill("#lookup", "sat");
    await guest.press("#lookup", "Enter");
    await guest.locator("#results .rec").filter({ hasText: "sat (T)" }).first().waitFor();
    assert.doesNotMatch(await guest.innerText("body"), /xap::|\p{Script=Han}/u);
    await guest.fill("#lookup", "democ");
    await guest.press("#lookup", "Enter");
    await ready({ selector: '#results [data-do="termsdemoc"]' }, 90000, guest);
    await guest.getByText("Amount hidden", { exact: true }).first().waitFor();
    await guest.locator("#results .rec").filter({ hasText: "Amount hidden" }).first().click();
    const fee = guest.locator("dialog .virtual .legHead").filter({
      has: guest.getByText("Protocol fee", { exact: true }),
    });
    assert.match(await fee.locator("b").innerText(), /^\d+ sat$/);
    await guest.keyboard.press("Escape");
    const privateRows = (await inspect("democ")).filter(
      (r) => r.Kind === "transfer" && r.Mode === "C",
    );
    assert(
      privateRows.length >= 2 && privateRows.every((r) => !("Value" in r)),
    );
    stage("PASS wallet recovery and public privacy");
  } catch (e) {
    console.log(
      "state",
      await p
        .evaluate(() => ({
          market: document.getElementById("marketBody")?.innerText.slice(0,600),
          health: document.getElementById("health")?.innerText,
          tab: document.querySelector("#action .selected")?.dataset.do,
          busy: document.getElementById("action")?.inert,
          reading: typeof reading !== "undefined" && reading,
          funding: document.getElementById("water")?.innerText,
          dialog: document.querySelector("dialog[open] h2")?.innerText,
        }))
        .catch(() => "unavailable"),
    );
    console.log(
      "message",
      (
        await p
          .locator("#message")
          .textContent({ timeout: 500 })
          .catch(() => "")
      )?.slice(0, 200),
    );
    console.log(
      "wallets",
      (await p.locator(".wallet").allTextContents()).map((x) =>
        x.slice(0, 160),
      ),
    );
    throw e;
  } finally {
    await browser.close();
  }
}
async function main() {
  const [only] = process.argv.slice(2);
  await accept(only);
  if (!only) await accept("--m");
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
