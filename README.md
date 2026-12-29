# Before You Wire

Is your international transfer about to go wrong? A React and TypeScript 7 web app that checks it before you send it, or explains what is
wrong with one you have already sent. [En español](LEEME.md)

**[Open it](https://dromero001.github.io/before-you-wire/)**

**Status: first version.** The app speaks Spanish and English, and writes messages in Turkish too.

> It does not know where your money is: only your bank can see that. It is not legal or financial advice, and it has no link with any bank.

## The story behind it

Someone pays a hospital in Istanbul on 22 December. They choose euros, but the receipt says that lira will arrive, and the hospital's
account is in euros. A week later the money has not appeared, and the operation is on the 28th.

Three things could have been known on the first day, and this page says them:

1. The currency that was going to arrive was not the one of the account. A Turkish IBAN has no field for the currency.
2. “24 to 72 hours” were working days. With Christmas and a weekend in between, the third one was the 28th itself.
3. The receipt already said “lira”.

## What it does

- **Before sending:** compares the currency that arrives with the one of the account, checks the IBAN, warns about charges and works out the
  day it arrives and the last day to send it.
- **After sending:** with four figures from the receipt, or with the message between banks (`pacs.008` or MT103), it says what does not add up
  and how many working days have really gone by.
- **Messages ready to copy** for your bank and for the payee, in Spanish, English and Turkish.

It covers payments from the euro area to Turkey, the United Kingdom, Switzerland and the United States, from 2026 to 2028 (Switzerland, to 2027).

## Nothing leaves the page

There is no server. The browser itself refuses any connection (content security policy), and a browser test checks it.

## Try it

With Node 26:

```
npm ci
npm run dev
```

`npm run check` runs the linter, the types, the build and the tests; `npm run e2e`, the browser tests (once: `npx playwright install chromium`).

## Three things that are easy to get wrong

- **A working day needs both sides.** On 25 December the banks are open in Istanbul, but no euro moves. A day counts only if the euro system,
  the country and the system of the currency are all open.
- **The MT103 is no longer what banks send each other.** Since November 2025 it is the `pacs.008`. People still ask for “the MT103”, so both
  are read, and a test checks that the same payment gives the same answer.
- **Not guessing.** A message with a field repeated, a date that does not exist or a year without calendar gets a clear “no”, not a believable
  answer.

[Design and limits](docs/DESIGN.md)

## Licence

[MIT](LICENSE)
