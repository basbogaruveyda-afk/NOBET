import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 0.65,
  });
  p.setDefaultTimeout(25000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 160));
  });
  await p.goto("http://127.0.0.1:5173/");
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await p.waitForSelector("canvas");
  await p.waitForTimeout(1200);
  await click("Duraklat");

  const time = await p.locator(".time").textContent();
  for (const layer of ["1", "2", "3", "0"])
    await p.getByLabel("Türkiye katmanı").selectOption(layer);
  const [tr] = await Promise.all([
    p.waitForEvent("download"),
    click("Türkiye PNG"),
  ]);
  assert.equal(await tr.failure(), null);
  await click("Türkiye tam ekran");
  await p.evaluate(() => document.exitFullscreen());
  const bounds = await p.locator("canvas").boundingBox();
  await p
    .locator("canvas")
    .click({ position: { x: bounds.width * 0.36, y: bounds.height * 0.42 } });
  await p.waitForSelector(".tools");
  assert.equal(await p.locator(".time").textContent(), time);
  await click("Türkiye");
  await click("Devam et");
  await p.screenshot({ path: "check.png" });
  await p.getByLabel("Görev ili").selectOption("33");
  await p.waitForSelector(".tools");
  for (const n of ["Duraklat", "Devam et", "Sıfırla", "Başlat", "Senaryo"])
    await click(n);
  await p.locator(".dialog select").selectOption("4");
  await click("Yeni deneyi başlat");
  await click("Duraklat");
  for (const n of ["Yaklaş", "Uzaklaş", "Merkezle", "Tam ekran"])
    await click(n);
  await p.evaluate(() => document.exitFullscreen());
  await p.locator("canvas").click({ position: { x: 130, y: 100 } });
  if (await p.locator(".pop").count()) await click("Kapat");
  for (const n of ["Harita PNG", "Grafik PNG", "CSV"]) {
    const [d] = await Promise.all([p.waitForEvent("download"), click(n)]);
    assert.equal(await d.failure(), null);
    console.log(d.suggestedFilename());
  }
  await click("Ayrıntılar");
  await click("Daralt");
  for (let i = 0; i < 4; i++) {
    await p.locator("aside button").nth(i).click();
    console.log(await p.locator("h1").innerText());
    if (i === 3) {
      await click("Enerji");
      await click("Tüm olaylarda süre");
      await p.getByLabel("Yangın konumu").selectOption("0");
      assert.equal(await p.locator(".study tbody tr").count(), 7);
    }
    if (i === 1) {
      await p.getByLabel("Katman").selectOption("2");
      assert.equal(await p.locator(".list tbody tr").count(), 144);
    }
  }
  await click("Sistem metodolojisi");
  await click("Kapat");
  await click("Proje ve ekip");
  await click("Demoyu başlat");
  await click("Çıkış");
  await click("Jüri sunum modu");
  await click("Çıkış");
  await click("Demo");
  assert.equal(await p.locator("canvas").count(), 2);
  await click("Çıkış");
  await p.locator("aside button").first().click();
  await p.getByLabel("Görev ili").selectOption("5");
  await click("Sistemleri karşılaştır");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
