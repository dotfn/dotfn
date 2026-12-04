/**
 * Suggested questions with their answers preloaded (akila pattern): picked from qa.json on
 * the server (DocumentShell) and passed to the browser, so a suggestion answers instantly
 * without a request and without shipping the whole qa.json to the client.
 */
import qa from '@/data/assistant/qa.json';
import { SUGGESTIONS, SUGGESTION_IDS, toSource, type KbEntry, type Lang, type Source } from '@/lib/assistant/core';

export interface FaqItem {
  q: string;
  a: string;
  source: Source;
}

export type AssistantFaq = Record<Lang, FaqItem[]>;

export function getAssistantFaq(): AssistantFaq {
  const entries = qa.entries as KbEntry[];
  const pick = (lang: Lang) =>
    SUGGESTION_IDS.map((id, i) => {
      const entry = entries.find((e) => e.id === id);
      if (!entry) throw new Error(`qa.json has no entry "${id}" for the suggestions`);
      return { q: SUGGESTIONS[lang][i], a: entry.a[lang], source: toSource(entry) };
    });
  return { es: pick('es'), en: pick('en') };
}
