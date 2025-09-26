import { NextResponse } from 'next/server';

export async function GET() {
  const base = process.env.GATEWAY_URL ?? 'http://localhost:3000';
  const r = await fetch(`${base}/health`, { cache: 'no-store' });
  const body = await r.json().catch(() => ({}));
  return NextResponse.json(body, { status: r.status });
}
