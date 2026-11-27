/**
 * Lightweight Web-standard NextRequest / NextResponse shim for Cloudflare Workers.
 * Allows existing Next.js route handlers to run natively in workerd with 0 KB of Next.js server runtime.
 */
export class NextRequest extends Request {
  public nextUrl: URL;

  constructor(input: RequestInfo | URL, init?: RequestInit) {
    super(input, init);
    this.nextUrl = new URL(this.url);
  }

  get ip(): string | undefined {
    return (
      this.headers.get('cf-connecting-ip') ||
      this.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      undefined
    );
  }
}

export class NextResponse extends Response {
  static json(data: unknown, init?: ResponseInit): NextResponse {
    const headers = new Headers(init?.headers);
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json; charset=utf-8');
    }
    return new NextResponse(JSON.stringify(data), {
      ...init,
      headers,
    });
  }

  static redirect(url: string | URL, init?: number | ResponseInit): NextResponse {
    const status = typeof init === 'number' ? init : init?.status ?? 307;
    const headers = new Headers(typeof init === 'object' ? init.headers : undefined);
    headers.set('Location', typeof url === 'string' ? url : url.toString());
    return new NextResponse(null, { status, headers });
  }
}
