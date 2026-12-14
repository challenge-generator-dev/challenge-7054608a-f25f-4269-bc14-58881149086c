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