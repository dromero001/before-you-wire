# Design

[En español](es/DESIGN.md)

## Parts

| Folder | What it knows |
|---|---|
| `src/domain` | Days, working days, currencies, IBANs and what to warn about. No React, no files |
| `src/calendars` | The holidays of each country and year, with their source |
| `src/messages` | Reading `pacs.008` and MT103 into the same `Payment` |
| `src/letters` | The messages for the bank and the payee |
| `src/*.tsx` | The page. Its state is in `App.tsx` |

## Decisions

- **The domain returns findings, not sentences.** Each one has a kind, a level (`stop`, `watch`, `fine`) and its data. The texts turn them into
  a language, and the compiler does not let one be left without a text.
- **A day is text, `2026-12-22`.** With no time and no time zone, no change of clocks can move it.
- **A day counts if all the calendars are open:** the euro system, because the money leaves from there; the country it goes to; and the system
  that settles the currency.
- **Half days count as closed.** A payment that arrives that afternoon waits for the next day, and a deadline is no place for optimism.
- **A year without calendar gives no answer.** Supposing that it has no holidays would give a date that looks good and is wrong.
- **A message is read whole or refused,** naming the field. A tracking number with one letter wrong is refused too: the bank would look for
  another payment.
- **XML with a `DOCTYPE` is not opened.** No bank sends one, and it is the door for entities that grow without end.
- **The page does not take the value date for the day it was sent.** It can be days later, and the delay would look shorter: it asks the person.
- **Late means after the day it was due,** not a number of working days gone by, which stands still on a weekend.
- **Each warning says where its currency was read,** so that anybody can look at the receipt again.
- **The content security policy forbids every connection.** “Nothing leaves the page” is something the browser enforces, not a promise.
- **oxlint instead of typescript-eslint,** which does not accept TypeScript 7 yet.

## Where the facts come from

- Closing days of the euro system: [European Central Bank](https://www.ecb.europa.eu/ecb/contacts/working-hours/html/index.en.html).
- United Kingdom: [GOV.UK](https://www.gov.uk/bank-holidays), England and Wales. Switzerland: [SIX](https://www.six-group.com/dam/download/banking-services/interbank-clearing/en/payment_services/sic/banking-holidays.pdf)
  for 2027 and a [calendar that cites it](https://feiertagskalender.ch/banktage.php) for 2026. United States: [Federal Reserve](https://www.federalreserve.gov/aboutthefed/k8.htm).
- Turkey: Diyanet, which publishes the official holidays of [2026](https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=158),
  [2027](https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=159) and [2028](https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=193).
- The tests check them again with a second source: the date of Easter, the rule of each nth Monday and the Islamic calendar of the browser.
- IBAN of Turkey: [its central bank](https://www.tcmb.gov.tr/wps/wcm/connect/EN/TCMB%20EN/Bottom%20Menu/IBAN/Information%20Booklet).
- End of the MT103 between banks: [Swift](https://www.swift.com/sites/default/files/files/cbpr-phase-2-roadmap_detailed_v4-2.pdf).

## Limits

- Payments from the euro area to four countries and in five currencies. Other currencies are refused.
- The holidays end in 2028, and in 2027 for Switzerland, which has not published the next list. Somebody has to add each new year.
- Times are a guide: a bank can hold a payment to check it, and each one has its own cut-off time.
- What a bank does with a currency that does not match depends on each one: convert it, hold it or send it back.
- An IBAN that is well written may not exist.
- The messages have been tried with invented payments, not with one from each bank. No PDFs or photographs.
- The Turkish texts have been checked against the words that Turkish banks use, not by a native speaker.
