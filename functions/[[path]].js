// troop2and7 — a pass-through to TroopKit that adds the TroopKit Mobile layout.
// Every request is forwarded to www.troopkit.com as-is. Nothing is stored or logged here:
// logins and cookies go straight through to TroopKit and back to the parent's phone.

const ORIGIN_HOST = 'www.troopkit.com';
const ORIGIN = 'https://' + ORIGIN_HOST;
const SCRIPT_PATH = '/_tkm/troopkit-mobile.js';
const TROOPKIT_URL = /^(https?:)?\/\/(www\.)?troopkit\.com/i;

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // Our own files (the mobile layout script) come from this site, not TroopKit
  if (url.pathname.startsWith('/_tkm/')) return env.ASSETS.fetch(request);

  // ---- forward the request to TroopKit ----
  const target = new URL(url.pathname + url.search, ORIGIN);
  const headers = new Headers(request.headers);
  for (const h of ['host', 'cf-connecting-ip', 'cf-ipcountry', 'cf-ray', 'cf-visitor', 'x-forwarded-for', 'x-forwarded-proto', 'x-real-ip']) headers.delete(h);
  for (const h of ['origin', 'referer']) {
    const v = headers.get(h);
    if (v) headers.set(h, v.replace(url.origin, ORIGIN));
  }
  const hasBody = !['GET', 'HEAD'].includes(request.method);
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    redirect: 'manual'
  });

  // ---- send TroopKit's answer back, pointed at this site ----
  const out = new Headers(upstream.headers);
  out.set('X-Robots-Tag', 'noindex, nofollow');
  out.delete('content-security-policy');

  const loc = out.get('location');
  if (loc) out.set('location', loc.replace(TROOPKIT_URL, url.origin));

  // Cookies: drop the TroopKit domain so the phone keeps them for this site
  const cookies = upstream.headers.getSetCookie ? upstream.headers.getSetCookie() : [];
  if (cookies.length) {
    out.delete('set-cookie');
    for (const c of cookies) out.append('set-cookie', c.replace(/;\s*domain=[^;]*/gi, ''));
  }

  const response = new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: out });
  const type = out.get('content-type') || '';
  if (!type.includes('text/html')) return response;

  // HTML: keep links on this site, make it phone-friendly, and add the mobile layout
  const fixAttr = attr => ({
    element(el) {
      const v = el.getAttribute(attr);
      if (v && TROOPKIT_URL.test(v)) el.setAttribute(attr, v.replace(TROOPKIT_URL, url.origin));
    }
  });
  return new HTMLRewriter()
    .on('a[href]', fixAttr('href'))
    .on('form[action]', fixAttr('action'))
    .on('iframe[src]', fixAttr('src'))
    .on('head', {
      element(el) {
        el.prepend('<meta name="viewport" content="width=device-width, initial-scale=1">' +
                   '<meta name="apple-mobile-web-app-capable" content="yes">' +
                   '<meta name="apple-mobile-web-app-title" content="Troop 2 & 7">' +
                   // defer: run only after the whole page has loaded (TroopKit's HTML has content after </body>)
                   `<script defer src="${SCRIPT_PATH}"></script>`, { html: true });
      }
    })
    .transform(response);
}
