import { TOPICS } from '../data/topics';
import type { NoteMatch, Topic } from '../types';

export const NOTE_MAX_LENGTH = 200;

const HOURS_PATTERN = /(\d{1,2})\s*(?:h|hr|hrs|hour|hours)\b/i;

/** Reads a short typed note and finds a topic and/or a number of weekly hours in it. */
export function parseNote(note: string): NoteMatch {
  const text = note.trim().toLowerCase();
  if (text.length === 0) {
    return { kind: 'empty' };
  }

  const topic = findTopic(text);
  const hoursMatch = HOURS_PATTERN.exec(text);
  const weeklyHours = hoursMatch ? Number(hoursMatch[1]) : undefined;

  if (topic === undefined && weeklyHours === undefined) {
    return { kind: 'unknown' };
  }
  return { kind: 'matched', topic, weeklyHours };
}

function findTopic(text: string): Topic | undefined {
  let best: { topic: Topic; hits: number } | undefined;
  for (const info of Object.values(TOPICS)) {
    const hits = info.keywords.filter((word) => containsWord(text, word)).length;
    if (hits > 0 && (best === undefined || hits > best.hits)) {
      best = { topic: info.id, hits };
    }
  }
  return best?.topic;
}

function containsWord(text: string, word: string): boolean {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}`, 'i').test(text);
}
