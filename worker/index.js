// PrintPack Studio — Cloudflare Worker (Edge-Cached Static Assets + Creem Webhook + KV License Verification)

const RAW_BASE = 'https://raw.githubusercontent.com/lai95277/printpack-studio/main/public/';

const ALLOWED_ASSETS = {
  '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/index.html': { file: 'index.html', type: 'text/html; charset=utf-8' },
  '/styles.css': { file: 'styles.css', type: 'text/css; charset=utf-8' },
  '/app.js': { file: 'app.js', type: 'application/javascript; charset=utf-8' },
  '/engine/dpi-writer.js': { file: 'engine/dpi-writer.js', type: 'application/javascript; charset=utf-8' },
  '/engine/zip-builder.js': { file: 'engine/zip-builder.js', type: 'application/javascript; charset=utf-8' },
  '/engine/pdf-guide.js': { file: 'engine/pdf-guide.js', type: 'application/javascript; charset=utf-8' },
  '/engine/mockup-studio.js': { file: 'engine/mockup-studio.js', type: 'application/javascript; charset=utf-8' },
  '/size-chart.html': { file: 'size-chart.html', type: 'text/html; charset=utf-8' },
  '/etsy-20mb-guide.html': { file: 'etsy-20mb-guide.html', type: 'text/html; charset=utf-8' },
  '/sizes/dpi-checker.js': { file: 'sizes/dpi-checker.js', type: 'application/javascript; charset=utf-8' },
  '/sizes/24x36-pixels-300-dpi.html': { file: 'sizes/24x36-pixels-300-dpi.html', type: 'text/html; charset=utf-8' },
  '/sizes/18x24-pixels-300-dpi.html': { file: 'sizes/18x24-pixels-300-dpi.html', type: 'text/html; charset=utf-8' },
  '/sizes/16x20-pixels-300-dpi.html': { file: 'sizes/16x20-pixels-300-dpi.html', type: 'text/html; charset=utf-8' },
  '/sizes/11x14-pixels-300-dpi.html': { file: 'sizes/11x14-pixels-300-dpi.html', type: 'text/html; charset=utf-8' },
  '/sizes/8x10-pixels-300-dpi.html': { file: 'sizes/8x10-pixels-300-dpi.html', type: 'text/html; charset=utf-8' },
  '/sizes/5x7-pixels-300-dpi.html': { file: 'sizes/5x7-pixels-300-dpi.html', type: 'text/html; charset=utf-8' },
  '/sizes/a4-pixels-300-dpi.html': { file: 'sizes/a4-pixels-300-dpi.html', type: 'text/html; charset=utf-8' },
  '/sizes/a3-pixels-300-dpi.html': { file: 'sizes/a3-pixels-300-dpi.html', type: 'text/html; charset=utf-8' },
  '/sizes/a2-pixels-300-dpi.html': { file: 'sizes/a2-pixels-300-dpi.html', type: 'text/html; charset=utf-8' },
  '/sizes/etsy-5-aspect-ratios-guide.html': { file: 'sizes/etsy-5-aspect-ratios-guide.html', type: 'text/html; charset=utf-8' },
  '/terms.html': { file: 'terms.html', type: 'text/html; charset=utf-8' },
  '/privacy.html': { file: 'privacy.html', type: 'text/html; charset=utf-8' },
  '/refund.html': { file: 'refund.html', type: 'text/html; charset=utf-8' },
  '/robots.txt': { file: 'robots.txt', type: 'text/plain; charset=utf-8' },
  '/sitemap.xml': { file: 'sitemap.xml', type: 'application/xml; charset=utf-8' }
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function hexFromBuffer(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifyCreemSignature(rawBody, signatureHeader, secret) {
  if (!signatureHeader || !secret) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(rawBody));
  const computed = hexFromBuffer(sig);
  return timingSafeEqual(computed.toLowerCase(), signatureHeader.trim().toLowerCase());
}

function generateLicenseKey() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randBytes = new Uint8Array(12);
  crypto.getRandomValues(randBytes);
  const seg = (start) =>
    Array.from(randBytes.subarray(start, start + 4))
      .map((b) => chars[b % chars.length])
      .join('');
  return `PP-${seg(0)}-${seg(4)}-${seg(8)}`;
}

async function validateWithCreemApi(key, apiKey) {
  if (!apiKey) return null;
  const res = await fetch('https://api.creem.io/v1/licenses/validate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey
    },
    body: JSON.stringify({ key })
  });
  if (!res.ok) return { valid: false };
  const data = await res.json();
  const active = data?.status === 'active' || data?.valid === true;
  return { valid: active, tier: active ? 'pro' : 'free', source: 'creem-api' };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Public frontend config
    if (url.pathname === '/api/config' && request.method === 'GET') {
      return jsonResponse({
        checkoutUrl: env.CREEM_CHECKOUT_URL || '',
        mode: 'production'
      });
    }

    // License key verification endpoint
    if (url.pathname === '/api/license/verify' && request.method === 'POST') {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ valid: false, error: 'Malformed JSON body.' }, 400);
      }

      const key = String(body?.key || '').trim().toUpperCase();
      if (!key) {
        return jsonResponse({ valid: false, error: 'License key is required.' }, 400);
      }

      if (env.LICENSES) {
        const record = await env.LICENSES.get(`lic:${key}`, 'json');
        if (record && record.status === 'active') {
          console.log(JSON.stringify({ event: 'license_verified', source: 'kv', keyPrefix: key.slice(0, 7) }));
          return jsonResponse({ valid: true, tier: 'pro', source: 'kv' });
        }
      }

      if (env.CREEM_API_KEY) {
        try {
          const creemRes = await validateWithCreemApi(key, env.CREEM_API_KEY);
          if (creemRes?.valid) {
            console.log(JSON.stringify({ event: 'license_verified', source: 'creem', keyPrefix: key.slice(0, 7) }));
            return jsonResponse(creemRes);
          }
        } catch (err) {
          console.error(JSON.stringify({ event: 'creem_validate_error', message: err.message }));
        }
      }

      return jsonResponse({ valid: false, error: 'License key not found or inactive.' }, 404);
    }

    // Creem Webhook receiver (checkout.completed / refund.created)
    if (url.pathname === '/api/creem/webhook' && request.method === 'POST') {
      const rawBody = await request.text();
      const sig = request.headers.get('creem-signature') || '';
      const ok = await verifyCreemSignature(rawBody, sig, env.CREEM_WEBHOOK_SECRET);
      if (!ok) {
        console.warn(JSON.stringify({ event: 'webhook_invalid_signature' }));
        return jsonResponse({ error: 'Invalid signature' }, 401);
      }

      let payload;
      try {
        payload = JSON.parse(rawBody);
      } catch {
        return jsonResponse({ error: 'Invalid JSON' }, 400);
      }

      const eventType = payload?.eventType || payload?.type || '';
      const orderId = payload?.object?.order?.id || payload?.object?.id || 'unknown';
      const email = payload?.object?.customer?.email || '';
      const creemLicenseKey = payload?.object?.license?.key || '';

      if (eventType === 'checkout.completed' && env.LICENSES) {
        const key = (creemLicenseKey || generateLicenseKey()).toUpperCase();
        await env.LICENSES.put(
          `lic:${key}`,
          JSON.stringify({
            status: 'active',
            tier: 'pro',
            orderId,
            email,
            createdAt: new Date().toISOString()
          })
        );
        await env.LICENSES.put(`order:${orderId}`, key);
        console.log(JSON.stringify({ event: 'license_provisioned', orderId, keyPrefix: key.slice(0, 7) }));
      } else if (eventType === 'refund.created' && env.LICENSES) {
        const key = await env.LICENSES.get(`order:${orderId}`);
        if (key) {
          await env.LICENSES.put(
            `lic:${key}`,
            JSON.stringify({ status: 'revoked', orderId, revokedAt: new Date().toISOString() })
          );
          console.log(JSON.stringify({ event: 'license_revoked', orderId }));
        }
      }

      return jsonResponse({ received: true });
    }

    // Serve native Workers Static Assets if bound
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    // Allowlisted edge-cached static delivery from GitHub origin
    const asset = ALLOWED_ASSETS[url.pathname];
    if (asset && (request.method === 'GET' || request.method === 'HEAD')) {
      const upstream = await fetch(RAW_BASE + asset.file, {
        cf: { cacheTtl: 300, cacheEverything: true }
      });
      if (!upstream.ok) {
        return new Response('Asset temporarily unavailable', { status: 502 });
      }
      return new Response(request.method === 'HEAD' ? null : upstream.body, {
        status: 200,
        headers: {
          'Content-Type': asset.type,
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    }

    return new Response('Not Found', { status: 404 });
  }
};
