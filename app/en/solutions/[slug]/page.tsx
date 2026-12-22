import { Solution, solutionMetadata } from '../../../solution-view';
import { solutions } from '../../../solutions';

export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => solutions.map(item => ({ slug: item.en.slug }));
export async function generateMetadata({ params }: Props) {
  return solutionMetadata('en', (await params).slug);
}
export default async function Page({ params }: Props) {
  return <Solution locale="en" slug={(await params).slug} />;
}
