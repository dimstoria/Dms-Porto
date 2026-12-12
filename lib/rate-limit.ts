import {createHash} from 'node:crypto';
import {deleteExpiredRateLimits, incrementRateLimit} from './db.js';

export const DEFAULT_RATE_LIMIT_MAX = 10;
export const DEFAULT_RATE_LIMIT_WINDOW_MINUTES = 10;
export const RATE_LIMIT_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
export const RATE_LIMIT_MIN_ROW_AGE_SECONDS = 24 * 60 * 60;

let lastCleanupAt = 0;

export type HeaderBag = Record<string, string | string[] | undefined>;

export interface RateLimitConfig {
  max: number;
  windowSeconds: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

function positiveNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function getRateLimitConfig(env: NodeJS.ProcessEnv = process.env): RateLimitConfig {
  const max = positiveNumber(env.RATE_LIMIT_MAX);
  const windowMinutes = positiveNumber(env.RATE_LIMIT_WINDOW_MINUTES);
  return {
    max: max === null ? DEFAULT_RATE_LIMIT_MAX : Math.max(1, Math.floor(max)),
    windowSeconds:
      windowMinutes === null
        ? DEFAULT_RATE_LIMIT_WINDOW_MINUTES * 60
        : Math.max(1, Math.round(windowMinutes * 60)),
  };
}

export function normalizeIp(raw: string | undefined | null): string {
  let value = (raw ?? '').trim();
  if (!value) return 'unknown';

  if (value.startsWith('[')) {
    const closingBracket = value.indexOf(']');
    if (closingBracket > 0) value = value.slice(1, closingBracket);
  } else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(value)) {
    value = value.slice(0, value.lastIndexOf(':'));
  }

  value = value.toLowerCase();
  if (/^::ffff:\d{1,3}(?:\.\d{1,3}){3}$/.test(value)) {
    value = value.slice('::ffff:'.length);
  }

  return value || 'unknown';
}

function firstHeaderValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function getClientIp(headers: HeaderBag): string {
  const forwarded = firstHeaderValue(headers['x-forwarded-for']);
  const forwardedIp = forwarded?.split(',')[0];
  if (forwardedIp?.trim()) return normalizeIp(forwardedIp);

  const realIp = firstHeaderValue(headers['x-real-ip']);
  if (realIp?.trim()) return normalizeIp(realIp);

  return 'unknown';
}

export function hashClientKey(ip: string): string {
  return createHash('sha256').update(normalizeIp(ip)).digest('hex');
}

export function evaluateRateLimit(
  count: number,
  windowStart: Date | string,
  windowSeconds: number,
  max: number,
  nowMs = Date.now(),
): RateLimitDecision {
  const startMs = windowStart instanceof Date ? windowStart.getTime() : Date.parse(windowStart);
  const secondsLeft = Number.isFinite(startMs)
    ? Math.ceil((startMs + windowSeconds * 1000 - nowMs) / 1000)
    : windowSeconds;

  return {
    allowed: count <= max,
    limit: max,
    remaining: Math.max(0, max - count),
    retryAfterSeconds: Math.max(1, secondsLeft),
  };
}

export function rateLimitMessage(decision: RateLimitDecision): string {
  const seconds = Math.max(1, Math.ceil(decision.retryAfterSeconds));
  const wait = seconds < 60 ? `${seconds} detik` : `${Math.ceil(seconds / 60)} menit`;
  return `Terlalu banyak permintaan. Coba lagi dalam ${wait}.`;
}

function cleanupAgeSeconds(windowSeconds: number): number {
  return Math.max(RATE_LIMIT_MIN_ROW_AGE_SECONDS, windowSeconds * 2);
}

async function maybeCleanupRateLimits(windowSeconds: number): Promise<void> {
  const now = Date.now();
  if (now - lastCleanupAt < RATE_LIMIT_CLEANUP_INTERVAL_MS) return;

  // Set the timestamp before awaiting so concurrent requests on this
  // instance do not start the same cleanup several times.
  lastCleanupAt = now;
  try {
    await deleteExpiredRateLimits(cleanupAgeSeconds(windowSeconds));
  } catch (err) {
    console.error('Rate limit cleanup failed:', err);
  }
}

export async function checkRateLimit(
  headers: HeaderBag,
  env: NodeJS.ProcessEnv = process.env,
  clientIp?: string,
): Promise<RateLimitDecision> {
  const config = getRateLimitConfig(env);
  const ip = clientIp?.trim() ? clientIp : getClientIp(headers);
  const clientKey = hashClientKey(ip);
  const record = await incrementRateLimit(clientKey, config.windowSeconds);
  await maybeCleanupRateLimits(config.windowSeconds);
  return evaluateRateLimit(record.count, record.windowStart, config.windowSeconds, config.max);
}
