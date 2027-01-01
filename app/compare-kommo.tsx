import type { Metadata } from 'next';
import { kommoPaths } from './seo';
import { content, type Locale, planHref } from './site-content';
import { Header, Footer } from './site-ui';
import css from './compare-kommo.module.css';

const title = {
  es: 'PAWWER vs. Kommo para vender por WhatsApp',
  en: 'PAWWER vs. Kommo for WhatsApp sales',
};
const description = {
  es: 'Compara el costo para tu equipo, los requisitos de WhatsApp, la automatización y la creación de contenido. Incluye una prueba práctica para tres asesores.',
  en: 'Compare pricing for your team, WhatsApp requirements, automation and content creation. Try the same sales scenario with three reps.',
};

export function comparisonMetadata(locale: Locale): Metadata {
  return {
    title: title[locale], description: description[locale],
    alternates: {
      canonical: kommoPaths[locale],
      languages: { 'es-MX': kommoPaths.es, en: kommoPaths.en, 'x-default': kommoPaths.es },
    },
    openGraph: { type: 'website', title: title[locale], description: description[locale],
      url: kommoPaths[locale], locale: locale === 'es' ? 'es_MX' : 'en_US' },
  };
}

export function CompareKommo({ locale }: { locale: Locale }) {
  const es = locale === 'es';
  const t = (a: string, b: string) => es ? a : b;
  const home = es ? '/' : '/en';
  const plans = content[locale].plans;
  const entry = plans.find(p => p.slug === 'esencial')!;
  const creator = plans.find(p => p.slug === 'content_creator')!;
  const crmPrice = 'US' + entry.price;
  const rows = [
    [
      t('Equipo y contrato', 'Team and billing'),
      t(`Esencial cuesta ${crmPrice} al mes antes de impuestos e incluye hasta tres integrantes. Hay opción de pago anual.`,
        `Essential is ${crmPrice} per month before tax for up to three team members. Annual billing is available.`),
      t('Cobra por usuario. El plazo mínimo es de seis meses. Verifica la tarifa del país de facturación.',
        'Pricing is per user with a six-month minimum term. Check the rate for your billing country.'),
    ],
    [
      'WhatsApp Business',
      t('Esencial admite hasta dos canales oficiales. Conecta el número y comprueba que una consulta llega al asesor correcto.',
        'Essential supports up to two official channels. Connect the number and confirm that an inquiry reaches the right rep.'),
      t('Básico incluye una bandeja unificada con WhatsApp e Instagram. Los límites de números y cuentas dependen del plan.',
        'Base includes a unified inbox for WhatsApp and Instagram. Number and account limits depend on the plan.'),
    ],
    [
      t('Automatización', 'Automation'),
      t('Con Autopilot habilitado puedes definir qué responde la IA. Si un asesor contesta, el asistente se pausa.',
        'With Autopilot enabled, choose what AI can answer. The assistant pauses when a rep replies.'),
      t('Para nuevas cuentas, Avanzado incorpora automatización y bots sin código. Revisa qué funciones de la prueba siguen en tu plan.',
        'For new accounts, Advanced adds automation and no-code bots. Check which trial features your chosen plan retains.'),
    ],
    [
      t('Prueba y renovación', 'Trial and renewal'),
      t('Siete días con tarjeta para negocios elegibles. Si no calificas, el primer cargo se realiza al confirmar. Revisa la renovación antes de pagar.',
        'Seven days with a card for eligible businesses. Otherwise the first charge is due on confirmation. Check renewal terms before paying.'),
      t('Ofrece una prueba de 14 días sin tarjeta. Confirma el importe y el plazo de la suscripción que elijas.',
        'A 14-day trial is available without a card. Check the total and term for the subscription you select.'),
    ],
  ];
  return <>
    <Header locale={locale} homeHref={home} altHref={es ? kommoPaths.en : kommoPaths.es} />
    <main className={css.page} id="contenido">
      <header>
        <small>{t('Comparativa por PAWWER · 1 de enero de 2027', 'Comparison by PAWWER · January 1, 2027')}</small>
        <h1>{title[locale]}</h1>
        <p>{t('Si el mismo equipo crea anuncios y da seguimiento a los mensajes, prueba ese recorrido en PAWWER. Si ya tienes producción de contenido y necesitas diseñar flujos de bots para ventas, evalúa Kommo Avanzado.',
          'If the same team creates ads and handles inquiries, try that workflow in PAWWER. If you already produce content and need to build sales bot flows, evaluate Kommo Advanced.')}</p>
      </header>
      <section aria-labelledby="features">
        <h2 id="features">{t('Qué incluye cada opción', 'What each option includes')}</h2>
        {rows.map(([name, pawwer, kommo]) => <article key={name}>
          <h3>{name}</h3>
          <p><b>PAWWER</b>{pawwer}</p>
          <p><b>Kommo</b>{kommo}</p>
        </article>)}
        <p>{t('Meta puede cobrar ciertos mensajes de WhatsApp. Pide un desglose de números, plantillas, créditos de IA, impuestos y complementos en ambas propuestas.',
          'Meta may charge for certain WhatsApp messages. Ask both vendors to itemize numbers, templates, AI credits, taxes and add-ons.')}</p>
      </section>
      <section className={css.example}>
        <h2>{t('Ejemplo para tres asesores', 'Example for three reps')}</h2>
        <p>{t(`Para seis meses de CRM, multiplica ${crmPrice} por seis en PAWWER Esencial. En Kommo, multiplica la tarifa mensual local del plan elegido por tres usuarios y por seis meses. Compara también cuánto se paga hoy.`,
          `For six months of CRM, multiply ${crmPrice} by six for PAWWER Essential. For Kommo, multiply the local monthly rate for your plan by three users and six months. Compare the upfront payments too.`)}</p>
        <p>{t(`Content Creator (US${creator.price} al mes) sirve para crear y publicar contenido sin CRM. Exclúyelo del cálculo de ventas por WhatsApp.`,
          `Content Creator (US${creator.price} per month) covers creation and publishing without a CRM. Leave it out of a WhatsApp sales comparison.`)}</p>
        <a href={planHref(locale, entry.slug)}>{t('Ver Esencial', 'See Essential')}</a>
        <a href={home + '#planes'}>{t('Comparar planes de PAWWER', 'Compare PAWWER plans')}</a>
      </section>
      <section>
        <h2>{t('Una prueba antes de elegir', 'A test before you choose')}</h2>
        <p>{t('Usa una consulta ficticia en los dos sistemas. Un cliente pide una visita para el sábado. Mide el tiempo para asignarla, responder y registrar la cita. Cambia de asesor y comprueba si el siguiente puede continuar sin pedir los datos otra vez.',
          'Use the same fictional inquiry in both systems. A customer wants a Saturday tour. Time how long it takes to assign, reply and log the appointment. Switch reps and see whether the next person can continue without asking for the details again.')}</p>
        <a href={es ? '/soluciones/automatizacion-whatsapp' : '/en/solutions/whatsapp-automation'}>{t('Ver un relevo con Autopilot', 'See an Autopilot handoff')}</a>
      </section>
      <section>
        <h2>{t('Fuentes y alcance', 'Sources and scope')}</h2>
        <p>{t('Comparación de documentación pública preparada por PAWWER. Las condiciones pueden cambiar según país, fecha y contrato. No medimos resultados comerciales de clientes.',
          'PAWWER prepared this comparison using public documentation. Terms may vary by country, date and contract. We did not measure customer sales outcomes.')}</p>
        <ul>
          <li><a href={es ? '/terminos' : '/en/terms'}>{t('Condiciones de PAWWER', 'PAWWER terms')}</a></li>
          <li><a href="https://www.kommo.com/buy/tariff/">{t('Facturación y prueba de Kommo (en inglés)', 'Kommo billing and trial')}</a></li>
          <li><a href={es ? 'https://support.kommo.com/docs/es/kommo-subscription-plans-overview' : 'https://support.kommo.com/docs/kommo-subscription-plans-overview'}>{t('Funciones por plan en Kommo', 'Kommo features by plan')}</a></li>
          <li><a href={es ? 'https://support.kommo.com/docs/es/whatsapp-business-pricing-rules' : 'https://support.kommo.com/docs/whatsapp-business-pricing-rules'}>{t('Costos de WhatsApp en Kommo', 'WhatsApp charges in Kommo')}</a></li>
        </ul>
      </section>
    </main>
    <Footer locale={locale} homeHref={home} />
  </>;
}
