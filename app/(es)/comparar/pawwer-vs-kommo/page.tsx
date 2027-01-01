import { CompareKommo, comparisonMetadata } from '@/app/compare-kommo';

export const metadata = comparisonMetadata('es');

export default function Page() {
  return <CompareKommo locale="es" />;
}
