import { CompareKommo, comparisonMetadata } from '@/app/compare-kommo';

export const metadata = comparisonMetadata('en');

export default function Page() {
  return <CompareKommo locale="en" />;
}
