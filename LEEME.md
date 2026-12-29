# Before You Wire

¿Va a salir mal tu transferencia internacional? Una web en React y TypeScript 7 que la comprueba antes de enviarla, o explica qué le pasa a
una que ya enviaste. [In English](README.md)

**[Abrirla](https://dromero001.github.io/before-you-wire/)**

**Estado: primera versión.** La web está en español e inglés, y escribe mensajes también en turco.

> No sabe dónde está tu dinero: eso solo lo puede ver tu banco. No es asesoramiento legal ni financiero, y no tiene relación con ningún banco.

## La historia que hay detrás

Una persona paga a un hospital de Estambul el 22 de diciembre. Elige euros, pero el justificante dice que llegarán liras, y la cuenta del
hospital es en euros. Una semana después el dinero no ha aparecido, y la operación es el 28.

Tres cosas se podían saber el primer día, y esta página las dice:

1. La divisa que iba a llegar no era la de la cuenta. Un IBAN turco no tiene ningún campo de divisa.
2. «De 24 a 72 horas» eran días hábiles. Con la Navidad y un fin de semana por medio, el tercero era el propio 28.
3. El justificante ya decía «liras».

## Qué hace

- **Antes de enviar:** compara la divisa que llega con la de la cuenta, comprueba el IBAN, avisa de los gastos y calcula el día en que llega y
  el último día para enviarla.
- **Ya enviada:** con cuatro datos del justificante, o con el mensaje entre bancos (`pacs.008` o MT103), dice qué no cuadra y cuántos días
  hábiles han pasado de verdad.
- **Mensajes listos para copiar** para tu banco y para quien cobra, en español, inglés y turco.

Cubre pagos desde la zona euro a Turquía, Reino Unido, Suiza y Estados Unidos, de 2026 a 2028 (Suiza, hasta 2027).

## Nada sale de la página

No hay servidor. El propio navegador rechaza cualquier conexión (política de seguridad de contenido), y una prueba en el navegador lo comprueba.

## Probarla

Con Node 26:

```
npm ci
npm run dev
```

`npm run check` pasa el linter, los tipos, la compilación y las pruebas; `npm run e2e`, las del navegador (una vez: `npx playwright install chromium`).

## Tres cosas en las que es fácil equivocarse

- **Un día hábil necesita a los dos lados.** El 25 de diciembre los bancos abren en Estambul, pero no se mueve ningún euro. Un día cuenta solo
  si abren el sistema del euro, el país y el sistema de la divisa.
- **El MT103 ya no es lo que se envían los bancos.** Desde noviembre de 2025 es el `pacs.008`. La gente sigue pidiendo «el MT103», así que se
  leen los dos, y una prueba comprueba que el mismo pago da la misma respuesta.
- **No adivinar.** Un mensaje con un campo repetido, una fecha que no existe o un año sin calendario recibe un «no» claro, y no una respuesta
  creíble.

[Diseño y límites](docs/es/DESIGN.md)

## Licencia

[MIT](LICENSE)
