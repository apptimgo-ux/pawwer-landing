import { Solution, solutionMetadata } from '../../solution-view';
import { solutions } from '../../solutions';

export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => solutions.map(item => ({ slug: item.es.slug }));
export async function generateMetadata({ params }: Props) {
  return solutionMetadata('es', (await params).slug);
}
export default async function Page({ params }: Props) {
  return <Solution locale="es" slug={(await params).slug} />;
}
