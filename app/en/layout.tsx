import SiteShell, { siteMetadata } from '../site-shell';

export const metadata = siteMetadata('en');

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
