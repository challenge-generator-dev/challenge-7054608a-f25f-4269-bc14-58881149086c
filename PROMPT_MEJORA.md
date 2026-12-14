# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/application/api-server.ts` — La pieza p2 (fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/application/order-event-publisher.ts` — La pieza p3 (fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/infrastructure/kafka/kafka-order-event-producer.ts` — La pieza p4 (fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).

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

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Archivos que la arquitectura del reto declara y no estan

Creálos con implementacion real, en la capa que les corresponde:

- `api/src/infrastructure/http/nest-http-listener.ts`
- `api/src/infrastructure/http/http-listener.adapter.ts`
- `api/src/infrastructure/http/order-events.controller.ts`

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — `KafkaConsumerClient.getRuntimeConfig`: Se invoca `getRuntimeConfig` sobre `KafkaConsumerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — `KafkaConsumerClient.connect`: Se invoca `connect` sobre `KafkaConsumerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — `KafkaConsumerClient.disconnect`: Se invoca `disconnect` sobre `KafkaConsumerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — `KafkaConsumerClient.commitOffsets`: Se invoca `commitOffsets` sobre `KafkaConsumerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/infrastructure/kafka/kafka-order-event-consumer.ts` — `KafkaOrderEventConsumerOptions.onError`: Se invoca `onError` sobre `KafkaOrderEventConsumerOptions`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/domain/ports/kafka-lifecycle.port.ts` — `KafkaLifecyclePort.isAvailable`: Se invoca `isAvailable` sobre `KafkaLifecyclePort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/domain/ports/kafka-lifecycle.port.ts` — `KafkaLifecyclePort.isConnected`: Se invoca `isConnected` sobre `KafkaLifecyclePort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/domain/ports/kafka-lifecycle.port.ts` — `KafkaLifecyclePort.isReady`: Se invoca `isReady` sobre `KafkaLifecyclePort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/domain/ports/http-listener.port.ts` — `HttpListenerPort.getEndpoint`: Se invoca `getEndpoint` sobre `HttpListenerPort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/domain/ports/http-listener.port.ts` — `HttpListenerPort.getAddress`: Se invoca `getAddress` sobre `HttpListenerPort`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/infrastructure/kafka/kafka-lifecycle.adapter.ts` — `KafkaLifecycleLogger.error`: Se invoca `error` sobre `KafkaLifecycleLogger`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2

### Brecha de conocimiento
Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e c2-3)

### Misión / candidato
Mostrar en vivo el estado de las ordenes

### Reto
- Tema: Consumo de eventos en tiempo real con Kafka
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de un sistema de eventos en tiempo real con Kafka
- Tiempo estimado: 8 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial del servidor y Kafka — objetivo: Configurar el servidor y Kafka para publicar y consumir eventos. — entregable (NO resolver): Servidor configurado para publicar y consumir eventos en Kafka.
- Fase 2: Publicación de eventos en Kafka — objetivo: Implementar la funcionalidad para publicar eventos en Kafka. — entregable (NO resolver): Funcionalidad implementada para publicar eventos en Kafka.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@nestjs/cli": "10.4.9",
    "@nestjs/common": "10.4.22",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "kafkajs": "2.2.4",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/domain/models/kafka-runtime-config.model.ts ===
/**
 * Configuración de Kafka expresada en términos del dominio.
 *
 * El modelo no conoce KafkaJS ni lee directamente process.env: los adaptadores
 * de infraestructura pueden construirlo desde variables de entorno y entregarlo
 * ya validado al administrador de conexiones.
 */

export const DEFAULT_KAFKA_CLIENT_ID = 'order-events-api';
export const DEFAULT_KAFKA_GROUP_ID = 'order-events-api-group';
export const DEFAULT_KAFKA_ORDER_EVENTS_TOPIC = 'orders.events';
export const DEFAULT_KAFKA_BROKERS: readonly string[] = ['localhost:9092'];

export type KafkaSaslMechanism = 'plain' | 'scram-sha-256' | 'scram-sha-512';

export interface KafkaSaslConfig {
  mechanism: KafkaSaslMechanism;
  username: string;
  password: string;
}

export interface KafkaRuntimeOptions {
  connectionTimeoutMs?: number;
  requestTimeoutMs?: number;
  retries?: number;
  initialRetryTime?: number;
  ssl?: boolean;
  sasl?: KafkaSaslConfig | null;
}

export interface KafkaRuntimeConfigInput extends KafkaRuntimeOptions {
  clientId: string;
  brokers: string[] | string;
  groupId: string;
  topic: string;
}

export class KafkaRuntimeConfig {
  clientId: string;
  brokers: string[];
  groupId: string;
  topic: string;
  connectionTimeoutMs: number;
  requestTimeoutMs: number;
  retries: number;
  initialRetryTime: number;
  ssl: boolean;
  sasl: KafkaSaslConfig | null;

  constructor();
  constructor(input: Partial<KafkaRuntimeConfigInput>);
  constructor(
    clientId: string,
    brokers: string[] | string,
    groupId: string,
    topic: string,
    options?: KafkaRuntimeOptions,
  );
  constructor(
    inputOrClientId: Partial<KafkaRuntimeConfigInput> | string = {},
    brokers?: string[] | string,
    groupId?: string,
    topic?: string,
    options: KafkaRuntimeOptions = {},
  ) {
    const input: Partial<KafkaRuntimeConfigInput> =
      typeof inputOrClientId === 'string'
        ? {
            clientId: inputOrClientId,
            brokers: brokers ?? DEFAULT_KAFKA_BROKERS,
            groupId: groupId ?? DEFAULT_KAFKA_GROUP_ID,
            topic: topic ?? DEFAULT_KAFKA_ORDER_EVENTS_TOPIC,
            ...options,
          }
        : inputOrClientId;

    this.clientId = nonEmptyOr(input.clientId, DEFAULT_KAFKA_CLIENT_ID);
    this.brokers = parseBrokerList(input.brokers, DEFAULT_KAFKA_BROKERS);
    this.groupId = nonEmptyOr(input.groupId, DEFAULT_KAFKA_GROUP_ID);
    this.topic = nonEmptyOr(input.topic, DEFAULT_KAFKA_ORDER_EVENTS_TOPIC);
    this.connectionTimeoutMs = positiveIntegerOr(
      input.connectionTimeoutMs,
      10_000,
    );
    this.requestTimeoutMs = positiveIntegerOr(input.requestTimeoutMs, 30_000);
    this.retries = nonNegativeIntegerOr(input.retries, 5);
    this.initialRetryTime = positiveIntegerOr(input.initialRetryTime, 300);
    this.ssl = input.ssl ?? false;
    this.sasl = normalizeSasl(input.sasl);
  }

  static from(value: unknown): KafkaRuntimeConfig {
    if (!isRecord(value)) {
      throw new TypeError('La configuración de Kafka debe ser un objeto.');
    }

    const config = new KafkaRuntimeConfig({
      clientId:
        typeof value.clientId === 'string' ? value.clientId : undefined,
      brokers:
        typeof value.brokers === 'string' || Array.isArray(value.brokers)
          ? (value.brokers as string | string[])
          : undefined,
      groupId: typeof value.groupId === 'string' ? value.groupId : undefined,
      topic: typeof value.topic === 'string' ? value.topic : undefined,
      connectionTimeoutMs:
        typeof value.connectionTimeoutMs === 'number'
          ? value.connectionTimeoutMs
          : undefined,
      requestTimeoutMs:
        typeof value.requestTimeoutMs === 'number'
          ? value.requestTimeoutMs
          : undefined,
      retries: typeof value.retries === 'number' ? value.retries : undefined,
      initialRetryTime:
        typeof value.initialRetryTime === 'number'
          ? value.initialRetryTime
          : undefined,
      ssl: typeof value.ssl === 'boolean' ? value.ssl : undefined,
      sasl: isKafkaSaslConfig(value.sasl) ? value.sasl : null,
    });

    assertValidKafkaRuntimeConfig(config);
    return config;
  }

  static fromEnvironment(
    environment: NodeJS.ProcessEnv = process.env,
  ): KafkaRuntimeConfig {
    return new KafkaRuntimeConfig({
      clientId: environment.KAFKA_CLIENT_ID,
      brokers: environment.KAFKA_BROKERS,
      groupId: environment.KAFKA_GROUP_ID,
      topic: environment.KAFKA_ORDER_EVENTS_TOPIC,
      connectionTimeoutMs: parseOptionalPositiveInteger(
        environment.KAFKA_CONNECTION_TIMEOUT_MS,
      ),
      requestTimeoutMs: parseOptionalPositiveInteger(
        environment.KAFKA_REQUEST_TIMEOUT_MS,
      ),
      retries: parseOptionalNonNegativeInteger(environment.KAFKA_RETRIES),
      ssl: parseOptionalBoolean(environment.KAFKA_SSL),
    });
  }
}

export function isKafkaRuntimeConfig(
  value: unknown,
): value is KafkaRuntimeConfig {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.clientId === 'string' &&
    value.clientId.trim().length > 0 &&
    Array.isArray(value.brokers) &&
    value.brokers.length > 0 &&
    value.brokers.every(
      (broker) => typeof broker === 'string' && broker.trim().length > 0,
    ) &&
    typeof value.groupId === 'string' &&
    value.groupId.trim().length > 0 &&
    typeof value.topic === 'string' &&
    value.topic.trim().length > 0
  );
}

export function assertValidKafkaRuntimeConfig(
  value: unknown,
): asserts value is KafkaRuntimeConfig {
  if (!isKafkaRuntimeConfig(value)) {
    throw new TypeError(
      'KafkaRuntimeConfig requiere clientId, groupId, topic y al menos un broker válido.',
    );
  }

  if (
    !Number.isInteger(value.connectionTimeoutMs) ||
    value.connectionTimeoutMs <= 0 ||
    !Number.isInteger(value.requestTimeoutMs) ||
    value.requestTimeoutMs <= 0
  ) {
    throw new TypeError('Los timeouts de Kafka deben ser enteros positivos.');
  }

  if (!Number.isInteger(value.retries) || value.retries < 0) {
    throw new TypeError('El número de reintentos de Kafka no es válido.');
  }
}

export function parseBrokerList(
  value: string | readonly string[] | undefined,
  fallback: readonly string[] = DEFAULT_KAFKA_BROKERS,
): string[] {
  const rawValues = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];

  const brokers = rawValues
    .flatMap((entry) => String(entry).split(','))
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);

  return brokers.length > 0 ? [...new Set(brokers)] : [...fallback];
}

/** Devuelve una representación apta para logs, sin credenciales SASL. */
export function toSafeKafkaRuntimeConfig(
  config: KafkaRuntimeConfig,
): Record<string, unknown> {
  return {
    clientId: config.clientId,
    brokers: [...config.brokers],
    groupId: config.groupId,
    topic: config.topic,
    connectionTimeoutMs: config.connectionTimeoutMs,
    requestTimeoutMs: config.requestTimeoutMs,
    retries: config.retries,
    ssl: config.ssl,
    sasl: config.sasl
      ? { mechanism: config.sasl.mechanism, username: config.sasl.username }
      : null,
  };
}

function normalizeSasl(
  value: KafkaSaslConfig | null | undefined,
): KafkaSaslConfig | null {
  return isKafkaSaslConfig(value) ? { ...value } : null;
}

function isKafkaSaslConfig(value: unknown): value is KafkaSaslConfig {
  if (!isRecord(value)) {
    return false;
  }

  return (
    (value.mechanism === 'plain' ||
      value.mechanism === 'scram-sha-256' ||
      value.mechanism === 'scram-sha-512') &&
    typeof value.username === 'string' &&
    value.username.length > 0 &&
    typeof value.password === 'string'
  );
}

function nonEmptyOr(value: string | undefined, fallback: string): string {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function positiveIntegerOr(
  value: number | undefined,
  fallback: number,
): number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
    ? value
    : fallback;
}

function nonNegativeIntegerOr(
  value: number | undefined,
  fallback: number,
): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
    ? value
    : fallback;
}

function parseOptionalPositiveInteger(
  value: string | undefined,
): number | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function parseOptionalNonNegativeInteger(
  value: string | undefined,
): number | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : undefined;
}

function parseOptionalBoolean(value: string | undefined): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }
  return ['true', '1', 'yes'].includes(value.trim().toLowerCase());
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// === ARCHIVO: api/src/domain/models/server-runtime-state.model.ts ===
/**
 * Estado observable del proceso.
 *
 * Mantiene una vista coherente de HTTP y de las dos conexiones Kafka. La
 * aplicación puede reemplazar el estado de forma inmutable mediante las
 * funciones de transición, sin acoplar el health check a KafkaJS.
 */

export type RuntimeComponentStatus =
  | 'unknown'
  | 'starting'
  | 'ready'
  | 'degraded'
  | 'unavailable'
  | 'stopped';

export interface HttpServerRuntimeState {
  listening: boolean;
  host: string;
  port: number;
  baseUrl: string;
  startedAt: string | null;
}

export interface KafkaDependencyRuntimeState {
  status: RuntimeComponentStatus;
  producerConnected: boolean;
  consumerConnected: boolean;
  topic: string;
  lastError: string | null;
}

export interface ServerRuntimeStateInput {
  httpListening?: boolean;
  isHttpListening?: boolean;
  kafkaProducerConnected?: boolean;
  producerConnected?: boolean;
  kafkaConsumerConnected?: boolean;
  consumerConnected?: boolean;
  kafkaConnected?: boolean;
  isKafkaConnected?: boolean;
  http?: Partial<HttpServerRuntimeState>;
  kafka?: Partial<KafkaDependencyRuntimeState>;
  startedAt?: string | Date | null;
  updatedAt?: string | Date;
  lastError?: string | null;
  status?: RuntimeComponentStatus;
}

export class ServerRuntimeState {
  httpListening?: boolean;
  isHttpListening?: boolean;
  kafkaProducerConnected?: boolean;
  producerConnected?: boolean;
  kafkaConsumerConnected?: boolean;
  consumerConnected?: boolean;
  kafkaConnected?: boolean;
  isKafkaConnected?: boolean;
  http?: HttpServerRuntimeState;
  kafka?: KafkaDependencyRuntimeState;
  startedAt?: string | null;
  updatedAt?: string;
  lastError?: string | null;
  status?: RuntimeComponentStatus;

  constructor(input?: ServerRuntimeStateInput);
  constructor(httpListening: boolean, kafkaConnected?: boolean);
  constructor(
    inputOrHttpListening: ServerRuntimeStateInput | boolean = {},
    kafkaConnected = false,
  ) {
    const input: ServerRuntimeStateInput =
      typeof inputOrHttpListening === 'boolean'
        ? {
            httpListening: inputOrHttpListening,
            kafkaConnected,
          }
        : inputOrHttpListening;

    const now = new Date().toISOString();
    const httpInput = input.http ?? {};
    const kafkaInput = input.kafka ?? {};
    const listening =
      input.httpListening ??
      input.isHttpListening ??
      httpInput.listening ??
      false;
    const kafkaPair = input.kafkaConnected ?? input.isKafkaConnected;
    const producerConnected =
      input.kafkaProducerConnected ??
      input.producerConnected ??
      kafkaInput.producerConnected ??
      kafkaPair ??
      false;
    const consumerConnected =
      input.kafkaConsumerConnected ??
      input.consumerConnected ??
      kafkaInput.consumerConnected ??
      kafkaPair ??
      false;
    const lastError = input.lastError ?? kafkaInput.lastError ?? null;
    const host = nonEmptyOr(httpInput.host, '0.0.0.0');
    const port = validPortOr(httpInput.port, 3000);
    const startedAt = normalizeTimestamp(input.startedAt);
    const effectiveStartedAt = listening ? (startedAt ?? now) : startedAt;
    const kafkaStatus =
      kafkaInput.status ??
      deriveKafkaStatus(producerConnected, consumerConnected, lastError);
    const overallStatus =
      input.status ??
      deriveOverallStatus(
        listening,
        producerConnected,
        consumerConnected,
        lastError,
      );

    this.httpListening = listening;
    this.isHttpListening = listening;
    this.kafkaProducerConnected = producerConnected;
    this.producerConnected = producerConnected;
    this.kafkaConsumerConnected = consumerConnected;
    this.consumerConnected = consumerConnected;
    this.kafkaConnected = producerConnected && consumerConnected;
    this.isKafkaConnected = this.kafkaConnected;
    this.startedAt = effectiveStartedAt;
    this.updatedAt = normalizeTimestamp(input.updatedAt) ?? now;
    this.lastError = lastError;
    this.status = overallStatus;
    this.http = {
      listening,
      host,
      port,
      baseUrl: nonEmptyOr(httpInput.baseUrl, buildBaseUrl(host, port)),
      startedAt:
        normalizeTimestamp(httpInput.startedAt) ?? effectiveStartedAt,
    };
    this.kafka = {
      status: kafkaStatus,
      producerConnected,
      consumerConnected,
      topic: nonEmptyOr(kafkaInput.topic, 'orders.events'),
      lastError,
    };
  }

  static initial(input: ServerRuntimeStateInput = {}): ServerRuntimeState {
    return new ServerRuntimeState(input);
  }

  static from(value: unknown): ServerRuntimeState {
    if (value instanceof ServerRuntimeState) {
      return new ServerRuntimeState(value);
    }
    if (isRecord(value)) {
      return new ServerRuntimeState(
        value as unknown as ServerRuntimeStateInput,
      );
    }
    return new ServerRuntimeState();
  }
}

export interface HttpListeningUpdate {
  host?: string;
  port?: number;
  baseUrl?: string;
}

export function createInitialServerRuntimeState(
  input: ServerRuntimeStateInput = {},
): ServerRuntimeState {
  return new ServerRuntimeState(input);
}

export function markHttpListening(
  state: ServerRuntimeState,
  update: boolean | HttpListeningUpdate = {},
): ServerRuntimeState {
  const listening = typeof update === 'boolean' ? update : true;
  const details = typeof update === 'boolean' ? {} : update;

  return new ServerRuntimeState({
    httpListening: listening,
    kafkaProducerConnected: state.kafkaProducerConnected,
    kafkaConsumerConnected: state.kafkaConsumerConnected,
    startedAt: state.startedAt,
    lastError: state.lastError,
    status: listening ? state.status : 'stopped',
    http: {
      ...(state.http ?? {}),
      ...details,
      listening,
    },
    kafka: state.kafka,
  });
}

export function markKafkaProducerConnected(
  state: ServerRuntimeState,
  connected = true,
): ServerRuntimeState {
  return new ServerRuntimeState({
    httpListening: state.httpListening,
    kafkaProducerConnected: connected,
    kafkaConsumerConnected: state.kafkaConsumerConnected,
    startedAt: state.startedAt,
    lastError: connected ? state.lastError : state.lastError,
    http: state.http,
    kafka: {
      ...(state.kafka ?? {}),
      producerConnected: connected,
    },
  });
}

export function markKafkaConsumerConnected(
  state: ServerRuntimeState,
  connected = true,
): ServerRuntimeState {
  return new ServerRuntimeState({
    httpListening: state.httpListening,
    kafkaProducerConnected: state.kafkaProducerConnected,
    kafkaConsumerConnected: connected,
    startedAt: state.startedAt,
    lastError: state.lastError,
    http: state.http,
    kafka: {
      ...(state.kafka ?? {}),
      consumerConnected: connected,
    },
  });
}

export function markRuntimeError(
  state: ServerRuntimeState,
  error: unknown,
): ServerRuntimeState {
  const message = errorMessage(error);

  return new ServerRuntimeState({
    httpListening: state.httpListening,
    kafkaProducerConnected: state.kafkaProducerConnected,
    kafkaConsumerConnected: state.kafkaConsumerConnected,
    startedAt: state.startedAt,
    lastError: message,
    status: 'degraded',
    http: state.http,
    kafka: {
      ...(state.kafka ?? {}),
      status: 'degraded',
      lastError: message,
    },
  });
}

export function isServerReady(state: ServerRuntimeState): boolean {
  return (
    state.httpListening === true &&
    state.kafkaProducerConnected === true &&
    state.kafkaConsumerConnected === true
  );
}

export function isServerHealthy(state: ServerRuntimeState): boolean {
  return (
    state.httpListening === true &&
    state.status !== 'unavailable' &&
    state.status !== 'stopped'
  );
}

export function toPublicServerRuntimeState(
  state: ServerRuntimeState,
): Record<string, unknown> {
  return {
    status: state.status ?? 'unknown',
    http: state.http ? { ...state.http } : null,
    kafka: state.kafka ? { ...state.kafka } : null,
    startedAt: state.startedAt ?? null,
    updatedAt: state.updatedAt ?? null,
    lastError: state.lastError ?? null,
  };
}

function deriveOverallStatus(
  listening: boolean,
  producerConnected: boolean,
  consumerConnected: boolean,
  lastError: string | null,
): RuntimeComponentStatus {
  if (!listening) {
    return 'stopped';
  }
  if (producerConnected && consumerConnected && lastError === null) {
    return 'ready';
  }
  return lastError !== null ? 'degraded' : 'starting';
}

function deriveKafkaStatus(
  producerConnected: boolean,
  consumerConnected: boolean,
  lastError: string | null,
): RuntimeComponentStatus {
  if (producerConnected && consumerConnected && lastError === null) {
    return 'ready';
  }
  if (lastError !== null || producerConnected || consumerConnected) {
    return 'degraded';
  }
  return 'unknown';
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return typeof error === 'string' ? error : 'Unknown runtime failure';
}

function normalizeTimestamp(
  value: string | Date | null | undefined,
): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function nonEmptyOr(value: string | undefined, fallback: string): string {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function validPortOr(value: number | undefined, fallback: number): number {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= 65_535
    ? value
    : fallback;
}

function buildBaseUrl(host: string, port: number): string {
  return `http://${host}:${port}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// === ARCHIVO: api/src/domain/models/order-event.model.ts ===
/**
 * Evento de pedido compartido por Kafka, los casos de uso y el canal SSE.
 *
 * Los campos son deliberadamente simples y serializables: el mismo contrato
 * viaja como valor del mensaje Kafka y como contenido de OrderSnapshot.
 */

export type OrderEventStatus = string;

export interface OrderEventProps {
  eventId: string;
  orderId: string;
  status: OrderEventStatus;
  customerName: string;
  version: number;
  occurredAt: string;
}

export class OrderEvent {
  eventId: string;
  orderId: string;
  status: OrderEventStatus;
  customerName: string;
  version: number;
  occurredAt: string;

  constructor();
  constructor(props: OrderEventProps);
  constructor(
    eventId: string,
    orderId: string,
    status: OrderEventStatus,
    customerName: string,
    version: number,
    occurredAt: string,
  );
  constructor(
    propsOrEventId: OrderEventProps | string = '',
    orderId = '',
    status = '',
    customerName = '',
    version = 0,
    occurredAt = '',
  ) {
    const props: OrderEventProps =
      typeof propsOrEventId === 'string'
        ? {
            eventId: propsOrEventId,
            orderId,
            status,
            customerName,
            version,
            occurredAt,
          }
        : propsOrEventId;

    this.eventId = props.eventId;
    this.orderId = props.orderId;
    this.status = props.status;
    this.customerName = props.customerName;
    this.version = props.version;
    this.occurredAt = props.occurredAt;
  }

  static from(value: unknown): OrderEvent {
    assertOrderEvent(value);
    return new OrderEvent(value);
  }

  static create(props: OrderEventProps): OrderEvent {
    return OrderEvent.from(props);
  }

  static is(value: unknown): value is OrderEvent {
    return isOrderEvent(value);
  }

  static compareVersions(
    left: Pick<OrderEventProps, 'version'>,
    right: Pick<OrderEventProps, 'version'>,
  ): number {
    return left.version - right.version;
  }
}

export function createOrderEvent(props: OrderEventProps): OrderEvent {
  return OrderEvent.from(props);
}

export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value.eventId) &&
    isNonEmptyString(value.orderId) &&
    isNonEmptyString(value.status) &&
    typeof value.customerName === 'string' &&
    typeof value.version === 'number' &&
    Number.isInteger(value.version) &&
    value.version >= 0 &&
    isNonEmptyString(value.occurredAt)
  );
}

export function assertOrderEvent(
  value: unknown,
): asserts value is OrderEventProps {
  if (!isOrderEvent(value)) {
    throw new TypeError(
      'OrderEvent inválido: se requieren eventId, orderId, status, customerName, version y occurredAt.',
    );
  }
}

/**
 * Determina si un evento entrante debe reemplazar al vigente.
 *
 * Un eventId repetido representa una reentrega; una versión menor o igual
 * representa información vieja aunque el identificador sea diferente.
 */
export function shouldReplaceOrderEvent(
  current: OrderEventProps | null | undefined,
  candidate: OrderEventProps,
): boolean {
  if (!current) {
    return true;
  }
  if (current.eventId === candidate.eventId) {
    return false;
  }
  return candidate.version > current.version;
}

export function isSameOrderEvent(
  left: OrderEventProps,
  right: OrderEventProps,
): boolean {
  return (
    left.eventId === right.eventId &&
    left.orderId === right.orderId &&
    left.status === right.status &&
    left.customerName === right.customerName &&
    left.version === right.version &&
    left.occurredAt === right.occurredAt
  );
}

export function toOrderEventProps(event: OrderEventProps): OrderEventProps {
  return {
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    customerName: event.customerName,
    version: event.version,
    occurredAt: event.occurredAt,
  };
}

export function cloneOrderEvent(event: OrderEventProps): OrderEvent {
  return new OrderEvent(toOrderEventProps(event));
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// === ARCHIVO: api/src/domain/models/publish-order-event-command.model.ts ===
import {
  OrderEvent,
  assertOrderEvent,
  isOrderEvent,
  toOrderEventProps,
} from './order-event.model';

/**
 * Entrada de aplicación para solicitar la publicación de un evento.
 *
 * El controlador HTTP valida la petición y la traduce a este comando; el caso
 * de uso puede volver a validarlo antes de construir el evento definitivo.
 */

export interface PublishOrderEventRequest {
  eventId: string;
  orderId: string;
  status: string;
  customerName: string;
  version: number;
  occurredAt: string;
}

export type PublishOrderEventCommandProps = PublishOrderEventRequest;

export class PublishOrderEventCommand {
  eventId: string;
  orderId: string;
  status: string;
  customerName: string;
  version: number;
  occurredAt: string;

  constructor();
  constructor(props: PublishOrderEventCommandProps);
  constructor(
    eventId: string,
    orderId: string,
    status: string,
    customerName: string,
    version: number,
    occurredAt: string,
  );
  constructor(
    propsOrEventId: PublishOrderEventCommandProps | string = '',
    orderId = '',
    status = '',
    customerName = '',
    version = 0,
    occurredAt = '',
  ) {
    const props: PublishOrderEventCommandProps =
      typeof propsOrEventId === 'string'
        ? {
            eventId: propsOrEventId,
            orderId,
            status,
            customerName,
            version,
            occurredAt,
          }
        : propsOrEventId;

    this.eventId = props.eventId;
    this.orderId = props.orderId;
    this.status = props.status;
    this.customerName = props.customerName;
    this.version = props.version;
    this.occurredAt = props.occurredAt;
  }

  static fromRequest(
    request: PublishOrderEventRequest,
  ): PublishOrderEventCommand {
    return new PublishOrderEventCommand(request);
  }

  static fromOrderEvent(event: PublishOrderEventRequest): PublishOrderEventCommand {
    return new PublishOrderEventCommand(toOrderEventProps(event));
  }
}

export function createPublishOrderEventCommand(
  props: PublishOrderEventCommandProps,
): PublishOrderEventCommand {
  assertValidPublishOrderEventCommand(props);
  return new PublishOrderEventCommand(props);
}

export function isPublishOrderEventCommand(
  value: unknown,
): value is PublishOrderEventCommand {
  return isOrderEvent(value);
}

export function assertValidPublishOrderEventCommand(
  value: unknown,
): asserts value is PublishOrderEventCommand {
  assertOrderEvent(value);
}

export function validatePublishOrderEventCommand(value: unknown): string[] {
  if (!isRecord(value)) {
    return ['El comando debe ser un objeto.'];
  }

  const errors: string[] = [];

  if (!isNonEmptyString(value.eventId)) {
    errors.push('eventId es obligatorio.');
  }
  if (!isNonEmptyString(value.orderId)) {
    errors.push('orderId es obligatorio.');
  }
  if (!isNonEmptyString(value.status)) {
    errors.push('status es obligatorio.');
  }
  if (typeof value.customerName !== 'string') {
    errors.push('customerName debe ser una cadena.');
  }
  if (
    typeof value.version !== 'number' ||
    !Number.isInteger(value.version) ||
    value.version < 0
  ) {
    errors.push('version debe ser un entero mayor o igual que cero.');
  }
  if (!isNonEmptyString(value.occurredAt)) {
    errors.push('occurredAt es obligatorio y debe ser una cadena ISO.');
  }

  return errors;
}

/** Convierte la intención de publicación en el evento que viaja por Kafka. */
export function toOrderEvent(
  command: PublishOrderEventCommandProps,
): OrderEvent {
  assertValidPublishOrderEventCommand(command);
  return new OrderEvent(toOrderEventProps(command));
}

export function toPublishOrderEventRequest(
  command: PublishOrderEventCommandProps,
): PublishOrderEventRequest {
  return {
    eventId: command.eventId,
    orderId: command.orderId,
    status: command.status,
    customerName: command.customerName,
    version: command.version,
    occurredAt: command.occurredAt,
  };
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// === ARCHIVO: api/src/domain/models/order-event-publish-error.model.ts ===
/**
 * Error de aplicación para fallos de publicación.
 *
 * Permite distinguir una entrada inválida de una indisponibilidad temporal del
 * broker y conserva la causa original para logging y diagnóstico.
 */

export type KnownOrderEventPublishErrorCode =
  | 'VALIDATION_FAILED'
  | 'KAFKA_NOT_CONNECTED'
  | 'KAFKA_UNAVAILABLE'
  | 'ACK_TIMEOUT'
  | 'SERIALIZATION_FAILED'
  | 'PUBLISH_FAILED'
  | 'UNKNOWN';

export type OrderEventPublishErrorCode =
  | KnownOrderEventPublishErrorCode
  | (string & {});

export interface OrderEventPublishErrorDetails {
  code?: OrderEventPublishErrorCode;
  cause?: unknown;
  eventId?: string;
  orderId?: string;
  topic?: string;
  partition?: number;
  offset?: string;
  retriable?: boolean;
  context?: Readonly<Record<string, unknown>>;
}

const KNOWN_ERROR_CODES: ReadonlySet<string> = new Set([
  'VALIDATION_FAILED',
  'KAFKA_NOT_CONNECTED',
  'KAFKA_UNAVAILABLE',
  'ACK_TIMEOUT',
  'SERIALIZATION_FAILED',
  'PUBLISH_FAILED',
  'UNKNOWN',
]);

export class OrderEventPublishError extends Error {
  readonly code: OrderEventPublishErrorCode;
  readonly kind: OrderEventPublishErrorCode;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly topic?: string;
  readonly partition?: number;
  readonly offset?: string;
  readonly retriable: boolean;
  readonly isRetriable: boolean;
  readonly cause?: unknown;
  readonly context?: Readonly<Record<string, unknown>>;

  constructor(message: string, details?: OrderEventPublishErrorDetails);
  constructor(
    message: string,
    code: OrderEventPublishErrorCode,
    details?: OrderEventPublishErrorDetails,
  );
  constructor(
    message: string,
    code: OrderEventPublishErrorCode,
    cause: unknown,
  );
  constructor(
    code: OrderEventPublishErrorCode,
    message: string,
    details?: OrderEventPublishErrorDetails,
  );
  constructor(
    messageOrCode: string,
    codeOrMessageOrDetails?: OrderEventPublishErrorCode | unknown,
    detailsOrCause?: unknown,
  ) {
    let message = messageOrCode;
    let code: OrderEventPublishErrorCode = 'PUBLISH_FAILED';
    let details: OrderEventPublishErrorDetails = {};

    if (
      isKnownErrorCode(messageOrCode) &&
      typeof codeOrMessageOrDetails === 'string'
    ) {
      code = messageOrCode;
      message = codeOrMessageOrDetails;
      details = normalizeDetails(detailsOrCause);
    } else if (typeof codeOrMessageOrDetails === 'string') {
      code = codeOrMessageOrDetails;
      details = normalizeDetails(detailsOrCause);
    } else if (codeOrMessageOrDetails !== undefined) {
      details = normalizeDetails(codeOrMessageOrDetails);
    }

    super(message);

    const resolvedCode = details.code ?? code;
    const retriable =
      details.retriable ?? isRetriableOrderEventPublishErrorCode(resolvedCode);

    this.name = 'OrderEventPublishError';
    this.code = resolvedCode;
    this.kind = resolvedCode;
    this.eventId = details.eventId;
    this.orderId = details.orderId;
    this.topic = details.topic;
    this.partition = details.partition;
    this.offset = details.offset;
    this.retriable = retriable;
    this.isRetriable = retriable;
    this.cause = details.cause;
    this.context = details.context;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  static validation(
    message: string,
    eventId?: string,
    orderId?: string,
  ): OrderEventPublishError {
    return new OrderEventPublishError(message, {
      code: 'VALIDATION_FAILED',
      eventId,
      orderId,
      retriable: false,
    });
  }

  static notConnected(
    eventId?: string,
    orderId?: string,
  ): OrderEventPublishError {
    return new OrderEventPublishError(
      'Kafka producer is not connected; the event was not acknowledged.',
      {
        code: 'KAFKA_NOT_CONNECTED',
        eventId,
        orderId,
        retriable: true,
      },
    );
  }

  static brokerUnavailable(
    cause: unknown,
    eventId?: string,
    orderId?: string,
  ): OrderEventPublishError {
    return new OrderEventPublishError(
      'Kafka broker is unavailable or did not acknowledge the event.',
      {
        code: 'KAFKA_UNAVAILABLE',
        cause,
        eventId,
        orderId,
        retriable: true,
      },
    );
  }

  static ackTimeout(
    eventId: string,
    timeoutMs?: number,
  ): OrderEventPublishError {
    return new OrderEventPublishError(
      'Timed out while waiting for the Kafka broker acknowledgement.',
      {
        code: 'ACK_TIMEOUT',
        eventId,
        retriable: true,
        context: timeoutMs === undefined ? undefined : { timeoutMs },
      },
    );
  }

  static serialization(
    eventId: string,
    cause: unknown,
  ): OrderEventPublishError {
    return new OrderEventPublishError(
      'The order event could not be serialized as a Kafka message.',
      {
        code: 'SERIALIZATION_FAILED',
        eventId,
        cause,
        retriable: false,
      },
    );
  }

  static fromUnknown(
    value: unknown,
    fallbackCode: OrderEventPublishErrorCode = 'UNKNOWN',
  ): OrderEventPublishError {
    if (value instanceof OrderEventPublishError) {
      return value;
    }
    if (value instanceof Error) {
      return new OrderEventPublishError(value.message, {
        code: fallbackCode,
        cause: value,
      });
    }
    if (typeof value === 'string') {
      return new OrderEventPublishError(value, { code: fallbackCode });
    }
    return new OrderEventPublishError(
      'An unexpected error occurred while publishing the order event.',
      { code: fallbackCode, cause: value },
    );
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      eventId: this.eventId,
      orderId: this.orderId,
      topic: this.topic,
      partition: this.partition,
      offset: this.offset,
      retriable: this.retriable,
      context: this.context,
    };
  }
}

export function isOrderEventPublishError(
  value: unknown,
): value is OrderEventPublishError {
  return value instanceof OrderEventPublishError;
}

export function toOrderEventPublishError(
  value: unknown,
  fallbackCode: OrderEventPublishErrorCode = 'UNKNOWN',
): OrderEventPublishError {
  return OrderEventPublishError.fromUnknown(value, fallbackCode);
}

export function isRetriableOrderEventPublishErrorCode(
  code: OrderEventPublishErrorCode,
): boolean {
  return (
    code === 'KAFKA_NOT_CONNECTED' ||
    code === 'KAFKA_UNAVAILABLE' ||
    code === 'ACK_TIMEOUT' ||
    code === 'PUBLISH_FAILED'
  );
}

function isKnownErrorCode(value: string): value is KnownOrderEventPublishErrorCode {
  return KNOWN_ERROR_CODES.has(value);
}

function normalizeDetails(value: unknown): OrderEventPublishErrorDetails {
  if (value === undefined) {
    return {};
  }
  if (value instanceof Error) {
    return { cause: value };
  }
  if (isRecord(value)) {
    const detailKeys = [
      'code',
      'cause',
      'eventId',
      'orderId',
      'topic',
      'partition',
      'offset',
      'retriable',
      'context',
    ];
    if (detailKeys.some((key) => key in value)) {
      return value as OrderEventPublishErrorDetails;
    }
    if (Object.keys(value).length === 0) {
      return {};
    }
  }
  return { cause: value };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// === ARCHIVO: api/src/domain/models/order-snapshot.model.ts ===
import {
  OrderEvent,
  OrderEventProps,
  assertOrderEvent,
  isOrderEvent,
  toOrderEventProps,
} from './order-event.model';

/**
 * Vista materializada del último evento aplicado a un pedido.
 *
 * La forma coincide con OrderEvent para que pueda emitirse directamente como
 * data de un evento SSE, sin transformaciones en la capa HTTP.
 */

export interface OrderSnapshotProps {
  eventId: string;
  orderId: string;
  status: string;
  customerName: string;
  version: number;
  occurredAt: string;
}

export class OrderSnapshot {
  eventId: string;
  orderId: string;
  status: string;
  customerName: string;
  version: number;
  occurredAt: string;

  constructor();
  constructor(props: OrderSnapshotProps);
  constructor(
    eventId: string,
    orderId: string,
    status: string,
    customerName: string,
    version: number,
    occurredAt: string,
  );
  constructor(
    propsOrEventId: OrderSnapshotProps | string = '',
    orderId = '',
    status = '',
    customerName = '',
    version = 0,
    occurredAt = '',
  ) {
    const props: OrderSnapshotProps =
      typeof propsOrEventId === 'string'
        ? {
            eventId: propsOrEventId,
            orderId,
            status,
            customerName,
            version,
            occurredAt,
          }
        : propsOrEventId;

    this.eventId = props.eventId;
    this.orderId = props.orderId;
    this.status = props.status;
    this.customerName = props.customerName;
    this.version = props.version;
    this.occurredAt = props.occurredAt;
  }

  static from(value: unknown): OrderSnapshot {
    assertOrderSnapshot(value);
    return new OrderSnapshot(value);
  }

  static fromOrderEvent(event: OrderEventProps): OrderSnapshot {
    assertOrderEvent(event);
    return new OrderSnapshot(toOrderEventProps(event));
  }

  static is(value: unknown): value is OrderSnapshot {
    return isOrderSnapshot(value);
  }
}

export function createOrderSnapshot(
  props: OrderSnapshotProps,
): OrderSnapshot {
  return OrderSnapshot.from(props);
}

export function isOrderSnapshot(value: unknown): value is OrderSnapshot {
  return isOrderEvent(value);
}

export function assertOrderSnapshot(
  value: unknown,
): asserts value is OrderSnapshotProps {
  if (!isOrderSnapshot(value)) {
    throw new TypeError(
      'OrderSnapshot inválido: debe contener el mismo contrato que OrderEvent.',
    );
  }
}

/**
 * Regla de aplicación del feed: la primera versión se acepta; después solo
 * avanzan versiones estrictamente mayores y nunca se reprocesa un eventId.
 */
export function shouldApplyOrderEvent(
  current: OrderSnapshotProps | null | undefined,
  candidate: OrderEventProps,
): boolean {
  if (!current) {
    return true;
  }
  if (current.eventId === candidate.eventId) {
    return false;
  }
  if (current.orderId !== candidate.orderId) {
    return false;
  }
  return candidate.version > current.version;
}

export function applyOrderEvent(
  current: OrderSnapshotProps | null | undefined,
  candidate: OrderEventProps,
): OrderSnapshot {
  if (!shouldApplyOrderEvent(current, candidate)) {
    return current
      ? new OrderSnapshot(toSnapshotProps(current))
      : OrderSnapshot.fromOrderEvent(candidate);
  }
  return OrderSnapshot.fromOrderEvent(candidate);
}

export function isSameOrderSnapshot(
  left: OrderSnapshotProps,
  right: OrderSnapshotProps,
): boolean {
  return (
    left.eventId === right.eventId &&
    left.orderId === right.orderId &&
    left.status === right.status &&
    left.customerName === right.customerName &&
    left.version === right.version &&
    left.occurredAt === right.occurredAt
  );
}

export function toSnapshotProps(
  snapshot: OrderSnapshotProps,
): OrderSnapshotProps {
  return {
    eventId: snapshot.eventId,
    orderId: snapshot.orderId,
    status: snapshot.status,
    customerName: snapshot.customerName,
    version: snapshot.version,
    occurredAt: snapshot.occurredAt,
  };
}

export function toOrderEventFromSnapshot(
  snapshot: OrderSnapshotProps,
): OrderEvent {
  assertOrderSnapshot(snapshot);
  return new OrderEvent(toSnapshotProps(snapshot));
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-connection-manager.ts ===
import { KafkaRuntimeConfig } from '../../domain/models/kafka-runtime-config.model';
import type { KafkaClientFactory } from './kafka-client-factory';

/** Forma mínima de un cliente Kafka que el administrador debe gobernar. */
export interface ManagedKafkaProducer {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
}

export interface ManagedKafkaConsumer {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
}

export interface KafkaConnectionSession {
  producer: ManagedKafkaProducer;
  consumer: ManagedKafkaConsumer;
}

type ManagedKafkaClient = ManagedKafkaProducer | ManagedKafkaConsumer;
type KafkaClientCreator<T extends ManagedKafkaClient> = (
  config?: KafkaRuntimeConfig,
) => T | Promise<T>;

/**
 * Superficie estructural esperada de la fábrica. Se mantiene desacoplada de
 * KafkaJS para que el dominio de conexiones pueda probarse con dobles.
 */
interface KafkaClientFactoryContract {
  createProducer?: KafkaClientCreator<ManagedKafkaProducer>;
  createConsumer?: KafkaClientCreator<ManagedKafkaConsumer>;
  producer?: KafkaClientCreator<ManagedKafkaProducer>;
  consumer?: KafkaClientCreator<ManagedKafkaConsumer>;
  getProducer?: KafkaClientCreator<ManagedKafkaProducer>;
  getConsumer?: KafkaClientCreator<ManagedKafkaConsumer>;
}

export class KafkaConnectionManager {
  private readonly config: KafkaRuntimeConfig;
  private readonly clientFactory: KafkaClientFactory;
  private currentProducer: ManagedKafkaProducer | null = null;
  private currentConsumer: ManagedKafkaConsumer | null = null;
  private connected = false;
  private connecting: Promise<void> | null = null;

  constructor(config: KafkaRuntimeConfig, clientFactory: KafkaClientFactory);
  constructor(clientFactory: KafkaClientFactory, config: KafkaRuntimeConfig);
  constructor(
    configOrFactory: KafkaRuntimeConfig | KafkaClientFactory,
    factoryOrConfig: KafkaClientFactory | KafkaRuntimeConfig,
  ) {
    const firstIsConfig = isRuntimeConfig(configOrFactory);
    const secondIsConfig = isRuntimeConfig(factoryOrConfig);
    const config = firstIsConfig
      ? configOrFactory
      : secondIsConfig
        ? factoryOrConfig
        : null;
    const factory = firstIsConfig
      ? factoryOrConfig
      : secondIsConfig
        ? configOrFactory
        : null;

    if (!config || !factory) {
      throw new TypeError(
        'KafkaConnectionManager requiere una configuración y una fábrica de clientes Kafka.',
      );
    }

    this.config = config as KafkaRuntimeConfig;
    this.clientFactory = factory as KafkaClientFactory;
  }

  /**
   * Abre una única sesión con productor y consumidor. Si el segundo cliente
   * falla, revierte el primero para no dejar conexiones parciales abiertas.
   */
  async connect(): Promise<void> {
    if (this.connected && this.currentProducer && this.currentConsumer) {
      return;
    }
    if (this.connecting) {
      await this.connecting;
      return;
    }

    const attempt = this.openSession();
    this.connecting = attempt;
    try {
      await attempt;
    } finally {
      if (this.connecting === attempt) {
        this.connecting = null;
      }
    }
  }

  /** Libera ambos clientes incluso si uno de los cierres falla. */
  async disconnect(): Promise<void> {
    const producer = this.currentProducer;
    const consumer = this.currentConsumer;
    this.clearSession();

    if (!producer && !consumer) {
      return;
    }

    let firstError: unknown;
    if (consumer) {
      try {
        await consumer.disconnect();
      } catch (error) {
        firstError = error;
      }
    }
    if (producer) {
      try {
        await producer.disconnect();
      } catch (error) {
        firstError = firstError ?? error;
      }
    }

    if (firstError !== undefined) {
      throw firstError;
    }
  }

  isAvailable(): boolean {
    return (
      this.connected &&
      this.currentProducer !== null &&
      this.currentConsumer !== null
    );
  }

  isConnected(): boolean {
    return this.isAvailable();
  }

  isReady(): boolean {
    return this.isAvailable();
  }

  hasActiveSession(): boolean {
    return this.isAvailable();
  }

  getProducer(): ManagedKafkaProducer | null {
    return this.currentProducer;
  }

  getConsumer(): ManagedKafkaConsumer | null {
    return this.currentConsumer;
  }

  getProducerClient(): ManagedKafkaProducer | null {
    return this.currentProducer;
  }

  getConsumerClient(): ManagedKafkaConsumer | null {
    return this.currentConsumer;
  }

  getSession(): KafkaConnectionSession | null {
    if (!this.currentProducer || !this.currentConsumer) {
      return null;
    }
    return { producer: this.currentProducer, consumer: this.currentConsumer };
  }

  getProducerOrThrow(): ManagedKafkaProducer {
    if (!this.currentProducer) {
      throw new Error('Kafka producer is not connected.');
    }
    return this.currentProducer;
  }

  getConsumerOrThrow(): ManagedKafkaConsumer {
    if (!this.currentConsumer) {
      throw new Error('Kafka consumer is not connected.');
    }
    return this.currentConsumer;
  }

  getRuntimeConfig(): KafkaRuntimeConfig {
    return this.config;
  }

  private async openSession(): Promise<void> {
    this.assertValidConfiguration();
    const factory = this
      .clientFactory as unknown as KafkaClientFactoryContract;

    const producer = await this.createProducer(factory);
    let consumer: ManagedKafkaConsumer;
    try {
      consumer = await this.createConsumer(factory);
    } catch (error) {
      await safeDisconnect(producer);
      this.clearSession();
      throw error;
    }

    try {
      await producer.connect();
      await consumer.connect();
    } catch (error) {
      await safeDisconnect(producer);
      await safeDisconnect(consumer);
      this.clearSession();
      throw error;
    }

    this.currentProducer = producer;
    this.currentConsumer = consumer;
    this.connected = true;
  }

  private assertValidConfiguration(): void {
    const clientId =
      typeof this.config?.clientId === 'string'
        ? this.config.clientId.trim()
        : '';
    if (clientId.length === 0) {
      throw new TypeError(
        'Configuración Kafka inválida: clientId es obligatorio.',
      );
    }

    const brokers = Array.isArray(this.config?.brokers)
      ? this.config.brokers.filter(
          (broker) => typeof broker === 'string' && broker.trim().length > 0,
        )
      : [];
    if (brokers.length === 0) {
      throw new TypeError(
        'Configuración Kafka inválida: se requiere al menos un broker.',
      );
    }
  }

  private async createProducer(
    factory: KafkaClientFactoryContract,
  ): Promise<ManagedKafkaProducer> {
    const creator = firstFunction(
      factory.createProducer,
      factory.producer,
      factory.getProducer,
    );
    if (!creator) {
      throw new Error('KafkaClientFactory no expone un creador de productor.');
    }
    const client = await creator.call(factory, this.config);
    assertManagedClient(client, 'productor');
    return client;
  }

  private async createConsumer(
    factory: KafkaClientFactoryContract,
  ): Promise<ManagedKafkaConsumer> {
    const creator = firstFunction(
      factory.createConsumer,
      factory.consumer,
      factory.getConsumer,
    );
    if (!creator) {
      throw new Error('KafkaClientFactory no expone un creador de consumidor.');
    }
    const client = await creator.call(factory, this.config);
    assertManagedClient(client, 'consumidor');
    return client;
  }

  private clearSession(): void {
    this.currentProducer = null;
    this.currentConsumer = null;
    this.connected = false;
  }
}

function isRuntimeConfig(value: unknown): value is KafkaRuntimeConfig {
  if (value instanceof KafkaRuntimeConfig) {
    return true;
  }
  if (!isRecord(value)) {
    return false;
  }
  return 'clientId' in value && 'brokers' in value;
}

function isManagedClient(value: unknown): value is ManagedKafkaClient {
  return (
    isRecord(value) &&
    typeof value.connect === 'function' &&
    typeof value.disconnect === 'function'
  );
}

function assertManagedClient(
  value: unknown,
  label: string,
): asserts value is ManagedKafkaClient {
  if (!isManagedClient(value)) {
    throw new TypeError(
      `KafkaClientFactory devolvió un ${label} sin connect/disconnect.`,
    );
  }
}

function firstFunction<T extends (...args: any[]) => unknown>(
  ...candidates: Array<T | undefined>
): T | undefined {
  return candidates.find(
    (candidate): candidate is T => typeof candidate === 'function',
  );
}

async function safeDisconnect(
  client: ManagedKafkaClient | null,
): Promise<void> {
  if (!client) {
    return;
  }
  try {
    await client.disconnect();
  } catch {
    // El rollback es best-effort: se propaga el error original de conexión.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export default KafkaConnectionManager;

// === ARCHIVO: api/src/application/api-server.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  ServerRuntimeState,
  ServerRuntimeStateInput,
  createInitialServerRuntimeState,
  isServerReady,
  markRuntimeError,
} from '../domain/models/server-runtime-state.model';
import type { HttpListenerPort } from '../domain/ports/http-listener.port';
import type { KafkaLifecyclePort } from '../domain/ports/kafka-lifecycle.port';

type RuntimeMethod = (...args: any[]) => unknown;

/**
 * Vista estructural de los puertos. Permite que la orquestación dependa del
 * contrato de ciclo de vida sin conocer NestJS, KafkaJS ni sockets concretos.
 */
interface KafkaLifecycleContract {
  connect?: RuntimeMethod;
  start?: RuntimeMethod;
  disconnect?: RuntimeMethod;
  stop?: RuntimeMethod;
  close?: RuntimeMethod;
}

interface HttpListenerContract {
  listen?: RuntimeMethod;
  start?: RuntimeMethod;
  open?: RuntimeMethod;
  close?: RuntimeMethod;
  stop?: RuntimeMethod;
  shutdown?: RuntimeMethod;
}

interface ListenerEndpoint {
  host: string;
  port: number;
  baseUrl: string;
}

export class ApiServer {
  private readonly kafkaLifecycle: KafkaLifecyclePort;
  private readonly httpListener: HttpListenerPort;
  private runtimeState: ServerRuntimeState;
  private running = false;
  private httpListening = false;
  private kafkaConnected = false;
  private starting: Promise<void> | null = null;
  private stopping: Promise<void> | null = null;

  constructor(
    kafkaLifecycle: KafkaLifecyclePort,
    httpListener: HttpListenerPort,
    runtimeState?: ServerRuntimeState | ServerRuntimeStateInput,
  );
  constructor(
    httpListener: HttpListenerPort,
    kafkaLifecycle: KafkaLifecyclePort,
    runtimeState?: ServerRuntimeState | ServerRuntimeStateInput,
  );
  constructor(
    first: KafkaLifecyclePort | HttpListenerPort,
    second: KafkaLifecyclePort | HttpListenerPort,
    runtimeState: ServerRuntimeState | ServerRuntimeStateInput = createInitialServerRuntimeState(),
  ) {
    const firstIsHttp =
      looksLikeHttpListener(first) && !looksLikeKafkaLifecycle(first);

    this.kafkaLifecycle = (firstIsHttp ? second : first) as KafkaLifecyclePort;
    this.httpListener = (firstIsHttp ? first : second) as HttpListenerPort;
    this.runtimeState =
      runtimeState instanceof ServerRuntimeState
        ? runtimeState
        : new ServerRuntimeState(runtimeState);
  }

  /**
   * Arranca Kafka antes de abrir HTTP. Un segundo arranque mientras el
   * servidor está activo se ignora para no duplicar listeners ni sesiones.
   */
  async start(): Promise<void> {
    throw new Error('TODO(reto): start');
  }

  /** Cierra primero el listener HTTP y después desconecta Kafka. */
  async stop(): Promise<void> {
    throw new Error('TODO(reto): stop');
  }

  getState(): ServerRuntimeState {
    return this.runtimeState;
  }

  getRuntimeState(): ServerRuntimeState {
    return this.runtimeState;
  }

  get currentState(): ServerRuntimeState {
    return this.runtimeState;
  }

  isReady(): boolean {
    throw new Error('TODO(reto): isReady');
  }

  isRunning(): boolean {
    return this.running;
  }

  isListening(): boolean {
    return this.httpListening;
  }

  private async startInternal(): Promise<void> {
    throw new Error('TODO(reto): startInternal');
  }

  private async stopInternal(): Promise<void> {
    throw new Error('TODO(reto): stopInternal');
  }

  private async connectKafka(): Promise<void> {
    throw new Error('TODO(reto): connectKafka');
  }

  private async disconnectKafka(): Promise<void> {
    throw new Error('TODO(reto): disconnectKafka');
  }

  private async openHttpListener(): Promise<unknown> {
    throw new Error('TODO(reto): openHttpListener');
  }

  private async closeHttpListener(): Promise<void> {
    throw new Error('TODO(reto): closeHttpListener');
  }
}

function resolveMethod(
  target: object,
  names: string[],
): RuntimeMethod | null {
  const source = target as Record<string, unknown>;
  for (const name of names) {
    const candidate = source[name];
    if (typeof candidate === 'function') {
      return candidate as RuntimeMethod;
    }
  }
  return null;
}

function looksLikeHttpListener(value: unknown): boolean {
  throw new Error('TODO(reto): looksLikeHttpListener');
}

function looksLikeKafkaLifecycle(value: unknown): boolean {
  throw new Error('TODO(reto): looksLikeKafkaLifecycle');
}

function normalizeEndpoint(
  result: unknown,
  state: ServerRuntimeState,
): ListenerEndpoint {
  throw new Error('TODO(reto): normalizeEndpoint');
}

function isValidPort(value: unknown): value is number {
  throw new Error('TODO(reto): isValidPort');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  throw new Error('TODO(reto): isRecord');
}

export default ApiServer;

// === ARCHIVO: api/src/application/order-event-publisher.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { OrderEventPublishError } from '../domain/models/order-event-publish-error.model';
import { OrderEvent } from '../domain/models/order-event.model';
import {
  PublishOrderEventCommand,
  validatePublishOrderEventCommand,
} from '../domain/models/publish-order-event-command.model';
import type { OrderEventTransportPort } from '../domain/ports/order-event-transport.port';

/**
 * Caso de uso que valida y publica cambios de estado de una orden.
 *
 * El publisher no conoce Kafka: delega el envío en el puerto de transporte y
 * solo resuelve cuando ese puerto confirma la publicación. Cualquier fallo del
 * transporte se traduce a OrderEventPublishError para no reportar éxito.
 */
export class OrderEventPublisher {
  constructor(private readonly transport: OrderEventTransportPort) {
    if (!transport || typeof transport.publish !== 'function') {
      throw new TypeError(
        'OrderEventPublisher requiere un OrderEventTransportPort con operación publish.',
      );
    }
  }

  async publish(command: PublishOrderEventCommand): Promise<void> {
    throw new Error('TODO(reto): publish');
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-event-producer.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { OrderEvent } from '../../domain/models/order-event.model';
import { OrderEventPublishError } from '../../domain/models/order-event-publish-error.model';
import { DEFAULT_KAFKA_ORDER_EVENTS_TOPIC } from '../../domain/models/kafka-runtime-config.model';
import type { KafkaConnectionManager } from './kafka-connection-manager';

export interface KafkaProducerMessage {
  key: string;
  value: string;
}

export interface KafkaProducerRecord {
  topic: string;
  messages: KafkaProducerMessage[];
}

/** Contrato mínimo del cliente productor; permite sustituirlo por un doble. */
export interface KafkaProducerClient {
  send(record: KafkaProducerRecord): Promise<unknown>;
  isConnected?: boolean | (() => boolean);
  connected?: boolean;
}

export interface KafkaOrderEventProducerOptions {
  topic?: string;
}

/**
 * Adaptador de salida que publica OrderEvent como mensajes Kafka.
 *
 * Usa orderId como clave para conservar el orden por partición y espera el
 * resultado de send: si el broker responde nack o timeout, el rechazo se
 * propaga y la publicación nunca se considera exitosa.
 */
export class KafkaOrderEventProducer {
  private readonly client: KafkaProducerClient | null;
  private readonly connectionManager: KafkaConnectionManager | null;
  private readonly topic: string;

  constructor(
    client: KafkaProducerClient,
    options?: KafkaOrderEventProducerOptions | string,
  );
  constructor(connectionManager: KafkaConnectionManager);
  constructor(
    clientOrManager: KafkaProducerClient | KafkaConnectionManager,
    options: KafkaOrderEventProducerOptions | string = {},
  ) {
    if (isKafkaConnectionManager(clientOrManager)) {
      this.connectionManager = clientOrManager;
      this.client = null;
      this.topic = resolveTopic(options, readManagerTopic(clientOrManager));
      return;
    }

    if (!isKafkaProducerClient(clientOrManager)) {
      throw new TypeError(
        'KafkaOrderEventProducer requiere un cliente con operación send.',
      );
    }

    this.client = clientOrManager;
    this.connectionManager = null;
    this.topic = resolveTopic(options);
  }

  async publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }

  private buildRecord(event: OrderEvent): KafkaProducerRecord {
    throw new Error('TODO(reto): buildRecord');
  }

  private serialize(event: OrderEvent): string {
    throw new Error('TODO(reto): serialize');
  }

  private resolveConnectedClient(event: OrderEvent): KafkaProducerClient {
    throw new Error('TODO(reto): resolveConnectedClient');
  }
}

function isKafkaConnectionManager(
  value: unknown,
): value is KafkaConnectionManager {
  throw new Error('TODO(reto): isKafkaConnectionManager');
}

function isKafkaProducerClient(value: unknown): value is KafkaProducerClient {
  throw new Error('TODO(reto): isKafkaProducerClient');
}

function hasActiveConnection(client: KafkaProducerClient): boolean {
  throw new Error('TODO(reto): hasActiveConnection');
}

function readManagerTopic(
  manager: KafkaConnectionManager,
): string | undefined {
  throw new Error('TODO(reto): readManagerTopic');
}

function resolveTopic(
  options: KafkaOrderEventProducerOptions | string,
  fallbackTopic?: string,
): string {
  throw new Error('TODO(reto): resolveTopic');
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-event-consumer.ts ===
import { Logger } from '@nestjs/common';

import { OrderEvent } from '../../domain/models/order-event.model';
import { OrderEventHandlerPort } from '../../domain/ports/order-event-handler.port';
import { KafkaConnectionManager } from './kafka-connection-manager';

const DEFAULT_ORDER_EVENTS_TOPIC = 'orders.events';

export interface KafkaConsumerMessage {
  topic?: string;
  partition?: number;
  message?: {
    offset?: string;
    key?: Buffer | string | null;
    value?: Buffer | string | Uint8Array | null;
    headers?: Record<string, unknown>;
  };
  heartbeat?: () => Promise<void>;
  pause?: () => void;
}

export interface KafkaConsumerSubscription {
  topic: string;
  fromBeginning?: boolean;
}

export interface KafkaConsumerRunOptions {
  autoCommit?: boolean;
  eachMessage?: (payload: KafkaConsumerMessage) => Promise<void>;
}

export interface KafkaConsumerCommitOffset {
  topic: string;
  partition: number;
  offset: string;
}

/**
 * Superficie mínima del consumidor Kafka que necesita el adaptador.
 *
 * Se declara localmente para que las pruebas puedan inyectar un doble sin
 * cargar KafkaJS. Un Consumer de KafkaJS satisface estructuralmente este
 * contrato.
 */
export interface KafkaConsumerClient {
  connect?(): Promise<void>;
  disconnect?(): Promise<void>;
  subscribe(subscription: KafkaConsumerSubscription): Promise<void>;
  run(options: KafkaConsumerRunOptions): Promise<void>;
  commitOffsets?(offsets: KafkaConsumerCommitOffset[]): Promise<void>;
}

export interface KafkaOrderEventConsumerErrorContext {
  kind:
    | 'invalid-payload'
    | 'handler-failure'
    | 'commit-failure'
    | 'stop-failure';
  topic: string;
  partition?: number;
  offset?: string;
  eventId?: string;
  payload?: string;
}

export interface KafkaOrderEventConsumerLogger {
  error(message: string): void;
}

export interface KafkaOrderEventConsumerOptions {
  topic?: string;
  fromBeginning?: boolean;
  autoConnect?: boolean;
  logger?: KafkaOrderEventConsumerLogger;
  onError?: (
    error: unknown,
    context: KafkaOrderEventConsumerErrorContext,
  ) => void;
}

/**
 * Adaptador de entrada que consume eventos de órdenes desde Kafka.
 *
 * El offset solo avanza cuando OrderEventHandler resolvió correctamente. Un
 * payload inválido o un fallo del manejador se reporta y se aísla para que el
 * bucle de consumo siga vivo; la reentrega queda a cargo de la política de
 * offsets y del rebalanceo del grupo.
 */
export class KafkaOrderEventConsumer {
  private readonly client: KafkaConsumerClient | null;
  private readonly connectionManager: KafkaConnectionManager | null;
  private readonly handler: OrderEventHandlerPort;
  private readonly options: KafkaOrderEventConsumerOptions;
  private readonly topic: string;
  private readonly fromBeginning: boolean;
  private readonly autoConnect: boolean;
  private readonly logger: KafkaOrderEventConsumerLogger;
  private started = false;

  constructor(
    client: KafkaConsumerClient,
    handler: OrderEventHandlerPort,
    options?: KafkaOrderEventConsumerOptions | string,
  );
  constructor(
    connectionManager: KafkaConnectionManager,
    handler: OrderEventHandlerPort,
    options?: KafkaOrderEventConsumerOptions | string,
  );
  constructor(
    clientOrManager: KafkaConsumerClient | KafkaConnectionManager,
    handler: OrderEventHandlerPort,
    options: KafkaOrderEventConsumerOptions | string = {},
  ) {
    if (!handler || typeof handler.handle !== 'function') {
      throw new TypeError(
        'KafkaOrderEventConsumer requiere un OrderEventHandler con método handle.',
      );
    }

    const normalized: KafkaOrderEventConsumerOptions =
      typeof options === 'string' ? { topic: options } : options;

    if (isConnectionManager(clientOrManager)) {
      this.connectionManager = clientOrManager;
      this.client = null;
      this.topic = resolveTopic(
        normalized.topic,
        clientOrManager.getRuntimeConfig()?.topic,
      );
    } else {
      this.connectionManager = null;
      this.client = clientOrManager;
      this.topic = resolveTopic(normalized.topic);
    }

    this.handler = handler;
    this.options = normalized;
    this.fromBeginning = normalized.fromBeginning ?? false;
    this.autoConnect =
      normalized.autoConnect ?? this.connectionManager === null;
    this.logger = normalized.logger ?? new Logger('KafkaOrderEventConsumer');
  }

  async start(): Promise<void> {
    if (this.started) {
      return;
    }

    const client = this.resolveClient();
    if (!client) {
      throw new Error(
        'Kafka consumer client is not available. Connect KafkaConnectionManager before starting consumption.',
      );
    }
    if (
      typeof client.subscribe !== 'function' ||
      typeof client.run !== 'function'
    ) {
      throw new Error(
        'Kafka consumer client must implement subscribe() and run().',
      );
    }

    if (this.autoConnect && typeof client.connect === 'function') {
      await client.connect();
    }

    await client.subscribe({
      topic: this.topic,
      fromBeginning: this.fromBeginning,
    });

    await client.run({
      autoCommit: false,
      eachMessage: (payload) => this.consume(payload),
    });

    this.started = true;
  }

  async stop(): Promise<void> {
    this.started = false;
    const client = this.resolveClient();
    if (!client || typeof client.disconnect !== 'function') {
      return;
    }

    try {
      await client.disconnect();
    } catch (error) {
      this.report('stop-failure', error, { topic: this.topic });
    }
  }

  private async consume(payload: KafkaConsumerMessage): Promise<void> {
    const topic = payload.topic ?? this.topic;
    const partition = payload.partition ?? 0;
    const offset = payload.message?.offset;
    const rawText = this.toText(payload.message?.value);

    let event: OrderEvent;
    try {
      if (rawText === null) {
        throw new Error('Kafka message does not contain a decodable value.');
      }
      event = OrderEvent.from(JSON.parse(rawText));
    } catch (error) {
      this.report('invalid-payload', error, {
        topic,
        partition,
        offset,
        payload: rawText ?? undefined,
      });
      return;
    }

    try {
      await this.handler.handle(event);
    } catch (error) {
      this.report('handler-failure', error, {
        topic,
        partition,
        offset,
        eventId: event.eventId,
      });
      return;
    }

    try {
      await this.commit(topic, partition, offset);
    } catch (error) {
      this.report('commit-failure', error, {
        topic,
        partition,
        offset,
        eventId: event.eventId,
      });
    }
  }

  private async commit(
    topic: string,
    partition: number,
    offset: string | undefined,
  ): Promise<void> {
    if (offset === undefined || offset === null || offset === '') {
      return;
    }

    const client = this.resolveClient();
    if (!client || typeof client.commitOffsets !== 'function') {
      return;
    }

    const nextOffset = (BigInt(offset) + 1n).toString();
    await client.commitOffsets([{ topic, partition, offset: nextOffset }]);
  }

  private resolveClient(): KafkaConsumerClient | null {
    if (this.client) {
      return this.client;
    }
    if (!this.connectionManager) {
      return null;
    }

    const managed = this.connectionManager.getConsumerClient();
    return (managed as unknown as KafkaConsumerClient | null) ?? null;
  }

  private toText(value: unknown): string | null {
    if (typeof value === 'string') {
      return value;
    }
    if (Buffer.isBuffer(value)) {
      return value.toString('utf8');
    }
    if (value instanceof Uint8Array) {
      return Buffer.from(value).toString('utf8');
    }
    return null;
  }

  private report(
    kind: KafkaOrderEventConsumerErrorContext['kind'],
    error: unknown,
    context: Omit<KafkaOrderEventConsumerErrorContext, 'kind'>,
  ): void {
    const details: KafkaOrderEventConsumerErrorContext = { kind, ...context };

    if (this.options.onError) {
      try {
        this.options.onError(error, details);
      } catch {
        // El callback de error no debe tumbar el bucle de consumo.
      }
    }

    const reason = error instanceof Error ? error.message : String(error);
    this.logger.error(
      `Kafka consumer ${kind} en ${details.topic}: ${reason}`,
    );
  }
}

function isConnectionManager(
  value: unknown,
): value is KafkaConnectionManager {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Partial<KafkaConnectionManager>;
  return (
    typeof candidate.getConsumerClient === 'function' &&
    typeof candidate.getRuntimeConfig === 'function'
  );
}

function resolveTopic(
  requested: string | undefined,
  fallback?: string,
): string {
  if (typeof requested === 'string' && requested.trim().length > 0) {
    return requested.trim();
  }
  if (typeof fallback === 'string' && fallback.trim().length > 0) {
    return fallback.trim();
  }
  return DEFAULT_ORDER_EVENTS_TOPIC;
}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
import { ApiServer } from '../application/api-server';
import { KafkaConnectionManager } from '../infrastructure/kafka/kafka-connection-manager';
import type { KafkaClientFactory } from '../infrastructure/kafka/kafka-client-factory';
import { KafkaRuntimeConfig } from '../domain/models/kafka-runtime-config.model';
import { isServerReady } from '../domain/models/server-runtime-state.model';
import type { HttpListenerPort } from '../domain/ports/http-listener.port';
import type { KafkaLifecyclePort } from '../domain/ports/kafka-lifecycle.port';

interface FakeKafkaClient {
  connect: jest.Mock<Promise<void>, []>;
  disconnect: jest.Mock<Promise<void>, []>;
}

interface FakeKafkaFactory {
  createProducer: jest.Mock<FakeKafkaClient, [KafkaRuntimeConfig?]>;
  createConsumer: jest.Mock<FakeKafkaClient, [KafkaRuntimeConfig?]>;
}

interface LifecycleDouble {
  connect: jest.Mock<Promise<void>, []>;
  disconnect: jest.Mock<Promise<void>, []>;
}

interface ListenerDouble {
  listen: jest.Mock<Promise<void>, []>;
  close: jest.Mock<Promise<void>, []>;
}

function buildValidConfig(): KafkaRuntimeConfig {
  return new KafkaRuntimeConfig({
    clientId: 'orders-api-test',
    brokers: ['kafka:9092'],
    groupId: 'orders-api-test-group',
    topic: 'orders.events',
  });
}

function buildFakeClient(connectError?: Error): FakeKafkaClient {
  return {
    connect: jest.fn<Promise<void>, []>(async () => {
      if (connectError) {
        throw connectError;
      }
    }),
    disconnect: jest.fn<Promise<void>, []>(async () => undefined),
  };
}

function buildFactory(
  producer: FakeKafkaClient,
  consumer: FakeKafkaClient,
): FakeKafkaFactory {
  return {
    createProducer: jest.fn((_config?: KafkaRuntimeConfig) => producer),
    createConsumer: jest.fn((_config?: KafkaRuntimeConfig) => consumer),
  };
}

function buildManager(
  config: KafkaRuntimeConfig,
  factory: FakeKafkaFactory,
): KafkaConnectionManager {
  return new KafkaConnectionManager(
    config,
    factory as unknown as KafkaClientFactory,
  );
}

function buildServerHarness(options: { kafkaError?: Error } = {}): {
  server: ApiServer;
  lifecycle: LifecycleDouble;
  listener: ListenerDouble;
  calls: string[];
} {
  const calls: string[] = [];
  const lifecycle: LifecycleDouble = {
    connect: jest.fn<Promise<void>, []>(async () => {
      calls.push('kafka-connect');
      if (options.kafkaError) {
        throw options.kafkaError;
      }
    }),
    disconnect: jest.fn<Promise<void>, []>(async () => {
      calls.push('kafka-disconnect');
    }),
  };
  const listener: ListenerDouble = {
    listen: jest.fn<Promise<void>, []>(async () => {
      calls.push('http-listen');
    }),
    close: jest.fn<Promise<void>, []>(async () => {
      calls.push('http-close');
    }),
  };
  const server = new ApiServer(
    lifecycle as unknown as KafkaLifecyclePort,
    listener as unknown as HttpListenerPort,
  );

  return { server, lifecycle, listener, calls };
}

describe('KafkaConnectionManager', () => {
  it('Conecta productor y consumidor con configuración válida', async () => {
    const config = buildValidConfig();
    const producer = buildFakeClient();
    const consumer = buildFakeClient();
    const factory = buildFactory(producer, consumer);
    const manager = buildManager(config, factory);

    await manager.connect();

    expect(factory.createProducer).toHaveBeenCalledTimes(1);
    expect(factory.createConsumer).toHaveBeenCalledTimes(1);
    expect(factory.createProducer.mock.calls[0][0]).toBe(config);
    expect(producer.connect).toHaveBeenCalledTimes(1);
    expect(consumer.connect).toHaveBeenCalledTimes(1);
    expect(manager.getProducer()).toBe(producer);
    expect(manager.getConsumer()).toBe(consumer);
    expect(manager.isAvailable()).toBe(true);
  });

  it('Rechaza una configuración sin brokers', async () => {
    const config = buildValidConfig();
    config.brokers = [];
    const factory = buildFactory(buildFakeClient(), buildFakeClient());
    const manager = buildManager(config, factory);

    await expect(manager.connect()).rejects.toThrow(TypeError);
    await expect(manager.connect()).rejects.toThrow(/broker/i);
    expect(factory.createProducer).not.toHaveBeenCalled();
    expect(factory.createConsumer).not.toHaveBeenCalled();
    expect(manager.isAvailable()).toBe(false);
  });

  it('Revierte una conexión parcial', async () => {
    const config = buildValidConfig();
    const producer = buildFakeClient();
    const consumer = buildFakeClient(new Error('consumer connection refused'));
    const factory = buildFactory(producer, consumer);
    const manager = buildManager(config, factory);

    await expect(manager.connect()).rejects.toThrow(
      'consumer connection refused',
    );

    expect(producer.connect).toHaveBeenCalledTimes(1);
    expect(producer.disconnect).toHaveBeenCalledTimes(1);
    expect(manager.isAvailable()).toBe(false);
    expect(manager.getProducer()).toBeNull();
    expect(manager.getConsumer()).toBeNull();
  });

  it('No duplica clientes al reconectar', async () => {
    const config = buildValidConfig();
    const producer = buildFakeClient();
    const consumer = buildFakeClient();
    const factory = buildFactory(producer, consumer);
    const manager = buildManager(config, factory);

    await manager.connect();
    await manager.connect();

    expect(factory.createProducer).toHaveBeenCalledTimes(1);
    expect(factory.createConsumer).toHaveBeenCalledTimes(1);
    expect(producer.connect).toHaveBeenCalledTimes(1);
    expect(consumer.connect).toHaveBeenCalledTimes(1);
    expect(manager.isAvailable()).toBe(true);
  });
});

describe('ApiServer', () => {
  it('Abre HTTP solo después de conectar Kafka', async () => {
    const { server, calls } = buildServerHarness();

    await server.start();

    expect(calls).toEqual(['kafka-connect', 'http-listen']);
    expect(server.isReady()).toBe(true);
    expect(isServerReady(server.getState())).toBe(true);
    expect(server.getState().status).toBe('ready');
    expect(server.getState().http?.listening).toBe(true);
    expect(server.getState().kafka?.producerConnected).toBe(true);
    expect(server.getState().kafka?.consumerConnected).toBe(true);
  });

  it('No abre HTTP si Kafka no está disponible', async () => {
    const { server, listener, calls } = buildServerHarness({
      kafkaError: new Error('broker unavailable'),
    });

    await expect(server.start()).rejects.toThrow('broker unavailable');

    expect(listener.listen).not.toHaveBeenCalled();
    expect(calls).toEqual(['kafka-connect']);
    expect(server.isReady()).toBe(false);
    expect(server.isRunning()).toBe(false);
    expect(server.getState().status).not.toBe('ready');
    expect(server.getState().http?.listening).toBe(false);
  });

  it('Detiene HTTP antes de desconectar Kafka', async () => {
    const { server, calls } = buildServerHarness();

    await server.start();
    await server.stop();

    expect(calls).toEqual([
      'kafka-connect',
      'http-listen',
      'http-close',
      'kafka-disconnect',
    ]);
    expect(server.getState().status).toBe('stopped');
    expect(server.getState().http?.listening).toBe(false);
    expect(server.isReady()).toBe(false);
  });

  it('Ignora un segundo arranque mientras el servidor está activo', async () => {
    const { server, lifecycle, listener, calls } = buildServerHarness();

    await server.start();
    await server.start();

    expect(lifecycle.connect).toHaveBeenCalledTimes(1);
    expect(listener.listen).toHaveBeenCalledTimes(1);
    expect(calls).toEqual(['kafka-connect', 'http-listen']);
    expect(server.isReady()).toBe(true);
  });
});

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import { OrderEventPublisher } from '../application/order-event-publisher';
import {
  KafkaOrderEventProducer,
  type KafkaProducerClient,
  type KafkaProducerRecord,
} from '../infrastructure/kafka/kafka-order-event-producer';
import { OrderEvent } from '../domain/models/order-event.model';
import { OrderEventPublishError } from '../domain/models/order-event-publish-error.model';
import { PublishOrderEventCommand } from '../domain/models/publish-order-event-command.model';
import type { OrderEventTransportPort } from '../domain/ports/order-event-transport.port';

const OCCURRED_AT = '2026-05-20T15:30:00.000Z';

function validCommand(): PublishOrderEventCommand {
  return new PublishOrderEventCommand({
    eventId: 'evt-100',
    orderId: 'order-42',
    status: 'CONFIRMED',
    customerName: 'Ada Lovelace',
    version: 2,
    occurredAt: OCCURRED_AT,
  });
}

function validEvent(): OrderEvent {
  return new OrderEvent({
    eventId: 'evt-100',
    orderId: 'order-42',
    status: 'CONFIRMED',
    customerName: 'Ada Lovelace',
    version: 2,
    occurredAt: OCCURRED_AT,
  });
}

function transportDouble(
  publish: (event: OrderEvent) => Promise<void>,
): OrderEventTransportPort {
  return { publish } as unknown as OrderEventTransportPort;
}

function producerClient(
  send: (record: KafkaProducerRecord) => Promise<unknown>,
  connected = true,
): KafkaProducerClient {
  return {
    isConnected: () => connected,
    send,
  };
}

describe('OrderEventPublisher', () => {
  it('Publica un evento válido con la clave de la orden', async () => {
    const publish = jest.fn(async (_event: OrderEvent) => undefined);
    const publisher = new OrderEventPublisher(transportDouble(publish));
    const command = validCommand();

    await publisher.publish(command);

    expect(publish).toHaveBeenCalledTimes(1);
    const event = publish.mock.calls[0][0];
    expect(event).toBeInstanceOf(OrderEvent);
    expect(event).toEqual(
      expect.objectContaining({
        eventId: 'evt-100',
        orderId: 'order-42',
        status: 'CONFIRMED',
        customerName: 'Ada Lovelace',
        version: 2,
        occurredAt: OCCURRED_AT,
      }),
    );
    expect(event.orderId).toBe(command.orderId);
  });

  it('Rechaza un evento sin identificador de orden', async () => {
    const publish = jest.fn(async (_event: OrderEvent) => undefined);
    const publisher = new OrderEventPublisher(transportDouble(publish));
    const command = validCommand();
    command.orderId = '';

    const failure = await publisher.publish(command).then(
      () => null,
      (error: unknown) => error,
    );

    expect(failure).toBeInstanceOf(OrderEventPublishError);
    expect((failure as OrderEventPublishError).code).toBe('VALIDATION_FAILED');
    expect(publish).not.toHaveBeenCalled();
  });

  it('Reporta el fallo del transporte como error de publicación', async () => {
    const transportFailure = new Error('Kafka producer nack');
    const publish = jest.fn(async (_event: OrderEvent): Promise<void> => {
      throw transportFailure;
    });
    const publisher = new OrderEventPublisher(transportDouble(publish));

    const failure = await publisher.publish(validCommand()).then(
      () => null,
      (error: unknown) => error,
    );

    expect(failure).toBeInstanceOf(OrderEventPublishError);
    expect((failure as OrderEventPublishError).cause).toBe(transportFailure);
    expect((failure as OrderEventPublishError).orderId).toBe('order-42');
  });
});

describe('KafkaOrderEventProducer', () => {
  it('Envía el evento y espera la confirmación de Kafka', async () => {
    let acknowledge: (value: unknown) => void = () => undefined;
    const send = jest.fn(
      (_record: KafkaProducerRecord) =>
        new Promise<unknown>((resolve) => {
          acknowledge = resolve;
        }),
    );
    const producer = new KafkaOrderEventProducer(producerClient(send), {
      topic: 'orders.events',
    });
    const event = validEvent();

    let confirmed = false;
    const publication = producer.publish(event).then(() => {
      confirmed = true;
    });

    expect(send).toHaveBeenCalledTimes(1);
    const record = send.mock.calls[0][0];
    expect(record.topic).toBe('orders.events');
    expect(record.messages).toHaveLength(1);
    expect(record.messages[0].key).toBe('order-42');
    expect(JSON.parse(record.messages[0].value)).toEqual({
      eventId: event.eventId,
      orderId: event.orderId,
      status: event.status,
      customerName: event.customerName,
      version: event.version,
      occurredAt: event.occurredAt,
    });

    await Promise.resolve();
    expect(confirmed).toBe(false);

    acknowledge([]);
    await publication;
    expect(confirmed).toBe(true);
  });

  it('Propaga un nack del broker sin reportar éxito', async () => {
    const nack = new Error('Broker did not acknowledge the record');
    const send = jest.fn(async (_record: KafkaProducerRecord): Promise<unknown> => {
      throw nack;
    });
    const producer = new KafkaOrderEventProducer(
      producerClient(send),
      'orders.events',
    );

    const failure = await producer.publish(validEvent()).then(
      () => null,
      (error: unknown) => error,
    );

    expect(failure).toBe(nack);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('Propaga un timeout del broker sin reportar éxito', async () => {
    const timeout = new Error('Request timed out');
    timeout.name = 'KafkaJSRequestTimeoutError';
    const send = jest.fn(async (_record: KafkaProducerRecord): Promise<unknown> => {
      throw timeout;
    });
    const producer = new KafkaOrderEventProducer(
      producerClient(send),
      'orders.events',
    );

    const failure = await producer.publish(validEvent()).then(
      () => null,
      (error: unknown) => error,
    );

    expect(failure).toBe(timeout);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('Falla sin enviar si el productor está desconectado', async () => {
    const send = jest.fn(async (_record: KafkaProducerRecord): Promise<unknown> => undefined);
    const producer = new KafkaOrderEventProducer(
      producerClient(send, false),
      'orders.events',
    );

    const failure = await producer.publish(validEvent()).then(
      () => null,
      (error: unknown) => error,
    );

    expect(failure).toBeInstanceOf(OrderEventPublishError);
    expect((failure as OrderEventPublishError).code).toBe('KAFKA_NOT_CONNECTED');
    expect(send).not.toHaveBeenCalled();
  });
});

// === ARCHIVO: api/src/domain/models/order-listener.model.ts ===
import { OrderSnapshot } from './order-snapshot.model';
import type { OrderSnapshotProps } from './order-snapshot.model';

/**
 * Una suscripción activa al flujo de eventos de pedidos.
 *
 * El modelo no conoce Server-Sent Events ni objetos HTTP. La capa de
 * infraestructura entrega un manejador y el dominio sólo se encarga de
 * mantener la identidad, el filtro opcional por pedido y el ciclo de vida de
 * la suscripción.
 */
export type OrderListenerStatus = 'active' | 'closed';

export type OrderListenerPayload = OrderSnapshot | OrderSnapshotProps;

export type OrderListenerHandler = (
  snapshot: OrderSnapshot,
) => void | Promise<void>;

export type OrderListenerCloseHandler = (listener: OrderListener) => void;

export interface OrderListenerOptions {
  id?: string;
  listenerId?: string;
  orderId?: string | null;
  active?: boolean;
  connectedAt?: string | Date;
  handler?: OrderListenerHandler;
  callback?: OrderListenerHandler;
  onEvent?: OrderListenerHandler;
  onClose?: OrderListenerCloseHandler;
  metadata?: Readonly<Record<string, unknown>>;
}

export interface OrderListenerSnapshot {
  id: string;
  orderId: string | null;
  active: boolean;
  status: OrderListenerStatus;
  connectedAt: string;
  lastEventId: string | null;
  lastVersion: number | null;
}

let listenerSequence = 0;

export class OrderListener {
  id: string;
  listenerId: string;
  orderId: string | null;
  handler: OrderListenerHandler;
  active: boolean;
  closed: boolean;
  status: OrderListenerStatus;
  connectedAt: string;
  createdAt: string;
  lastEventId: string | null;
  lastVersion: number | null;
  lastEventVersion: number | null;
  metadata: Readonly<Record<string, unknown>>;
  onClose: OrderListenerCloseHandler | null;

  constructor(
    options?: OrderListenerOptions,
    handler?: OrderListenerHandler,
  );
  constructor(
    handler: OrderListenerHandler,
    listenerId?: string,
    orderId?: string | null,
  );
  constructor(
    listenerId: string,
    handler: OrderListenerHandler,
    orderId?: string | null,
  );
  constructor(
    optionsOrHandlerOrId:
      | OrderListenerOptions
      | OrderListenerHandler
      | string = {},
    handlerOrId?: OrderListenerHandler | string,
    orderId: string | null = null,
  ) {
    const options = resolveOptions(
      optionsOrHandlerOrId,
      handlerOrId,
      orderId,
    );
    const now = new Date().toISOString();
    const connectedAt = normalizeTimestamp(options.connectedAt) ?? now;
    const active = options.active ?? true;

    this.id = nonEmptyOr(options.id ?? options.listenerId, nextListenerId());
    this.listenerId = this.id;
    this.orderId = normalizeOrderId(options.orderId);
    this.handler =
      options.handler ??
      options.callback ??
      options.onEvent ??
      (() => undefined);
    this.active = active;
    this.closed = !active;
    this.status = active ? 'active' : 'closed';
    this.connectedAt = connectedAt;
    this.createdAt = connectedAt;
    this.lastEventId = null;
    this.lastVersion = null;
    this.lastEventVersion = null;
    this.metadata = options.metadata ? { ...options.metadata } : {};
    this.onClose = options.onClose ?? null;
  }

  static from(value: unknown): OrderListener {
    if (value instanceof OrderListener) {
      return value;
    }
    if (!isRecord(value)) {
      throw new TypeError('OrderListener requiere un objeto de configuración.');
    }

    const handler = firstFunction(
      value.handler,
      value.callback,
      value.onEvent,
      value.send,
    );

    return new OrderListener({
      id: typeof value.id === 'string' ? value.id : undefined,
      listenerId:
        typeof value.listenerId === 'string' ? value.listenerId : undefined,
      orderId:
        typeof value.orderId === 'string' || value.orderId === null
          ? value.orderId
          : undefined,
      active: typeof value.active === 'boolean' ? value.active : undefined,
      connectedAt:
        typeof value.connectedAt === 'string' ||
        value.connectedAt instanceof Date
          ? value.connectedAt
          : undefined,
      handler: handler as OrderListenerHandler | undefined,
      metadata: isRecord(value.metadata) ? value.metadata : undefined,
    });
  }

  static is(value: unknown): value is OrderListener {
    return isOrderListener(value);
  }

  isActive(): boolean {
    return this.active && !this.closed;
  }

  isClosed(): boolean {
    return this.closed || !this.active;
  }

  accepts(orderId: string): boolean {
    return this.orderId === null || this.orderId === orderId;
  }

  matches(orderId: string): boolean {
    return this.accepts(orderId);
  }

  isForOrder(orderId: string): boolean {
    return this.orderId === orderId;
  }

  setHandler(handler: OrderListenerHandler): void {
    if (typeof handler !== 'function') {
      throw new TypeError('El manejador del listener debe ser una función.');
    }
    this.handler = handler;
  }

  /**
   * Entrega un snapshot si la suscripción sigue activa y el pedido pasa el
   * filtro. Devuelve false cuando el evento se descarta sin invocar el
   * manejador; los errores del consumidor se propagan al emisor.
   */
  async send(payload: OrderListenerPayload): Promise<boolean> {
    if (!this.isActive()) {
      return false;
    }

    const snapshot =
      payload instanceof OrderSnapshot
        ? payload
        : new OrderSnapshot(payload);

    if (!this.accepts(snapshot.orderId)) {
      return false;
    }

    await this.handler(snapshot);
    this.lastEventId = snapshot.eventId;
    this.lastVersion = snapshot.version;
    this.lastEventVersion = snapshot.version;
    return true;
  }

  async deliver(payload: OrderListenerPayload): Promise<boolean> {
    return this.send(payload);
  }

  async notify(payload: OrderListenerPayload): Promise<boolean> {
    return this.send(payload);
  }

  async emit(payload: OrderListenerPayload): Promise<boolean> {
    return this.send(payload);
  }

  async handle(payload: OrderListenerPayload): Promise<boolean> {
    return this.send(payload);
  }

  activate(): void {
    this.active = true;
    this.closed = false;
    this.status = 'active';
  }

  close(): void {
    if (this.closed) {
      return;
    }

    this.active = false;
    this.closed = true;
    this.status = 'closed';
    this.onClose?.(this);
  }

  unsubscribe(): void {
    this.close();
  }

  deactivate(): void {
    this.close();
  }

  snapshot(): OrderListenerSnapshot {
    return {
      id: this.id,
      orderId: this.orderId,
      active: this.isActive(),
      status: this.status,
      connectedAt: this.connectedAt,
      lastEventId: this.lastEventId,
      lastVersion: this.lastVersion,
    };
  }

  toJSON(): OrderListenerSnapshot {
    return this.snapshot();
  }
}

export function createOrderListener(
  options?: OrderListenerOptions,
  handler?: OrderListenerHandler,
): OrderListener;
export function createOrderListener(
  handler: OrderListenerHandler,
  listenerId?: string,
  orderId?: string | null,
): OrderListener;
export function createOrderListener(
  listenerId: string,
  handler: OrderListenerHandler,
  orderId?: string | null,
): OrderListener;
export function createOrderListener(
  optionsOrHandlerOrId:
    | OrderListenerOptions
    | OrderListenerHandler
    | string = {},
  handlerOrId?: OrderListenerHandler | string,
  orderId: string | null = null,
): OrderListener {
  if (typeof optionsOrHandlerOrId === 'string') {
    if (typeof handlerOrId !== 'function') {
      throw new TypeError('OrderListener requiere un manejador de eventos.');
    }
    return new OrderListener(optionsOrHandlerOrId, handlerOrId, orderId);
  }

  if (typeof optionsOrHandlerOrId === 'function') {
    return new OrderListener(
      optionsOrHandlerOrId,
      typeof handlerOrId === 'string' ? handlerOrId : undefined,
      orderId,
    );
  }

  return new OrderListener(
    optionsOrHandlerOrId,
    typeof handlerOrId === 'function' ? handlerOrId : undefined,
  );
}

export function isOrderListener(value: unknown): value is OrderListener {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.listenerId === 'string' &&
    typeof value.active === 'boolean' &&
    typeof value.send === 'function' &&
    typeof value.close === 'function'
  );
}

function resolveOptions(
  optionsOrHandlerOrId: OrderListenerOptions | OrderListenerHandler | string,
  handlerOrId: OrderListenerHandler | string | undefined,
  orderId: string | null,
): OrderListenerOptions {
  if (typeof optionsOrHandlerOrId === 'string') {
    return {
      id: optionsOrHandlerOrId,
      orderId,
      handler:
        typeof handlerOrId === 'function' ? handlerOrId : undefined,
    };
  }

  if (typeof optionsOrHandlerOrId === 'function') {
    return {
      id: typeof handlerOrId === 'string' ? handlerOrId : undefined,
      orderId,
      handler: optionsOrHandlerOrId,
    };
  }

  return {
    ...optionsOrHandlerOrId,
    handler:
      optionsOrHandlerOrId.handler ??
      optionsOrHandlerOrId.callback ??
      optionsOrHandlerOrId.onEvent ??
      (typeof handlerOrId === 'function' ? handlerOrId : undefined),
  };
}

function firstFunction(...values: unknown[]): unknown {
  return values.find((value) => typeof value === 'function');
}

function nextListenerId(): string {
  listenerSequence += 1;
  return `order-listener-${Date.now().toString(36)}-${listenerSequence}`;
}

function normalizeOrderId(value: string | null | undefined): string | null {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : null;
}

function normalizeTimestamp(
  value: string | Date | undefined,
): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  return typeof value === 'string' && value.trim().length > 0
    ? value
    : null;
}

function nonEmptyOr(value: string | undefined, fallback: string): string {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// === ARCHIVO: api/src/domain/ports/kafka-lifecycle.port.ts ===
/**
 * Puerto de salida para gobernar el ciclo de vida de Kafka.
 *
 * La aplicación sólo necesita iniciar los recursos, consultar si siguen
 * activos y detenerlos. Los detalles de conexión, productores, consumidores y
 * reintentos permanecen en el adaptador de infraestructura.
 */
export const KAFKA_LIFECYCLE_PORT = Symbol('KAFKA_LIFECYCLE_PORT');
export const KAFKA_LIFECYCLE = KAFKA_LIFECYCLE_PORT;

export type KafkaLifecycleStatus =
  | 'unknown'
  | 'starting'
  | 'running'
  | 'degraded'
  | 'stopped';

export interface KafkaLifecycleSnapshot {
  status: KafkaLifecycleStatus;
  running: boolean;
  available: boolean;
}

export interface KafkaLifecyclePort {
  /** Inicia y deja disponibles los recursos Kafka requeridos por el proceso. */
  start(): Promise<void>;

  /** Detiene los recursos de forma idempotente y libera sus conexiones. */
  stop(): Promise<void>;

  /** Indica si el ciclo de vida se encuentra activo. */
  isRunning(): boolean;

  /** Alias opcionales que un adaptador puede exponer para observabilidad. */
  isAvailable?(): boolean;
  isConnected?(): boolean;
  isReady?(): boolean;
  getStatus?(): KafkaLifecycleStatus;
}

/**
 * Lectura tolerante del estado para health checks y composition roots.
 * Se prefiere la semántica específica de disponibilidad cuando existe y se
 * usa isRunning como contrato mínimo común.
 */
export function isKafkaLifecycleAvailable(
  lifecycle: KafkaLifecyclePort,
): boolean {
  if (typeof lifecycle.isAvailable === 'function') {
    return lifecycle.isAvailable();
  }
  if (typeof lifecycle.isConnected === 'function') {
    return lifecycle.isConnected();
  }
  if (typeof lifecycle.isReady === 'function') {
    return lifecycle.isReady();
  }
  return lifecycle.isRunning();
}

export function isKafkaLifecycleRunning(
  lifecycle: KafkaLifecyclePort,
): boolean {
  return lifecycle.isRunning();
}

export function getKafkaLifecycleSnapshot(
  lifecycle: KafkaLifecyclePort,
): KafkaLifecycleSnapshot {
  const running = isKafkaLifecycleRunning(lifecycle);
  const available = isKafkaLifecycleAvailable(lifecycle);
  const explicitStatus =
    typeof lifecycle.getStatus === 'function'
      ? lifecycle.getStatus()
      : null;

  return {
    status:
      explicitStatus ??
      (available ? 'running' : running ? 'degraded' : 'stopped'),
    running,
    available,
  };
}

export function isKafkaLifecyclePort(
  value: unknown,
): value is KafkaLifecyclePort {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<KafkaLifecyclePort>;
  return (
    typeof candidate.start === 'function' &&
    typeof candidate.stop === 'function' &&
    typeof candidate.isRunning === 'function'
  );
}

// === ARCHIVO: api/src/domain/ports/http-listener.port.ts ===
/**
 * Puerto de entrada para controlar el servidor HTTP del proceso.
 *
 * El caso de uso de arranque decide cuándo abrir y cerrar el listener; la
 * implementación concreta puede usar NestJS, Express u otro servidor sin que
 * el dominio conozca esos detalles.
 */
export const HTTP_LISTENER_PORT = Symbol('HTTP_LISTENER_PORT');
export const HTTP_LISTENER = HTTP_LISTENER_PORT;

export interface HttpListenerEndpoint {
  host: string;
  port: number;
  baseUrl: string;
}

export interface HttpListenerStartOptions {
  host?: string;
  port?: number;
}

export interface HttpListenerPort {
  /**
   * Abre el servidor. Los argumentos permiten que el composition root fije el
   * endpoint local; una implementación también puede ignorarlos si ya fue
   * configurada por constructor.
   */
  start(port?: number, host?: string): Promise<void>;

  /** Cierra el servidor de forma idempotente. */
  stop(): Promise<void>;

  /** Informa si el socket HTTP está aceptando conexiones. */
  isListening(): boolean;

  /** Datos opcionales del endpoint efectivo para health y logging. */
  getEndpoint?(): HttpListenerEndpoint | null;
  getAddress?(): string | null;
}

export function isHttpListenerActive(listener: HttpListenerPort): boolean {
  return listener.isListening();
}

export function getHttpListenerEndpoint(
  listener: HttpListenerPort,
): HttpListenerEndpoint | null {
  if (typeof listener.getEndpoint === 'function') {
    return listener.getEndpoint();
  }

  if (typeof listener.getAddress === 'function') {
    const address = listener.getAddress();
    if (address !== null) {
      return {
        host: '0.0.0.0',
        port: 0,
        baseUrl: address,
      };
    }
  }

  return null;
}

export function isHttpListenerPort(
  value: unknown,
): value is HttpListenerPort {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Partial<HttpListenerPort>;
  return (
    typeof candidate.start === 'function' &&
    typeof candidate.stop === 'function' &&
    typeof candidate.isListening === 'function'
  );
}

// === ARCHIVO: api/src/domain/ports/order-event-transport.port.ts ===
import { OrderEvent } from '../models/order-event.model';

/**
 * Puerto de salida para transportar eventos de pedidos al sistema de
 * mensajería.
 *
 * La capa de aplicación depende únicamente de este contrato: no conoce
 * KafkaJS, brokers, topics ni detalles de serialización. La promesa debe
 * resolverse solo cuando el transporte confirma la publicación; cualquier
 * nack, timeout o indisponibilidad debe rechazar la operación para que el
 * caso de uso no reporte un éxito que el broker no confirmó.
 */
export interface OrderEventTransportPort {
  /**
   * Publica el evento canónico y espera la confirmación del transporte.
   *
   * @param event evento de dominio ya validado y listo para serializar.
   * @throws un error de publicación cuando el evento no pudo confirmarse.
   */
  publish(event: OrderEvent): Promise<void>;
}

/**
 * Token de inyección para enlazar el puerto con su adaptador de
 * infraestructura sin acoplar el dominio a un contenedor concreto.
 */
export const ORDER_EVENT_TRANSPORT_PORT = Symbol(
  'ORDER_EVENT_TRANSPORT_PORT',
);

/** Alias corto para la configuración del composition root. */
export const ORDER_EVENT_TRANSPORT = ORDER_EVENT_TRANSPORT_PORT;

/**
 * Valor homónimo del contrato: permite usar el nombre del puerto como token
 * en módulos de inyección sin convertir el dominio en una dependencia de
 * NestJS. En el código de aplicación debe seguir usándose como tipo.
 */
export const OrderEventTransportPort = ORDER_EVENT_TRANSPORT_PORT;

// === ARCHIVO: api/src/domain/ports/order-event-handler.port.ts ===
import { OrderEvent } from '../models/order-event.model';

/**
 * Puerto de entrada para entregar los eventos consumidos a la lógica de
 * aplicación.
 *
 * El adaptador de mensajería invoca este contrato después de decodificar y
 * validar el mensaje. El consumidor considera procesado el evento únicamente
 * cuando la operación termina sin lanzar un error; por eso la confirmación
 * del offset depende de esta frontera y no del bucle de Kafka.
 */
export interface OrderEventHandlerPort {
  /**
   * Aplica un evento al estado visible para los clientes.
   *
   * La implementación decide si el evento actualiza el feed, se descarta por
   * duplicado o pertenece a una versión anterior. Puede resolver de forma
   * síncrona o asíncrona, pero debe propagar cualquier fallo para evitar que
   * el adaptador confirme un offset que todavía no fue procesado.
   */
  handle(event: OrderEvent): void | Promise<void>;
}

/**
 * Token de inyección para registrar el manejador de eventos consumidos sin
 * introducir decoradores ni tipos del framework en el dominio.
 */
export const ORDER_EVENT_HANDLER_PORT = Symbol('ORDER_EVENT_HANDLER_PORT');

/** Alias corto para la configuración del composition root. */
export const ORDER_EVENT_HANDLER = ORDER_EVENT_HANDLER_PORT;

/**
 * Valor homónimo del contrato para enlazar el puerto en el composition root.
 * Las implementaciones deben declarar el método handle y conservar la
 * semántica de confirmación descrita por el puerto.
 */
export const OrderEventHandlerPort = ORDER_EVENT_HANDLER_PORT;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-topic.config.ts ===
import type { KafkaRuntimeConfig } from '../../domain/models/kafka-runtime-config.model';

/**
 * Valores locales conservadores: permiten levantar un único broker sin exigir
 * configuración adicional. En ambientes administrados pueden aumentarse
 * mediante variables de entorno o overrides explícitos.
 */
export const DEFAULT_KAFKA_TOPIC_PARTITIONS = 1;
export const DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR = 1;
export const DEFAULT_KAFKA_ORDER_EVENTS_TOPIC = 'orders.events';

export const KAFKA_TOPIC_PARTITIONS_ENV_VARS = [
  'KAFKA_ORDER_EVENTS_PARTITIONS',
  'KAFKA_TOPIC_PARTITIONS',
] as const;

export const KAFKA_TOPIC_REPLICATION_FACTOR_ENV_VARS = [
  'KAFKA_ORDER_EVENTS_REPLICATION_FACTOR',
  'KAFKA_TOPIC_REPLICATION_FACTOR',
] as const;

/**
 * Contrato estructural compatible con la entrada de aprovisionamiento de
 * KafkaJS, sin acoplar la configuración a los tipos del cliente.
 */
export interface KafkaTopicConfig {
  topic: string;
  numPartitions: number;
  replicationFactor: number;
}

export interface KafkaTopicConfigOverrides {
  topic?: string;
  numPartitions?: number;
  replicationFactor?: number;
}

export type KafkaTopicRuntimeSource = Pick<KafkaRuntimeConfig, 'topic'>;

/**
 * Deriva la definición del topic desde la configuración ya normalizada de
 * Kafka. La función es pura: no abre conexiones ni consulta process.env.
 */
export function deriveKafkaTopicConfig(
  runtimeConfig: KafkaTopicRuntimeSource,
  overrides: KafkaTopicConfigOverrides = {},
): KafkaTopicConfig {
  const runtimeTopic = normalizeRuntimeTopic(runtimeConfig?.topic);
  const topic = resolveTopic(overrides.topic, runtimeTopic);

  return {
    topic,
    numPartitions: positiveIntegerOr(
      overrides.numPartitions,
      DEFAULT_KAFKA_TOPIC_PARTITIONS,
      'numPartitions',
    ),
    replicationFactor: positiveIntegerOr(
      overrides.replicationFactor,
      DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR,
      'replicationFactor',
    ),
  };
}

/**
 * Variante pensada para el composition root. Los valores ausentes o inválidos
 * del entorno conservan los defaults locales para no impedir el arranque.
 */
export function deriveKafkaTopicConfigFromEnvironment(
  runtimeConfig: KafkaTopicRuntimeSource,
  environment: Readonly<Record<string, string | undefined>> = process.env,
): KafkaTopicConfig {
  return deriveKafkaTopicConfig(runtimeConfig, {
    topic: environment.KAFKA_ORDER_EVENTS_TOPIC,
    numPartitions: readFirstPositiveInteger(
      environment,
      KAFKA_TOPIC_PARTITIONS_ENV_VARS,
    ),
    replicationFactor: readFirstPositiveInteger(
      environment,
      KAFKA_TOPIC_REPLICATION_FACTOR_ENV_VARS,
    ),
  });
}

/**
 * Entrega la colección que espera una operación de aprovisionamiento. El
 * sistema trabaja con un único topic de eventos, pero esta forma deja explícita
 * la frontera entre la definición y el administrador de Kafka.
 */
export function deriveKafkaTopicConfigs(
  runtimeConfig: KafkaTopicRuntimeSource,
  overrides: KafkaTopicConfigOverrides = {},
): KafkaTopicConfig[] {
  return [deriveKafkaTopicConfig(runtimeConfig, overrides)];
}

export function isKafkaTopicConfig(value: unknown): value is KafkaTopicConfig {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.topic === 'string' &&
    candidate.topic.trim().length > 0 &&
    isPositiveInteger(candidate.numPartitions) &&
    isPositiveInteger(candidate.replicationFactor)
  );
}

export function toKafkaTopicProvisioningConfig(
  config: KafkaTopicConfig,
): KafkaTopicConfig {
  return {
    topic: normalizeRuntimeTopic(config.topic),
    numPartitions: positiveIntegerOr(
      config.numPartitions,
      DEFAULT_KAFKA_TOPIC_PARTITIONS,
      'numPartitions',
    ),
    replicationFactor: positiveIntegerOr(
      config.replicationFactor,
      DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR,
      'replicationFactor',
    ),
  };
}

export const createKafkaTopicConfig = deriveKafkaTopicConfig;
export const buildKafkaTopicConfig = deriveKafkaTopicConfig;

function normalizeRuntimeTopic(topic: string | undefined): string {
  return typeof topic === 'string' && topic.trim().length > 0
    ? topic.trim()
    : DEFAULT_KAFKA_ORDER_EVENTS_TOPIC;
}

function resolveTopic(
  override: string | undefined,
  runtimeTopic: string,
): string {
  if (override === undefined || override.trim() === '') {
    return runtimeTopic;
  }
  return override.trim();
}

function positiveIntegerOr(
  value: number | undefined,
  fallback: number,
  field: string,
): number {
  if (value === undefined) {
    return fallback;
  }
  if (!isPositiveInteger(value)) {
    throw new RangeError(`${field} debe ser un entero positivo.`);
  }
  return value;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function readFirstPositiveInteger(
  environment: Readonly<Record<string, string | undefined>>,
  names: readonly string[],
): number | undefined {
  for (const name of names) {
    const rawValue = environment[name];
    if (rawValue === undefined || rawValue.trim() === '') {
      continue;
    }

    const parsed = Number(rawValue);
    if (isPositiveInteger(parsed)) {
      return parsed;
    }
  }

  return undefined;
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-client-factory.ts ===
import { Kafka } from 'kafkajs';
import type { Admin, Consumer, KafkaConfig, Producer } from 'kafkajs';
import { KafkaRuntimeConfig } from '../../domain/models/kafka-runtime-config.model';

/**
 * Construye los clientes de KafkaJS a partir de la configuración del dominio.
 *
 * La factoría no abre conexiones ni administra sesiones: esa responsabilidad
 * pertenece a KafkaConnectionManager. Su única tarea es traducir
 * KafkaRuntimeConfig a la configuración de KafkaJS y entregar productores,
 * consumidores y administradores nuevos.
 */
export class KafkaClientFactory {
  private readonly configuredRuntime: KafkaRuntimeConfig | null;
  private readonly kafkaByConfig = new Map<string, Kafka>();
  private environmentRuntime: KafkaRuntimeConfig | null = null;

  constructor(runtimeConfig?: KafkaRuntimeConfig) {
    this.configuredRuntime = runtimeConfig ?? null;
  }

  createProducer(runtimeConfig?: KafkaRuntimeConfig): Producer {
    const runtime = this.resolveRuntimeConfig(runtimeConfig);

    return this.resolveKafka(runtime).producer({
      allowAutoTopicCreation: false,
      retry: { retries: runtime.retries },
    });
  }

  createConsumer(
    runtimeConfigOrGroupId?: KafkaRuntimeConfig | string,
    runtimeConfig?: KafkaRuntimeConfig,
  ): Consumer {
    const runtime = this.resolveRuntimeConfig(
      typeof runtimeConfigOrGroupId === 'string'
        ? runtimeConfig
        : runtimeConfigOrGroupId,
    );
    const requestedGroupId =
      typeof runtimeConfigOrGroupId === 'string'
        ? runtimeConfigOrGroupId.trim()
        : '';
    const groupId =
      requestedGroupId.length > 0 ? requestedGroupId : runtime.groupId;

    return this.resolveKafka(runtime).consumer({
      groupId,
      retry: { retries: runtime.retries },
    });
  }

  createAdmin(runtimeConfig?: KafkaRuntimeConfig): Admin {
    return this.resolveKafka(this.resolveRuntimeConfig(runtimeConfig)).admin();
  }

  producer(runtimeConfig?: KafkaRuntimeConfig): Producer {
    return this.createProducer(runtimeConfig);
  }

  consumer(
    runtimeConfigOrGroupId?: KafkaRuntimeConfig | string,
    runtimeConfig?: KafkaRuntimeConfig,
  ): Consumer {
    return this.createConsumer(runtimeConfigOrGroupId, runtimeConfig);
  }

  getProducer(runtimeConfig?: KafkaRuntimeConfig): Producer {
    return this.createProducer(runtimeConfig);
  }

  getConsumer(
    runtimeConfigOrGroupId?: KafkaRuntimeConfig | string,
    runtimeConfig?: KafkaRuntimeConfig,
  ): Consumer {
    return this.createConsumer(runtimeConfigOrGroupId, runtimeConfig);
  }

  admin(runtimeConfig?: KafkaRuntimeConfig): Admin {
    return this.createAdmin(runtimeConfig);
  }

  getAdmin(runtimeConfig?: KafkaRuntimeConfig): Admin {
    return this.createAdmin(runtimeConfig);
  }

  getRuntimeConfig(runtimeConfig?: KafkaRuntimeConfig): KafkaRuntimeConfig {
    return this.resolveRuntimeConfig(runtimeConfig);
  }

  buildKafkaConfig(runtimeConfig?: KafkaRuntimeConfig): KafkaConfig {
    const runtime = this.resolveRuntimeConfig(runtimeConfig);
    const kafkaConfig: KafkaConfig = {
      clientId: runtime.clientId,
      brokers: [...runtime.brokers],
      connectionTimeout: runtime.connectionTimeoutMs,
      requestTimeout: runtime.requestTimeoutMs,
      retry: {
        retries: runtime.retries,
        initialRetryTime: runtime.initialRetryTime,
      },
      ssl: runtime.ssl,
    };

    if (runtime.sasl) {
      kafkaConfig.sasl = {
        mechanism: runtime.sasl.mechanism,
        username: runtime.sasl.username,
        password: runtime.sasl.password,
      };
    }

    return kafkaConfig;
  }

  private resolveRuntimeConfig(
    runtimeConfig?: KafkaRuntimeConfig,
  ): KafkaRuntimeConfig {
    if (runtimeConfig) {
      return runtimeConfig;
    }
    if (this.configuredRuntime) {
      return this.configuredRuntime;
    }
    if (!this.environmentRuntime) {
      this.environmentRuntime = KafkaRuntimeConfig.fromEnvironment();
    }
    return this.environmentRuntime;
  }

  private resolveKafka(runtimeConfig: KafkaRuntimeConfig): Kafka {
    const config = this.buildKafkaConfig(runtimeConfig);
    const cacheKey = JSON.stringify(config);
    const existing = this.kafkaByConfig.get(cacheKey);

    if (existing) {
      return existing;
    }

    const kafka = new Kafka(config);
    this.kafkaByConfig.set(cacheKey, kafka);
    return kafka;
  }
}

export default KafkaClientFactory;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-topic-provisioner.ts ===
import type { Admin } from 'kafkajs';
import {
  KafkaRuntimeConfig,
  isKafkaRuntimeConfig,
} from '../../domain/models/kafka-runtime-config.model';
import { KafkaConnectionManager } from './kafka-connection-manager';
import { KafkaClientFactory } from './kafka-client-factory';
import type { KafkaTopicConfig } from './kafka-topic.config';

export interface KafkaTopicConfigEntry {
  name: string;
  value: string;
}

export interface KafkaTopicDefinition {
  topic: string;
  numPartitions: number;
  replicationFactor: number;
  configEntries?: KafkaTopicConfigEntry[];
}

export interface KafkaTopicProvisionerOptions {
  waitForLeaders?: boolean;
  validateOnly?: boolean;
  timeoutMs?: number;
}

export type TopicConfigSource = KafkaTopicConfig | string | string[];

interface ResolvedProvisionerDependencies {
  runtimeConfig?: KafkaRuntimeConfig;
  topicConfig?: TopicConfigSource;
  clientFactory?: KafkaClientFactory;
  options: KafkaTopicProvisionerOptions;
}

/** Error de infraestructura que conserva la causa original de KafkaJS. */
export class KafkaTopicProvisioningError extends Error {
  readonly cause?: unknown;
  readonly topics: string[];

  constructor(message: string, cause?: unknown, topics: string[] = []) {
    super(message);
    this.name = 'KafkaTopicProvisioningError';
    this.cause = cause;
    this.topics = topics;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Comprueba los topics requeridos y crea únicamente los que faltan.
 *
 * El administrador se conecta y desconecta dentro de cada operación; la clase
 * no participa en el ciclo de vida del productor/consumidor ni abre conexiones
 * al ser construida.
 */
export class KafkaTopicProvisioner {
  private readonly runtimeConfig: KafkaRuntimeConfig;
  private readonly topicConfig: TopicConfigSource | null;
  private readonly clientFactory: KafkaClientFactory;
  private readonly options: Required<KafkaTopicProvisionerOptions>;
  private provisioning: Promise<boolean> | null = null;

  constructor();
  constructor(
    runtimeConfig: KafkaRuntimeConfig,
    topicConfig?: KafkaTopicConfig,
    clientFactory?: KafkaClientFactory,
  );
  constructor(
    connectionManager: KafkaConnectionManager,
    topicConfig?: KafkaTopicConfig,
    clientFactory?: KafkaClientFactory,
  );
  constructor(
    clientFactory: KafkaClientFactory,
    runtimeConfig?: KafkaRuntimeConfig,
    topicConfig?: KafkaTopicConfig,
  );
  constructor(
    topicConfig: KafkaTopicConfig,
    runtimeConfig?: KafkaRuntimeConfig,
  );
  constructor(...dependencies: unknown[]);
  constructor(...dependencies: unknown[]) {
    const resolved = resolveProvisionerDependencies(dependencies);

    this.clientFactory =
      resolved.clientFactory ?? new KafkaClientFactory(resolved.runtimeConfig);
    this.runtimeConfig =
      resolved.runtimeConfig ?? this.clientFactory.getRuntimeConfig();
    this.topicConfig = resolved.topicConfig ?? null;
    this.options = {
      waitForLeaders: resolved.options.waitForLeaders ?? true,
      validateOnly: resolved.options.validateOnly ?? false,
      timeoutMs: resolved.options.timeoutMs ?? 30_000,
    };
  }

  /** Devuelve true cuando todos los topics requeridos existen al finalizar. */
  async ensureTopics(): Promise<boolean> {
    if (this.provisioning) {
      return this.provisioning;
    }

    const operation = this.provisionMissingTopics();
    this.provisioning = operation;

    try {
      return await operation;
    } finally {
      if (this.provisioning === operation) {
        this.provisioning = null;
      }
    }
  }

  async provision(): Promise<boolean> {
    return this.ensureTopics();
  }

  async provisionTopics(): Promise<boolean> {
    return this.ensureTopics();
  }

  async ensureRequiredTopics(): Promise<boolean> {
    return this.ensureTopics();
  }

  async ensureTopic(
    topic: string,
    overrides: Partial<Omit<KafkaTopicDefinition, 'topic'>> = {},
  ): Promise<boolean> {
    const definitions = this.resolveTopicDefinitions();
    const definition =
      definitions.find((candidate) => candidate.topic === topic) ??
      createTopicDefinition(topic, overrides);

    return this.withAdmin(async (admin) => {
      const existing = new Set(await admin.listTopics());
      if (existing.has(definition.topic)) {
        return true;
      }
      if (this.options.validateOnly) {
        return false;
      }

      await admin.createTopics({
        topics: [definition],
        waitForLeaders: this.options.waitForLeaders,
        timeout: this.options.timeoutMs,
      });

      return (await admin.listTopics()).includes(definition.topic);
    });
  }

  /** Solo comprueba; no crea topics. */
  async verifyTopics(): Promise<boolean> {
    const missing = await this.getMissingTopics();
    return missing.length === 0;
  }

  async hasRequiredTopics(): Promise<boolean> {
    return this.verifyTopics();
  }

  async getMissingTopics(): Promise<string[]> {
    const definitions = this.resolveTopicDefinitions();

    return this.withAdmin(async (admin) => {
      const existing = new Set(await admin.listTopics());
      return definitions
        .filter((definition) => !existing.has(definition.topic))
        .map((definition) => definition.topic);
    });
  }

  describeTopics(): KafkaTopicDefinition[] {
    return this.resolveTopicDefinitions().map((definition) => ({
      ...definition,
      configEntries: definition.configEntries?.map((entry) => ({ ...entry })),
    }));
  }

  private async provisionMissingTopics(): Promise<boolean> {
    const definitions = this.resolveTopicDefinitions();

    if (definitions.length === 0) {
      return true;
    }

    return this.withAdmin(async (admin) => {
      const existing = new Set(await admin.listTopics());
      const missing = definitions.filter(
        (definition) => !existing.has(definition.topic),
      );

      if (missing.length === 0) {
        return true;
      }
      if (this.options.validateOnly) {
        return false;
      }

      await admin.createTopics({
        topics: missing.map((definition) => ({ ...definition })),
        waitForLeaders: this.options.waitForLeaders,
        timeout: this.options.timeoutMs,
      });

      const topicsAfterCreation = new Set(await admin.listTopics());
      const stillMissing = definitions.filter(
        (definition) => !topicsAfterCreation.has(definition.topic),
      );

      if (stillMissing.length > 0) {
        throw new KafkaTopicProvisioningError(
          `Kafka no confirmó la creación de los topics: ${stillMissing
            .map((definition) => definition.topic)
            .join(', ')}`,
          undefined,
          stillMissing.map((definition) => definition.topic),
        );
      }

      return true;
    });
  }

  private async withAdmin<T>(
    operation: (admin: Admin) => Promise<T>,
  ): Promise<T> {
    const admin = this.clientFactory.createAdmin(this.runtimeConfig);
    let connected = false;

    try {
      await admin.connect();
      connected = true;
      return await operation(admin);
    } catch (error) {
      if (error instanceof KafkaTopicProvisioningError) {
        throw error;
      }

      throw new KafkaTopicProvisioningError(
        `No se pudieron comprobar o aprovisionar los topics de Kafka: ${errorMessage(
          error,
        )}`,
        error,
        this.resolveTopicDefinitions().map((definition) => definition.topic),
      );
    } finally {
      if (connected) {
        try {
          await admin.disconnect();
        } catch {
          // La operación principal ya terminó; un fallo al cerrar no debe ocultarla.
        }
      }
    }
  }

  private resolveTopicDefinitions(): KafkaTopicDefinition[] {
    const definitions = normalizeTopicDefinitions(
      this.topicConfig,
      this.runtimeConfig,
    );
    return definitions;
  }
}

function resolveProvisionerDependencies(
  dependencies: unknown[],
): ResolvedProvisionerDependencies {
  const resolved: ResolvedProvisionerDependencies = { options: {} };

  for (const dependency of dependencies) {
    if (dependency === undefined || dependency === null) {
      continue;
    }

    if (dependency instanceof KafkaClientFactory) {
      resolved.clientFactory = dependency;
      continue;
    }

    if (dependency instanceof KafkaConnectionManager) {
      resolved.clientFactory = resolved.clientFactory ?? undefined;
      continue;
    }

    if (isKafkaRuntimeConfig(dependency)) {
      resolved.runtimeConfig = dependency as KafkaRuntimeConfig;
      continue;
    }

    if (typeof dependency === 'string' || Array.isArray(dependency)) {
      resolved.topicConfig = dependency as string | string[];
      continue;
    }

    if (isRecord(dependency)) {
      if (
        typeof dependency.topic === 'string' ||
        typeof dependency.numPartitions === 'number' ||
        typeof dependency.replicationFactor === 'number'
      ) {
        resolved.topicConfig = dependency as unknown as KafkaTopicConfig;
      } else if (
        'waitForLeaders' in dependency ||
        'validateOnly' in dependency ||
        'timeoutMs' in dependency
      ) {
        resolved.options = dependency as KafkaTopicProvisionerOptions;
      }
    }
  }

  return resolved;
}

function normalizeTopicDefinitions(
  source: TopicConfigSource | null,
  runtimeConfig: KafkaRuntimeConfig,
): KafkaTopicDefinition[] {
  const definitions = new Map<string, KafkaTopicDefinition>();

  const addDefinition = (
    topic: string,
    overrides: Record<string, unknown> | Partial<KafkaTopicDefinition> = {},
  ): void => {
    const trimmed = topic.trim();
    if (trimmed.length === 0 || definitions.has(trimmed)) {
      return;
    }
    definitions.set(trimmed, createTopicDefinition(trimmed, overrides));
  };

  const collect = (value: unknown, visited = new Set<unknown>()): void => {
    if (value === undefined || value === null) {
      return;
    }

    if (typeof value === 'string') {
      addDefinition(value);
      return;
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        collect(item, visited);
      }
      return;
    }

    if (!isRecord(value) || visited.has(value)) {
      return;
    }
    visited.add(value);

    if (typeof value.topic === 'string') {
      addDefinition(value.topic, value);
    } else if (typeof value.name === 'string') {
      addDefinition(value.name, value);
    } else if (typeof value.topicName === 'string') {
      addDefinition(value.topicName, value);
    }

    if (typeof value.orderEventsTopic === 'string') {
      addDefinition(value.orderEventsTopic, value);
    }

    if (value.topic !== undefined && typeof value.topic !== 'string') {
      collect(value.topic, visited);
    }
    if (value.orderEvents !== undefined) {
      collect(value.orderEvents, visited);
    }
    if (value.topics !== undefined) {
      collect(value.topics, visited);
    }
    if (value.requiredTopics !== undefined) {
      collect(value.requiredTopics, visited);
    }
    if (value.definitions !== undefined) {
      collect(value.definitions, visited);
    }
  };

  collect(source);

  if (definitions.size === 0) {
    collect(runtimeConfig.topic);
  }

  return [...definitions.values()];
}

function createTopicDefinition(
  topic: string,
  source: Record<string, unknown> | Partial<KafkaTopicDefinition> = {},
): KafkaTopicDefinition {
  const record = source as Record<string, unknown>;
  const numPartitions = firstPositiveInteger(
    record.numPartitions,
    record.partitions,
    record.partitionCount,
  );
  const replicationFactor = firstPositiveInteger(
    record.replicationFactor,
    record.replicas,
  );
  const configEntries = normalizeConfigEntries(
    record.configEntries ?? record.configs,
  );

  return {
    topic: topic.trim(),
    numPartitions:
      numPartitions ??
      positiveIntegerFromEnvironment('KAFKA_TOPIC_PARTITIONS', 3),
    replicationFactor:
      replicationFactor ??
      positiveIntegerFromEnvironment('KAFKA_TOPIC_REPLICATION_FACTOR', 1),
    ...(configEntries.length > 0 ? { configEntries } : {}),
  };
}

function normalizeConfigEntries(value: unknown): KafkaTopicConfigEntry[] {
  if (Array.isArray(value)) {
    return value.flatMap((entry) => {
      if (!isRecord(entry)) {
        return [];
      }

      const name =
        typeof entry.name === 'string'
          ? entry.name
          : typeof entry.key === 'string'
            ? entry.key
            : null;
      const entryValue = entry.value;

      if (
        name === null ||
        (typeof entryValue !== 'string' && typeof entryValue !== 'number')
      ) {
        return [];
      }

      return [{ name, value: String(entryValue) }];
    });
  }

  if (isRecord(value)) {
    return Object.entries(value)
      .filter(
        ([, entryValue]) =>
          typeof entryValue === 'string' || typeof entryValue === 'number',
      )
      .map(([name, entryValue]) => ({ name, value: String(entryValue) }));
  }

  return [];
}

function firstPositiveInteger(...values: unknown[]): number | null {
  for (const value of values) {
    if (isPositiveInteger(value)) {
      return value;
    }
  }
  return null;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function positiveIntegerFromEnvironment(
  name: string,
  fallback: number,
): number {
  const rawValue = process.env[name];
  if (rawValue === undefined || rawValue.trim() === '') {
    return fallback;
  }

  const parsed = Number(rawValue);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export default KafkaTopicProvisioner;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-lifecycle.adapter.ts ===
import type { KafkaLifecyclePort } from '../../domain/ports/kafka-lifecycle.port';
import type { KafkaConnectionManager } from './kafka-connection-manager';
import type { KafkaOrderEventConsumer } from './kafka-order-event-consumer';
import type { KafkaTopicProvisioner } from './kafka-topic-provisioner';

/**
 * Contrato que cumple estructuralmente este adaptador.
 *
 * Se mantiene como alias para dejar visible la relación con el puerto sin
 * acoplar la infraestructura a una implementación concreta del contrato.
 */
export type KafkaLifecyclePortContract = KafkaLifecyclePort;

export interface KafkaLifecycleLogger {
  log?(message: string): void;
  warn?(message: string): void;
  error?(message: string, trace?: string): void;
}

export interface KafkaLifecycleAdapterDependencies {
  connectionManager?: KafkaConnectionManager;
  kafkaConnectionManager?: KafkaConnectionManager;
  manager?: KafkaConnectionManager;
  topicProvisioner?: KafkaTopicProvisioner | null;
  kafkaTopicProvisioner?: KafkaTopicProvisioner | null;
  provisioner?: KafkaTopicProvisioner | null;
  consumer?: KafkaOrderEventConsumer | null;
  orderEventConsumer?: KafkaOrderEventConsumer | null;
  orderConsumer?: KafkaOrderEventConsumer | null;
  eventConsumer?: KafkaOrderEventConsumer | null;
  logger?: KafkaLifecycleLogger | null;
}

interface ResolvedDependencies {
  connectionManager: KafkaConnectionManager;
  topicProvisioner: KafkaTopicProvisioner | null;
  orderEventConsumer: KafkaOrderEventConsumer | null;
  logger: KafkaLifecycleLogger | null;
}

const TOPIC_PROVISION_METHODS = [
  'ensureTopic',
  'ensureConfiguredTopic',
  'ensureTopicExists',
  'provisionTopic',
  'provisionConfiguredTopic',
  'createTopicIfNotExists',
  'ensureTopics',
  'provisionTopics',
  'provision',
  'createTopicsIfNeeded',
  'createTopic',
  'createTopics',
  'initialize',
  'setup',
] as const;

/**
 * Adaptador de infraestructura que coordina el ciclo de vida de Kafka.
 *
 * El orden es deliberado: primero se abren las conexiones administradas,
 * después se garantiza el topic y finalmente se inicia el consumo. Si alguna
 * etapa falla, se revierten las etapas anteriores y se propaga el error para
 * que la capa de aplicación no anuncie disponibilidad prematuramente.
 */
export class KafkaLifecycleAdapter {
  private readonly connectionManager: KafkaConnectionManager;
  private readonly topicProvisioner: KafkaTopicProvisioner | null;
  private readonly orderEventConsumer: KafkaOrderEventConsumer | null;
  private readonly logger: KafkaLifecycleLogger | null;

  private started = false;
  private consumerStarted = false;
  private operationQueue: Promise<void> = Promise.resolve();

  constructor(dependencies: KafkaLifecycleAdapterDependencies);
  constructor(
    connectionManager: KafkaConnectionManager,
    topicProvisioner?: KafkaTopicProvisioner | null,
    orderEventConsumer?: KafkaOrderEventConsumer | null,
    logger?: KafkaLifecycleLogger | null,
  );
  constructor(
    connectionManager: KafkaConnectionManager,
    orderEventConsumer?: KafkaOrderEventConsumer | null,
    topicProvisioner?: KafkaTopicProvisioner | null,
    logger?: KafkaLifecycleLogger | null,
  );
  constructor(
    first:
      | KafkaLifecycleAdapterDependencies
      | KafkaConnectionManager,
    second?: KafkaTopicProvisioner | KafkaOrderEventConsumer | null,
    third?: KafkaTopicProvisioner | KafkaOrderEventConsumer | null,
    logger?: KafkaLifecycleLogger | null,
  ) {
    const dependencies = resolveDependencies(first, second, third, logger);

    if (!dependencies.connectionManager) {
      throw new TypeError(
        'KafkaLifecycleAdapter requiere un KafkaConnectionManager.',
      );
    }

    this.connectionManager = dependencies.connectionManager;
    this.topicProvisioner = dependencies.topicProvisioner;
    this.orderEventConsumer = dependencies.orderEventConsumer;
    this.logger = dependencies.logger;
  }

  /** Inicia Kafka de forma idempotente y serializada. */
  start(): Promise<void> {
    return this.enqueue(async () => {
      if (this.started) {
        return;
      }
      await this.open();
    });
  }

  /** Detiene primero el consumo y después libera las conexiones. */
  stop(): Promise<void> {
    return this.enqueue(async () => {
      if (!this.started && !this.consumerStarted) {
        if (!this.hasConnectedDependencies()) {
          return;
        }
      }
      await this.closeDependencies();
    });
  }

  connect(): Promise<void> {
    return this.start();
  }

  disconnect(): Promise<void> {
    return this.stop();
  }

  bootstrap(): Promise<void> {
    return this.start();
  }

  shutdown(): Promise<void> {
    return this.stop();
  }

  close(): Promise<void> {
    return this.stop();
  }

  isStarted(): boolean {
    return this.started;
  }

  isRunning(): boolean {
    return this.started;
  }

  isActive(): boolean {
    return this.started;
  }

  isConnected(): boolean {
    const reported = this.readManagerFlag('isConnected');
    return this.started || reported;
  }

  isKafkaConnected(): boolean {
    return this.isConnected();
  }

  isReady(): boolean {
    const reported = this.readManagerFlag('isReady');
    return this.started || reported;
  }

  getTopic(): string | undefined {
    return this.resolveTopic();
  }

  private enqueue(operation: () => Promise<void>): Promise<void> {
    const result = this.operationQueue.then(operation, operation);
    this.operationQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  private async open(): Promise<void> {
    const consumer = this.orderEventConsumer;

    if (!consumer) {
      throw new Error(
        'KafkaLifecycleAdapter requiere un consumidor de eventos de órdenes.',
      );
    }

    let consumerStartAttempted = false;

    try {
      await this.connectionManager.connect();
      await this.provisionTopics();

      consumerStartAttempted = true;
      await consumer.start();

      this.consumerStarted = true;
      this.started = true;
    } catch (error) {
      this.started = false;
      this.consumerStarted = false;

      if (consumerStartAttempted) {
        await this.stopConsumerQuietly();
      }

      await this.disconnectProvisionerQuietly();
      await this.disconnectManagerQuietly();
      this.reportError('Kafka lifecycle startup failed', error);
      throw error;
    }
  }

  private async closeDependencies(): Promise<void> {
    let firstFailure: { value: unknown } | null = null;

    if (this.orderEventConsumer) {
      try {
        await this.orderEventConsumer.stop();
      } catch (error) {
        firstFailure = { value: error };
        this.reportError('Kafka consumer shutdown failed', error);
      }
    }

    const provisionerFailure = await this.disconnectProvisioner();
    if (firstFailure === null && provisionerFailure.failed) {
      firstFailure = { value: provisionerFailure.error };
    }

    const managerFailure = await this.disconnectManager();
    if (firstFailure === null && managerFailure.failed) {
      firstFailure = { value: managerFailure.error };
    }

    this.consumerStarted = false;
    this.started = false;

    if (firstFailure !== null) {
      throw firstFailure.value;
    }
  }

  private async provisionTopics(): Promise<void> {
    if (!this.topicProvisioner) {
      return;
    }

    const provisioner = this.topicProvisioner as unknown;
    if (!isRecord(provisioner)) {
      return;
    }

    const methodName = TOPIC_PROVISION_METHODS.find(
      (candidate) => typeof provisioner[candidate] === 'function',
    );

    if (!methodName) {
      return;
    }

    const method = provisioner[methodName] as (
      ...args: unknown[]
    ) => unknown;
    const topic = this.resolveTopic();
    const args =
      method.length > 0 && topic !== undefined ? [topic] : [];

    await method.apply(this.topicProvisioner, args);
  }

  private resolveTopic(): string | undefined {
    const manager = this.connectionManager as unknown as {
      getRuntimeConfig?: () => { topic?: unknown };
    };

    if (typeof manager.getRuntimeConfig !== 'function') {
      return undefined;
    }

    try {
      const config = manager.getRuntimeConfig();
      const topic = config?.topic;
      return typeof topic === 'string' && topic.trim().length > 0
        ? topic
        : undefined;
    } catch {
      return undefined;
    }
  }

  private readManagerFlag(
    method: 'isConnected' | 'isReady' | 'isAvailable',
  ): boolean {
    const candidate = this.connectionManager as unknown as Record<
      string,
      unknown
    >;
    const reader = candidate[method];

    if (typeof reader !== 'function') {
      return false;
    }

    try {
      return (reader as () => unknown).call(this.connectionManager) === true;
    } catch {
      return false;
    }
  }

  private hasConnectedDependencies(): boolean {
    return (
      this.readManagerFlag('isConnected') ||
      this.readManagerFlag('isAvailable')
    );
  }

  private async stopConsumerQuietly(): Promise<void> {
    if (!this.orderEventConsumer) {
      return;
    }

    try {
      await this.orderEventConsumer.stop();
    } catch (error) {
      this.reportError(
        'Kafka consumer rollback failed; continuing shutdown',
        error,
      );
    }
  }

  private async disconnectProvisionerQuietly(): Promise<void> {
    await this.disconnectProvisioner();
  }

  private async disconnectManagerQuietly(): Promise<void> {
    await this.disconnectManager();
  }

  private async disconnectProvisioner(): Promise<{
    failed: boolean;
    error?: unknown;
  }> {
    if (!this.topicProvisioner) {
      return { failed: false };
    }

    const provisioner = this.topicProvisioner as unknown;
    if (!isRecord(provisioner)) {
      return { failed: false };
    }

    const methodName = ['disconnect', 'close', 'dispose'].find(
      (candidate) => typeof provisioner[candidate] === 'function',
    );

    if (!methodName) {
      return { failed: false };
    }

    try {
      const method = provisioner[methodName] as () => unknown;
      await method.call(this.topicProvisioner);
      return { failed: false };
    } catch (error) {
      this.reportError('Kafka topic provisioner shutdown failed', error);
      return { failed: true, error };
    }
  }

  private async disconnectManager(): Promise<{
    failed: boolean;
    error?: unknown;
  }> {
    try {
      await this.connectionManager.disconnect();
      return { failed: false };
    } catch (error) {
      this.reportError('Kafka connection manager shutdown failed', error);
      return { failed: true, error };
    }
  }

  private reportError(message: string, error: unknown): void {
    const detail = error instanceof Error ? error.message : String(error);
    const fullMessage = `${message}: ${detail}`;
    const trace = error instanceof Error ? error.stack : undefined;

    if (this.logger?.error) {
      this.logger.error(fullMessage, trace);
      return;
    }

    if (trace) {
      console.error(fullMessage, trace);
    } else {
      console.error(fullMessage);
    }
  }
}

function resolveDependencies(
  first: KafkaLifecycleAdapterDependencies | KafkaConnectionManager,
  second: KafkaTopicProvisioner | KafkaOrderEventConsumer | null | undefined,
  third: KafkaTopicProvisioner | KafkaOrderEventConsumer | null | undefined,
  logger: KafkaLifecycleLogger | null | undefined,
): ResolvedDependencies {
  if (isConnectionManager(first)) {
    let topicProvisioner: KafkaTopicProvisioner | null = null;
    let orderEventConsumer: KafkaOrderEventConsumer | null = null;

    for (const candidate of [second, third]) {
      if (candidate === null || candidate === undefined) {
        continue;
      }

      if (isTopicProvisioner(candidate)) {
        if (topicProvisioner === null) {
          topicProvisioner = candidate;
        } else if (orderEventConsumer === null) {
          orderEventConsumer = candidate as KafkaOrderEventConsumer;
        }
        continue;
      }

      if (isOrderEventConsumer(candidate)) {
        if (orderEventConsumer === null) {
          orderEventConsumer = candidate;
        } else if (topicProvisioner === null) {
          topicProvisioner = candidate as KafkaTopicProvisioner;
        }
        continue;
      }

      if (topicProvisioner === null) {
        topicProvisioner = candidate as KafkaTopicProvisioner;
      } else if (orderEventConsumer === null) {
        orderEventConsumer = candidate as KafkaOrderEventConsumer;
      }
    }

    return {
      connectionManager: first,
      topicProvisioner,
      orderEventConsumer,
      logger: logger ?? null,
    };
  }

  const dependencies = first;
  return {
    connectionManager: (dependencies.connectionManager ??
      dependencies.kafkaConnectionManager ??
      dependencies.manager) as KafkaConnectionManager,
    topicProvisioner:
      dependencies.topicProvisioner ??
      dependencies.kafkaTopicProvisioner ??
      dependencies.provisioner ??
      null,
    orderEventConsumer:
      dependencies.orderEventConsumer ??
      dependencies.consumer ??
      dependencies.orderConsumer ??
      dependencies.eventConsumer ??
      null,
    logger: dependencies.logger ?? logger ?? null,
  };
}

function isConnectionManager(
  value: unknown,
): value is KafkaConnectionManager {
  return (
    isRecord(value) &&
    typeof value.connect === 'function' &&
    typeof value.disconnect === 'function'
  );
}

function isOrderEventConsumer(
  value: unknown,
): value is KafkaOrderEventConsumer {
  if (!isRecord(value)) {
    return false;
  }

  if (constructorName(value) === 'KafkaOrderEventConsumer') {
    return true;
  }

  return (
    typeof value.start === 'function' &&
    typeof value.stop === 'function' &&
    !hasTopicProvisionMethod(value)
  );
}

function isTopicProvisioner(
  value: unknown,
): value is KafkaTopicProvisioner {
  if (!isRecord(value)) {
    return false;
  }

  return (
    constructorName(value) === 'KafkaTopicProvisioner' ||
    hasTopicProvisionMethod(value)
  );
}

function hasTopicProvisionMethod(value: Record<string, unknown>): boolean {
  return TOPIC_PROVISION_METHODS.some(
    (methodName) => typeof value[methodName] === 'function',
  );
}

function constructorName(value: Record<string, unknown>): string {
  const constructor = value.constructor;
  if (typeof constructor !== 'function') {
    return '';
  }
  return typeof constructor.name === 'string' ? constructor.name : '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export default KafkaLifecycleAdapter;

// === ARCHIVO: api/src/infrastructure/config/runtime-config.ts ===
import {
  KafkaRuntimeConfig,
  KafkaRuntimeConfigInput,
  KafkaSaslConfig,
  KafkaSaslMechanism,
  toSafeKafkaRuntimeConfig,
} from '../../domain/models/kafka-runtime-config.model';

/**
 * Configuración local de la API.
 *
 * Los valores por defecto permiten clonar el repositorio y arrancar sin un
 * archivo .env. Las variables inválidas se normalizan al valor local en lugar
 * de impedir el bootstrap; las credenciales siempre se leen del entorno.
 */
export const DEFAULT_API_HOST = '0.0.0.0';
export const DEFAULT_API_PORT = 3000;
export const DEFAULT_API_BASE_PATH = 'api';
export const DEFAULT_API_PREFIX = DEFAULT_API_BASE_PATH;
export const DEFAULT_HTTP_HOST = DEFAULT_API_HOST;
export const DEFAULT_HTTP_PORT = DEFAULT_API_PORT;
export const DEFAULT_GLOBAL_PREFIX = DEFAULT_API_BASE_PATH;
export const DEFAULT_CORS_ORIGIN = '*';
export const DEFAULT_SSE_HEARTBEAT_MS = 15_000;
export const DEFAULT_SSE_RETRY_MS = 3_000;
export const DEFAULT_NODE_ENV = 'development';

export interface ApiSseRuntimeConfig {
  heartbeatMs: number;
  retryMs: number;
}

export interface ApiRuntimeConfigInput {
  host?: string;
  port?: number;
  basePath?: string;
  globalPrefix?: string;
  prefix?: string;
  baseUrl?: string;
  apiUrl?: string;
  corsOrigin?: string | string[];
  corsOrigins?: string[];
  sseHeartbeatMs?: number;
  sseRetryMs?: number;
  sse?: Partial<ApiSseRuntimeConfig>;
}

export class ApiRuntimeConfig {
  host: string;
  port: number;
  basePath: string;
  globalPrefix: string;
  prefix: string;
  baseUrl: string;
  apiUrl: string;
  corsOrigin: string | string[];
  corsOrigins: string[];
  sseHeartbeatMs: number;
  sseRetryMs: number;
  sse: ApiSseRuntimeConfig;

  constructor(input: ApiRuntimeConfigInput = {}) {
    this.host = normalizeHost(input.host, DEFAULT_API_HOST);
    this.port = normalizePort(input.port, DEFAULT_API_PORT);

    const basePath = normalizeBasePath(
      input.basePath ?? input.globalPrefix ?? input.prefix,
      DEFAULT_API_BASE_PATH,
    );
    this.basePath = basePath;
    this.globalPrefix = basePath;
    this.prefix = basePath;

    this.baseUrl = normalizeBaseUrl(
      input.baseUrl,
      buildDefaultBaseUrl(this.host, this.port),
    );
    this.apiUrl = buildApiUrl(this.baseUrl, basePath, input.apiUrl);

    this.corsOrigins = normalizeCorsOrigins(
      input.corsOrigins ?? input.corsOrigin,
    );
    this.corsOrigin =
      this.corsOrigins.length === 1
        ? this.corsOrigins[0]
        : [...this.corsOrigins];

    const heartbeatMs = positiveIntegerOr(
      input.sseHeartbeatMs ?? input.sse?.heartbeatMs,
      DEFAULT_SSE_HEARTBEAT_MS,
    );
    const retryMs = positiveIntegerOr(
      input.sseRetryMs ?? input.sse?.retryMs,
      DEFAULT_SSE_RETRY_MS,
    );

    this.sseHeartbeatMs = heartbeatMs;
    this.sseRetryMs = retryMs;
    this.sse = { heartbeatMs, retryMs };
  }
}

export type HttpRuntimeConfig = ApiRuntimeConfig;
export type ApiServerRuntimeConfig = ApiRuntimeConfig;

export interface RuntimeConfigInput {
  nodeEnv?: string;
  environment?: string;
  host?: string;
  port?: number;
  api?: ApiRuntimeConfig | ApiRuntimeConfigInput;
  http?: ApiRuntimeConfig | ApiRuntimeConfigInput;
  server?: ApiRuntimeConfig | ApiRuntimeConfigInput;
  kafka?: KafkaRuntimeConfig | Partial<KafkaRuntimeConfigInput>;
}

/**
 * Vista única de configuración para el composition root.
 *
 * `api`, `http` y `server` apuntan al mismo objeto para que los adaptadores
 * puedan consumir la vista que resulte más natural sin mantener configuraciones
 * divergentes.
 */
export class RuntimeConfig {
  nodeEnv: string;
  environment: string;
  isProduction: boolean;
  host: string;
  port: number;
  api: ApiRuntimeConfig;
  http: ApiRuntimeConfig;
  server: ApiRuntimeConfig;
  apiConfig: ApiRuntimeConfig;
  httpConfig: ApiRuntimeConfig;
  kafka: KafkaRuntimeConfig;
  kafkaConfig: KafkaRuntimeConfig;

  constructor(input: RuntimeConfigInput = {}) {
    this.nodeEnv = nonEmptyOr(
      input.nodeEnv ?? input.environment,
      DEFAULT_NODE_ENV,
    );
    this.environment = this.nodeEnv;
    this.isProduction = this.nodeEnv.toLowerCase() === 'production';

    const apiInput =
      input.api ??
      input.http ??
      input.server ?? {
        host: input.host,
        port: input.port,
      };
    const api =
      apiInput instanceof ApiRuntimeConfig
        ? apiInput
        : new ApiRuntimeConfig(apiInput);

    this.api = api;
    this.http = api;
    this.server = api;
    this.apiConfig = api;
    this.httpConfig = api;
    this.host = api.host;
    this.port = api.port;

    this.kafka =
      input.kafka instanceof KafkaRuntimeConfig
        ? input.kafka
        : new KafkaRuntimeConfig(input.kafka ?? {});
    this.kafkaConfig = this.kafka;
  }
}

export const RUNTIME_CONFIG = Symbol.for('app.runtime.config');
export const RUNTIME_CONFIG_TOKEN = RUNTIME_CONFIG;

/** Provider opcional para registrar la configuración en el contenedor Nest. */
export const runtimeConfigProvider = {
  provide: RUNTIME_CONFIG,
  useFactory: (): RuntimeConfig => loadRuntimeConfig(),
};

export const RUNTIME_CONFIG_PROVIDER = runtimeConfigProvider;

/** Carga y normaliza únicamente la configuración HTTP de la API. */
export function loadApiRuntimeConfig(
  environment: NodeJS.ProcessEnv = process.env,
): ApiRuntimeConfig {
  return new ApiRuntimeConfig({
    host: firstEnvironmentValue(environment, [
      'API_HOST',
      'HOST',
      'SERVER_HOST',
    ]),
    port: parseOptionalPort(
      firstEnvironmentValue(environment, [
        'API_PORT',
        'PORT',
        'SERVER_PORT',
      ]),
    ),
    basePath: firstEnvironmentValue(environment, [
      'API_BASE_PATH',
      'API_PREFIX',
      'GLOBAL_PREFIX',
    ]),
    baseUrl: firstEnvironmentValue(environment, [
      'API_BASE_URL',
      'PUBLIC_BASE_URL',
      'BASE_URL',
    ]),
    apiUrl: firstEnvironmentValue(environment, [
      'API_PUBLIC_URL',
      'PUBLIC_API_URL',
    ]),
    corsOrigin: firstEnvironmentValue(environment, [
      'CORS_ORIGIN',
      'CORS_ORIGINS',
      'API_CORS_ORIGIN',
    ]),
    sseHeartbeatMs: parseOptionalPositiveInteger(
      firstEnvironmentValue(environment, [
        'API_SSE_HEARTBEAT_MS',
        'SSE_HEARTBEAT_MS',
      ]),
    ),
    sseRetryMs: parseOptionalPositiveInteger(
      firstEnvironmentValue(environment, [
        'API_SSE_RETRY_MS',
        'SSE_RETRY_MS',
      ]),
    ),
  });
}

export function loadHttpRuntimeConfig(
  environment: NodeJS.ProcessEnv = process.env,
): ApiRuntimeConfig {
  return loadApiRuntimeConfig(environment);
}

/**
 * Construye la configuración de Kafka sin conectarse al broker.
 *
 * KafkaRuntimeConfig aporta los valores por defecto del dominio. Esta función
 * añade las credenciales SASL opcionales y el retry inicial que no forman parte
 * de fromEnvironment, manteniendo el arranque tolerante ante variables ausentes.
 */
export function loadKafkaRuntimeConfig(
  environment: NodeJS.ProcessEnv = process.env,
): KafkaRuntimeConfig {
  const fromEnvironment = KafkaRuntimeConfig.fromEnvironment(environment);
  const sasl = loadKafkaSaslConfig(environment);

  return new KafkaRuntimeConfig({
    clientId: fromEnvironment.clientId,
    brokers: fromEnvironment.brokers,
    groupId: fromEnvironment.groupId,
    topic: fromEnvironment.topic,
    connectionTimeoutMs: fromEnvironment.connectionTimeoutMs,
    requestTimeoutMs: fromEnvironment.requestTimeoutMs,
    retries: fromEnvironment.retries,
    initialRetryTime:
      parseOptionalPositiveInteger(
        environment.KAFKA_INITIAL_RETRY_TIME_MS,
      ) ?? fromEnvironment.initialRetryTime,
    ssl: fromEnvironment.ssl,
    sasl: sasl ?? fromEnvironment.sasl,
  });
}

/**
 * Lee SASL únicamente cuando el entorno contiene una configuración completa.
 *
 * Una configuración parcial se ignora para no romper el arranque local. El
 * adaptador de Kafka puede reportar la ausencia de credenciales al conectarse,
 * que es cuando realmente se necesitan.
 */
export function loadKafkaSaslConfig(
  environment: NodeJS.ProcessEnv = process.env,
): KafkaSaslConfig | null {
  const enabled = parseOptionalBoolean(environment.KAFKA_SASL_ENABLED);
  if (enabled === false) {
    return null;
  }

  const username = firstEnvironmentValue(environment, [
    'KAFKA_SASL_USERNAME',
    'KAFKA_USERNAME',
  ]);
  const password =
    environment.KAFKA_SASL_PASSWORD ?? environment.KAFKA_PASSWORD;

  if (
    username === undefined ||
    typeof password !== 'string' ||
    password.length === 0
  ) {
    return null;
  }

  const configuredMechanism = firstEnvironmentValue(environment, [
    'KAFKA_SASL_MECHANISM',
  ]);
  const mechanism: KafkaSaslMechanism | null =
    configuredMechanism === undefined
      ? 'plain'
      : parseKafkaSaslMechanism(configuredMechanism);

  if (mechanism === null) {
    return null;
  }

  return {
    mechanism,
    username,
    password,
  };
}

export function loadRuntimeConfig(
  environment: NodeJS.ProcessEnv = process.env,
): RuntimeConfig {
  return new RuntimeConfig({
    nodeEnv:
      firstEnvironmentValue(environment, ['NODE_ENV', 'APP_ENV']) ??
      DEFAULT_NODE_ENV,
    api: loadApiRuntimeConfig(environment),
    kafka: loadKafkaRuntimeConfig(environment),
  });
}

export const loadRuntimeConfigFromEnv = loadRuntimeConfig;
export const loadRuntimeConfigFromEnvironment = loadRuntimeConfig;
export const readRuntimeConfig = loadRuntimeConfig;
export const resolveRuntimeConfig = loadRuntimeConfig;
export const createRuntimeConfig = loadRuntimeConfig;
export const getRuntimeConfig = loadRuntimeConfig;

/** Representación segura para logs: nunca incluye la contraseña SASL. */
export function toSafeRuntimeConfig(
  config: RuntimeConfig,
): Record<string, unknown> {
  return {
    nodeEnv: config.nodeEnv,
    api: {
      host: config.api.host,
      port: config.api.port,
      basePath: config.api.basePath,
      baseUrl: config.api.baseUrl,
      apiUrl: config.api.apiUrl,
      corsOrigin: config.api.corsOrigin,
      sse: { ...config.api.sse },
    },
    kafka: toSafeKafkaRuntimeConfig(config.kafka),
  };
}

export const toPublicRuntimeConfig = toSafeRuntimeConfig;

function firstEnvironmentValue(
  environment: NodeJS.ProcessEnv,
  keys: readonly string[],
): string | undefined {
  for (const key of keys) {
    const value = environment[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function nonEmptyOr(
  value: string | undefined,
  fallback: string,
): string {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : fallback;
}

function normalizeHost(
  value: string | undefined,
  fallback: string,
): string {
  const candidate = nonEmptyOr(value, fallback)
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/g, '');
  return candidate.length > 0 ? candidate : fallback;
}

function normalizePort(
  value: number | undefined,
  fallback: number,
): number {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= 65_535
    ? value
    : fallback;
}

function parseOptionalPort(value: string | undefined): number | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65_535
    ? parsed
    : undefined;
}

function normalizeBasePath(
  value: string | undefined,
  fallback: string,
): string {
  const candidate = nonEmptyOr(value, fallback)
    .replace(/^\/+/g, '')
    .replace(/\/+$/g, '');
  return candidate.length > 0 ? candidate : fallback;
}

function normalizeBaseUrl(
  value: string | undefined,
  fallback: string,
): string {
  const configured = nonEmptyOr(value, fallback);
  const withProtocol = /^https?:\/\//i.test(configured)
    ? configured
    : `http://${configured}`;
  const normalized = withProtocol.replace(/\/+$/g, '');
  return normalized.length > 0 ? normalized : fallback;
}

function buildApiUrl(
  baseUrl: string,
  basePath: string,
  explicitApiUrl: string | undefined,
): string {
  const configuredApiUrl = nonEmptyOr(explicitApiUrl, '');
  if (configuredApiUrl.length > 0) {
    return normalizeBaseUrl(configuredApiUrl, baseUrl);
  }

  if (basePath.length === 0) {
    return baseUrl;
  }

  const suffix = `/${basePath}`;
  return baseUrl.endsWith(suffix) ? baseUrl : `${baseUrl}${suffix}`;
}

function buildDefaultBaseUrl(host: string, port: number): string {
  const publicHost =
    host === '0.0.0.0' || host === '::' || host === '[::]'
      ? 'localhost'
      : host;
  const formattedHost =
    publicHost.includes(':') && !publicHost.startsWith('[')
      ? `[${publicHost}]`
      : publicHost;

  return `http://${formattedHost}:${port}`;
}

function normalizeCorsOrigins(
  value: string | string[] | undefined,
): string[] {
  const rawValues = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];
  const origins = rawValues
    .flatMap((entry) => String(entry).split(','))
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);

  return origins.length > 0
    ? [...new Set(origins)]
    : [DEFAULT_CORS_ORIGIN];
}

function positiveIntegerOr(
  value: number | undefined,
  fallback: number,
): number {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value > 0
    ? value
    : fallback;
}

function parseOptionalPositiveInteger(
  value: string | undefined,
): number | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function parseOptionalBoolean(
  value: string | undefined,
): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();
  if (['true', '1', 'yes', 'on'].includes(normalized)) {
    return true;
  }
  if (['false', '0', 'no', 'off'].includes(normalized)) {
    return false;
  }
  return undefined;
}

function parseKafkaSaslMechanism(
  value: string,
): KafkaSaslMechanism | null {
  const normalized = value.trim().toLowerCase();
  if (
    normalized === 'plain' ||
    normalized === 'scram-sha-256' ||
    normalized === 'scram-sha-512'
  ) {
    return normalized;
  }
  return null;
}

// === ARCHIVO: api/src/application/live-order-feed.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { OrderEvent } from '../domain/models/order-event.model';
import { OrderListener } from '../domain/models/order-listener.model';
import { OrderSnapshot } from '../domain/models/order-snapshot.model';
import { OrderEventHandlerPort } from '../domain/ports/order-event-handler.port';

/**
 * Mantiene el estado vigente de las órdenes y lo distribuye a los listeners
 * SSE activos.
 *
 * TODO(reto): aplicar los eventos recibidos, descartar duplicados y versiones
 * antiguas, entregar el estado vigente al suscribir un listener y difundir
 * cada nuevo snapshot sin que un listener defectuoso afecte a los demás.
 */
export class LiveOrderFeed implements OrderEventHandlerPort {
  private readonly listeners = new Set<OrderListener>();
  private readonly snapshotsByOrder = new Map<string, OrderSnapshot>();

  async handle(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): LiveOrderFeed.handle');
  }

  subscribe(listener: OrderListener): () => void {
    throw new Error('TODO(reto): LiveOrderFeed.subscribe');
  }

  unsubscribe(listener: OrderListener | string): void {
    throw new Error('TODO(reto): LiveOrderFeed.unsubscribe');
  }

  addListener(listener: OrderListener): () => void {
    throw new Error('TODO(reto): addListener');
  }

  removeListener(listener: OrderListener | string): void {
    throw new Error('TODO(reto): removeListener');
  }

  getSnapshot(orderId: string): OrderSnapshot | undefined {
    throw new Error('TODO(reto): LiveOrderFeed.getSnapshot');
  }
}

// === ARCHIVO: api/src/main.ts ===
import 'reflect-metadata';

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { RuntimeConfig } from './infrastructure/config/runtime-config';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  try {
    const config = app.get(RuntimeConfig, { strict: false });
    const prefix = normalizePrefix(
      config.api.globalPrefix || config.api.basePath,
    );

    if (prefix.length > 0) {
      app.setGlobalPrefix(prefix);
    }

    const corsOrigin = config.api.corsOrigin;
    app.enableCors({
      origin: corsOrigin,
      credentials: Array.isArray(corsOrigin)
        ? !corsOrigin.includes('*')
        : corsOrigin !== '*',
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Cache-Control', 'Last-Event-ID'],
    });

    app.enableShutdownHooks();

    const host = config.api.host || config.host;
    const port = config.api.port || config.port;

    // El listener HTTP se abre de forma independiente para que el proceso
    // quede disponible aunque Kafka no lo esté. El ciclo Kafka se consume
    // mediante sus puertos y no se fuerza durante el bootstrap.
    await app.listen(port, host);

    const address = await app.getUrl();
    const suffix = prefix.length > 0 ? '/' + prefix : '';
    logger.log('HTTP API listening at ' + address + suffix);
  } catch (error) {
    await app.close().catch((closeError: unknown) => {
      logger.warn(
        'Error while closing the HTTP application: ' +
          (closeError instanceof Error
            ? closeError.message
            : String(closeError)),
      );
    });
    throw error;
  }
}

function normalizePrefix(value: string): string {
  return value.trim().replace(/^\/+/g, '').replace(/\/+$/g, '');
}

void bootstrap().catch((error: unknown) => {
  const logger = new Logger('Bootstrap');
  logger.error(
    'API bootstrap failed.',
    error instanceof Error ? error.stack : String(error),
  );
  process.exitCode = 1;
});

// === ARCHIVO: api/src/app.module.ts ===
import { Logger, Module, type Provider } from '@nestjs/common';

import { ApiServer } from './application/api-server';
import { LiveOrderFeed } from './application/live-order-feed';
import { OrderEventPublisher } from './application/order-event-publisher';
import { KafkaRuntimeConfig } from './domain/models/kafka-runtime-config.model';
import {
  ApiRuntimeConfig,
  RuntimeConfig,
  type RuntimeConfigInput,
} from './infrastructure/config/runtime-config';
import { KafkaClientFactory } from './infrastructure/kafka/kafka-client-factory';
import { KafkaConnectionManager } from './infrastructure/kafka/kafka-connection-manager';
import { KafkaLifecycleAdapter } from './infrastructure/kafka/kafka-lifecycle.adapter';
import { KafkaOrderEventConsumer } from './infrastructure/kafka/kafka-order-event-consumer';
import { KafkaOrderEventProducer } from './infrastructure/kafka/kafka-order-event-producer';
import { KafkaTopicProvisioner } from './infrastructure/kafka/kafka-topic-provisioner';
import type { KafkaTopicConfig } from './infrastructure/kafka/kafka-topic.config';

export const KAFKA_TOPIC_CONFIG = Symbol('KAFKA_TOPIC_CONFIG');

type Constructor<T> = new (...args: any[]) => T;

// Los adaptadores se materializan en su primer uso. De esta forma el
// composition root registra los puertos sin abrir sockets ni conectar Kafka
// mientras Nest levanta el listener HTTP.
const providers: Provider[] = [
  {
    provide: RuntimeConfig,
    useFactory: (): RuntimeConfig => createRuntimeConfig(),
  },
  {
    provide: ApiRuntimeConfig,
    useFactory: (config: RuntimeConfig): ApiRuntimeConfig => config.api,
    inject: [RuntimeConfig],
  },
  {
    provide: KafkaRuntimeConfig,
    useFactory: (config: RuntimeConfig): KafkaRuntimeConfig => config.kafka,
    inject: [RuntimeConfig],
  },
  {
    provide: KAFKA_TOPIC_CONFIG,
    useFactory: (config: RuntimeConfig): KafkaTopicConfig => ({
      topic: config.kafka.topic,
      numPartitions: positiveIntegerFrom(
        process.env.KAFKA_ORDER_EVENTS_TOPIC_PARTITIONS,
        3,
      ),
      replicationFactor: positiveIntegerFrom(
        process.env.KAFKA_ORDER_EVENTS_TOPIC_REPLICATION_FACTOR,
        1,
      ),
    }),
    inject: [RuntimeConfig],
  },
  {
    provide: KafkaClientFactory,
    useFactory: (config: KafkaRuntimeConfig): KafkaClientFactory =>
      new KafkaClientFactory(config),
    inject: [KafkaRuntimeConfig],
  },
  {
    provide: KafkaConnectionManager,
    useFactory: (
      config: KafkaRuntimeConfig,
      clientFactory: KafkaClientFactory,
    ): KafkaConnectionManager =>
      createLazyInstance(
        KafkaConnectionManager,
        () => new KafkaConnectionManager(config, clientFactory),
      ),
    inject: [KafkaRuntimeConfig, KafkaClientFactory],
  },
  {
    provide: KafkaTopicProvisioner,
    useFactory: (
      config: KafkaRuntimeConfig,
      topicConfig: KafkaTopicConfig,
      clientFactory: KafkaClientFactory,
    ): KafkaTopicProvisioner =>
      createLazyInstance(
        KafkaTopicProvisioner,
        () => new KafkaTopicProvisioner(config, topicConfig, clientFactory),
      ),
    inject: [KafkaRuntimeConfig, KAFKA_TOPIC_CONFIG, KafkaClientFactory],
  },
  {
    provide: LiveOrderFeed,
    useFactory: (): LiveOrderFeed => new LiveOrderFeed(),
  },
  {
    provide: KafkaOrderEventProducer,
    useFactory: (
      connectionManager: KafkaConnectionManager,
    ): KafkaOrderEventProducer =>
      createLazyInstance(
        KafkaOrderEventProducer,
        () => new KafkaOrderEventProducer(connectionManager),
      ),
    inject: [KafkaConnectionManager],
  },
  {
    provide: KafkaOrderEventConsumer,
    useFactory: (
      connectionManager: KafkaConnectionManager,
      handler: LiveOrderFeed,
      config: RuntimeConfig,
    ): KafkaOrderEventConsumer =>
      createLazyInstance(
        KafkaOrderEventConsumer,
        () =>
          new KafkaOrderEventConsumer(connectionManager, handler, {
            topic: config.kafka.topic,
            fromBeginning: false,
            autoConnect: false,
            logger: new Logger('KafkaOrderEventConsumer'),
          }),
      ),
    inject: [KafkaConnectionManager, LiveOrderFeed, RuntimeConfig],
  },
  {
    provide: KafkaLifecycleAdapter,
    useFactory: (
      connectionManager: KafkaConnectionManager,
      orderEventConsumer: KafkaOrderEventConsumer,
    ): KafkaLifecycleAdapter =>
      createLazyInstance(
        KafkaLifecycleAdapter,
        () =>
          new KafkaLifecycleAdapter({
            connectionManager,
            // La creación del topic pertenece a infra-local; la aplicación
            // solo administra las conexiones de productor y consumidor.
            topicProvisioner: null,
            orderEventConsumer,
            logger: new Logger('KafkaLifecycleAdapter'),
          }),
      ),
    inject: [KafkaConnectionManager, KafkaOrderEventConsumer],
  },
  {
    provide: OrderEventPublisher,
    useFactory: (
      transport: KafkaOrderEventProducer,
    ): OrderEventPublisher => new OrderEventPublisher(transport),
    inject: [KafkaOrderEventProducer],
  },
  {
    provide: ApiServer,
    useFactory: (
      kafkaLifecycle: KafkaLifecycleAdapter,
      config: ApiRuntimeConfig,
    ): ApiServer =>
      createLazyInstance(ApiServer, () => {
        const ServerType = ApiServer as unknown as new (
          lifecycle: KafkaLifecycleAdapter,
          runtimeConfig: ApiRuntimeConfig,
        ) => ApiServer;
        return new ServerType(kafkaLifecycle, config);
      }),
    inject: [KafkaLifecycleAdapter, ApiRuntimeConfig],
  },
];

@Module({
  providers,
  exports: [
    RuntimeConfig,
    ApiRuntimeConfig,
    KafkaRuntimeConfig,
    KAFKA_TOPIC_CONFIG,
    KafkaClientFactory,
    KafkaConnectionManager,
    KafkaTopicProvisioner,
    KafkaOrderEventProducer,
    KafkaOrderEventConsumer,
    KafkaLifecycleAdapter,
    OrderEventPublisher,
    LiveOrderFeed,
    ApiServer,
  ],
})
export class AppModule {}

function createLazyInstance<T extends object>(
  type: Constructor<T>,
  factory: () => T,
): T {
  let instance: T | null = null;
  let resolving = false;

  const resolve = (): T => {
    if (instance !== null) {
      return instance;
    }
    if (resolving) {
      throw new Error('Circular lazy initialization for ' + type.name + '.');
    }

    resolving = true;
    try {
      instance = factory();
      return instance;
    } finally {
      resolving = false;
    }
  };

  const target = Object.create(type.prototype) as T;

  return new Proxy(target, {
    get(_target, property) {
      if (property === 'constructor') {
        return type;
      }
      if (property === 'then') {
        return undefined;
      }

      const prototypeMember = Reflect.get(type.prototype, property) as unknown;

      if (typeof prototypeMember === 'function') {
        return (...args: unknown[]): unknown => {
          const current = resolve();
          const method = Reflect.get(current, property) as unknown;

          if (typeof method !== 'function') {
            throw new TypeError(
              'Method ' + String(property) + ' is not available.',
            );
          }

          return method.apply(current, args);
        };
      }

      const current = resolve();
      const value = Reflect.get(current, property) as unknown;
      return typeof value === 'function'
        ? (value as (...args: unknown[]) => unknown).bind(current)
        : value;
    },
    set(_target, property, value) {
      return Reflect.set(resolve(), property, value);
    },
  });
}

function createRuntimeConfig(): RuntimeConfig {
  const runtimeType = RuntimeConfig as unknown as {
    fromEnvironment?: (environment: NodeJS.ProcessEnv) => RuntimeConfig;
  };

  if (typeof runtimeType.fromEnvironment === 'function') {
    return runtimeType.fromEnvironment(process.env);
  }

  return new RuntimeConfig(buildRuntimeConfigInput(process.env));
}

function buildRuntimeConfigInput(
  environment: NodeJS.ProcessEnv,
): RuntimeConfigInput {
  const host = environment.API_HOST ?? environment.HOST;
  const port = parseOptionalPort(environment.API_PORT ?? environment.PORT);

  return {
    nodeEnv: environment.NODE_ENV,
    host,
    port,
    api: {
      host,
      port,
      basePath: environment.API_BASE_PATH,
      globalPrefix: environment.API_GLOBAL_PREFIX,
      corsOrigin: parseCorsOrigin(
        environment.CORS_ORIGIN ?? environment.CORS_ORIGINS,
      ),
      sseHeartbeatMs: parseOptionalPositiveInteger(
        environment.SSE_HEARTBEAT_MS,
      ),
      sseRetryMs: parseOptionalPositiveInteger(environment.SSE_RETRY_MS),
    },
    kafka: KafkaRuntimeConfig.fromEnvironment(environment),
  };
}

function parseCorsOrigin(
  value: string | undefined,
): string | string[] | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }

  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  if (origins.length === 0) {
    return undefined;
  }

  return origins.length === 1 ? origins[0] : origins;
}

function parseOptionalPort(value: string | undefined): number | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65_535
    ? parsed
    : undefined;
}

function parseOptionalPositiveInteger(
  value: string | undefined,
): number | undefined {
  if (value === undefined || value.trim() === '') {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function positiveIntegerFrom(value: string | undefined, fallback: number): number {
  return parseOptionalPositiveInteger(value) ?? fallback;
}

// === ARCHIVO: client/src/app/app.component.ts ===
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <main class="app-shell">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
    }

    .app-shell {
      min-height: 100vh;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {}

// === ARCHIVO: client/package.json ===
{
  "name": "reto-angular",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "ng": "ng",
    "build": "ng build"
  },
  "dependencies": {
    "@angular/animations": "19.2.25",
    "@angular/common": "19.2.25",
    "@angular/compiler": "19.2.25",
    "@angular/core": "19.2.25",
    "@angular/forms": "19.2.25",
    "@angular/platform-browser": "19.2.25",
    "@angular/platform-browser-dynamic": "19.2.25",
    "@angular/router": "19.2.25",
    "@types/jasmine": "7.0.0",
    "rxjs": "7.8.2",
    "tslib": "2.9.1",
    "zone.js": "0.15.1"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "19.2.27",
    "@angular/cli": "19.2.27",
    "@angular/compiler-cli": "19.2.25",
    "typescript": "5.7.3"
  }
}

// === ARCHIVO: client/angular.json ===
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": {
    "analytics": false
  },
  "newProjectRoot": "projects",
  "projects": {
    "reto": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:application",
          "options": {
            "outputPath": "dist/reto",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": [
              "zone.js"
            ],
            "tsConfig": "tsconfig.app.json",
            "assets": [],
            "styles": [
              "src/styles.css"
            ]
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "1MB",
                  "maximumError": "2MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "16kB",
                  "maximumError": "32kB"
                }
              ],
              "outputHashing": "all"
            }
          },
          "defaultConfiguration": "production"
        }
      }
    }
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "strict": true,
    "strictPropertyInitialization": false,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": false,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "lib": [
      "ES2022",
      "dom"
    ]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}

// === ARCHIVO: client/tsconfig.app.json ===
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./out-tsc/app",
    "types": []
  },
  "files": [
    "src/main.ts"
  ],
  "include": [
    "src/**/*.d.ts"
  ],
  "exclude": [
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: client/src/index.html ===
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reto</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body>
  <app-root></app-root>
</body>
</html>

// === ARCHIVO: client/src/styles.css ===
/* estilos globales */

// === ARCHIVO: client/src/main.ts ===
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));

// === ARCHIVO: client/src/app/core/models/order-event.model.ts ===
export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly customerName: string;
  readonly version: number;
  readonly occurredAt: string;
}

export type OrderSnapshot = OrderEvent;
export type NormalizedOrderEvent = OrderEvent;
export type LiveOrderEvent = OrderEvent;

export const ORDER_EVENT_FIELDS = [
  'eventId',
  'orderId',
  'status',
  'customerName',
  'version',
  'occurredAt',
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    hasText(value['eventId']) &&
    hasText(value['orderId']) &&
    hasText(value['status']) &&
    typeof value['customerName'] === 'string' &&
    typeof value['version'] === 'number' &&
    Number.isInteger(value['version']) &&
    value['version'] >= 0 &&
    hasText(value['occurredAt'])
  );
}

export function normalizeOrderEvent(value: unknown): OrderEvent | null {
  if (!isOrderEvent(value)) {
    return null;
  }

  return Object.freeze({
    eventId: value.eventId.trim(),
    orderId: value.orderId.trim(),
    status: value.status.trim(),
    customerName: value.customerName.trim(),
    version: value.version,
    occurredAt: value.occurredAt.trim(),
  });
}

export function parseOrderEventPayload(payload: string): OrderEvent | null {
  try {
    return normalizeOrderEvent(JSON.parse(payload) as unknown);
  } catch {
    return null;
  }
}

// === ARCHIVO: client/src/app/core/models/order-row-view-model.model.ts ===
import { OrderEvent } from './order-event.model';

export interface OrderRowViewModel {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly customerName: string;
  readonly version: number;
  readonly occurredAt: string;
}

export type OrderRow = OrderRowViewModel;

export function createOrderRowViewModel(event: OrderEvent): OrderRowViewModel {
  return {
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    customerName: event.customerName,
    version: event.version,
    occurredAt: event.occurredAt,
  };
}

export const toOrderRowViewModel = createOrderRowViewModel;

export function compareOrderRows(
  left: OrderRowViewModel,
  right: OrderRowViewModel,
): number {
  const leftTime = Date.parse(left.occurredAt);
  const rightTime = Date.parse(right.occurredAt);

  if (Number.isFinite(leftTime) && Number.isFinite(rightTime) && leftTime !== rightTime) {
    return rightTime - leftTime;
  }

  const orderComparison = left.orderId.localeCompare(right.orderId);
  return orderComparison !== 0 ? orderComparison : right.version - left.version;
}

export function upsertOrderRow(
  rows: readonly OrderRowViewModel[],
  event: OrderEvent,
): readonly OrderRowViewModel[] {
  const currentIndex = rows.findIndex((row) => row.orderId === event.orderId);

  if (currentIndex >= 0 && event.version < rows[currentIndex].version) {
    return rows;
  }

  const nextRow = createOrderRowViewModel(event);
  const nextRows = [...rows];

  if (currentIndex >= 0) {
    nextRows[currentIndex] = nextRow;
  } else {
    nextRows.push(nextRow);
  }

  return nextRows.sort(compareOrderRows);
}

// === ARCHIVO: client/src/app/core/ports/live-order-events.port.ts ===
import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { OrderEvent } from '../models/order-event.model';

export interface LiveOrderEventsPort {
  streamOrderEvents(): Observable<OrderEvent>;
}

export type LiveOrderEvents = LiveOrderEventsPort;
export type LiveOrderEventsGateway = LiveOrderEventsPort;
export type LiveOrderEventStream = Observable<OrderEvent>;

export const LIVE_ORDER_EVENTS_PORT = new InjectionToken<LiveOrderEventsPort>(
  'LIVE_ORDER_EVENTS_PORT',
);

export const LIVE_ORDER_EVENTS = LIVE_ORDER_EVENTS_PORT;
export const LIVE_ORDER_EVENTS_TOKEN = LIVE_ORDER_EVENTS_PORT;
export const LIVE_ORDER_EVENTS_GATEWAY = LIVE_ORDER_EVENTS_PORT;

// === ARCHIVO: client/src/app/core/config/sse-endpoint.config.ts ===
import { InjectionToken } from '@angular/core';

/** Base de la API de pedidos consumida por el navegador. */
export const ORDERS_API_BASE_URL = 'http://localhost:3000/api';

/** Ruta del contrato SSE de eventos de pedidos. */
export const ORDER_EVENTS_PATH = '/orders/events';

/** URL completa del stream de eventos de pedidos. */
export const ORDER_EVENTS_URL = `${ORDERS_API_BASE_URL}${ORDER_EVENTS_PATH}`;

/** Alias semántico usado por el adaptador SSE. */
export const SSE_ORDER_EVENTS_URL = ORDER_EVENTS_URL;

/** Configuración de conexión al stream SSE. */
export interface SseEndpointConfig {
  readonly url: string;
  readonly withCredentials: boolean;
  readonly reconnectDelayMs?: number;
}

/** Opciones de conexión, con la misma forma que la configuración. */
export type SseEndpointOptions = SseEndpointConfig;

/** Configuración por defecto: sin credenciales y con reintento de 3 segundos. */
export const DEFAULT_SSE_ENDPOINT_CONFIG: SseEndpointConfig = Object.freeze({
  url: ORDER_EVENTS_URL,
  withCredentials: false,
  reconnectDelayMs: 3000,
});

/** Configuración activa expuesta como constante para los consumidores del adaptador. */
export const sseEndpointConfig: SseEndpointConfig = DEFAULT_SSE_ENDPOINT_CONFIG;

/**
 * Normaliza la URL base recibida y devuelve la URL completa del stream.
 * Evita barras finales duplicadas y no repite el path si ya está presente.
 */
export function resolveOrderEventsUrl(
  baseUrl: string = ORDERS_API_BASE_URL,
): string {
  const normalizedBaseUrl = baseUrl.trim().replace(/\/+$/, '');

  if (normalizedBaseUrl.length === 0) {
    return ORDER_EVENTS_URL;
  }

  if (normalizedBaseUrl.endsWith(ORDER_EVENTS_PATH)) {
    return normalizedBaseUrl;
  }

  return `${normalizedBaseUrl}${ORDER_EVENTS_PATH}`;
}

/** Token de inyección para sobrescribir la configuración SSE. */
export const SSE_ENDPOINT_CONFIG = new InjectionToken<SseEndpointConfig>(
  'SSE_ENDPOINT_CONFIG',
  {
    providedIn: 'root',
    factory: () => DEFAULT_SSE_ENDPOINT_CONFIG,
  },
);

/** Alias de compatibilidad del token de configuración. */
export const SSE_ENDPOINT_CONFIG_TOKEN = SSE_ENDPOINT_CONFIG;

// === ARCHIVO: client/src/app/core/adapters/event-source-factory.ts ===
import { Injectable, InjectionToken } from '@angular/core';
import { SseEndpointConfig } from '../config/sse-endpoint.config';

@Injectable({ providedIn: 'root' })
export class EventSourceFactory {
  create(url: string, options: EventSourceInit = {}): EventSource {
    const eventSourceConstructor = globalThis.EventSource;

    if (typeof eventSourceConstructor !== 'function') {
      throw new Error('EventSource is not available in this browser environment.');
    }

    return new eventSourceConstructor(url, options);
  }

  createEventSource(url: string, options: EventSourceInit = {}): EventSource {
    return this.create(url, options);
  }

  createFromConfig(config: SseEndpointConfig): EventSource {
    return this.create(config.url, {
      withCredentials: config.withCredentials,
    });
  }
}

export const EVENT_SOURCE_FACTORY = new InjectionToken<EventSourceFactory>(
  'EVENT_SOURCE_FACTORY',
  {
    providedIn: 'root',
    factory: () => new EventSourceFactory(),
  },
);

export const EVENT_SOURCE_FACTORY_TOKEN = EVENT_SOURCE_FACTORY;

// === ARCHIVO: client/src/app/core/adapters/sse-order-event-stream.ts ===
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  SseEndpointConfig,
  sseEndpointConfig,
} from '../config/sse-endpoint.config';
import {
  OrderEvent,
  parseOrderEventPayload,
} from '../models/order-event.model';
import { LiveOrderEvents } from '../ports/live-order-events.port';
import { EventSourceFactory } from './event-source-factory';

@Injectable({ providedIn: 'root' })
export class SseOrderEventStream implements LiveOrderEvents {
  private readonly endpointConfig: SseEndpointConfig = sseEndpointConfig;

  constructor(private readonly eventSourceFactory: EventSourceFactory) {}

  events(): Observable<OrderEvent> {
    return new Observable<OrderEvent>((subscriber) => {
      let eventSource: EventSource;

      try {
        eventSource = this.eventSourceFactory.createFromConfig(this.endpointConfig);
      } catch (cause) {
        subscriber.error(this.createConnectionError(cause));
        return;
      }

      let active = true;

      const close = (): void => {
        if (!active) {
          return;
        }

        active = false;
        eventSource.onmessage = null;
        eventSource.onerror = null;
        eventSource.close();
      };

      const fail = (error: Error): void => {
        if (!active) {
          return;
        }

        close();
        subscriber.error(error);
      };

      eventSource.onmessage = (message: MessageEvent): void => {
        if (!active) {
          return;
        }

        const orderEvent =
          typeof message.data === 'string'
            ? parseOrderEventPayload(message.data)
            : null;

        if (orderEvent === null) {
          fail(this.createContractError());
          return;
        }

        subscriber.next(orderEvent);
      };

      eventSource.onerror = (): void => {
        fail(this.createConnectionError());
      };

      return close;
    });
  }

  private createContractError(): Error {
    const error = new Error(
      'El mensaje SSE no cumple el contrato OrderEvent y fue descartado.',
    );
    error.name = 'SseOrderEventContractError';
    return error;
  }

  private createConnectionError(cause?: unknown): Error {
    const error = new Error(
      'No se pudo mantener la conexión con el flujo de eventos de órdenes.',
    );
    error.name = 'SseConnectionError';

    if (cause !== undefined) {
      Object.defineProperty(error, 'cause', {
        configurable: true,
        enumerable: false,
        value: cause,
        writable: false,
      });
    }

    return error;
  }
}

// === ARCHIVO: client/src/app/features/orders-live/orders-live.component.ts ===
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  computed,
  signal,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { OrderEvent } from '../../core/models/order-event.model';
import {
  OrderRowViewModel,
  upsertOrderRow,
} from '../../core/models/order-row-view-model.model';
import {
  LIVE_ORDER_EVENTS_PORT,
  LiveOrderEventsPort,
} from '../../core/ports/live-order-events.port';

type LiveConnectionState = 'connecting' | 'connected' | 'disconnected';

@Component({
  selector: 'app-orders-live',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="orders-live" aria-labelledby="orders-live-title">
      <header class="orders-live__header">
        <div>
          <p class="orders-live__eyebrow">Seguimiento operativo</p>
          <h2 id="orders-live-title">Órdenes en vivo</h2>
        </div>

        <p
          class="orders-live__connection"
          role="status"
          aria-live="polite"
          [attr.data-state]="connectionState()"
          [attr.aria-busy]="connectionState() === 'connecting'"
        >
          <span class="orders-live__connection-dot" aria-hidden="true"></span>
          {{ connectionLabel() }}
        </p>
      </header>

      @if (errorMessage(); as message) {
        <div class="orders-live__error" role="alert">
          <p>{{ message }}</p>
          <button type="button" (click)="retry()">
            Reintentar conexión
          </button>
        </div>
      }

      @if (rows().length === 0) {
        <p class="orders-live__empty" role="status">
          Todavía no hay órdenes para mostrar. Las nuevas órdenes aparecerán
          automáticamente.
        </p>
      } @else {
        <div class="orders-live__table-wrapper">
          <table class="orders-live__table">
            <caption class="orders-live__caption">
              Estado más reciente de las órdenes recibido por eventos en vivo
            </caption>
            <thead>
              <tr>
                <th scope="col">Orden</th>
                <th scope="col">Cliente</th>
                <th scope="col">Estado</th>
                <th scope="col">Versión</th>
                <th scope="col">Última actualización</th>
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track row.orderId) {
                <tr [attr.data-order-id]="row.orderId">
                  <th scope="row">{{ row.orderId }}</th>
                  <td>{{ row.customerName }}</td>
                  <td>
                    <span
                      class="orders-live__status"
                      [attr.data-status]="row.status"
                    >
                      {{ row.status }}
                    </span>
                  </td>
                  <td>{{ row.version }}</td>
                  <td>
                    <time [attr.datetime]="row.occurredAt">
                      {{ row.occurredAt }}
                    </time>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
})
export class OrdersLiveComponent implements OnInit, OnDestroy {
  readonly rows = signal<readonly OrderRowViewModel[]>([]);
  readonly connectionState = signal<LiveConnectionState>('connecting');
  readonly errorMessage = signal<string | null>(null);

  readonly connectionLabel = computed(() => {
    switch (this.connectionState()) {
      case 'connecting':
        return 'Conectando con eventos en vivo';
      case 'connected':
        return 'Conectado';
      case 'disconnected':
        return 'Desconectado';
    }
  });

  private activeSubscription: Subscription | null = null;
  private destroyed = false;

  constructor(
    @Inject(LIVE_ORDER_EVENTS_PORT)
    private readonly liveOrderEvents: LiveOrderEventsPort,
  ) {}

  ngOnInit(): void {
    this.destroyed = false;
    this.subscribeToLiveEvents();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.releaseSubscription();
  }

  retry(): void {
    if (this.destroyed) {
      return;
    }

    this.releaseSubscription();
    this.subscribeToLiveEvents();
  }

  private subscribeToLiveEvents(): void {
    this.connectionState.set('connecting');
    this.errorMessage.set(null);

    this.activeSubscription = this.liveOrderEvents
      .streamOrderEvents()
      .subscribe({
        next: (event: OrderEvent) => {
          if (this.destroyed) {
            return;
          }

          this.rows.update((currentRows) => upsertOrderRow(currentRows, event));
          this.connectionState.set('connected');
          this.errorMessage.set(null);
        },
        error: () => {
          if (this.destroyed) {
            return;
          }

          this.connectionState.set('disconnected');
          this.errorMessage.set(
            'Se perdió la conexión con los eventos en vivo. Las órdenes mostradas se conservan y puedes reintentar la suscripción.',
          );
        },
      });
  }

  private releaseSubscription(): void {
    const subscription = this.activeSubscription;
    this.activeSubscription = null;

    if (subscription !== null && !subscription.closed) {
      subscription.unsubscribe();
    }
  }
}

// === ARCHIVO: client/src/app/core/adapters/live-order-events.adapter.ts ===
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { OrderEvent } from '../models/order-event.model';
import { LiveOrderEventsPort } from '../ports/live-order-events.port';
import { SseOrderEventStream } from './sse-order-event-stream';

// Adaptador de salida que implementa el puerto de eventos en vivo.
// No abre conexiones ni parsea payloads: el stream SSE ya entrega OrderEvent
// validados, así que este adaptador solo delega la operación del puerto
// (streamOrderEvents) en la operación equivalente del stream técnico.
@Injectable({ providedIn: 'root' })
export class LiveOrderEventsAdapter implements LiveOrderEventsPort {
  constructor(private readonly sseOrderEventStream: SseOrderEventStream) {}

  streamOrderEvents(): Observable<OrderEvent> {
    return this.sseOrderEventStream.streamOrderEvents();
  }
}

// === ARCHIVO: client/src/app/app.config.ts ===
import {
  ApplicationConfig,
  EnvironmentProviders,
  makeEnvironmentProviders,
} from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { EventSourceFactory } from './core/adapters/event-source-factory';
import { LiveOrderEventsAdapter } from './core/adapters/live-order-events.adapter';
import { SseOrderEventStream } from './core/adapters/sse-order-event-stream';
import { LIVE_ORDER_EVENTS_PORT } from './core/ports/live-order-events.port';

function provideLiveOrderEvents(): EnvironmentProviders {
  return makeEnvironmentProviders([
    EventSourceFactory,
    SseOrderEventStream,
    {
      provide: LIVE_ORDER_EVENTS_PORT,
      useClass: LiveOrderEventsAdapter,
    },
  ]);
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideRouter([]),
    provideLiveOrderEvents(),
  ],
};

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  kafka:
    image: "apache/kafka:3.8.0"
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: "1"
      KAFKA_PROCESS_ROLES: "broker,controller"
      KAFKA_LISTENERS: "PLAINTEXT://:9092,CONTROLLER://:9093"
      KAFKA_ADVERTISED_LISTENERS: "PLAINTEXT://localhost:9092"
      KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: "CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT"
      KAFKA_CONTROLLER_QUORUM_VOTERS: "1@localhost:9093"
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "1"
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: "0"
    healthcheck:
      test: ["CMD-SHELL","/opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 > /dev/null 2>&1"]
      interval: 15s
      timeout: 10s
      retries: 10
      start_period: 30s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| Apache Kafka (KRaft, un nodo) | `apache/kafka:3.8.0` | 9092 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.


// === ARCHIVO: infra-local/kafka/create-topics.sh ===
#!/usr/bin/env bash
# Crea los topics en Kafka local (idempotente). Ejecutar con el compose levantado y healthy.
set -euo pipefail

docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic app-events --partitions 1 --replication-factor 1

```
