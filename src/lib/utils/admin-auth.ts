import { NextRequest } from 'next/server';
import { AppError } from './error-handler';
import { logger } from './logger';

/**
 * 定数時間比較で Bearer トークンを検証する。
 * タイミング攻撃耐性のため、crypto.timingSafeEqual を使う。
 *
 * @returns 認証されたコンテキスト（呼び出し元を識別するタグ等）
 * @throws {AppError} 401 (未設定/未送信) または 403 (不一致)
 */
export interface AuthContext {
    /** 認証された主体のラベル（環境変数名）。ログ監査用。 */
    principal: string;
}

function unauthorized(message: string): never {
    throw new AppError(message, 'UNAUTHORIZED', 401);
}

function forbidden(message: string): never {
    throw new AppError(message, 'FORBIDDEN', 403);
}

export function requireAdminAuth(request: NextRequest): AuthContext {
    const configuredToken = process.env.ADMIN_API_TOKEN;

    // ADMIN_API_TOKEN 未設定は fail-closed（管理者APIを完全に無効化）
    if (!configuredToken || configuredToken.length < 16) {
        logger.warn('Admin API call rejected: ADMIN_API_TOKEN not configured or too short');
        unauthorized('Admin API is not configured');
    }

    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
        unauthorized('Missing Authorization header');
    }

    const match = /^Bearer\s+(.+)$/i.exec(authHeader);
    if (!match) {
        unauthorized('Invalid Authorization header format');
    }
    const presentedToken = match[1].trim();
    if (presentedToken.length === 0) {
        unauthorized('Empty bearer token');
    }

    // 長さ不一致は 403（情報漏洩を避けるため 401 と区別）
    const expectedBuf = Buffer.from(configuredToken, 'utf8');
    const presentedBuf = Buffer.from(presentedToken, 'utf8');
    if (expectedBuf.length !== presentedBuf.length) {
        logger.warn('Admin API call rejected: token length mismatch');
        forbidden('Invalid admin token');
    }

    let equal = false;
    try {
        // Node 18+ で利用可能
        const { timingSafeEqual } = require('crypto') as typeof import('crypto');
        equal = timingSafeEqual(expectedBuf, presentedBuf);
    } catch {
        // フォールバック：通常の比較（極めて稀）
        equal = expectedBuf.equals(presentedBuf);
    }

    if (!equal) {
        logger.warn('Admin API call rejected: token mismatch');
        forbidden('Invalid admin token');
    }

    return { principal: 'admin' };
}
