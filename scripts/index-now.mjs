/**
 * Tells search engines that take part in IndexNow (Bing, Yandex, Seznam, Naver;
 * Bing also feeds DuckDuckGo, Yahoo and Copilot) that the pages changed.
 * Google does not take part: use Search Console (docs/REFERENCEMENT.md).
 *
 *   npm run index-now                               every page of the sitemap
 *   npm run index-now -- /activities /fr/activities only these pages
 *   npm run index-now -- --dry-run                  shows the list, sends nothing
 *
 * Run it after a deployment that changes the pages. The key is public by design:
 * public/<key>.txt proves that the request comes from the owner of the website.
 */
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://agadirtourshub.com").replace(/\/$/, "");
const KEY = "2b8da88fccfb20dcdfee5c7d46d429a7";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const paths = args.filter((a) => a !== "--dry-run");

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.text();
}

const keyLocation = `${SITE}/${KEY}.txt`;
if ((await get(keyLocation).catch(() => "")).trim() !== KEY) {
  console.error(`${keyLocation} does not hold the key yet: deploy the website first.`);
  process.exitCode = 1;
} else {
  await announce();
}

async function announce() {
  const urlList = paths.length ? paths.map((p) => new URL(p, SITE).href) : [...(await get(`${SITE}/sitemap.xml`)).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  console.log(`${urlList.length} pages`);
  if (dryRun) {
    console.log(urlList.join("\n"));
  } else {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation, urlList }),
    });
    // 200: received. 202: received, the key will be checked.
    console.log(res.ok ? `Sent (${res.status}).` : `Refused: ${res.status} ${await res.text()}`);
    process.exitCode = res.ok ? 0 : 1;
  }
}
