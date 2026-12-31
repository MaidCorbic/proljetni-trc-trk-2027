import test, { after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { spawn } from "node:child_process";

const server = spawn("python3", ["-m", "http.server", "4173", "--bind", "127.0.0.1"], {
  stdio: "ignore",
});
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

after(() => {
  server.kill();
});

test("registration page stays closed and does not render data fields", async () => {
  await sleep(700);
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    const supabaseRequests = [];
    page.on("request", request => {
      if (request.url().includes(".supabase.co")) supabaseRequests.push(request.url());
    });
    await page.route("https://esm.sh/@supabase/supabase-js@2.49.1", route =>
      route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: `export function createClient() {
          return {
            from() {
              return { select() { return { eq() { return { single: async () => ({
                data: { registration_open: false }, error: null
              }) } } } } };
            },
            auth: { getSession: async () => ({ data: { session: null }, error: null }) }
          };
        }`,
      }),
    );
    await page.goto("http://127.0.0.1:4173/registration.html");
    await page.getByText("Javne prijave su zatvorene.", { exact: false }).waitFor();
    assert.equal(await page.locator("#registration-form").locator("input").count(), 0);
    assert.equal(await page.locator("#registration-form").locator("select").count(), 0);
    assert.equal(await page.locator("#registration-form").locator('button[type="submit"]').count(), 0);
    assert.equal(await page.locator('input[type="file"]').count(), 0);
    assert.equal(supabaseRequests.length, 0);
  } finally {
    await browser.close();
  }
});

test("registration page fails closed when settings cannot be read", async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.route("https://esm.sh/@supabase/supabase-js@2.49.1", route =>
      route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: `export function createClient() {
          return {
            from() { return { select() { return { eq() { return { single: async () => ({
              data: null, error: { message: "offline" }
            }) } } } } }; },
            auth: { getSession: async () => ({ data: { session: null }, error: null }) }
          };
        }`,
      }),
    );
    await page.goto("http://127.0.0.1:4173/registration.html");
    await page.getByText("Iz sigurnosnih razloga slanje je onemogućeno.", { exact: false }).waitFor();
    assert.equal(await page.locator("#registration-form input").count(), 0);
  } finally {
    await browser.close();
  }
});
