# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de un sistema de eventos en tiempo real con Kafka**.

| | |
|---|---|
| Tema | Consumo de eventos en tiempo real con Kafka |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript 5.7 / NestJS 10 con KafkaJS |
| Patron arquitectonico | Arquitectura hexagonal por puertos y adaptadores, con composition root, productor y consumidor Kafka desacoplados y exposición HTTP REST + Server-Sent Events |
| Tiempo estimado | 8 horas |

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | Apache Kafka |
| `client` | `client/` | chapter, support | client | Angular | Angular |
| `infra-local` | (raiz) | support | infra | Compose local | Apache Kafka |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
3. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000/api):
  - `POST /orders/events`
  - `GET /orders/events`
- `client` expone http (api: http://localhost:3000/api):
  - `POST /orders/events`
  - `GET /orders/events`

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @nestjs/cli 10.4.9
- @nestjs/common 10.4.22
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- kafkajs 2.2.4
- reflect-metadata 0.2.2
- rxjs 7.8.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial del servidor y Kafka**: Servidor configurado para publicar y consumir eventos en Kafka.
- **Fase 2 — Publicación de eventos en Kafka**: Funcionalidad implementada para publicar eventos en Kafka.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/application/api-server.ts` — La pieza p2 (fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/application/order-event-publisher.ts` — La pieza p3 (fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/infrastructure/kafka/kafka-order-event-producer.ts` — La pieza p4 (fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial del servidor y Kafka | Gestión transaccional del ciclo de vida de clientes Kafka | — | Con configuración válida, el servidor queda disponible únicamente después de conectar el productor y el consumidor Kafka.; Una configuración inválida o una falla de conexión impide abrir el puerto HTTP y no deja conexiones parciales activas.; Los arranques y paradas repetidos no duplican listeners ni clientes Kafka. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial del servidor y Kafka | Orquestación segura del arranque y apagado del servidor | `api/src/application/api-server.ts:ApiServer` | Con configuración válida, el servidor queda disponible únicamente después de conectar el productor y el consumidor Kafka.; Una configuración inválida o una falla de conexión impide abrir el puerto HTTP y no deja conexiones parciales activas.; Los arranques y paradas repetidos no duplican listeners ni clientes Kafka. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Publicación de eventos en Kafka | Validación y publicación de eventos de dominio | `api/src/application/order-event-publisher.ts:OrderEventPublisher` | Un evento válido se publica una sola vez en el topic configurado, usando el identificador de la orden como clave.; El éxito de publicación se reporta solamente después de la confirmación de Kafka.; Los eventos inválidos no llegan a Kafka y los rechazos o timeouts del broker se exponen como errores de publicación. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Publicación de eventos en Kafka | Integración confiable con el productor Kafka | `api/src/infrastructure/kafka/kafka-order-event-producer.ts:KafkaOrderEventProducer` | Un evento válido se publica una sola vez en el topic configurado, usando el identificador de la orden como clave.; El éxito de publicación se reporta solamente después de la confirmación de Kafka.; Los eventos inválidos no llegan a Kafka y los rechazos o timeouts del broker se exponen como errores de publicación. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |

Fases retiradas de este reto: f3 — owner-incomplete.

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Archivos que la arquitectura declara (3 de 41)

La propuesta arquitectonica del reto los lista y no llegaron al repo. Crealos con implementacion real, respetando la capa en la que viven:

- [ ] `api/src/infrastructure/http/nest-http-listener.ts`
- [ ] `api/src/infrastructure/http/http-listener.adapter.ts`
- [ ] `api/src/infrastructure/http/order-events.controller.ts`

### 2. Referencias colgando (11)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — `KafkaConsumerClient.getRuntimeConfig`
      Se invoca `getRuntimeConfig` sobre `KafkaConsumerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — `KafkaConsumerClient.connect`
      Se invoca `connect` sobre `KafkaConsumerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — `KafkaConsumerClient.disconnect`
      Se invoca `disconnect` sobre `KafkaConsumerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — `KafkaConsumerClient.commitOffsets`
      Se invoca `commitOffsets` sobre `KafkaConsumerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — `KafkaOrderEventConsumerOptions.onError`
      Se invoca `onError` sobre `KafkaOrderEventConsumerOptions`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/domain/ports/kafka-lifecycle.port.ts` — `KafkaLifecyclePort.isAvailable`
      Se invoca `isAvailable` sobre `KafkaLifecyclePort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/domain/ports/kafka-lifecycle.port.ts` — `KafkaLifecyclePort.isConnected`
      Se invoca `isConnected` sobre `KafkaLifecyclePort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/domain/ports/kafka-lifecycle.port.ts` — `KafkaLifecyclePort.isReady`
      Se invoca `isReady` sobre `KafkaLifecyclePort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/domain/ports/http-listener.port.ts` — `HttpListenerPort.getEndpoint`
      Se invoca `getEndpoint` sobre `HttpListenerPort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/domain/ports/http-listener.port.ts` — `HttpListenerPort.getAddress`
      Se invoca `getAddress` sobre `HttpListenerPort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/infrastructure/kafka/kafka-lifecycle.adapter.ts` — `KafkaLifecycleLogger.error`
      Se invoca `error` sobre `KafkaLifecycleLogger`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (48)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/domain/models/kafka-runtime-config.model.ts`
- `api/src/domain/models/server-runtime-state.model.ts`
- `api/src/domain/models/order-event.model.ts`
- `api/src/domain/models/publish-order-event-command.model.ts`
- `api/src/domain/models/order-event-publish-error.model.ts`
- `api/src/domain/models/order-snapshot.model.ts`
- `api/src/infrastructure/kafka/kafka-connection-manager.ts`
- `api/src/application/api-server.ts`
- `api/src/application/order-event-publisher.ts`
- `api/src/infrastructure/kafka/kafka-order-event-producer.ts`
- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/domain/models/order-listener.model.ts`
- `api/src/domain/ports/kafka-lifecycle.port.ts`
- `api/src/domain/ports/http-listener.port.ts`
- `api/src/domain/ports/order-event-transport.port.ts`
- `api/src/domain/ports/order-event-handler.port.ts`
- `api/src/infrastructure/kafka/kafka-topic.config.ts`
- `api/src/infrastructure/kafka/kafka-client-factory.ts`
- `api/src/infrastructure/kafka/kafka-topic-provisioner.ts`
- `api/src/infrastructure/kafka/kafka-lifecycle.adapter.ts`
- `api/src/infrastructure/config/runtime-config.ts`
- `api/src/application/live-order-feed.ts`
- `api/src/main.ts`
- `api/src/app.module.ts`
- `client/src/app/app.component.ts`
- `client/package.json`
- `client/angular.json`
- `client/tsconfig.json`
- `client/tsconfig.app.json`
- `client/src/index.html`
- `client/src/styles.css`
- `client/src/main.ts`
- `client/src/app/core/models/order-event.model.ts`
- `client/src/app/core/models/order-row-view-model.model.ts`
- `client/src/app/core/ports/live-order-events.port.ts`
- `client/src/app/core/config/sse-endpoint.config.ts`
- `client/src/app/core/adapters/event-source-factory.ts`
- `client/src/app/core/adapters/sse-order-event-stream.ts`
- `client/src/app/features/orders-live/orders-live.component.ts`
- `client/src/app/core/adapters/live-order-events.adapter.ts`
- `client/src/app/app.config.ts`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/kafka/create-topics.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src` (presente)
- `api/src/domain/models` (presente)
- `api/src/domain/ports` (presente)
- `api/src/application` (presente)
- `api/src/infrastructure/config` (presente)
- `api/src/infrastructure/kafka` (presente)
- `api/src/infrastructure/http` (ausente)
- `client` (presente)
- `client/src/app` (presente)
- `client/src/app/core/models` (presente)
- `client/src/app/core/ports` (presente)
- `client/src/app/core/config` (presente)
- `client/src/app/core/adapters` (presente)
- `client/src/app/features/orders-live` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **Arquitectura hexagonal por puertos y adaptadores, con composition root, productor y consumidor Kafka desacoplados y exposición HTTP REST + Server-Sent Events**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2
- Brecha que el reto ataca: Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e c2-3)
- Mision: Mostrar en vivo el estado de las ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
