/**
 * Tencent Cloud EdgeOne Pages / Makers Edge Function
 * Route: /api/wishlist
 *
 * Storage strategy (zero-config strong consistency):
 * 1. Uses EdgeOne KV (`WISHLIST_KV`) if explicitly bound in the console.
 * 2. Otherwise automatically uses EdgeOne Pages Blob (`@edgeone/pages-blob`) with
 *    `consistency: "strong"` — auto-created on first call, zero manual approval needed!
 *
 * Admin security:
 * - Configure `ADMIN_TOKEN` in EdgeOne console -> Settings -> Environment Variables.
 * - PATCH (edit) and DELETE (remove) strictly require `Authorization: Bearer <ADMIN_TOKEN>`.
 */

import { getStore } from '@edgeone/pages-blob';

const MAX_ITEMS = 200;
const BLOB_STORE_NAME = 'fourseasons-wishlist';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}

function getStorage(env) {
  const kv =
    (env && env.WISHLIST_KV) ||
    (typeof globalThis !== 'undefined' && globalThis.WISHLIST_KV) ||
    null;

  if (kv) {
    return {
      backend: 'kv',
      async read(showSlug) {
        const raw = await kv.get(`wishlist:${showSlug}`);
        if (!raw) return [];
        try {
          const parsed = JSON.parse(raw);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      },
      async write(showSlug, list) {
        await kv.put(`wishlist:${showSlug}`, JSON.stringify(list));
      },
    };
  }

  try {
    const store = getStore({ name: BLOB_STORE_NAME, consistency: 'strong' });
    return {
      backend: 'blob',
      async read(showSlug) {
        const data = await store.get(`wishlist/${showSlug}.json`, {
          type: 'json',
          consistency: 'strong',
        });
        return Array.isArray(data) ? data : [];
      },
      async write(showSlug, list) {
        await store.setJSON(`wishlist/${showSlug}.json`, list, {
          cacheControl: 'no-store',
        });
      },
    };
  } catch {
    return null;
  }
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

  const storage = getStorage(env);
  if (!storage) {
    return json(
      {
        error: 'KV_NOT_BOUND',
        message: '云端存储尚未就绪，请在 EdgeOne 控制台确认 Blob 或 KV 存储配置。',
      },
      503,
    );
  }

  const url = new URL(request.url);

  try {
    if (method === 'GET') {
      const show = sanitizeShowSlug(url.searchParams.get('show'));
      const voterId = clampText(url.searchParams.get('voterId'), 64);
      const list = await storage.read(show);
      return json({
        mode: 'remote',
        backend: storage.backend,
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

        const list = await storage.read(show);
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

        await storage.write(show, next);
        return json({
          mode: 'remote',
          backend: storage.backend,
          entries: toPublicEntries(next, voterId),
        });
      }

      const songTitle = clampText(body.songTitle, 40);
      if (!songTitle) {
        return json({ error: '请填写想听的歌名。' }, 400);
      }

      const artist = clampText(body.artist, 40);
      const note = clampText(body.note, 80);
      const authorId = clampText(body.authorId, 24);
      const authorSignature = clampText(body.authorSignature, 36);

      const list = await storage.read(show);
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

      await storage.write(show, next);
      return json({
        mode: 'remote',
        backend: storage.backend,
        entries: toPublicEntries(next, voterId),
      });
    }

    if (method === 'PATCH') {
      const auth = checkAdminAuth(request, env);
      if (!auth.ok) return json({ error: auth.error }, auth.status);

      const targetId = clampText(body.id, 64);
      if (!targetId) return json({ error: '缺少曲目 ID。' }, 400);

      const list = await storage.read(show);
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
      await storage.write(show, next);
      return json({
        mode: 'remote',
        backend: storage.backend,
        entries: toPublicEntries(next, voterId),
      });
    }

    if (method === 'DELETE') {
      const auth = checkAdminAuth(request, env);
      if (!auth.ok) return json({ error: auth.error }, auth.status);

      if (body.clearAll === true) {
        await storage.write(show, []);
        return json({ mode: 'remote', backend: storage.backend, entries: [] });
      }

      const targetId = clampText(body.id, 64);
      if (!targetId) return json({ error: '缺少曲目 ID。' }, 400);

      const list = await storage.read(show);
      const next = list.filter((item) => item.id !== targetId);
      await storage.write(show, next);
      return json({
        mode: 'remote',
        backend: storage.backend,
        entries: toPublicEntries(next, voterId),
      });
    }

    return json({ error: `Method ${method} not allowed.` }, 405);
  } catch (err) {
    return json(
      {
        error: 'STORAGE_ERROR',
        message: err instanceof Error ? err.message : '云端存储读写异常。',
      },
      500,
    );
  }
}
