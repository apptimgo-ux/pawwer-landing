import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PlanDetail from '../../../plan-detail';
import DatosEstructurados from '../../../datos-estructurados';
import { grafoDePlan } from '../../../seo';
import { content, PLAN_SLUGS } from '../../../site-content';

export const dynamicParams = false;

export function generateStaticParams() {
  return PLAN_SLUGS.map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const plan = content.en.plans.find(p => p.slug === slug);
  if (!plan) return {};
  const title = `${plan.name} plan | PAWWER`;
  return {
    title,
    description: plan.summary,
    alternates: {
      canonical: `/en/plans/${slug}`,
      languages: { 'es-MX': `/planes/${slug}`, en: `/en/plans/${slug}`, 'x-default': `/planes/${slug}` },
    },
    openGraph: { type: 'website', locale: 'en_US', url: `/en/plans/${slug}`, siteName: 'PAWWER', title, description: plan.summary, images: ['/hero.jpg'] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!content.en.plans.some(p => p.slug === slug)) notFound();
  return (
    <>
      <DatosEstructurados grafo={grafoDePlan('en', slug)} />
      <PlanDetail locale="en" slug={slug} />
    </>
  );
}
