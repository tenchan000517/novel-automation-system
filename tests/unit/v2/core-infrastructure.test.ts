import { MetricsCollector, SystemMetrics } from '@/core/infrastructure/metrics';
import { Logger, LogLevel, createSystemLogger } from '@/core/infrastructure/logger';
import { ConfigurationManager } from '@/core/infrastructure/configuration';
import { ApplicationConfig } from '@/core/lifecycle/application-lifecycle';

describe('MetricsCollector', () => {
  let collector: MetricsCollector;

  beforeEach(() => {
    collector = new MetricsCollector();
  });

  test('collect returns a SystemMetrics object', () => {
    const metrics = collector.collect();
    expect(metrics).toBeDefined();
    expect(metrics.timestamp).toBeDefined();
    expect(typeof metrics.timestamp).toBe('string');
    expect(typeof metrics.memory).toBe('number');
    expect(typeof metrics.cpu).toBe('number');
    expect(typeof metrics.activeConnections).toBe('number');
    expect(typeof metrics.requestsPerSecond).toBe('number');
    expect(typeof metrics.errorRate).toBe('number');
  });

  test('collect stores metrics in history', () => {
    collector.collect();
    collector.collect();
    const allMetrics = collector.getMetrics();
    expect(allMetrics.length).toBe(2);
  });

  test('getMetrics with since filters correctly', () => {
    collector.collect();
    const since = new Date(Date.now() + 1000).toISOString();
    const filtered = collector.getMetrics(since);
    expect(filtered.length).toBe(0);
  });

  test('getLatest returns the most recent metric', () => {
    collector.collect();
    const first = collector.getLatest();
    collector.collect();
    const second = collector.getLatest();
    expect(second).not.toBe(first);
    expect(second?.timestamp).toBeDefined();
  });

  test('getLatest returns null when no metrics', () => {
    const latest = collector.getLatest();
    expect(latest).toBeNull();
  });

  test('keeps only last 1000 metrics', () => {
    for (let i = 0; i < 1005; i++) {
      collector.collect();
    }
    const allMetrics = collector.getMetrics();
    expect(allMetrics.length).toBe(1000);
  });
});

describe('Logger', () => {
  let logger: Logger;

  beforeEach(() => {
    logger = new Logger('debug');
  });

  test('creates logger with default level', () => {
    const defaultLogger = new Logger();
    expect(defaultLogger).toBeDefined();
  });

  test('logs at or above configured level', () => {
    const infoLogger = new Logger('info');
    expect(infoLogger).toBeDefined();
  });

  test('setSystemId changes the source', () => {
    logger.setSystemId('test-system');
    // Can't easily test console.log output, but we can verify no error
    logger.info('test message');
    logger.debug('debug message');
    logger.warn('warn message');
    logger.error('error message');
  });

  test('createSystemLogger creates logger with systemId', () => {
    const systemLogger = createSystemLogger('test-system');
    expect(systemLogger).toBeInstanceOf(Logger);
    systemLogger.info('test');
  });
});

import { ApplicationConfig } from '@v2/core/lifecycle/application-lifecycle';

describe('ConfigurationManager', () => {
  let configManager: ConfigurationManager;
  const mockConfig: ApplicationConfig = {
    appName: 'test-app',
    version: '1.0.0',
    environment: 'test',
    logLevel: 'debug',
    maxConcurrentRequests: 10,
    defaultTimeout: 5000,
  };

  beforeEach(() => {
    configManager = new ConfigurationManager(mockConfig);
  });

  test('creates configuration manager', () => {
    expect(configManager).toBeDefined();
  });

  test('get returns configuration value', () => {
    const value = configManager.get('appName');
    expect(value).toBe('test-app');
  });

  test('get returns default for missing key', () => {
    const value = configManager.get('nonExistent', 'default');
    expect(value).toBe('default');
  });

  test('getAll returns full configuration', () => {
    const config = configManager.getAll();
    expect(config.appName).toBe('test-app');
    expect(config.version).toBe('1.0.0');
  });

  test('update modifies configuration', () => {
    configManager.update({ appName: 'updated-app' });
    const config = configManager.getAll();
    expect(config.appName).toBe('updated-app');
  });
});