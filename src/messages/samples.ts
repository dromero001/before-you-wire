/** Invented messages. The accounts are the examples of the IBAN registry, and nobody in them exists. */
export const UETR = 'eb6305c9-1f7f-49de-aed0-16487c27b42d';

export const MT103 = `{1:F01NOBKESMMAXXX0000000000}{2:I103NOBKTRISXXXXN}{3:{121:${UETR}}}{4:
:20:REF20261222
:23B:CRED
:32A:261222TRY416500,00
:33B:EUR8500,00
:36:49,
:50K:/ES9121000418450200051332
UNA PERSONA INVENTADA
:57A:NOBKTRISXXX
:59:/TR330006100519786457841326
ORNEK HASTANESI
ISTANBUL
:71A:SHA
-}`;

const ARRIVES = '<IntrBkSttlmAmt Ccy="TRY">416500.00</IntrBkSttlmAmt>';

export function pacs008({ arrives = ARRIVES, account = '', extra = '', version = '08' } = {}): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.${version}">
  <FIToFICstmrCdtTrf>
    <GrpHdr><MsgId>REF20261222</MsgId><CreDtTm>2026-12-22T10:00:00+01:00</CreDtTm><NbOfTxs>1</NbOfTxs><SttlmInf><SttlmMtd>INDA</SttlmMtd></SttlmInf></GrpHdr>
    <CdtTrfTxInf>
      <PmtId><InstrId>REF20261222</InstrId><EndToEndId>NOTPROVIDED</EndToEndId><UETR>${UETR}</UETR></PmtId>
      ${arrives}
      <IntrBkSttlmDt>2026-12-22</IntrBkSttlmDt>
      <InstdAmt Ccy="EUR">8500.00</InstdAmt>
      <XchgRate>49</XchgRate>
      <ChrgBr>SHAR</ChrgBr>
      <Dbtr><Nm>UNA PERSONA INVENTADA</Nm></Dbtr>
      <CdtrAgt><FinInstnId><BICFI>NOBKTRISXXX</BICFI></FinInstnId></CdtrAgt>
      <Cdtr><Nm>ORNEK HASTANESI</Nm></Cdtr>
      <CdtrAcct><Id><IBAN>TR330006100519786457841326</IBAN></Id>${account}</CdtrAcct>${extra}
    </CdtTrfTxInf>
  </FIToFICstmrCdtTrf>
</Document>`;
}
