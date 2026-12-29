'use client';

import { useId, useRef, useState } from 'react';
import styles from './ventas-whatsapp.module.css';

// El identificador de WhatsApp del CRM incluye el 1 de la cuenta mexicana.
const SALES_WA = 'https://wa.me/5216624573306';

type Props = { en: boolean; label: string; plan?: string; annual?: boolean };

export default function VentasWhatsApp({ en, label, plan, annual }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const intro = plan
    ? (en ? `Hi! I'd like to learn more about the PAWWER ${plan} plan with ${annual ? 'annual' : 'monthly'} billing.`
          : `Hola, me interesa el plan ${plan} de PAWWER con pago ${annual ? 'anual' : 'mensual'}. ¿Me pueden orientar?`)
    : (en ? 'Hi! Can you help me choose a PAWWER plan for my business?'
          : 'Hola, ¿me pueden ayudar a elegir el plan de PAWWER para mi negocio?');
  const message = draft ?? intro;
  const url = (text: string) => SALES_WA + '?text=' + encodeURIComponent(text.trim());
  return <>
    <a className={styles.trigger} href={url(intro)} aria-haspopup="dialog" aria-controls={id}
       onClick={e => {
         if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !dialog.current?.showModal) return;
         e.preventDefault();
         dialog.current.showModal();
       }}>{label}</a>
    <dialog id={id} ref={dialog} className={styles.drawer} lang={en ? 'en' : 'es-MX'}
            aria-labelledby={id + '-title'} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <div className={styles.panel}>
        <div className={styles.bar}>
          <img src="/portada/pawwer-marca-blanca.png" width="125" height="27" alt="PAWWER" />
          <button type="button" onClick={() => dialog.current?.close()}>{en ? 'Close' : 'Cerrar'}</button>
        </div>
        <div className={styles.body}>
          <p className={styles.channel}>WhatsApp · +52 662 457 3306</p>
          <h2 id={id + '-title'}>{en ? 'Talk to sales' : 'Habla con ventas'}</h2>
          <p className={styles.help}>{en ? 'Edit your message, then send it in WhatsApp.' : 'Edita tu mensaje y confirma el envío en WhatsApp.'}</p>
          <label htmlFor={id + '-draft'}>{en ? 'Your message' : 'Tu mensaje'}</label>
          <textarea id={id + '-draft'} rows={5} maxLength={700} value={message}
            onChange={e => setDraft(e.target.value)} />
          <a className={styles.send} href={message.trim() ? url(message) : undefined}
            aria-disabled={!message.trim()} target="_blank" rel="noopener noreferrer">
            {en ? 'Continue to WhatsApp' : 'Continuar en WhatsApp'}
          </a>
        </div>
      </div>
    </dialog>
  </>;
}
