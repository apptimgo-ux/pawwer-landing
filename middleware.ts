import { NextRequest, NextResponse } from 'next/server';

const YEAR = 60 * 60 * 24 * 365;

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const onEnglish = pathname === '/en' || pathname.startsWith('/en/');
  const pathLocale = onEnglish ? 'en' : 'es';
  const cookieLocale = req.cookies.get('locale')?.value;

  const withCookie = (res: NextResponse) => {
    if (cookieLocale !== pathLocale) {
      res.cookies.set('locale', pathLocale, { path: '/', maxAge: YEAR, sameSite: 'lax' });
    }
    return res;
  };

  return withCookie(NextResponse.next());
}
export const config = {
  matcher: ['/', '/en', '/en/:path*', '/planes/:path*'],
};
