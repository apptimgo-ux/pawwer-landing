import SiteShell, { siteMetadata } from '../site-shell';

export const metadata = siteMetadata('es');

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-MX">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
