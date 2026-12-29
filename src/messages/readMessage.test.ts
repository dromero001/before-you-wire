import { expect, it } from 'vitest';
import type { Payment } from './payment.ts';
import { MAX_LENGTH, readMessage } from './readMessage.ts';
import { MT103, pacs008, UETR } from './samples.ts';

const PAYMENT: Payment = {
  format: 'MT103', sent: { currency: 'EUR', cents: 850_000 }, arrives: { currency: 'TRY', cents: 41_650_000 }, settledOn: '2026-12-22', charges: 'SHA', uetr: UETR,
  account: 'TR330006100519786457841326', accountCurrency: null, payee: 'ORNEK HASTANESI', bank: 'NOBKTRISXXX',
};

it('reads the same payment in both formats', () => {
  expect(readMessage(MT103)).toEqual({ payment: PAYMENT });
  expect(readMessage(pacs008())).toEqual({ payment: { ...PAYMENT, format: 'pacs.008' } });
});

it('reads only the fields of an MT103, with the line ends of Windows and spaces before them', () => {
  const fields = MT103.slice(MT103.indexOf(':20:'), MT103.indexOf('-}')).replaceAll('\n', '\r\n  ');
  expect(readMessage(fields)).toEqual({ payment: { ...PAYMENT, uetr: null } });
});

it('reads an MT103 whose first field shares the line with the headers', () => {
  expect(readMessage(MT103.replace('{4:\n', '{4:'))).toEqual({ payment: PAYMENT });
});

it('without an amount ordered apart, what travels is what was sent', () => {
  expect(readMessage(MT103.replace(/:33B:.*\n:36:.*\n/, ''))).toMatchObject({ payment: { sent: { currency: 'TRY' } } });
  expect(readMessage(pacs008().replace(/<InstdAmt.*\n/, ''))).toMatchObject({ payment: { sent: { currency: 'TRY' } } });
});

it('reads the other ways to write the payee', () => {
  expect(readMessage(MT103.replace(':59:', ':59F:').replace('ORNEK', '1/ORNEK'))).toMatchObject({ payment: { account: PAYMENT.account, payee: 'ORNEK HASTANESI' } });
  expect(readMessage(MT103.replace(':59:/TR330006100519786457841326\n', ':59:'))).toMatchObject({ payment: { account: null, payee: 'ORNEK HASTANESI' } });
});

it('reads a pacs.008 with a prefix, in an envelope, of a later version, and the currency of the account', () => {
  const wrapped = pacs008({ account: '<Ccy>EUR</Ccy>', version: '13' })
    .replace(/<\?xml.*\n/, '')
    .replace(/<(\/?)(?=[A-Z])/g, '<$1p:')
    .replace('xmlns=', 'xmlns:p=');
  expect(readMessage(`<Envelope><AppHdr/>${wrapped}</Envelope>`)).toMatchObject({ payment: { accountCurrency: 'EUR', uetr: UETR } });
});

it('reads an account that is not an IBAN', () => {
  expect(readMessage(pacs008().replace(/<IBAN>.*<\/IBAN>/, '<Othr><Id>000123456789</Id></Othr>'))).toMatchObject({ payment: { account: '000123456789' } });
});

it.each([
  ['nothing', '  ', { kind: 'empty' }],
  ['a novel', 'x'.repeat(MAX_LENGTH + 1), { kind: 'too-long' }],
  ['other text', 'Transferencia realizada', { kind: 'unknown-format' }],
  ['another XML', '<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08"/>', { kind: 'unknown-format' }],
  ['the same name in another standard', '<FIToFICstmrCdtTrf xmlns="urn:other"/>', { kind: 'unknown-format' }],
  ['a broken XML', pacs008().slice(0, -5), { kind: 'not-xml' }],
  ['entities', pacs008().replace('<Document', '<!DOCTYPE d [<!ENTITY a "b">]><Document'), { kind: 'has-doctype' }],
  ['two payments', pacs008({ extra: '</CdtTrfTxInf><CdtTrfTxInf>' }), { kind: 'several-payments' }],
  ['no amount', pacs008({ arrives: '' }), { kind: 'missing', field: 'IntrBkSttlmAmt' }],
  ['two amounts', pacs008({ extra: '<IntrBkSttlmAmt Ccy="EUR">1</IntrBkSttlmAmt>' }), { kind: 'repeated', field: 'IntrBkSttlmAmt' }],
  ['a decimal comma in XML', pacs008({ arrives: '<IntrBkSttlmAmt Ccy="TRY">416500,00</IntrBkSttlmAmt>' }), { kind: 'wrong', field: 'IntrBkSttlmAmt' }],
  ['parts of a cent', pacs008({ arrives: '<IntrBkSttlmAmt Ccy="TRY">1.005</IntrBkSttlmAmt>' }), { kind: 'wrong', field: 'IntrBkSttlmAmt' }],
  ['a currency it does not know', pacs008({ arrives: '<IntrBkSttlmAmt Ccy="JPY">1000</IntrBkSttlmAmt>' }), { kind: 'currency', currency: 'JPY' }],
  ['no currency', pacs008({ arrives: '<IntrBkSttlmAmt>1000</IntrBkSttlmAmt>' }), { kind: 'currency', currency: '' }],
  ['a day that does not exist', pacs008().replace('<IntrBkSttlmDt>2026-12-22', '<IntrBkSttlmDt>2026-02-30'), { kind: 'wrong', field: 'IntrBkSttlmDt' }],
  ['charges of a SEPA payment', pacs008().replace('SHAR', 'SLEV'), { kind: 'wrong', field: 'ChrgBr' }],
  ['a tracking number with a letter less', pacs008().replace(UETR, UETR.slice(1)), { kind: 'wrong', field: 'UETR' }],
  ['no 32A', MT103.replace(/:32A:.*\n/, ''), { kind: 'missing', field: '32A' }],
  ['two 32A', MT103.replace(':33B:', ':32A:261222EUR8500,00\n:33B:'), { kind: 'repeated', field: '32A' }],
  ['a point in the 32A', MT103.replace('416500,00', '416500.00'), { kind: 'wrong', field: '32A' }],
  ['a day that does not exist in the 32A', MT103.replace('261222TRY', '260230TRY'), { kind: 'wrong', field: '32A' }],
  ['a currency it does not know in the 33B', MT103.replace(':33B:EUR', ':33B:JPY'), { kind: 'currency', currency: 'JPY' }],
  ['no payee', MT103.replace(/:59:[\s\S]*?:71A/, ':71A'), { kind: 'missing', field: '59' }],
  ['no charges', MT103.replace(/:71A:.*\n/, ''), { kind: 'missing', field: '71A' }],
  ['charges it does not know', MT103.replace(':71A:SHA', ':71A:ALL'), { kind: 'wrong', field: '71A' }],
  ['a wrong tracking number', MT103.replace(UETR, 'none'), { kind: 'wrong', field: '121' }],
])('refuses %s and says why', (_, text, problem) => {
  expect(readMessage(text)).toEqual({ problem });
});
