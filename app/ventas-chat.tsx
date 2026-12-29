'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { MessageCircle } from 'lucide-react';
import styles from './ventas-chat.module.css';

export type Selection = { en: boolean; plan?: string; annual?: boolean; floating?: boolean };
export const SESSION_KEY = 'pawwer:ventas:v1';

const OpenSales = createContext<(selection: Selection) => void>(() => {});
const Panel = dynamic(() => import('./panel-ventas'), { ssr: false });

// La burbuja está en todas las páginas. El panel y las consultas del hilo
// solo se activan al abrirlo o al retomar una sesión iniciada en la pestaña.
export function ChatVentas({ children }: { children: ReactNode }) {
  const en = usePathname().startsWith('/en');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(false);
  useEffect(() => {
    try {
      if (/^[a-f0-9]{64}$/.test(sessionStorage.getItem(SESSION_KEY) || '')) {
        setSelection(prev => prev ?? { en, floating: true });
      }
    } catch { /* Sin almacenamiento, el chat sigue en memoria. */ }
  }, [en]);

  function launch() {
    // Toma la selección visible de plan, incluso al cambiar entre mes y año.
    const context = document.querySelector<HTMLElement>('[data-sales-period]')?.dataset;
    setSelection({ en, plan: context?.salesPlan, floating: true,
      annual: context ? context.salesPeriod === 'anual' : undefined });
    setOpen(true);
  }

  const label = unread ? (en ? 'New reply' : 'Respuesta nueva') : (en ? 'Chat with PAWWER' : 'Chat con PAWWER');
  return <OpenSales.Provider value={next => { setSelection(next); setOpen(true); }}>
    {children}
    <button type="button" className={styles.resume} data-sales-resume="" lang={en ? 'en' : 'es-MX'}
      aria-label={label} title={label} aria-haspopup="dialog" aria-expanded={open}
      aria-controls="pawwer-sales-chat" onClick={launch}>
      <MessageCircle size={23} aria-hidden="true" />
      <span aria-live="polite">{unread ? label : 'Chat'}</span>
      {unread && <i aria-hidden="true" />}
    </button>
    {selection && <Panel {...selection} en={en} open={open} onToggle={setOpen} onUnread={setUnread} />}
  </OpenSales.Provider>;
}

export default function BotonVentas({ label, ...selection }: Selection & { label: string }) {
  const open = useContext(OpenSales);
  return <button type="button" className={styles.trigger} aria-haspopup="dialog"
    data-sales-plan={selection.plan} data-sales-period={selection.annual ? 'anual' : 'mensual'}
    aria-controls="pawwer-sales-chat" onClick={() => open(selection)}>{label}</button>;
}
