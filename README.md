# Implementación de un sistema de eventos en tiempo real con Kafka

El sistema debe publicar y consumir eventos en un topic de Kafka y mostrarlos en tiempo real en la interfaz de usuario. El objetivo es mostrar en vivo el estado de las órdenes.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Consumo de eventos en tiempo real con Kafka |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 8 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración inicial del servidor y Kafka

**Objetivo:** Configurar el servidor y Kafka para publicar y consumir eventos.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Configura el servidor para que pueda publicar y consumir eventos en Kafka.
- Crea un topic en Kafka para los eventos de las órdenes.

**Entregable:** Servidor configurado para publicar y consumir eventos en Kafka.

<details>
<summary>Pistas de conocimiento</summary>

- Revisa la documentación de Kafka para entender cómo crear y configurar un topic.
- Investiga cómo integrar Kafka con tu servidor.

</details>

### Fase 2: Publicación de eventos en Kafka

**Objetivo:** Implementar la funcionalidad para publicar eventos en Kafka.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Implementa la funcionalidad en el servidor para publicar eventos en el topic de Kafka.
- Asegúrate de que los eventos publicados contengan la información necesaria sobre el estado de las órdenes.

**Entregable:** Funcionalidad implementada para publicar eventos en Kafka.

<details>
<summary>Pistas de conocimiento</summary>

- Revisa la documentación de Kafka para entender cómo publicar eventos.
- Asegúrate de que los eventos contengan toda la información necesaria sobre el estado de las órdenes.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es un evento en Kafka y cómo se publica y consume?
- **paraQueSirve**: ¿Para qué sirve publicar y consumir eventos en Kafka en este sistema?
- **comoSeUsa**: ¿Cómo se usa Kafka para publicar y consumir eventos en este sistema?

## Criterios de Evaluacion

- Configuración del servidor y Kafka para publicar y consumir eventos.
- Implementación de la funcionalidad para publicar eventos en Kafka.
- Implementación de la funcionalidad para consumir eventos de Kafka y mostrarlos en la interfaz.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial del servidor y Kafka | Gestión transaccional del ciclo de vida de clientes Kafka | — | Con configuración válida, el servidor queda disponible únicamente después de conectar el productor y el consumidor Kafka.; Una configuración inválida o una falla de conexión impide abrir el puerto HTTP y no deja conexiones parciales activas.; Los arranques y paradas repetidos no duplican listeners ni clientes Kafka. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial del servidor y Kafka | Orquestación segura del arranque y apagado del servidor | `api/src/application/api-server.ts:ApiServer` | Con configuración válida, el servidor queda disponible únicamente después de conectar el productor y el consumidor Kafka.; Una configuración inválida o una falla de conexión impide abrir el puerto HTTP y no deja conexiones parciales activas.; Los arranques y paradas repetidos no duplican listeners ni clientes Kafka. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Publicación de eventos en Kafka | Validación y publicación de eventos de dominio | `api/src/application/order-event-publisher.ts:OrderEventPublisher` | Un evento válido se publica una sola vez en el topic configurado, usando el identificador de la orden como clave.; El éxito de publicación se reporta solamente después de la confirmación de Kafka.; Los eventos inválidos no llegan a Kafka y los rechazos o timeouts del broker se exponen como errores de publicación. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Publicación de eventos en Kafka | Integración confiable con el productor Kafka | `api/src/infrastructure/kafka/kafka-order-event-producer.ts:KafkaOrderEventProducer` | Un evento válido se publica una sola vez en el topic configurado, usando el identificador de la orden como clave.; El éxito de publicación se reporta solamente después de la confirmación de Kafka.; Los eventos inválidos no llegan a Kafka y los rechazos o timeouts del broker se exponen como errores de publicación. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |

Fases retiradas de este reto: f3 — owner-incomplete.

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
