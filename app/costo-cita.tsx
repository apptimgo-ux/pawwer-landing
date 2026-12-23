'use client';

import { useState } from 'react';
import css from './solutions.module.css';

export default function CostoCita({ es }: { es: boolean }) {
  const [rows, setRows] = useState([['2000', '4'], ['2000', '5']]);
  const money = new Intl.NumberFormat(es ? 'es-MX' : 'en-US', { style: 'currency', currency: 'MXN', currencyDisplay: 'code' });
  const costs = rows.map(([amount, count]) => {
    const total = Number(amount);
    const booked = Number(count);
    return amount !== '' && total >= 0 && Number.isFinite(total) && booked > 0 && Number.isSafeInteger(booked)
      ? total / booked : null;
  });
  const max = Math.max(...costs.map(cost => cost ?? 0));
  return <div className={css.compare}>
    <strong>{es ? 'Simulador · Datos de ejemplo' : 'Calculator · Sample data'}</strong>
    <h2>{es ? 'Costo por cita confirmada' : 'Cost per booking'}</h2>
    <p>{es ? 'Divide el gasto entre las citas del mismo periodo. Cambia los valores para comparar tus anuncios.' : 'Divide spend by bookings for the same period. Edit the numbers to compare your ads.'}</p>
    {rows.map((row, i) => {
      const cost = costs[i];
      return <div key={i}>
        <fieldset className={css.fields}>
          <legend>{es ? 'Anuncio' : 'Ad'} {i ? 'B' : 'A'}</legend>
          {row.map((v, j) => <label key={j}>
            {j ? (es ? 'Citas' : 'Bookings') : (es ? 'Gasto (MXN)' : 'Spend (MXN)')}
            <input type="number" min="0" step={j ? 1 : 'any'} inputMode={j ? 'numeric' : 'decimal'} value={v}
              onChange={e => {
                const next = e.target.value;
                setRows(prev => prev.map((r, ri) => ri === i ? r.map((old, ci) => ci === j ? next : old) : r));
              }} />
          </label>)}
        </fieldset>
        <output aria-live="polite">{cost !== null ? money.format(cost) :
          row[1] === '0' ? (es ? 'Sin citas, costo no calculable' : 'No bookings, cost unavailable') :
          (es ? 'Revisa el gasto y el número entero de citas.' : 'Check spend and enter whole bookings.')}</output>
        <i aria-hidden="true" style={{ width: max && cost !== null ? 100 * cost / max + '%' : '0%' }} />
      </div>;
    })}
  </div>;
}
