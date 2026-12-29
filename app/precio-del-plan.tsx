'use client';

import { useEffect, useState } from 'react';
import VentasWhatsApp from './ventas-whatsapp';
import { cicloInicial } from './planes-con-periodo';

export default function PrecioDelPlan({
  en, precio, precioAnual, ahorro, unidad, unidadAnual, ahorroTexto,
  href, etiqueta, nombrePlan, etiquetaVentas, sinPrecio = false,
}: {
  en: boolean;
  precio: string;
  precioAnual: string;
  ahorro: string;
  unidad: string;
  unidadAnual: string;
  ahorroTexto: string;
  href: string;
  etiqueta: string;
  nombrePlan: string;
  etiquetaVentas: string;
  /** El CTA repetido al pie: los mismos botones, sin repetir el precio. */
  sinPrecio?: boolean;
}) {
  const [anual, setAnual] = useState<boolean | null>(null);
  useEffect(() => {
    const sync = () => setAnual(cicloInicial());
    sync();
    window.addEventListener('pawwer:periodo', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('pawwer:periodo', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);
  function choose(annual: boolean) {
    const url = new URL(location.href);
    url.searchParams.set('periodo', annual ? 'anual' : 'mensual');
    history.replaceState(history.state, '', url);
    window.dispatchEvent(new Event('pawwer:periodo'));
  }
  if (anual === null) return <div aria-busy="true" style={{minHeight: 64}} />;
  const conAnual = anual && Boolean(precioAnual);
  const hrefFinal = href + (href.includes('?') ? '&' : '?') + 'periodo=' + (conAnual ? 'anual' : 'mensual');

  return (
    <>
      {!sinPrecio && (
        <>
          {precioAnual && <div className="plans__switch" role="group" aria-label={en ? 'Billing period' : 'Periodo de pago'}>
            <button className={!conAnual ? 'is-on':''} aria-pressed={!conAnual} onClick={()=>choose(false)}>{en ? 'Monthly' : 'Al mes'}</button>
            <button className={conAnual ? 'is-on':''} aria-pressed={conAnual} onClick={()=>choose(true)}>{en ? 'Yearly' : 'Al año'}</button>
          </div>}
          <div className="plan-detail__price" aria-live="polite">
            {conAnual ? precioAnual : precio}
            <span>{conAnual ? unidadAnual : unidad}</span>
          </div>
          {conAnual && <p>{en ? 'Annual payment with automatic renewal. The discount excludes interest-free installments.' : 'Pago anual con renovación automática. El descuento no aplica a meses sin intereses.'}</p>}
          {conAnual && ahorro && (
            <p className="plan__ahorro">{ahorroTexto.replace('{0}', ahorro)}</p>
          )}
        </>
      )}
      {!sinPrecio && <p className="payment-note">{en ? 'Prices before tax. Review the total and available payment methods, including PayPal or Mercado Pago, in the CRM.' : 'Precios antes de impuestos. Revisa el total y los métodos disponibles, como PayPal o Mercado Pago, en el CRM.'}</p>}
      <div className="plan-detail__actions">
        <a className="btn plan-cta" href={hrefFinal}>{etiqueta}</a>
        <VentasWhatsApp en={en} label={etiquetaVentas} plan={nombrePlan} annual={conAnual} />
      </div>
    </>
  );
}
