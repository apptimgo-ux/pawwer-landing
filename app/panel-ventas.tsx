import { useEffect, useRef, useState } from 'react';
import { Minus, SendHorizontal, UserRoundPlus } from 'lucide-react';
import { useChatVentas } from './use-chat-ventas';
import type { Selection } from './ventas-chat';
import styles from './ventas-chat.module.css';

type Props = Selection & { open: boolean; onToggle(open: boolean): void; onUnread(value: boolean): void };

function suggestion({ plan, en, annual, floating }: Selection) {
  if (floating) return '';
  if (!plan) return en
    ? 'Hi! Can you help me choose a PAWWER plan for my business?'
    : 'Hola, ¿me pueden ayudar a elegir el plan de PAWWER para mi negocio?';
  return en
    ? "Hi! I'd like to learn more about the PAWWER " + plan + ' plan with ' + (annual ? 'annual' : 'monthly') + ' billing.'
    : 'Hola, me interesa el plan ' + plan + ' de PAWWER con pago ' + (annual ? 'anual' : 'mensual') + '. ¿Me pueden orientar?';
}

export default function PanelVentas(props: Props) {
  const { en, open, onToggle, onUnread } = props;
  const { active, unread, messages, draft, setDraft, send, sending, sendError, readError, expired, restart,
    profile, saving, profileError, addProfile, clearProfileError } = useChatVentas(props);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const atEnd = useRef(true);
  const showWelcome = !messages.length && !expired && (!active || Boolean(sendError) || sending);
  const text = draft ?? (showWelcome ? suggestion(props) : '');
  const complete = profile.hasName && profile.hasPhone;
  const editProfile = editing && !showWelcome && !complete && !expired;
  const error = editProfile ? profileError : sendError;
  const errorText = error === 'limited'
    ? (en ? 'Please wait a moment before trying again.' : 'Espera un momento para volver a intentar.')
    : error === 'invalid'
    ? (en ? 'Check the information and try again.' : 'Revisa los datos e inténtalo de nuevo.')
    : editProfile ? (en ? 'We couldn’t save your details. Try again.' : 'No pudimos guardar tus datos. Inténtalo de nuevo.')
    : (en ? 'We couldn’t confirm your message. Try again.' : 'No pudimos confirmar tu mensaje. Vuelve a intentarlo.');
  const title = props.floating ? (en ? 'PAWWER chat' : 'Chat de PAWWER') : (en ? 'Talk to sales' : 'Hablar con ventas');
  const minimize = en ? 'Minimize chat' : 'Minimizar chat';
  const language = en ? 'en' : 'es-MX';
  const contactLabel = profile.hasName ? (en ? 'Add WhatsApp' : 'Agregar WhatsApp')
    : profile.hasPhone ? (en ? 'Add name' : 'Agregar nombre') :
    (en ? 'Add contact details' : 'Agregar datos de contacto');

  useEffect(() => { onUnread(unread); }, [unread, onUnread]);

  useEffect(() => {
    const panel = dialog.current;
    if (!open || !panel) return;
    panel.showModal();
    if (window.matchMedia('(pointer: fine)').matches && composer.current) {
      composer.current.focus({ preventScroll: true });
    }
    // En teléfonos el teclado puede reducir solo el área visual, sin cambiar dvh.
    const viewport = window.visualViewport;
    function resize() {
      if (!viewport || !panel || viewport.scale !== 1) return;
      panel.style.setProperty('--visible-height', viewport.height + 'px');
      panel.style.setProperty('--keyboard', Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px');
      if (atEnd.current && !details.current && log.current?.querySelector('[data-side]')) {
        log.current.scrollTop = log.current.scrollHeight;
      }
    }
    resize();
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    return () => {
      panel.close();
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !log.current || !messages.length || editing) return;
    if (atEnd.current) log.current.scrollTop = log.current.scrollHeight;
  }, [open, messages, sending, editing]);

  useEffect(() => {
    if (expired || complete || !showWelcome) setEditing(false);
    if (expired) setSaved(false);
  }, [expired, complete, showWelcome]);

  useEffect(() => {
    if (!open || !editing || !details.current) return;
    details.current.scrollIntoView({ block: 'nearest' });
    details.current.querySelector('input')?.focus({ preventScroll: true });
  }, [open, editing]);

  function toggleContact() {
    clearProfileError();
    setSaved(false);
    setEditing(!editing);
    atEnd.current = true;
  }

  const toggle = <button type="button" className={styles.contact} data-sales-contact=""
    aria-expanded={editing} disabled={sending || saving} onClick={toggleContact}>
    <UserRoundPlus size={17} aria-hidden="true" />
    {editing ? (en ? 'Cancel' : 'Cancelar') : contactLabel}
  </button>;

  return <dialog ref={dialog} id="pawwer-sales-chat" className={styles.drawer} lang={language}
    aria-labelledby="sales-chat-title"
    onCancel={event => { event.preventDefault(); onToggle(false); }}
    onClick={event => { if (event.target === event.currentTarget) onToggle(false); }}>
    <form className={styles.panel} autoComplete="off" data-hj-suppress="" data-clarity-mask="true" onSubmit={async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const fields = new FormData(form);
      const phone = String(fields.get('phone') || '').replace(/[\s().-]/g, '');
      const name = String(fields.get('name') || '').trim();
      const phoneField = form.elements.namedItem('phone') as HTMLInputElement | null;
      if (phoneField && phone && !/^\+[1-9]\d{7,14}$/.test(phone)) {
        phoneField.setCustomValidity(en ? 'Include + and the country code, with 8 to 15 digits.' : 'Incluye + y el código de país, con 8 a 15 dígitos.');
        phoneField.reportValidity();
        return;
      }
      atEnd.current = true;
      if (editProfile) {
        if (!name && !phone) {
          const field = details.current?.querySelector('input');
          field?.setCustomValidity(en ? 'Enter a detail or cancel to continue chatting.' : 'Escribe un dato o cancela para seguir en el chat.');
          field?.reportValidity();
          return;
        }
        if (await addProfile({ name, phone })) {
          setEditing(false);
          setSaved(true);
        }
      } else {
        setSaved(false);
        await send({ text, name, phone });
      }
    }}>
      <div className={styles.bar}>
        <img src="/portada/pawwer-marca-blanca.png" width="112" height="24" alt="PAWWER" />
        <h2 id="sales-chat-title">{title}</h2>
        <button type="button" title={minimize} aria-label={minimize} onClick={() => onToggle(false)}>
          <Minus size={21} aria-hidden="true" />
        </button>
      </div>
      <div ref={log} className={styles.log} onScroll={event => {
        const target = event.currentTarget;
        atEnd.current = target.scrollHeight - target.scrollTop - target.clientHeight < 50;
      }}>
        {showWelcome && <div className={styles.welcome}>
          <h3>{en ? 'How can we help?' : '¿En qué te ayudamos?'}</h3>
          <p>{en ? 'Ask about PAWWER plans, content creation or managing leads. Autopilot or our team will reply here.' :
            'Pregunta por los planes de PAWWER, cómo crear contenido o cómo dar seguimiento a tus leads. Autopilot o nuestro equipo te responderán aquí.'}</p>
          <p>{en ? 'You can chat without sharing your name or number.' : 'Puedes escribir sin dar tu nombre ni tu número.'}</p>
          {toggle}
        </div>}
        <div role="log" aria-label={en ? 'Conversation' : 'Conversación'} aria-relevant="additions">
          {messages.map(message => <div key={message.id} className={styles.message} data-side={message.side}>
            <div className={styles.byline}>
              <strong>{message.side === 'visitor' ? (en ? 'You' : 'Tú') :
                message.side === 'assistant' ? (en ? 'Autopilot · AI' : 'Autopilot · IA') :
                (en ? 'PAWWER team' : 'Equipo PAWWER')}</strong>
              <time dateTime={message.at}>{new Date(message.at).toLocaleTimeString(language, {hour: '2-digit', minute: '2-digit'})}</time>
            </div>
            <p>{message.text}</p>
          </div>)}
        </div>
        {editing && !expired && !complete && <div ref={details} className={styles.welcome} onInput={e => {
          e.currentTarget.querySelectorAll('input').forEach(input => input.setCustomValidity(''));
        }}>
          <p>{en ? 'Optional. PAWWER will save what you share to follow up on your question.' :
            'Es opcional. PAWWER guardará los datos que compartas para dar seguimiento a tu consulta.'}</p>
          {!profile.hasName && <label>{en ? 'Name' : 'Nombre'}
            <input name="name" autoComplete="name" maxLength={80} readOnly={sending || saving} placeholder={en ? 'Your name' : 'Tu nombre'} />
          </label>}
          {!profile.hasPhone && <label>{en ? 'WhatsApp number' : 'Número de WhatsApp'}
            <input type="tel" name="phone" autoComplete="tel" maxLength={32} readOnly={sending || saving}
              placeholder={en ? '+1 202 555 0123' : '+52 667 123 4567'} />
            <small>{en ? 'Include your country code.' : 'Incluye el código de país.'}</small>
          </label>}
        </div>}
        {active && !messages.length && !sending && !sendError && !readError &&
          <p role="status">{en ? 'Loading chat…' : 'Recuperando el chat…'}</p>}
      </div>
      <div className={styles.footer}>
        {expired ? <div role="alert" className={styles.error}>
          <p>{en ? 'This chat has expired.' : 'El acceso a este chat caducó.'}</p>
          <button type="button" onClick={restart}>{en ? 'Start a new chat' : 'Iniciar otro chat'}</button>
        </div> : <>
          {error ? <p role="alert" className={styles.error}>{errorText}</p> :
            readError && <p role="status" className={styles.error}>{en ? 'Reconnecting to chat…' : 'Reconectando el chat…'}</p>}
          {saved && <p role="status" className={styles.saved}>{en ? 'Details saved.' : 'Datos guardados.'}</p>}
          {messages.length > 0 && !complete && <div className={styles.profileActions}>
            {toggle}
            {editProfile && <button className={styles.save} type="submit" disabled={saving} data-sales-save="">
              {saving ? (en ? 'Saving…' : 'Guardando…') : (en ? 'Save details' : 'Guardar datos')}
            </button>}
          </div>}
          {!editProfile && <>
            {showWelcome && <label className={styles.draftLabel} htmlFor="sales-draft">{en ? 'Your message' : 'Tu mensaje'}
              {!props.floating && <small>{en ? 'Edit before sending' : 'Puedes editarlo'}</small>}
            </label>}
            <div className={styles.compose}>
              <textarea id="sales-draft" ref={composer} name="message" aria-label={en ? 'Your message' : 'Tu mensaje'}
                placeholder={en ? 'Write a message…' : 'Escribe un mensaje…'}
                rows={showWelcome ? 3 : 2} onFocus={e => { if (draft === null && showWelcome) e.currentTarget.select(); }} maxLength={1200} value={text} readOnly={sending}
                onChange={e => setDraft(e.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing &&
                      window.matchMedia('(pointer: fine)').matches) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }} />
              <button type="submit" disabled={!text.trim() || sending || (!showWelcome && !messages.length)}>
                <span aria-live="polite">{sending ? (en ? 'Sending…' : 'Enviando…') :
                  sendError ? (en ? 'Retry' : 'Reintentar') : (en ? 'Send' : 'Enviar')}</span>
                <SendHorizontal size={16} aria-hidden="true" />
              </button>
            </div>
          </>}
          <p className={styles.privacy}>
            {en ? 'Keep this tab open for replies. ' : 'Mantén esta pestaña abierta para recibir respuestas. '}
            <a href={en ? '/en/privacy' : '/privacidad'} target="_blank" rel="noopener noreferrer">
              {en ? 'Privacy' : 'Privacidad'}
            </a>
          </p>
        </>}
      </div>
    </form>
  </dialog>;
}
