import { useCallback, useEffect, useRef, useState } from 'react';
import { SESSION_KEY, type Selection } from './ventas-chat';

type Message = {
  id: string; side: 'visitor' | 'team' | 'assistant'; text: string; at: string; requestId?: string;
};
type Failure = 'expired' | 'limited' | 'offline' | 'invalid';
type Details = { name?: string; phone?: string };
type Draft = { text: string } & Details;
type Profile = { hasName: boolean; hasPhone: boolean };
type Thread = { messages: Message[]; profile: Profile };
const EMPTY_PROFILE = { hasName: false, hasPhone: false };

const API = 'https://crm.pawwerapp.com/api/landing/chat';
const LAST_SEEN = SESSION_KEY + ':seen';

function stored(key: string) {
  try { return sessionStorage.getItem(key) || ''; } catch { return ''; }
}
function store(key: string, value: string) {
  try {
    if (value) sessionStorage.setItem(key, value);
    else sessionStorage.removeItem(key);
  } catch { /* El estado en memoria también admite navegación privada. */ }
}

function createToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, '0')).join('');
}

function isMessage(m: Message) {
  return m && typeof m.id === 'string' && typeof m.text === 'string' &&
    ['visitor', 'team', 'assistant'].includes(m.side) && Number.isFinite(Date.parse(m.at));
}

// La sesión viaja solo en el cuerpo POST. No se envían cookies, URL, UTM ni
// el texto de la conversación a servicios de analítica.
async function request(data: object, controller: AbortController): Promise<Thread> {
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const result = await fetch(API, {
      method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      redirect: 'error', headers: { 'Content-Type': 'application/json' },
      signal: controller.signal, body: JSON.stringify(data),
    });
    if (result.status === 404) throw new Error('not_found');
    if ([401, 410].includes(result.status)) throw new Error('expired');
    if (result.status === 429) throw new Error('limited');
    if ([400, 413, 422].includes(result.status)) throw new Error('invalid');
    if (!result.ok) throw new Error('offline');
    const dataOut = await result.json();
    if (dataOut?.ok !== true || !Array.isArray(dataOut.messages) || !dataOut.messages.every(isMessage)) {
      throw new Error('offline');
    }
    const profile = dataOut.profile;
    if (typeof profile?.hasName !== 'boolean' || typeof profile?.hasPhone !== 'boolean') throw new Error('offline');
    return { messages: dataOut.messages, profile };
  } finally { clearTimeout(timer); }
}

function failure(error: unknown): Failure {
  if (error instanceof Error && ['expired', 'limited', 'invalid'].includes(error.message)) {
    return error.message as Failure;
  }
  return 'offline';
}

export function useChatVentas({ open, en, plan, annual }: Selection & { open: boolean }) {
  const [token, setToken] = useState(() => {
    const saved = stored(SESSION_KEY);
    return /^[a-f0-9]{64}$/.test(saved) ? saved : '';
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState<string | null>(null);
  const [seen, setSeen] = useState(() => stored(LAST_SEEN));
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState<Failure | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<Failure | null>(null);
  const [readError, setReadError] = useState<Failure | null>(null);
  const pending = useRef<{ requestId: string; text: string } | null>(null);
  const sendingNow = useRef(false);
  const waitingForFirst = messages.length === 0;
  const expired = readError === 'expired' || sendError === 'expired';
  const lastReply = [...messages].reverse().find(m => m.side !== 'visitor')?.id;

  function forget() {
    store(SESSION_KEY, '');
    store(LAST_SEEN, '');
    setToken('');
    setMessages([]);
    setProfile(EMPTY_PROFILE);
    setProfileError(null);
    setSeen('');
    pending.current = null;
  }

  const receive = useCallback(({messages: next, profile: updated}: Thread) => {
    setProfile(prev => prev.hasName === updated.hasName && prev.hasPhone === updated.hasPhone ? prev : updated);
    setReadError(null);
    setMessages(prev => prev.length === next.length && prev.at(-1)?.id === next.at(-1)?.id ? prev : next);
    const sent = pending.current;
    if (sent && next.some(m => m.side === 'visitor' && m.requestId === sent.requestId)) {
      // Si se perdió la respuesta del POST, la próxima lectura puede confirmarlo.
      setDraft(prev => prev === null || prev.trim() === sent.text ? '' : prev);
      pending.current = null;
      setSendError(null);
    }
  }, []);

  useEffect(() => {
    if (!open || !lastReply) return;
    function markSeen() {
      if (document.visibilityState !== 'visible' || !lastReply) return;
      setSeen(lastReply);
      store(LAST_SEEN, lastReply);
    }
    markSeen();
    document.addEventListener('visibilitychange', markSeen);
    return () => document.removeEventListener('visibilitychange', markSeen);
  }, [open, lastReply]);

  useEffect(() => {
    if (!token || sending || saving || expired || (waitingForFirst && sendError && sendError !== 'offline')) return;
    let timer: ReturnType<typeof setTimeout>;
    let inFlight: AbortController | null;
    let misses = 0;
    let backoff = 0;
    let lastId = '';
    function stop() {
      clearTimeout(timer);
      inFlight?.abort();
      inFlight = null;
    }
    async function read() {
      stop();
      if (document.visibilityState !== 'visible' || sendingNow.current) return;
      const current = inFlight = new AbortController();
      let delay: number;
      try {
        const next = await request({ action: 'read', token }, current);
        if (inFlight !== current || sendingNow.current) return;
        receive(next);
        backoff = 0;
        const id = next.messages.at(-1)?.id || '';
        misses = id === lastId ? misses + 1 : 0;
        lastId = id;
        delay = open ? (misses < 20 ? 3000 : 12_000) : (misses < 8 ? 12_000 : 45_000);
      } catch (error) {
        if (inFlight !== current || sendingNow.current) return;
        if (error instanceof Error && error.message === 'not_found') {
          if (!pending.current) { forget(); return; }
          // Un POST que se quedó sin respuesta aún puede llegar al CRM.
          // Conserva su clave para que Reintentar no duplique el mensaje.
          setReadError(null);
          if (++misses < 3) timer = setTimeout(read, 12_000);
          return;
        }
        const issue = failure(error);
        setReadError(issue);
        if (issue === 'expired') { forget(); return; }
        delay = backoff = Math.min(60_000, Math.max(issue === 'limited' ? 30_000 : 5000, backoff * 2));
      }
      timer = setTimeout(read, delay);
    }
    read();
    document.addEventListener('visibilitychange', read);
    window.addEventListener('online', read);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', read);
      window.removeEventListener('online', read);
    };
  }, [token, sending, saving, expired, open, receive, sendError, waitingForFirst]);

  async function addProfile(details: Details) {
    if (!token || expired || sendingNow.current) return false;
    const name = profile.hasName ? undefined : details.name?.trim() || undefined;
    const phone = profile.hasPhone ? undefined : details.phone?.trim() || undefined;
    if (!name && !phone) return false;
    sendingNow.current = true;
    setSaving(true);
    setProfileError(null);
    try {
      const updated = await request({ action: 'profile', token, name, phone }, new AbortController());
      receive(updated);
      if ((name && !updated.profile.hasName) || (phone && !updated.profile.hasPhone)) {
        throw new Error('invalid');
      }
      return true;
    } catch (error) {
      const issue = failure(error);
      if (issue === 'expired' || (error instanceof Error && error.message === 'not_found')) {
        forget();
        setReadError('expired');
      } else setProfileError(issue);
      return false;
    } finally {
      sendingNow.current = false;
      setSaving(false);
    }
  }

  async function send({ text, name, phone }: Draft) {
    text = text.trim();
    if (!text || text.length > 1200 || sendingNow.current || expired) return;
    sendingNow.current = true;
    setSending(true);
    setSendError(null);
    setDraft(text);
    try {
      const key = token || createToken();
      if (pending.current?.text !== text) pending.current = { requestId: crypto.randomUUID(), text };
      const { requestId } = pending.current;
      if (!token) {
        store(SESSION_KEY, key);
        setToken(key);
      }
      const next = await request({
        action: 'send', token: key, requestId, text, lang: en ? 'en' : 'es', plan,
        period: annual === undefined ? undefined : annual ? 'anual' : 'mensual',
        name: name?.trim() || undefined, phone: phone?.trim() || undefined,
      }, new AbortController());
      receive(next);
      if (pending.current) setSendError('offline');
    } catch (error) {
      const issue = failure(error);
      if (issue === 'expired') forget();
      setSendError(issue);
    } finally {
      sendingNow.current = false;
      setSending(false);
    }
  }

  return {
    messages, draft, setDraft, send, sending, sendError, readError, expired,
    profile, addProfile, saving, profileError, clearProfileError: () => setProfileError(null),
    active: Boolean(token), unread: Boolean(lastReply && lastReply !== seen),
    restart() {
      forget();
      setReadError(null);
      setSendError(null);
    },
  };
}
