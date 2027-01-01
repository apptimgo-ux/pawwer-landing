import NovedadPawwer, { metadataNovedad } from '@/app/novedades/pawwer-2-0/novedad';
export const metadata = metadataNovedad('es');
export default function Page() { return <NovedadPawwer locale="es" />; }
