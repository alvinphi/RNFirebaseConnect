/**
 * Storage utility using react-native-mmkv (synchronous).
 * Install: npx expo install react-native-mmkv
 * Requires a development build (not Expo Go).
 *
 * Falls back to an in-memory Map if MMKV is not available,
 * so the app stays functional during development without a native build.
 */

type MMKVInstance = {
  set(key: string, value: string): void;
  getString(key: string): string | undefined;
  delete(key: string): void;
};

let _mmkv: MMKVInstance | null = null;

// Declare global at the top level for TypeScript
declare var global: any;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { MMKV } = require("react-native-mmkv");
  _mmkv = new MMKV() as MMKVInstance;
} catch {

  // Gán null cho _mmkv để sử dụng fallback bộ nhớ tạm
  _mmkv = null;
  // Lưu thông báo lỗi vào biến toàn cục để hiển thị ở màn hình chính
    if (typeof global !== "undefined") {
      (global as any).MMKV_LOAD_ERROR =
        "Không thể tải react-native-mmkv – đang dùng bộ nhớ tạm. Dữ liệu sẽ mất khi khởi động lại app.";
    }
  console.warn(
    "[Storage] react-native-mmkv not available – using in-memory fallback. " +
      "Data will be lost on app restart. Run: npx expo install react-native-mmkv"
  );
}

const _mem: Record<string, string> = {};

const Storage = {
  set(key: string, value: string): void {
    if (_mmkv) _mmkv.set(key, value);
    else _mem[key] = value;
  },
  getString(key: string): string | undefined {
    if (_mmkv) return _mmkv.getString(key);
    return _mem[key];
  },
  delete(key: string): void {
    if (_mmkv) _mmkv.delete(key);
    else delete _mem[key];
  },
};

export default Storage;

// ─── Types ────────────────────────────────────────────────────────────────────

export type LevelType = "easy" | "hard";

export type HistoryRecord = {
  id: string;
  name: string;
  level: LevelType;
  score: number;
  duration: number; // seconds
  date: string;     // e.g. "04/04/2026"
};

// ─── History ──────────────────────────────────────────────────────────────────

const HISTORY_KEY = "game_history";

export function loadHistory(): HistoryRecord[] {
  try {
    const raw = Storage.getString(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<Partial<HistoryRecord>>;
    return parsed.map((item) => ({
      id: item.id ?? String(Date.now()),
      name: item.name ?? "Khach",
      level: (item.level as LevelType) ?? "easy",
      score: typeof item.score === "number" ? item.score : 0,
      duration: typeof item.duration === "number" ? item.duration : 0,
      date: item.date ?? "--/--/----",
    }));
  } catch {
    return [];
  }
}

export function addHistoryRecord(
  record: Omit<HistoryRecord, "id">
): HistoryRecord[] {
  const existing = loadHistory();
  const newRecord: HistoryRecord = { ...record, id: String(Date.now()) };
  const updated = [newRecord, ...existing].slice(0, 50);
  Storage.set(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

// ─── Best times ───────────────────────────────────────────────────────────────

const BEST_TIMES_KEY = "game_best_times";

export function loadBestTime(level: LevelType): number | null {
  try {
    const raw = Storage.getString(BEST_TIMES_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<Record<LevelType, number>>;
    return data[level] ?? null;
  } catch {
    return null;
  }
}

/** Returns true if a new record was set. */
export function saveBestTime(level: LevelType, durationSec: number): boolean {
  try {
    const raw = Storage.getString(BEST_TIMES_KEY);
    const data: Partial<Record<LevelType, number>> = raw
      ? JSON.parse(raw)
      : {};
    const prev = data[level];
    if (prev === undefined || durationSec < prev) {
      data[level] = durationSec;
      Storage.set(BEST_TIMES_KEY, JSON.stringify(data));
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function showGlobalErrorIfAny(): string | null {
  if (typeof global !== "undefined") {
    const err = (global as any).MMKV_LOAD_ERROR; 
    if (err) {
      delete (global as any).MMKV_LOAD_ERROR; 
      return err;
    }
  }
  return null;
}



// ─── Login profile ───────────────────────────────────────────────────────────

const LOGIN_PROFILE_KEY = "player_login_profile";

type LoginProfile = {
  name: string;
  updatedAt: number;
};

export function loadLoginName(): string | null {
  try {
    const raw = Storage.getString(LOGIN_PROFILE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<LoginProfile>;
    const name = data.name?.trim();
    return name ? name : null;
  } catch {
    return null;
  }
}

export function saveLoginName(name: string): void {
  const sanitized = name.trim();
  if (!sanitized) return;

  const profile: LoginProfile = {
    name: sanitized,
    updatedAt: Date.now(),
  };
  Storage.set(LOGIN_PROFILE_KEY, JSON.stringify(profile));
}
