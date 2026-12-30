// Run against the dedicated loopback demo using the existing PWA dependency.
const {
  chromium,
} = require("../../sat20wallet_dev/pwa/node_modules/playwright");
const { randomBytes } = require("node:crypto");
const assert = require("node:assert/strict");
const host = "http://127.0.0.1:18480";
const balanceTimeout = 240000;
async function accept() {
  const [only] = process.argv.slice(2);
  if (
    process.argv.length > 3 ||
    (only !== undefined && !["--c", "--t"].includes(only))
  )
    throw Error("usage: node accept.cjs [--c | --t]");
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
          return $("#water").innerText.split("Settled").length === 11;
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
      const limit = btc.mode === "C" && btc.action === "mint";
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
    await p.selectOption("#mode", mode === "T" ? "0" : "1");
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
    await balance(who, 2, mode === "T" ? 1000 : 0, mode === "C" ? 1000 : 0);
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
accept().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
