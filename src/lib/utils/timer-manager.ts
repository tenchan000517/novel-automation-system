/**
 * @fileoverview 集中型タイマー管理ユーティリティ
 * @description
 * setInterval / setTimeout をラップし、作成されたタイマーをすべて記録する。
 * applicationLifecycleManager.shutdown() 時に全タイマーを開放することで、
 * メモリリークを防止する。
 *
 * モジュール初回インポート時に globalThis.setInterval / globalThis.setTimeout を
 * 各自 monkey-patch して追跡対象にするため、既存の setInterval 呼出も変更不要で追跡可能。
 *
 * 使用方法:
 *   import { setTrackedInterval, clearTrackedTimer, clearAllTrackedTimers } from '@/lib/utils/timer-manager';
 *   const id = setTrackedInterval(() => { ... }, 60000);
 *   clearTrackedTimer(id);
 *   // アプリ終了時に applicationLifecycleManager が shutdown() → clearAllTrackedTimers() を呼ぶ
 */

type TimerCallback = (...args: unknown[]) => void;

interface TrackedTimer {
    type: 'interval' | 'timeout';
    handle: ReturnType<typeof setInterval> | ReturnType<typeof setTimeout>;
}

/** 追跡対象のタイマー一覧 */
const trackedTimers = new Map<number, TrackedTimer>();

let nextId = 1;

// === Monkey-patch: 既存の setInterval / setTimeout 呼出をすべて追跡対象にする ===
// モジュール初回インポート時に1回だけ適用される
(function applyMonkeyPatch(): void {
    const originalSetInterval = globalThis.setInterval;
    const originalSetTimeout = globalThis.setTimeout;
    const originalClearInterval = globalThis.clearInterval;
    const originalClearTimeout = globalThis.clearTimeout;

    // setInterval の追跡
    globalThis.setInterval = function patchedSetInterval(
        callback: TimerCallback,
        ms: number,
        ...args: unknown[]
    ): ReturnType<typeof setInterval> {
        const id = nextId++;
        const handle = originalSetInterval(callback, ms, ...args);
        trackedTimers.set(id, { type: 'interval', handle });
        return handle;
    } as typeof setInterval;

    // setTimeout の追跡
    globalThis.setTimeout = function patchedSetTimeout(
        callback: TimerCallback,
        ms: number,
        ...args: unknown[]
    ): ReturnType<typeof setTimeout> {
        const id = nextId++;
        const handle = originalSetTimeout(callback, ms, ...args);
        trackedTimers.set(id, { type: 'timeout', handle });
        return handle;
    } as typeof setTimeout;

    // clearInterval の追跡解除
    globalThis.clearInterval = function patchedClearInterval(
        handle: ReturnType<typeof setInterval>
    ): void {
        for (const [id, entry] of trackedTimers) {
            if (entry.type === 'interval' && entry.handle === handle) {
                trackedTimers.delete(id);
                break;
            }
        }
        originalClearInterval(handle);
    };

    // clearTimeout の追跡解除
    globalThis.clearTimeout = function patchedClearTimeout(
        handle: ReturnType<typeof setTimeout>
    ): void {
        for (const [id, entry] of trackedTimers) {
            if (entry.type === 'timeout' && entry.handle === handle) {
                trackedTimers.delete(id);
                break;
            }
        }
        originalClearTimeout(handle);
    };
})();

/**
 * 追跡対象の setInterval相当
 */
export function setTrackedInterval(callback: TimerCallback, ms: number, ...args: unknown[]): number {
    const id = nextId++;
    const handle = setInterval(callback, ms, ...args);
    trackedTimers.set(id, { type: 'interval', handle });
    return id;
}

/**
 * 追跡対象の setTimeout相当
 */
export function setTrackedTimeout(callback: TimerCallback, ms: number, ...args: unknown[]): number {
    const id = nextId++;
    const handle = setTimeout(callback, ms, ...args);
    trackedTimers.set(id, { type: 'timeout', handle });
    return id;
}

/**
 * 特定のタイマーをクリア
 */
export function clearTrackedTimer(id: number): boolean {
    const entry = trackedTimers.get(id);
    if (!entry) return false;
    if (entry.type === 'interval') {
        clearInterval(entry.handle as ReturnType<typeof setInterval>);
    } else {
        clearTimeout(entry.handle as ReturnType<typeof setTimeout>);
    }
    trackedTimers.delete(id);
    return true;
}

/**
 * 全タイマーをクリア（アプリ終了時）
 * 戻り値: 開放したタイマー数
 */
export function clearAllTrackedTimers(): number {
    let cleared = 0;
    for (const [id, entry] of trackedTimers) {
        try {
            if (entry.type === 'interval') {
                clearInterval(entry.handle as ReturnType<typeof setInterval>);
            } else {
                clearTimeout(entry.handle as ReturnType<typeof setTimeout>);
            }
        } catch {
            // 既に開放済みや不正なhandleは無視
        }
        trackedTimers.delete(id);
        cleared++;
    }
    return cleared;
}

/**
 * 追跡中のタイマー数を返す（デバッグ用）
 */
export function getTrackedTimerCount(): number {
    return trackedTimers.size;
}

/**
 * 追跡中のタイマー情報を返す（デバッグ用）
 */
export function getTrackedTimerInfo(): { id: number; type: string }[] {
    return Array.from(trackedTimers.entries()).map(([id, entry]) => ({
        id,
        type: entry.type,
    }));
}
