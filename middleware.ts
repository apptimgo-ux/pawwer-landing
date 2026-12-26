import { NextRequest, NextResponse } from 'next/server';
import { idiomaEntrada } from './app/idioma-entrada';

function esEnlaceInterno(req: NextRequest) {
  const site = req.headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';
  const ref = req.headers.get('referer');
  if (!ref) return false;
  try { return new URL(ref).origin === req.nextUrl.origin; }
  catch { return false; }
}

export function middleware(req: NextRequest) {
  // Solo documentos de portada. Los enlaces internos a /#planes conservan
  // el idioma de la página de origen. El servidor nunca recibe el fragmento.
  if (req.nextUrl.pathname !== '/' || !['GET', 'HEAD'].includes(req.method) ||
      /prefetch/i.test(req.headers.get('sec-purpose') || req.headers.get('purpose') || '')) {
    return NextResponse.next();
  }

  const idioma = idiomaEntrada({
    explicito: req.nextUrl.searchParams.get('lang'),
    interno: esEnlaceInterno(req),
    preferencia: req.cookies.get('locale')?.value,
    pais: req.headers.get('x-vercel-ip-country'),
    idiomas: req.headers.get('accept-language'),
  });

  const url = req.nextUrl.clone();
  url.pathname = '/en';
  const res = idioma === 'en' ? NextResponse.redirect(url, 307) : NextResponse.next();
  // Ni el navegador ni una caché compartida deben reutilizar la decisión.
  res.headers.set('Cache-Control', 'private, no-store');
  return res;
}

// Next filtra estas cabeceras antes de entregar la solicitud al middleware.
export const config = {
  matcher: [{
    source: '/',
    missing: [
      { type: 'header', key: 'next-router-prefetch' },
      { type: 'header', key: 'rsc' },
    ],
  }],
};
