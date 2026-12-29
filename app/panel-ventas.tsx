import { useEffect, useRef } from 'react';
import { MessageCircle, Minus, SendHorizontal } from 'lucide-react';
import { useChatVentas } from './use-chat-ventas';
import type { Selection } from './ventas-chat';
import styles from './ventas-chat.module.css';

type Props = Selection & { open: boolean; onToggle(open: boolean): void };

function suggestion({ plan, en, annual }: Selection) {
  if (!plan) return en
    ? 'Hi! Can you help me choose a PAWWER plan for my business?'
    : 'Hola, ¿me pueden ayudar a elegir el plan de PAWWER para mi negocio?';
  return en
    ? "Hi! I'd like to learn more about the PAWWER " + plan + ' plan with ' + (annual ? 'annual' : 'monthly') + ' billing.'
    : 'Hola, me interesa el plan ' + plan + ' de PAWWER con pago ' + (annual ? 'anual' : 'mensual') + '. ¿Me pueden orientar?';
}

export default function PanelVentas(props: Props) {
  const { en, open, onToggle } = props;
  const { active, unread, messages, draft, setDraft, send, sending, sendError, readError, expired, restart } = useChatVentas(props);
  const dialog = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const atEnd = useRef(true);
  const showWelcome = !messages.length && !expired && (!active || Boolean(sendError) || sending);
  const text = draft ?? (showWelcome ? suggestion(props) : '');
  const errorText = sendError === 'limited'
    ? (en ? 'Please wait a moment before trying again.' : 'Espera un momento para volver a intentar.')
    : sendError === 'invalid'
    ? (en ? 'Check your message and contact details.' : 'Revisa el mensaje y tus datos de contacto.')
    : (en ? 'We couldn’t confirm your message. Try again.' : 'No pudimos confirmar tu mensaje. Vuelve a intentarlo.');
  const title = en ? 'Talk to sales' : 'Hablar con ventas';
  const minimize = en ? 'Minimize chat' : 'Minimizar chat';
  const language = en ? 'en' : 'es-MX';

  useEffect(() => {
    const panel = dialog.current;
    if (!open || !panel) return;
    panel.showModal();
    if (messages.length && window.matchMedia('(pointer: fine)').matches && composer.current) {
      composer.current.focus({ preventScroll: true });
    }
    // En teléfonos el teclado puede reducir solo el área visual, sin cambiar dvh.
    const viewport = window.visualViewport;
    function resize() {
      if (!viewport || !panel || viewport.scale !== 1) return;
      panel.style.setProperty('--visible-height', viewport.height + 'px');
      panel.style.setProperty('--keyboard', Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px');
      if (atEnd.current && log.current?.querySelector('[data-side]')) log.current.scrollTop = log.current.scrollHeight;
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
    if (!open || !log.current || !messages.length) return;
    if (atEnd.current) log.current.scrollTop = log.current.scrollHeight;
  }, [open, messages, sending]);

  return <>
    {!open && (active || expired || sendError) && <button
      className={styles.resume} lang={language} type="button" data-sales-resume=""
      aria-haspopup="dialog" aria-controls="pawwer-sales-chat"
      onClick={() => { atEnd.current = true; onToggle(true); }}>
      <MessageCircle size={21} aria-hidden="true" />
      <span aria-live="polite">{unread ? (en ? 'New reply' : 'Respuesta nueva') : 'Chat'}</span>
      {unread && <i aria-hidden="true" />}
    </button>}
    <dialog ref={dialog} id="pawwer-sales-chat" className={styles.drawer} lang={language}
      aria-labelledby="sales-chat-title"
      onCancel={event => { event.preventDefault(); onToggle(false); }}
      onClick={event => { if (event.target === event.currentTarget) onToggle(false); }}>
      <form className={styles.panel} autoComplete="off" data-hj-suppress="" data-clarity-mask="true" onSubmit={event => {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = new FormData(form);
        const phone = String(fields.get('phone') || '').replace(/[\s().-]/g, '');
        if (showWelcome) {
          const nameField = form.elements.namedItem('name') as HTMLInputElement;
          const phoneField = form.elements.namedItem('phone') as HTMLInputElement;
          nameField.setCustomValidity('');
          phoneField.setCustomValidity('');
          if (!nameField.value.trim()) {
            nameField.setCustomValidity(en ? 'Enter your name.' : 'Escribe tu nombre.');
          }
          if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
            phoneField.setCustomValidity(en ? 'Include + and the country code, with 8 to 15 digits.' : 'Incluye + y el código de país, con 8 a 15 dígitos.');
          }
          if (!form.reportValidity()) return;
        }
        atEnd.current = true;
        void send({ text, name: String(fields.get('name') || ''), phone });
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
            <p>{en ? 'Autopilot or our team will reply here. We’ll save your details in PAWWER to follow up on your question.' :
              'Autopilot o nuestro equipo te responderán aquí. Guardaremos tus datos en PAWWER para dar seguimiento a tu consulta.'}</p>
            <label>{en ? 'Name' : 'Nombre'}
              <input name="name" required autoComplete="name" maxLength={80} readOnly={sending} placeholder={en ? 'Your name' : 'Tu nombre'}
                onChange={event => event.currentTarget.setCustomValidity('')} />
            </label>
            <label>{en ? 'WhatsApp number' : 'Número de WhatsApp'}
              <input type="tel" name="phone" required autoComplete="tel" maxLength={32}
                defaultValue={en ? '' : '+52 '} placeholder={en ? '+1 202 555 0123' : '+52 667 123 4567'}
                readOnly={sending} onChange={event => event.currentTarget.setCustomValidity('')} />
              <small>{en ? 'Include your country code.' : 'Puedes cambiar el código de país.'}</small>
            </label>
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
          {active && !messages.length && !sending && !sendError && !readError &&
            <p role="status">{en ? 'Loading chat…' : 'Recuperando el chat…'}</p>}
        </div>
        <div className={styles.footer}>
          {expired ? <div role="alert" className={styles.error}>
            <p>{en ? 'This chat has expired.' : 'El acceso a este chat caducó.'}</p>
            <button type="button" onClick={restart}>{en ? 'Start a new chat' : 'Iniciar otro chat'}</button>
          </div> : <>
            {sendError ? <p role="alert" className={styles.error}>{errorText}</p> :
              readError && <p role="status" className={styles.error}>{en ? 'Reconnecting to chat…' : 'Reconectando el chat…'}</p>}
            {showWelcome && <label className={styles.draftLabel} htmlFor="sales-draft">{en ? 'Your message' : 'Tu mensaje'} <small>{en ? 'Edit before sending' : 'Puedes editarlo'}</small></label>}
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
            <p className={styles.privacy}>
              {en ? 'Keep this tab open for replies. ' : 'Mantén esta pestaña abierta para recibir respuestas. '}
              <a href={en ? '/en/privacy' : '/privacidad'} target="_blank" rel="noopener noreferrer">
                {en ? 'Privacy' : 'Privacidad'}
              </a>
            </p>
          </>}
        </div>
      </form>
    </dialog>
  </>;
}
