import { advanceClock, tickDuration } from "../../public/boost-clock.js";

const COOLDOWN_SEC = 60;
const INITIAL_SCORE = 8382;
const LEGACY_TICK_MS = 3500;
const IP_LIMIT_PER_MIN = 30;
const VOTER_RE = /^[a-zA-Z0-9_-]{12,80}$/;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function sha256Hex(input) {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function ensureSchema(db) {
  const now = Date.now();
  await db.batch([
    db.prepare(
      "CREATE TABLE IF NOT EXISTS counters (id TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0)"
    ),
    db.prepare(
      "INSERT OR IGNORE INTO counters (id, count) VALUES ('join', 0)"
    ),
    // Capture the launch time and existing joins together, once, even on concurrent first visits.
    db.prepare(`INSERT OR IGNORE INTO counters (id, count) VALUES
      ('boost_start_ms', ?),
      ('boost_start_joins', (SELECT count FROM counters WHERE id = 'join'))
    `).bind(now),
    // Preserve all fixed-rate points at cutover. Only the first request sets the clock.
    db.prepare(`CREATE TABLE IF NOT EXISTS boost_clock (
      id INTEGER PRIMARY KEY, start_ms INTEGER NOT NULL, points INTEGER NOT NULL, seed INTEGER NOT NULL
    )`),
    db.prepare(`INSERT OR IGNORE INTO boost_clock (id, start_ms, points, seed)
      SELECT 1, ?, CAST(MAX(0, ? - count) / ? AS INTEGER), abs(random() % 4294967295) + 1
      FROM counters WHERE id = 'boost_start_ms'
    `).bind(now, now, LEGACY_TICK_MS),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS voters (voter_hash TEXT PRIMARY KEY, last_at INTEGER NOT NULL)"
    ),
    db.prepare(
      "CREATE TABLE IF NOT EXISTS ip_minute_hits (ip_bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL)"
    ),
  ]);
}

async function getCounter(db) {
  const row = await db.prepare(`SELECT c.count, b.start_ms, b.points, b.seed,
    (SELECT count FROM counters WHERE id = 'boost_start_joins') AS initial_joins
    FROM counters c JOIN boost_clock b ON b.id = 1 WHERE c.id = 'join'`).first();
  const clock = { auto: row.points, seed: row.seed, nextAt: row.start_ms + tickDuration(row.seed) };
  const now = Date.now();
  advanceClock(clock, now);
  const tickMs = tickDuration(clock.seed);
  // Bound replay work without a write per tick or a scheduled job.
  if (clock.auto - row.points >= 256) {
    await db.prepare(`UPDATE boost_clock SET start_ms = ?, points = ?, seed = ?
      WHERE id = 1 AND points < ?`)
      .bind(clock.nextAt - tickMs, clock.auto, clock.seed, clock.auto).run();
  }
  // Keep count compatible with existing clients. Automatic points never write votes.
  return {
    count: row.count,
    score: INITIAL_SCORE + (row.count - row.initial_joins) + clock.auto,
    tickSeed: clock.seed,
    tickMs,
    nextTickMs: Math.min(tickMs, clock.nextAt - now),
  };
}

async function resolveVoterHash(request, rawVoterId) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const ua = request.headers.get("User-Agent") || "";
  const cleanId =
    typeof rawVoterId === "string" && VOTER_RE.test(rawVoterId.trim())
      ? rawVoterId.trim()
      : "";
  const key = cleanId ? `v:${cleanId}` : `ipua:${ip}|${ua}`;
  const hash = await sha256Hex(`declaude-win-v1|${key}`);
  const ipHash = (await sha256Hex(`declaude-ip-v1|${ip}`)).slice(0, 24);
  return { voterHash: hash.slice(0, 40), ipHash };
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) {
    return jsonResponse({ error: "Counter storage unavailable" }, 503);
  }
  await ensureSchema(env.DB);
  const nowSec = Math.floor(Date.now() / 1000);
  const headerVoter = request.headers.get("X-Voter-Id") || "";
  let retryAfter = 0;

  if (VOTER_RE.test(headerVoter.trim())) {
    const { voterHash } = await resolveVoterHash(request, headerVoter);
    const vRow = await env.DB.prepare(
      "SELECT last_at FROM voters WHERE voter_hash = ?"
    )
      .bind(voterHash)
      .first();
    if (vRow && nowSec - Number(vRow.last_at) < COOLDOWN_SEC) {
      retryAfter = COOLDOWN_SEC - (nowSec - Number(vRow.last_at));
    }
  }
  return jsonResponse({ ...await getCounter(env.DB), retryAfter });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return jsonResponse({ error: "Counter storage unavailable" }, 503);
  }
  await ensureSchema(env.DB);

  let rawVoterId = "";
  try {
    const payload = await request.json();
    if (payload && typeof payload.voterId === "string") {
      rawVoterId = payload.voterId;
    }
  } catch {
    // Allow empty body; fallback hashes IP+UA
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const { voterHash, ipHash } = await resolveVoterHash(request, rawVoterId);

  // Soft per-IP rate guard (prevents tight curl spam without blocking shared office Wi-Fi)
  const minuteBucket = `${ipHash}:${Math.floor(nowSec / 60)}`;
  await env.DB.prepare(
    "INSERT OR IGNORE INTO ip_minute_hits (ip_bucket, hits, expires_at) VALUES (?, 0, ?)"
  )
    .bind(minuteBucket, nowSec + 120)
    .run();
  const ipRow = await env.DB.prepare(
    "SELECT hits FROM ip_minute_hits WHERE ip_bucket = ?"
  )
    .bind(minuteBucket)
    .first();
  if (Number(ipRow?.hits ?? 0) >= IP_LIMIT_PER_MIN) {
    return jsonResponse(
      { ...await getCounter(env.DB), accepted: false, reason: "ip_rate_limit", retryAfter: 60 },
      429
    );
  }

  // Atomic per-browser 60-second cooldown gate
  await env.DB.prepare(
    "INSERT OR IGNORE INTO voters (voter_hash, last_at) VALUES (?, 0)"
  )
    .bind(voterHash)
    .run();
  const claim = await env.DB.prepare(
    "UPDATE voters SET last_at = ? WHERE voter_hash = ? AND last_at <= ?"
  )
    .bind(nowSec, voterHash, nowSec - COOLDOWN_SEC)
    .run();

  if (!claim.meta || claim.meta.changes !== 1) {
    const vRow = await env.DB.prepare(
      "SELECT last_at FROM voters WHERE voter_hash = ?"
    )
      .bind(voterHash)
      .first();
    const elapsed = Math.max(0, nowSec - Number(vRow?.last_at ?? nowSec));
    const retryAfter = Math.max(1, COOLDOWN_SEC - elapsed);
    return jsonResponse(
      { ...await getCounter(env.DB), accepted: false, reason: "cooldown", retryAfter },
      429
    );
  }

  // Atomically increment shared counter and record IP bucket hit
  await env.DB.batch([
    env.DB.prepare("UPDATE counters SET count = count + 1 WHERE id = 'join'"),
    env.DB.prepare(
      "UPDATE ip_minute_hits SET hits = hits + 1 WHERE ip_bucket = ?"
    ).bind(minuteBucket),
  ]);

  // Probabilistic cleanup of expired cooldown rows (~2%)
  if (Math.random() < 0.02) {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM voters WHERE last_at < ?").bind(nowSec - 86400),
      env.DB.prepare("DELETE FROM ip_minute_hits WHERE expires_at < ?").bind(
        nowSec
      ),
    ]);
  }

  return jsonResponse({ ...await getCounter(env.DB), accepted: true, retryAfter: COOLDOWN_SEC });
}
