import NovedadPawwer, { metadataNovedad } from './novedad';
export const metadata = metadataNovedad('es');
export default function Page() { return <NovedadPawwer locale="es" />; }
