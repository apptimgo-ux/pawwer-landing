'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import styles from './ventas-chat.module.css';

export type Selection = { en: boolean; plan?: string; annual?: boolean };
export const SESSION_KEY = 'pawwer:ventas:v1';

const OpenSales = createContext<(selection: Selection) => void>(() => {});
const Panel = dynamic(() => import('./panel-ventas'), { ssr: false });

// Un solo panel para la portada y ambos botones de cada plan. Solo se carga
// al pedirlo o al retomar un chat iniciado en esta pestaña.
export function ChatVentas({ children }: { children: ReactNode }) {
  const en = usePathname().startsWith('/en');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try {
      if (/^[a-f0-9]{64}$/.test(sessionStorage.getItem(SESSION_KEY) || '')) {
        setSelection(prev => prev ?? { en });
      }
    } catch { /* Sin almacenamiento, el chat sigue en memoria. */ }
  }, [en]);

  return <OpenSales.Provider value={next => { setSelection(next); setOpen(true); }}>
    {children}
    {selection && <Panel {...selection} en={en} open={open} onToggle={setOpen} />}
  </OpenSales.Provider>;
}

export default function BotonVentas({ label, ...selection }: Selection & { label: string }) {
  const open = useContext(OpenSales);
  return <button type="button" className={styles.trigger} aria-haspopup="dialog"
    aria-controls="pawwer-sales-chat" onClick={() => open(selection)}>{label}</button>;
}
