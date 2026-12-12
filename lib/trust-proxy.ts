export const MAX_TRUST_PROXY_HOPS = 10;

export function parseTrustProxyHops(raw: string | undefined | null): number {
  const value = raw?.trim();
  if (!value || !/^[+-]?\d+$/.test(value)) return 0;

  const hops = Number(value);
  return Number.isInteger(hops) && hops > 0 && hops <= MAX_TRUST_PROXY_HOPS ? hops : 0;
}

export function getTrustProxyHops(env: NodeJS.ProcessEnv = process.env): number {
  return parseTrustProxyHops(env.TRUST_PROXY_HOPS);
}

export interface ExpressClientIpRequest {
  ip?: string | null;
  socket?: {remoteAddress?: string | null} | null;
}

export function resolveExpressClientIp(req: ExpressClientIpRequest): string | undefined {
  const ip = req.ip?.trim();
  if (ip) return ip;

  const socketAddress = req.socket?.remoteAddress?.trim();
  return socketAddress || undefined;
}
