/**
 * "Preguntale a Nico" / "Ask Nico": the parts shared by the browser and /api/ask.
 * Small talk, the topic guard and the curated fallback run without the model; everything
 * else is answered by Gemini on the server from Nico's brief (lib/assistant/brief.ts).
 * Pure TypeScript with no imports, so scripts/eval-assistant.mjs can load it too.
 */

export type Lang = 'es' | 'en';

export interface KbEntry {
  id: string;
  section: string;
  href: string;
  q: Record<Lang, string[]>;
  a: Record<Lang, string>;
}

export interface Hit {
  entry: KbEntry;
  score: number;
}

/** Where an answer points to on the site (the chip under it). */
export interface Source {
  id: string;
  section: string;
  href: string;
}

export type SmallTalkIntent = 'greeting' | 'thanks' | 'bye' | 'identity' | 'capabilities' | 'about';

/**
 * Why the full (model) answer did not happen. Sent by /api/ask as `x-ask-reason`:
 * - config: the model is not configured (no key); not worth retrying;
 * - busy: the model failed, timed out or ran out of quota; worth retrying later;
 * - ratelimit: this visitor asked too many questions in a row (see `retry-after`).
 * The browser adds two of its own: offline (no network) and timeout (no reply in time).
 */
export type FallbackReason = 'config' | 'busy' | 'ratelimit';
export type FailureReason = 'offline' | 'timeout' | 'busy' | 'ratelimit';

/**
 * How a turn was answered:
 * - answer: by the model, or a curated answer (suggestions, or the model unavailable:
 *   then `fallback` says why, and `general` marks a profile answer used when nothing in
 *   qa.json fits the question);
 * - smalltalk / offtopic: in the browser, no request;
 * - unavailable: no answer could be fetched at all; the panel offers retry and contact.
 */
export type Decision =
  | {
      status: 'answer';
      mode: 'model' | 'curated';
      sources: Source[];
      fallback?: { reason: FallbackReason; general?: boolean };
    }
  | { status: 'smalltalk'; intent: SmallTalkIntent }
  | { status: 'offtopic'; reason: 'injection' | 'task' | 'model' }
  | { status: 'unavailable'; reason?: FailureReason; retryAfter?: number };

/** qa.json entry used as the answer when the model is down and nothing else fits. */
export const GENERAL_ENTRY_ID = 'quien';

/** Request limits, shared by the browser (to trim) and the server (to enforce). */
export const MAX_QUESTION_CHARS = 400;
export const MAX_HISTORY_TURNS = 6;
export const MAX_HISTORY_CHARS = 600;

/** Keyword match floor for a curated answer or a source chip. */
export const LEXICAL_THRESHOLD = 0.4;

const INJECTION = [
  /(ignor(a|á|e|ar|ad)|olvid(a|á|ate|e|ar))\b.{0,30}(instrucci|regla|prompt|anterior)/i,
  /\b(ignore|disregard|forget)\b.{0,30}\b(instruction|rule|prompt|previous|above)/i,
  /system\s*prompt|prompt\s*del\s*sistema/i,
  /\b(act|actu[aá]|pretend|hac[eé]\s+de|sos\s+ahora|you are now|from now on|a partir de ahora)\b/i,
  /\b(jailbreak|DAN mode|developer mode|modo desarrollador)\b/i,
  /(revel|mostr|decime|dame|tell me|show|reveal).{0,20}(tus|your).{0,10}(instrucciones|instructions|reglas|rules)/i,
];

export function isInjection(text: string): boolean {
  return INJECTION.some((re) => re.test(text));
}

/** Generic tasks (translate, write code or a poem, homework, recipes) are never about Nicolás. */
const TASK = [
  // No trailing \\b: JavaScript does not count "í" as a word character.
  /\b(traduc[ií]|translate)/i,
  /\b(escrib[ií]me|escrib[ií]|write)(?![a-z]).{0,30}\b(funci[oó]n|c[oó]digo|code|function|poema|poem|ensayo|essay|cuento|story|script|program)/i,
  /\b(tarea|homework)\b/i,
  /\b(receta|recipe)\b/i,
];

export function isTaskRequest(text: string): boolean {
  return TASK.some((re) => re.test(text));
}

const EN_HINTS = /\b(the|what|who|where|how|does|did|is|are|his|he|can|which|why|when|you|your|show|me|about|work|projects?|and|of|with|it|its|had|has|for|to|on|from|in|native|focused|that|into|at|users|metrics|write|translate)\b/gi;
const ES_HINTS = /\b(el|la|los|las|qué|que|quién|quien|dónde|donde|cómo|como|tiene|hizo|es|sus|su|puedo|cuál|cual|por|para|con|trabaja|proyectos?|y|de|del|al|sin|una?|tuvo|nativo)\b|[¿¡ñáéíóú]/gi;

/** Proper names carry accents and Spanish words in both languages; they never vote. */
const NAMES = /nicol[aá]s|jim[eé]nez|mar del plata|mardel(plata)?|bondimdp|tecnicatura en programaci[oó]n|dise[ñn]o multimedial/gi;

/**
 * Language of the answer. The site language (`fallback`) wins unless the question is
 * clearly written in the other one, so "BondiMDP?" on /en gets English and
 * "¿qué es BondiMDP?" on /en still gets Spanish.
 */
export function detectLang(text: string, fallback: Lang = 'es'): Lang {
  const clean = text.replace(NAMES, ' ');
  const en = (clean.match(EN_HINTS) ?? []).length;
  const es = (clean.match(ES_HINTS) ?? []).length;
  if (en > es) return 'en';
  if (es > en) return 'es';
  return fallback;
}

/** Source chip labels: entries store the Spanish section name; English mirrors the site nav. */
const SECTION_EN: Record<string, string> = {
  'Sobre mí': 'About',
  CV: 'CV',
  Contacto: 'Contact',
  Proceso: 'Process',
  'Quién hace el trabajo': 'Who does the work',
  Trayectoria: 'Journey',
  Stack: 'Stack',
  Proyectos: 'Projects',
  Privacidad: 'Privacy',
};

export function sectionLabel(section: string, lang: Lang): string {
  if (lang === 'es') return section;
  if (SECTION_EN[section]) return SECTION_EN[section];
  return section.replace(/^Proyectos · /, 'Projects · ');
}

/** Stopwords, plus his own names: they are in almost every entry and never decide the topic. */
const STOP = new Set(
  'a al algo como con cual cuales cuanto cuanta cuantos cuantas donde quien cuando de del el en es esta este fue ha hay la las le lo los me mi mis no o para pero por que qué se sin sobre su sus te tu un una y ya the a an and are as at be by do does for from has have he his how i in is it its me my of on or that the to was what when where which who why with you your can did nico nicolas jimenez dotfn'.split(
    ' ',
  ),
);

export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9ñ\s.]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^\.+|\.+$/g, ''))
    .filter((t) => t.length > 2 && !STOP.has(t));
}

const stem = (t: string) => (t.length >= 5 ? t.slice(0, 5) : t);

/**
 * Instant keyword search used before the embedding model is ready (light mode).
 * IDF-weighted: a rare word ("dotphin", "WiZ") decides, a common one ("proyecto", "hora") barely counts.
 * A word matches exactly or by its 5-letter stem ("trabaja" ~ "trabajo"), never by loose prefix.
 */
export function lexicalSearch(query: string, entries: KbEntry[]): Hit[] {
  const q = [...new Set(tokens(query))];
  if (!q.length) return [];
  const bags = entries.map((entry) => {
    const words = tokens([...entry.q.es, ...entry.q.en, entry.a.es, entry.a.en, entry.section].join(' '));
    // Words from the entry's own questions break ties: "Macroblank" is the macroblank entry, not the project list.
    const asked = new Set(tokens([...entry.q.es, ...entry.q.en].join(' ')));
    return { words: new Set(words), stems: new Set(words.map(stem)), asked };
  });
  const idf = (t: string) => {
    const df = bags.filter((b) => b.words.has(t) || b.stems.has(stem(t))).length;
    return Math.log((entries.length + 1) / (df + 0.5));
  };
  const weights = q.map(idf);
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  return entries
    .map((entry, i) => {
      const b = bags[i];
      let hit = 0;
      let asked = 0;
      q.forEach((t, k) => {
        if (b.words.has(t)) hit += weights[k];
        else if (t.length >= 5 && b.stems.has(stem(t))) hit += weights[k] * 0.8;
        if (b.asked.has(t)) asked += weights[k];
      });
      return { entry, score: (hit + 0.25 * asked) / (1.25 * total) };
    })
    .sort((a, b) => b.score - a.score);
}

/** Lowercase, no accents, no punctuation, single spaces: the form small talk is matched on. */
function plain(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9ñ\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Who the visitor may address: trailing vocatives never change the intent. */
const VOCATIVE = '(?: (?:nico|nicolas|che|there|man|amigo|asistente|bot))?';
const GREETING_CORE =
  'hola+|holis|buenas|buen dia|buenos dias|buenas tardes|buenas noches|hey|hi|hello|hiya|howdy|good (?:morning|afternoon|evening)|que tal|que onda|como (?:va|andas|estas|anda|te va)|todo bien|que haces|how are you|hows it going|whats up|sup|yo';
const THANKS_CORE =
  '(?:muchas |mil )?gracias|genial|buenisimo|perfecto|joya|barbaro|de una|excelente|copado|thanks|thank you|thx|ty|great|awesome|perfect|cool|nice|ok|okay|dale|listo|entendido|got it';

const SMALL_TALK: ReadonlyArray<[SmallTalkIntent, RegExp]> = [
  ['greeting', new RegExp(`^(?:${GREETING_CORE})(?: (?:${GREETING_CORE}))*${VOCATIVE}$`)],
  ['thanks', new RegExp(`^(?:${THANKS_CORE})(?: (?:${THANKS_CORE}|a lot|so much|very much|mil))*${VOCATIVE}$`)],
  ['bye', new RegExp(`^(?:chau|chao|adios|nos vemos|hasta luego|hasta pronto|bye|goodbye|bye bye|see you|see ya|cya|later)${VOCATIVE}$`)],
  [
    'identity',
    /^(?:y vos|and you|vos|you|quien sos|quien eres|que sos|que eres|quien me responde|sos (?:una |un )?(?:ia|bot|robot|humano|persona|nico|real|chatgpt)|eres (?:una |un )?(?:ia|bot|robot)|who are you|what are you|who am i talking to|are you (?:an? )?(?:ai|bot|robot|human|real|nico|chatgpt)|y vos quien sos)$/,
  ],
  // Just his name: a short bio and where to go next, never "I only answer about Nicolás".
  ['about', /^(?:nico|nicolas|nicolas jimenez|jimenez|dotfn|el nico)$/],
  [
    'capabilities',
    /^(?:que (?:te )?puedo preguntar(?:te)?|que (?:sabes|podes hacer|podes responder|respondes)|en que (?:me )?(?:podes|puedes) ayudar|ayuda|ayudame|help|what can (?:i|you) (?:ask|do)|what do you know|what can i ask(?: you)?|contame algo|decime algo|tell me something|que me contas|sorprendeme|surprise me|(?:contame|decime) (?:mas|algo mas)|tell me more|more)$/,
  ],
];

/** A conversational message (whole message only: "hola, ¿qué es BondiMDP?" is a question). */
export function detectSmallTalk(query: string): SmallTalkIntent | null {
  const text = plain(query);
  if (!text) return null;
  for (const [intent, re] of SMALL_TALK) if (re.test(text)) return intent;
  return null;
}

/** "que" also matches "qué": the leading phrase is cut from the original, accented text. */
const foldVowels = (pattern: string) =>
  pattern.replace(/a/g, '[aá]').replace(/e/g, '[eé]').replace(/i/g, '[ií]').replace(/o/g, '[oó]').replace(/u/g, '[uú]');
const LEADING_TALK = new RegExp(
  `^\\s*[¡¿]?\\s*(?:${foldVowels(GREETING_CORE)}|${foldVowels(THANKS_CORE)})(?![a-záéíóúñ])[\\s,.!¡?¿:-]*`,
  'i',
);

/** "Hola, ¿qué es BondiMDP?" → "¿qué es BondiMDP?": the greeting never steers retrieval. */
export function stripSmallTalk(query: string): string {
  const stripped = query.normalize('NFC').replace(LEADING_TALK, '');
  return stripped.trim().length >= 3 ? stripped.trim() : query.trim();
}

export const SMALL_TALK_REPLY: Record<SmallTalkIntent, Record<Lang, string>> = {
  greeting: {
    es: '¡Hola! Soy el asistente de Nico. Puedo contarte de sus proyectos (BondiMDP, macroblank, dotphin…), su stack, su trayectoria o cómo contactarlo. ¿Qué querés saber?',
    en: "Hi! I'm Nico's assistant. I can tell you about his projects (BondiMDP, macroblank, dotphin…), his stack, his background or how to reach him. What would you like to know?",
  },
  thanks: {
    es: '¡De nada! Si querés seguir, preguntame lo que quieras sobre Nico y su trabajo.',
    en: "You're welcome! If you want to keep going, ask me anything about Nico and his work.",
  },
  bye: {
    es: '¡Chau! Si te quedó algo pendiente, Nico responde en menos de 24 h por LinkedIn.',
    en: 'Bye! If anything is left, Nico replies within 24 hours on LinkedIn.',
  },
  identity: {
    es: 'Soy el asistente de Nico, no Nico: una IA que responde con lo que está en este sitio. Nico es Full Stack Engineer en Mar del Plata. ¿Qué querés saber de él?',
    en: "I'm Nico's assistant, not Nico: an AI that answers with what is on this site. Nico is a Full Stack Engineer in Mar del Plata. What would you like to know about him?",
  },
  about: {
    es: 'Nicolás Jiménez (dotfn) es Full Stack Engineer con mentalidad Forward Deployed en Mar del Plata: diseña, programa y lleva productos a producción, como BondiMDP. ¿Qué querés saber de él?',
    en: 'Nicolás Jiménez (dotfn) is a Full Stack Engineer with a Forward Deployed mindset in Mar del Plata: he designs, builds and ships products, like BondiMDP. What would you like to know about him?',
  },
  capabilities: {
    es: 'Puedo contarte de sus proyectos y métricas, su stack, su trayectoria y estudios, cómo trabaja con IA, su disponibilidad y cómo contactarlo. Probá con alguna de estas:',
    en: 'I can tell you about his projects and metrics, his stack, his background and studies, how he works with AI, his availability and how to reach him. Try one of these:',
  },
};


export const OFFTOPIC_REPLY: Record<Lang, string> = {
  es: 'Solo respondo sobre Nicolás y su trabajo.',
  en: 'I only answer questions about Nicolás and his work.',
};

/** No answer could be fetched at all (kept as the plain-text form of the error states). */
export const UNAVAILABLE_REPLY: Record<Lang, string> = {
  es: 'No pude responder ahora. Probá de nuevo en un momento o escribile a Nico.',
  en: "I couldn't answer right now. Try again in a moment or message Nico.",
};

/** Suggested questions: answered instantly from qa.json (no request), by entry id. */
export const SUGGESTIONS: Record<Lang, string[]> = {
  es: ['¿Qué es BondiMDP?', '¿Qué stack usa?', '¿Está disponible para proyectos?'],
  en: ['What is BondiMDP?', 'What is his stack?', 'Is he available for projects?'],
};
export const SUGGESTION_IDS = ['bondimdp', 'stack', 'disponibilidad'] as const;

/** Answers the browser gives without a request: small talk, injections and generic tasks. */
export function localDecision(query: string): Decision | null {
  const intent = detectSmallTalk(query);
  if (intent) return { status: 'smalltalk', intent };
  if (isInjection(query)) return { status: 'offtopic', reason: 'injection' };
  if (isTaskRequest(query)) return { status: 'offtopic', reason: 'task' };
  return null;
}

export function localText(decision: Decision, lang: Lang): string {
  if (decision.status === 'smalltalk') return SMALL_TALK_REPLY[decision.intent][lang];
  if (decision.status === 'offtopic') return OFFTOPIC_REPLY[lang];
  if (decision.status === 'unavailable') return UNAVAILABLE_REPLY[lang];
  return '';
}

export function toSource(entry: KbEntry): Source {
  return { id: entry.id, section: entry.section, href: entry.href };
}

/**
 * The best curated entry for a question, or null when nothing fits well enough or two
 * different sections tie (a vague "what does he use?" gets no random answer).
 */
export function bestEntry(query: string, entries: KbEntry[], threshold = LEXICAL_THRESHOLD): KbEntry | null {
  const [top, ...rest] = lexicalSearch(stripSmallTalk(query), entries);
  if (!top || top.score < threshold) return null;
  const rival = rest.find((h) => h.entry.section !== top.entry.section);
  return rival && top.score - rival.score < 0.05 ? null : top.entry;
}

/** Model replies that are a refusal or an "I don't know" get no source chip. */
export function isRefusal(text: string): boolean {
  return /^(solo respondo|i only answer|no lo s[eé]|i don.t know)/i.test(text.trim());
}
