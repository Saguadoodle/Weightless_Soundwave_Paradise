/**
 * Tencent Cloud EdgeOne Pages / Makers Edge Function
 * Route: /api/wishlist
 *
 * Bindings required in EdgeOne Makers console:
 * 1. Storage -> KV Namespace bound as variable name: WISHLIST_KV
 * 2. Settings -> Environment Variables: ADMIN_TOKEN = <your secret admin password>
 *
 * Public endpoints (audience):
 * - GET  /api/wishlist?show=<slug>&voterId=<id>  -> List ranked wishes
 * - POST /api/wishlist { action: "add", ... }    -> Add a new song wish
 * - POST /api/wishlist { action: "vote", ... }   -> Toggle 1 vote per device/voterId
 *
 * Admin-only endpoints (require header "Authorization: Bearer <ADMIN_TOKEN>"):
 * - POST   /api/wishlist { action: "verify-admin" } -> Verify admin token
 * - PATCH  /api/wishlist { show, id, ... }          -> Edit a wish entry
 * - DELETE /api/wishlist { show, id | clearAll }    -> Delete one or all entries
 */

const MAX_ITEMS = 200;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}

function getKv(env) {
  if (env && env.WISHLIST_KV) return env.WISHLIST_KV;
  if (typeof globalThis !== 'undefined' && globalThis.WISHLIST_KV) {
    return globalThis.WISHLIST_KV;
  }
  return null;
}

function getAdminToken(env) {
  if (env && typeof env.ADMIN_TOKEN === 'string' && env.ADMIN_TOKEN.trim()) {
    return env.ADMIN_TOKEN.trim();
  }
  if (
    typeof globalThis !== 'undefined' &&
    typeof globalThis.ADMIN_TOKEN === 'string' &&
    globalThis.ADMIN_TOKEN.trim()
  ) {
    return globalThis.ADMIN_TOKEN.trim();
  }
  return '';
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function checkAdminAuth(request, env) {
  const expected = getAdminToken(env);
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: '服务端尚未配置 ADMIN_TOKEN 环境变量，请先在 EdgeOne 控制台设置管理员口令。',
    };
  }
  const authHeader = request.headers.get('Authorization') || '';
  const provided = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';
  if (!timingSafeEqual(provided, expected)) {
    return {
      ok: false,
      status: 401,
      error: '管理员口令不正确或无权限执行删改操作。',
    };
  }
  return { ok: true };
}

function sanitizeShowSlug(raw) {
  const cleaned = String(raw || '2026-winter-pop').replace(/[^a-zA-Z0-9_-]/g, '');
  return cleaned || '2026-winter-pop';
}

function clampText(raw, maxLen) {
  return String(raw || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

async function loadRawList(kv, showSlug) {
  const raw = await kv.get(`wishlist:${showSlug}`);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveRawList(kv, showSlug, list) {
  await kv.put(`wishlist:${showSlug}`, JSON.stringify(list));
}

function toPublicEntries(rawList, voterId) {
  return rawList
    .map((item) => {
      const voters = Array.isArray(item.voters) ? item.voters : [];
      return {
        id: item.id,
        songTitle: item.songTitle,
        artist: item.artist || '',
        note: item.note || undefined,
        authorId: item.authorId || undefined,
        authorSignature: item.authorSignature || undefined,
        votes: voters.length,
        votedByMe: Boolean(voterId && voters.includes(voterId)),
        createdAt: item.createdAt,
      };
    })
    .sort((a, b) => {
      if (b.votes !== a.votes) return b.votes - a.votes;
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
}

export async function onRequest({ request, env }) {
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  const kv = getKv(env);
  if (!kv) {
    return json(
      {
        error: 'KV_NOT_BOUND',
        message: '尚未在 EdgeOne 控制台绑定 WISHLIST_KV 存储命名空间。',
      },
      503,
    );
  }

  const url = new URL(request.url);

  if (method === 'GET') {
    const show = sanitizeShowSlug(url.searchParams.get('show'));
    const voterId = clampText(url.searchParams.get('voterId'), 64);
    const list = await loadRawList(kv, show);
    return json({
      mode: 'remote',
      entries: toPublicEntries(list, voterId),
    });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ error: '请求体必须为有效 JSON。' }, 400);
  }

  const show = sanitizeShowSlug(body.show || url.searchParams.get('show'));
  const voterId = clampText(body.voterId || url.searchParams.get('voterId'), 64);

  if (method === 'POST') {
    const action = String(body.action || 'add');

    if (action === 'verify-admin') {
      const auth = checkAdminAuth(request, env);
      if (!auth.ok) return json({ ok: false, error: auth.error }, auth.status);
      return json({ ok: true });
    }

    if (action === 'vote') {
      const targetId = clampText(body.id, 64);
      if (!targetId || !voterId) {
        return json({ error: '缺少曲目 ID 或设备标识。' }, 400);
      }

      const list = await loadRawList(kv, show);
      let found = false;
      const next = list.map((item) => {
        if (item.id !== targetId) return item;
        found = true;
        const voters = Array.isArray(item.voters) ? [...item.voters] : [];
        const idx = voters.indexOf(voterId);
        if (idx >= 0) {
          voters.splice(idx, 1);
        } else {
          voters.push(voterId);
        }
        return { ...item, voters };
      });

      if (!found) {
        return json({ error: '未找到对应心愿曲目。' }, 404);
      }

      await saveRawList(kv, show, next);
      return json({
        mode: 'remote',
        entries: toPublicEntries(next, voterId),
      });
    }

    // Default POST action: add a new song wish
    const songTitle = clampText(body.songTitle, 40);
    if (!songTitle) {
      return json({ error: '请填写想听的歌名。' }, 400);
    }

    const artist = clampText(body.artist, 40);
    const note = clampText(body.note, 80);
    const authorId = clampText(body.authorId, 24);
    const authorSignature = clampText(body.authorSignature, 36);

    const list = await loadRawList(kv, show);
    const existingIdx = list.findIndex(
      (item) => String(item.songTitle).toLowerCase() === songTitle.toLowerCase(),
    );

    let next;
    if (existingIdx >= 0) {
      next = list.map((item, idx) => {
        if (idx !== existingIdx) return item;
        const voters = Array.isArray(item.voters) ? [...item.voters] : [];
        if (voterId && !voters.includes(voterId)) {
          voters.push(voterId);
        }
        return {
          ...item,
          artist: item.artist || artist,
          note: note || item.note,
          authorId: item.authorId || authorId,
          authorSignature: item.authorSignature || authorSignature,
          voters,
        };
      });
    } else {
      if (list.length >= MAX_ITEMS) {
        return json({ error: '当前心愿单已达上限，请直接为已有曲目投票。' }, 429);
      }
      const created = {
        id: `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        songTitle,
        artist,
        note: note || undefined,
        authorId: authorId || undefined,
        authorSignature: authorSignature || undefined,
        voters: voterId ? [voterId] : [],
        createdAt: new Date().toISOString(),
      };
      next = [created, ...list];
    }

    await saveRawList(kv, show, next);
    return json({
      mode: 'remote',
      entries: toPublicEntries(next, voterId),
    });
  }

  // Admin-only mutations: PATCH (edit) & DELETE (remove)
  if (method === 'PATCH') {
    const auth = checkAdminAuth(request, env);
    if (!auth.ok) return json({ error: auth.error }, auth.status);

    const targetId = clampText(body.id, 64);
    if (!targetId) return json({ error: '缺少曲目 ID。' }, 400);

    const list = await loadRawList(kv, show);
    let found = false;
    const next = list.map((item) => {
      if (item.id !== targetId) return item;
      found = true;
      const updatedTitle =
        body.songTitle !== undefined
          ? clampText(body.songTitle, 40)
          : item.songTitle;
      return {
        ...item,
        songTitle: updatedTitle || item.songTitle,
        artist:
          body.artist !== undefined ? clampText(body.artist, 40) : item.artist,
        note:
          body.note !== undefined
            ? clampText(body.note, 80) || undefined
            : item.note,
        authorId:
          body.authorId !== undefined
            ? clampText(body.authorId, 24) || undefined
            : item.authorId,
        authorSignature:
          body.authorSignature !== undefined
            ? clampText(body.authorSignature, 36) || undefined
            : item.authorSignature,
      };
    });

    if (!found) return json({ error: '未找到对应曲目。' }, 404);
    await saveRawList(kv, show, next);
    return json({
      mode: 'remote',
      entries: toPublicEntries(next, voterId),
    });
  }

  if (method === 'DELETE') {
    const auth = checkAdminAuth(request, env);
    if (!auth.ok) return json({ error: auth.error }, auth.status);

    if (body.clearAll === true) {
      await saveRawList(kv, show, []);
      return json({ mode: 'remote', entries: [] });
    }

    const targetId = clampText(body.id, 64);
    if (!targetId) return json({ error: '缺少曲目 ID。' }, 400);

    const list = await loadRawList(kv, show);
    const next = list.filter((item) => item.id !== targetId);
    await saveRawList(kv, show, next);
    return json({
      mode: 'remote',
      entries: toPublicEntries(next, voterId),
    });
  }

  return json({ error: `Method ${method} not allowed.` }, 405);
}
