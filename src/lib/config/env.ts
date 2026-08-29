import { logger } from '../utils/logger';

/**
 * 環境変数から数値を取得し、デフォルト値を適用
 */
export function getNumberEnv(key: string, fallback: number): number {
  const value = process.env[key];
  if (value === undefined) {
    return fallback;
  }
  const num = Number(value);
  if (isNaN(num)) {
    logger.warn(`環境変数 ${key} の値が数値ではありません。デフォルト値 ${fallback} を使用します。`);
    return fallback;
  }
  return num;
}

/**
 * 環境変数から文字列を取得し、デフォルト値を適用
 */
export function getStringEnv(key: string, fallback: string): string {
  const value = process.env[key];
  return value !== undefined ? value : fallback;
}

/**
 * 環境変数からブール値を取得し、デフォルト値を適用
 */
export function getBooleanEnv(key: string, fallback: boolean): boolean {
  const value = process.env[key];
  if (value === undefined) {
    return fallback;
  }
  const lower = value.toLowerCase();
  if (lower === 'true' || lower === '1') {
    return true;
  }
  if (lower === 'false' || lower === '0') {
    return false;
  }
  logger.warn(`環境変数 ${key} の値がブール値ではありません。デフォルト値 ${fallback} を使用します。`);
  return fallback;
}