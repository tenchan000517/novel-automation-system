/**
 * プロンプトインジェクション対策ユーティリティ
 *
 * ユーザー由来の文字列を LLM に渡す前に「データ」として明確に分離し、
 * プロンプト構造の改ざんを抑止する。
 *
 * 設計方針:
 * - すべてのユーザー入力テキストを `<user-data>...</user-data>` のフェンスで囲む
 * - フェンス文字列（`<user-data>`, `</user-data>`）が入力に含まれる場合は
 *   中立化（破壊）して入れ子の脱出を防ぐ
 * - 制御文字（NULL, ベル等）を除去
 * - 長すぎる入力は切り詰めてプロンプト肥大化を防ぐ
 */

const MAX_USER_DATA_LENGTH = 10_000;
const OPENING_TAG = '<user-data>';
const CLOSING_TAG = '</user-data>';

/**
 * ユーザー入力テキストを LLM プロンプトに安全に埋め込める形に変換する。
 *
 * @param rawText ユーザーから渡された未検証のテキスト
 * @param options.maxLength 上限バイト長（既定 10000）
 * @returns サニタイズ済み文字列（XML風フェンス込み）
 */
export function wrapUserDataAsPromptFragment(
    rawText: string,
    options: { maxLength?: number } = {}
): string {
    if (typeof rawText !== 'string') {
        return `${OPENING_TAG}${CLOSING_TAG}`;
    }

    const maxLength = Math.max(0, Math.min(options.maxLength ?? MAX_USER_DATA_LENGTH, 1_000_000));

    // 1) NULL 等の制御文字を除去（ただし \n \r \t は保持）
    // eslint-disable-next-line no-control-regex
    let sanitized = rawText.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

    // 2) フェンス文字列自体を中立化して入れ子の脱出を防ぐ
    //    大小無視・空白ゆらぎ耐性のため単純に大文字化＋空白挿入
    sanitized = sanitized
        .replace(/<\s*\/?\s*user-data\s*>/gi, '&lt;USER-DATA&gt;');

    // 3) 上限超過を切り詰め
    if (sanitized.length > maxLength) {
        sanitized = sanitized.slice(0, maxLength) + '... [truncated]';
    }

    return `${OPENING_TAG}${sanitized}${CLOSING_TAG}`;
}

/**
 * 複数行のユーザー入力をリスト形式（各行フェンス）で包む。
 * `improvementSuggestions` のような string[] に使う。
 */
export function wrapUserDataListAsPromptFragment(
    items: ReadonlyArray<string>,
    options: { maxItems?: number; maxLengthPerItem?: number } = {}
): string {
    if (!Array.isArray(items) || items.length === 0) {
        return `${OPENING_TAG}${CLOSING_TAG}`;
    }

    const maxItems = options.maxItems ?? 100;
    const maxLengthPerItem = options.maxLengthPerItem ?? 2_000;

    const limited = items.slice(0, maxItems);

    const body = limited
        .filter((s): s is string => typeof s === 'string')
        .map((item) => {
            // eslint-disable-next-line no-control-regex
            const cleaned = item
                .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
                .replace(/<\s*\/?\s*user-data\s*>/gi, '&lt;USER-DATA&gt;');
            const truncated = cleaned.length > maxLengthPerItem
                ? cleaned.slice(0, maxLengthPerItem) + '... [truncated]'
                : cleaned;
            return `- ${truncated}`;
        })
        .join('\n');

    return `${OPENING_TAG}\n${body}\n${CLOSING_TAG}`;
}

/**
 * 任意の JSON-like オブジェクトを LLM に渡すデータブロックに変換する。
 * 制御文字の除去とサイズ上限を行う。
 */
export function wrapUserDataObjectAsPromptFragment(
    obj: unknown,
    options: { maxLength?: number } = {}
): string {
    const maxLength = options.maxLength ?? MAX_USER_DATA_LENGTH;
    if (obj === undefined || obj === null) {
        return `${OPENING_TAG}${CLOSING_TAG}`;
    }
    try {
        let serialized = JSON.stringify(obj, null, 2);
        // eslint-disable-next-line no-control-regex
        serialized = serialized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
        serialized = serialized.replace(/<\s*\/?\s*user-data\s*>/gi, '&lt;USER-DATA&gt;');
        if (serialized.length > maxLength) {
            serialized = serialized.slice(0, maxLength) + '... [truncated]';
        }
        return `${OPENING_TAG}\n${serialized}\n${CLOSING_TAG}`;
    } catch {
        return `${OPENING_TAG}${CLOSING_TAG}`;
    }
}
