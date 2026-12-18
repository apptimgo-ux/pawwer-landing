'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cicloInicial } from './planes-con-periodo';

export default function PrecioDelPlan({
  en, precio, precioAnual, ahorro, unidad, unidadAnual, ahorroTexto,
  href, etiqueta, hrefVentas, etiquetaVentas, sinPrecio = false,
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
  hrefVentas: string;
  etiquetaVentas: string;
  /** El CTA repetido al pie: los mismos botones, sin repetir el precio. */
  sinPrecio?: boolean;
}) {
  const [anual, setAnual] = useState<boolean | null>(null);
  useEffect(() => { setAnual(cicloInicial()); }, []);
  if (anual === null) return <div aria-busy="true" style={{minHeight: 64}} />;
  const conAnual = anual && Boolean(precioAnual);
  const hrefFinal = href + (href.includes('?') ? '&' : '?') + 'periodo=' + (conAnual ? 'anual' : 'mensual');

  return (
    <>
      {!sinPrecio && (
        <>
          <div className="plan-detail__price">
            {conAnual ? precioAnual : precio}
            <span>{conAnual ? unidadAnual : unidad}</span>
          </div>
          {conAnual && <p>{en ? 'One annual payment with automatic renewal, before tax.' : 'Un cargo anual con renovación automática, antes de impuestos.'}</p>}
          {conAnual && ahorro && (
            <p className="plan__ahorro">{ahorroTexto.replace('{0}', ahorro)}</p>
          )}
        </>
      )}
      <div className="plan-detail__actions">
        <a className="btn btn--solid btn--coral" href={hrefFinal}>{etiqueta}</a>
        <a className="textlink" href={hrefVentas}>{etiquetaVentas}</a>
      </div>
    </>
  );
}
