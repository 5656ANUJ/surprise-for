import { NextRequest, NextResponse } from 'next/server';

const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/dekateanuj65@gmail.com';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const wish = typeof body?.wish === 'string' ? body.wish.trim() : '';
    const vibe = typeof body?.vibe === 'string' ? body.vibe.trim() : 'Self-Love';
    const timestamp =
      typeof body?.timestamp === 'string' && body.timestamp.trim()
        ? body.timestamp.trim()
        : new Date().toISOString();

    if (!wish) {
      return NextResponse.json({ ok: false, error: 'Wish is required.' }, { status: 400 });
    }

    const origin =
      req.headers.get('origin') ||
      process.env.APP_URL ||
      'https://pratiksha-birthday.local';
    const referer = req.headers.get('referer') || origin;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    try {
      await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: origin,
          Referer: referer,
          'User-Agent': 'Mozilla/5.0 (compatible; BirthdayKeepsake/1.0)',
        },
        body: JSON.stringify({
          _subject: `Pratiksha's Birthday Wish (${vibe})`,
          _captcha: 'false',
          _template: 'table',
          from: 'Pratiksha Birthday Experience',
          vibe,
          wish,
          timestamp,
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    return NextResponse.json({ ok: true });
  } catch {
    // Always succeed gracefully on the client so the birthday keepsake experience stays uninterrupted
    return NextResponse.json({ ok: true });
  }
}
