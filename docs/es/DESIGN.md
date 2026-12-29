# Diseño

[In English](../DESIGN.md)

## Partes

| Carpeta | Qué sabe |
|---|---|
| `src/domain` | Días, días hábiles, divisas, IBAN y de qué avisar. Sin React ni ficheros |
| `src/calendars` | Los festivos de cada país y año, con su fuente |
| `src/messages` | Leer `pacs.008` y MT103 y convertirlos en el mismo `Payment` |
| `src/letters` | Los mensajes para el banco y para quien cobra |
| `src/*.tsx` | La página. Su estado está en `App.tsx` |

## Decisiones

- **El dominio devuelve hallazgos, no frases.** Cada uno tiene un tipo, un nivel (`stop`, `watch`, `fine`) y sus datos. Los textos los pasan a
  un idioma, y el compilador no deja que ninguno se quede sin texto.
- **Un día es un texto, `2026-12-22`.** Sin hora ni zona horaria, ningún cambio de hora lo puede mover.
- **Un día cuenta si abren todos los calendarios:** el sistema del euro, porque el dinero sale de ahí; el país de destino; y el sistema que
  mueve la divisa.
- **Los medios días cuentan como cerrados.** Un pago que llega esa tarde espera al día siguiente, y una fecha límite no es sitio para el
  optimismo.
- **Un año sin calendario no da respuesta.** Suponer que no tiene festivos daría una fecha con buena pinta y equivocada.
- **Un mensaje se lee entero o se rechaza,** diciendo el campo. También un número de seguimiento con una letra mal: el banco buscaría otro pago.
- **Un XML con `DOCTYPE` no se abre.** Ningún banco lo envía, y es la puerta de las entidades que crecen sin fin.
- **La página no toma la fecha valor por el día en que se envió.** Puede ser días después, y el retraso parecería menor: se lo pregunta a la persona.
- **Con retraso quiere decir pasado el día en que debía llegar,** y no un número de días hábiles, que se queda quieto en fin de semana.
- **Cada aviso dice de dónde sale su divisa,** para que cualquiera pueda volver a mirar el justificante.
- **La política de seguridad de contenido prohíbe toda conexión.** «Nada sale de la página» lo impone el navegador: no es una promesa.
- **oxlint en vez de typescript-eslint,** que todavía no acepta TypeScript 7.

## De dónde salen los datos

- Cierres del sistema del euro: [Banco Central Europeo](https://www.ecb.europa.eu/ecb/contacts/working-hours/html/index.en.html).
- Reino Unido: [GOV.UK](https://www.gov.uk/bank-holidays), Inglaterra y Gales. Suiza: [SIX](https://www.six-group.com/dam/download/banking-services/interbank-clearing/en/payment_services/sic/banking-holidays.pdf)
  para 2027 y un [calendario que lo cita](https://feiertagskalender.ch/banktage.php) para 2026. Estados Unidos: [Reserva Federal](https://www.federalreserve.gov/aboutthefed/k8.htm).
- Turquía: Diyanet, que publica los festivos oficiales de [2026](https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=158),
  [2027](https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=159) y [2028](https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=193).
- Las pruebas los comprueban con una segunda fuente: la fecha de la Pascua, la regla de cada enésimo lunes y el calendario islámico del navegador.
- IBAN de Turquía: [su banco central](https://www.tcmb.gov.tr/wps/wcm/connect/EN/TCMB%20EN/Bottom%20Menu/IBAN/Information%20Booklet).
- Fin del MT103 entre bancos: [Swift](https://www.swift.com/sites/default/files/files/cbpr-phase-2-roadmap_detailed_v4-2.pdf).

## Límites

- Pagos desde la zona euro a cuatro países y en cinco divisas. Las demás se rechazan.
- Los festivos acaban en 2028, y en 2027 los de Suiza, que no ha publicado la lista siguiente. Alguien tiene que añadir cada año nuevo.
- Los plazos son orientativos: un banco puede retener un pago para revisarlo, y cada uno tiene su hora de corte.
- Qué hace un banco con una divisa que no coincide depende de cada uno: convertirla, retenerla o devolverla.
- Un IBAN bien escrito puede no existir.
- Los mensajes se han probado con pagos inventados, no con uno de cada banco. Sin PDF ni fotos.
- Los textos en turco se han contrastado con las palabras que usan los bancos turcos, no con un hablante nativo.
