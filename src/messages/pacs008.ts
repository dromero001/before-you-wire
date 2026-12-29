import type { Charges } from '../domain/advice.ts';
import { isDay } from '../domain/day.ts';
import { isCurrency, type Money } from '../domain/money.ts';
import { type Payment, toUetr, Unreadable } from './payment.ts';

const NAMESPACE = 'urn:iso:std:iso:20022:tech:xsd:pacs.008.001.';
const CHARGES: ReadonlyMap<string, Charges> = new Map([['DEBT', 'OUR'], ['SHAR', 'SHA'], ['CRED', 'BEN']]);

/** The children of an element with that path of names, whatever the prefix. */
function all(from: Element, path: string): readonly Element[] {
  let found: readonly Element[] = [from];
  for (const name of path.split('/')) found = found.flatMap((element) => [...element.children].filter((child) => child.localName === name));
  return found;
}

function one(from: Element, path: string): Element | null {
  const [found, another] = all(from, path);
  if (another) throw new Unreadable({ kind: 'repeated', field: path });
  return found ?? null;
}

function text(from: Element, path: string): string | null {
  return one(from, path)?.textContent.trim() || null;
}

function needed<T>(value: T | null, field: string): T {
  if (value === null) throw new Unreadable({ kind: 'missing', field });
  return value;
}

function money(from: Element, field: string): Money | null {
  const element = one(from, field);
  if (!element) return null;
  const currency = element.getAttribute('Ccy') ?? '';
  if (!isCurrency(currency)) throw new Unreadable({ kind: 'currency', currency });
  const parts = /^(\d{1,13})(?:\.(\d{1,5}))?$/.exec(element.textContent.trim());
  const decimals = (parts?.[2] ?? '').replace(/0+$/, '');
  const cents = Number(parts?.[1]) * 100 + Number(decimals.padEnd(2, '0'));
  if (!parts || decimals.length > 2 || cents === 0) throw new Unreadable({ kind: 'wrong', field });
  return { currency, cents };
}

/** Reads the customer credit transfer that banks send each other since November 2025, alone or inside an envelope. */
export function readPacs008(xml: string): Payment {
  if (/<!DOCTYPE/i.test(xml)) throw new Unreadable({ kind: 'has-doctype' }); // no bank sends one, and entities can grow without end
  const document = new DOMParser().parseFromString(xml, 'application/xml');
  if (document.getElementsByTagName('parsererror').length > 0) throw new Unreadable({ kind: 'not-xml' });
  const transfers = [...document.getElementsByTagNameNS('*', 'FIToFICstmrCdtTrf')].filter((element) => element.namespaceURI?.startsWith(NAMESPACE));
  const [transfer] = transfers;
  if (!transfer) throw new Unreadable({ kind: 'unknown-format' });
  const [payment, another] = all(transfer, 'CdtTrfTxInf');
  if (transfers.length > 1 || another) throw new Unreadable({ kind: 'several-payments' });
  if (!payment) throw new Unreadable({ kind: 'missing', field: 'CdtTrfTxInf' });

  const arrives = needed(money(payment, 'IntrBkSttlmAmt'), 'IntrBkSttlmAmt');
  const settledOn = needed(text(payment, 'IntrBkSttlmDt') ?? text(transfer, 'GrpHdr/IntrBkSttlmDt'), 'IntrBkSttlmDt');
  if (!isDay(settledOn)) throw new Unreadable({ kind: 'wrong', field: 'IntrBkSttlmDt' });
  const charges = CHARGES.get(needed(text(payment, 'ChrgBr'), 'ChrgBr'));
  if (!charges) throw new Unreadable({ kind: 'wrong', field: 'ChrgBr' });
  return {
    format: 'pacs.008',
    sent: money(payment, 'InstdAmt') ?? arrives,
    arrives,
    settledOn,
    charges,
    uetr: toUetr(text(payment, 'PmtId/UETR'), 'UETR'),
    account: text(payment, 'CdtrAcct/Id/IBAN') ?? text(payment, 'CdtrAcct/Id/Othr/Id'),
    accountCurrency: text(payment, 'CdtrAcct/Ccy'),
    payee: text(payment, 'Cdtr/Nm'),
    bank: text(payment, 'CdtrAgt/FinInstnId/BICFI'),
  };
}
