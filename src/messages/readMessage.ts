import { readMt103 } from './mt103.ts';
import { readPacs008 } from './pacs008.ts';
import { type Reading, Unreadable } from './payment.ts';

/** Far more than any payment needs. */
export const MAX_LENGTH = 200_000;

/** Reads what the bank gave, in either format, or says why it cannot. It never guesses a currency or an amount. */
export function readMessage(text: string): Reading {
  const message = text.replace(/^﻿/, '').trim();
  if (message === '') return { problem: { kind: 'empty' } };
  if (message.length > MAX_LENGTH) return { problem: { kind: 'too-long' } };
  try {
    if (message.startsWith('<')) return { payment: readPacs008(message) };
    if (/^\s*:\d{2}[A-Z]?:/m.test(message)) return { payment: readMt103(message) };
  } catch (error) {
    if (error instanceof Unreadable) return { problem: error.problem };
    throw error;
  }
  return { problem: { kind: 'unknown-format' } };
}
