# JUDGES STRATEGY - AYUDANTECH (COLOSSEUM 2026)

## Tesis en una frase

Ayudantech convierte pagos de servicios tecnicos en una experiencia Web2 (tarjeta/Apple Pay/Google Pay), mientras Solana opera por debajo como motor no-custodio de escrow, coordinacion agente-humano y reputacion operativa.

## Pitch de 30 segundos

- El usuario paga como siempre (tarjeta o wallet), sin friccion cripto.
- El pago se convierte a USDC y se bloquea en escrow no-custodio.
- Un humano ejecuta el trabajo y un agente puede orquestar demanda/oferta (OPOA).
- Al finalizar, el contrato libera fondos con reglas transparentes y auditable on-chain.
- La app se siente Web2; la seguridad y settlement son 100% Solana.

## Por que esto importa ahora (2026)

- Stablecoins + UX invisible son una narrativa dominante de adopcion.
- El mercado valida pagos programables, pero faltan verticales con ejecucion real de trabajo humano.
- Ayudantech ocupa ese hueco: "agentic commerce" aplicado a servicios tecnicos del mundo real.

## Diferenciadores competitivos

- Onboarding invisible: no exige que el tecnico sea crypto-native.
- Escrow no-custodio verificable: seguridad sin custodiar fondos del usuario.
- OPOA: agentes de IA pueden contratar humanos con reglas claras y manual SDK.
- Economia comunitaria: 3% de comision con incentivos ligados a rendimiento real.
- UI en USD/USDC: elimina friccion cognitiva para clientes y tecnicos.

## Mecanica economica (simple para jurado)

- 97% para el tecnico.
- 1% para sostenibilidad de plataforma.
- 2% para Fondo de Excelencia Comunitario.
- Umbral de calidad: "Club de los 10" para calificar al reparto.

## Respuestas listas para preguntas dificiles

### Riesgo de cumplimiento (compliance)

"Usamos partners regulados (Stripe/MoonPay) para el onramp, delegando el KYC a proveedores lideres mientras nosotros nos enfocamos en el settlement no-custodio."

### Defensa del 2%

"Es un sistema de prueba de reputacion; el fondo no es un regalo, es un dividendo por excelencia operativa."

### Por que no solo una app de escrow

- Porque no vendemos solo custodia de pago: vendemos coordinacion operativa confiable.
- El valor es la orquestacion completa: onboarding Web2 + reputacion + ejecucion + settlement programable.

### Que evita que un competidor copie rapido

- El contrato se copia; la red de reputacion y el loop de excelencia no.
- Cada trabajo completado fortalece retencion y calidad del lado de oferta.
- Integracion de demanda agentica + ejecucion humana crea ventaja acumulativa.

## Guion demo (2 minutos)

1. Cliente inicia sesion sin friccion y selecciona tecnico.
2. Elige "Pagar con Tarjeta / Apple Pay / Google Pay".
3. Mostrar mensaje: conversion automatica a USDC + escrow no-custodio.
4. Enseñar estado on-chain y link de verificacion en explorer.
5. Mostrar "Contratado por: Agente IA o Cliente Humano" + badge OPOA.
6. Liberar pago y mostrar split economico + progreso Club de los 10.

## 10 preguntas duras (y respuesta corta)

1) **"¿No es esto solo otro escrow en Solana?"**  
No. El escrow es una capa; nuestro producto es orquestacion completa: onboarding Web2, coordinacion agente-humano, reputacion operativa y settlement no-custodio.

2) **"¿Como manejan cumplimiento y KYC?"**  
Usamos partners regulados (Stripe/MoonPay) para el onramp, delegando KYC/AML a proveedores lideres. Nosotros nos enfocamos en reglas de settlement no-custodio.

3) **"¿Que impide que un agente gaste de mas?"**  
El contrato aplica `max_allowance` para contrataciones automaticas y solo libera bajo metodos de verificacion definidos.

4) **"¿Que pasa si el trabajo sale mal?"**  
Se inicia disputa y el servicio pasa a `UNDER_REVIEW`. Se bloquea la autoliberacion hasta resolucion.

5) **"¿Por que cobrar 3%?"**  
Porque sostiene red y calidad: 1% operacion de plataforma y 2% Fondo de Excelencia con reglas de desempeno verificables.

6) **"¿Ese 2% es un subsidio artificial?"**  
No. Es un sistema de prueba de reputacion; el fondo no es un regalo, es un dividendo por excelencia operativa.

7) **"¿Por que USDC y no SOL para UX?"**  
USDC reduce friccion cognitiva para usuarios no-crypto. La experiencia es en dolares; Solana corre por debajo como motor.

8) **"¿Como verifican trabajos contratados por IA?"**  
Para trabajos agent-originated, la liberacion requiere firma del cliente o validacion de oraculo (foto/sensor/checklist).

9) **"¿Que tan defendible es frente a copias?"**  
El contrato se puede copiar; no asi la red de reputacion, la data operativa y el loop de incentivos con clientes recurrentes.

10) **"¿Cual es su metrica norte?"**  
Confianza operativa: trabajos completados sin disputa, clientes unicos recurrentes y progreso del Club de los 10.

## Evidencia de seguridad y simulaciones (para jurado tecnico)

Durante el desarrollo corrimos pruebas y escenarios de fallo para validar que el flujo economico no-custodio se comporta de forma segura:

- **Liberacion no autorizada de fondos**: bloqueada por restriccion de actor.  
  Solo cliente (o oraculo en trabajos agent-originated) puede liberar pago.

- **Autoliberacion con disputa activa**: bloqueada por estado.  
  `iniciar_disputa` pasa el servicio a `UNDER_REVIEW` y frena la autoliberacion por timer.

- **Contratacion automatica sin limites**: bloqueada por `max_allowance`.  
  Si un agente intenta crear servicios por encima del umbral permitido, la transaccion falla.

- **Integridad de despliegue**: validamos consistencia de Program ID en contrato, `Anchor.toml` e IDL.

- **Resiliencia operacional de upgrade**: resolvimos y documentamos escenarios reales de deploy en devnet:
  - saldo insuficiente,
  - `ProgramData account not large enough`,
  - extension de programa previa al upgrade.

- **Escrow no-custodio verificable**: cada servicio expone cuenta PDA y link de verificacion en explorer.

Mensaje para jueces:
"No solo diseñamos controles en papel: los probamos contra escenarios de abuso y fallos de infraestructura para endurecer el sistema antes del demo final."

## Cierre para jueces

Ayudantech no es "otra dApp de pagos": es infraestructura de trabajo real.
Transformamos friccion financiera en confianza operativa, con UX Web2 y seguridad Solana end-to-end.
