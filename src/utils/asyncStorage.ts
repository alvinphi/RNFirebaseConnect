import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Storage utility using AsyncStorage (asynchronous).
 * Install: npx expo install @react-native-async-storage/async-storage
 */

const Storage = {
	async set(key: string, value: string): Promise<void> {
		await AsyncStorage.setItem(key, value);
	},
	async getString(key: string): Promise<string | undefined> {
		const value = await AsyncStorage.getItem(key);
		return value ?? undefined;
	},
	async delete(key: string): Promise<void> {
		await AsyncStorage.removeItem(key);
	},
};

export default Storage;

// --- Types -----------------------------------------------------------------

export type LevelType = "easy" | "hard";

export type HistoryRecord = {
	id: string;
	name: string;
	level: LevelType;
	score: number;
	duration: number; // seconds
	date: string; // e.g. "04/04/2026"
};

// --- History ---------------------------------------------------------------

const HISTORY_KEY = "game_history";

export async function loadHistory(): Promise<HistoryRecord[]> {
	try {
		const raw = await Storage.getString(HISTORY_KEY);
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

export async function addHistoryRecord(
	record: Omit<HistoryRecord, "id">
): Promise<HistoryRecord[]> {
	const existing = await loadHistory();
	const newRecord: HistoryRecord = { ...record, id: String(Date.now()) };
	const updated = [newRecord, ...existing].slice(0, 50);
	await Storage.set(HISTORY_KEY, JSON.stringify(updated));
	return updated;
}

// --- Best times ------------------------------------------------------------

const BEST_TIMES_KEY = "game_best_times";

export async function loadBestTime(level: LevelType): Promise<number | null> {
	try {
		const raw = await Storage.getString(BEST_TIMES_KEY);
		if (!raw) return null;
		const data = JSON.parse(raw) as Partial<Record<LevelType, number>>;
		return data[level] ?? null;
	} catch {
		return null;
	}
}

/** Returns true if a new record was set. */
export async function saveBestTime(
	level: LevelType,
	durationSec: number
): Promise<boolean> {
	try {
		const raw = await Storage.getString(BEST_TIMES_KEY);
		const data: Partial<Record<LevelType, number>> = raw ? JSON.parse(raw) : {};
		const prev = data[level];
		if (prev === undefined || durationSec < prev) {
			data[level] = durationSec;
			await Storage.set(BEST_TIMES_KEY, JSON.stringify(data));
			return true;
		}
		return false;
	} catch {
		return false;
	}
}

export function showGlobalErrorIfAny(): string | null {
	return null;
}

// --- Login profile ---------------------------------------------------------

const LOGIN_PROFILE_KEY = "player_login_profile";

type LoginProfile = {
	name: string;
	updatedAt: number;
};

export async function loadLoginName(): Promise<string | null> {
	try {
		const raw = await Storage.getString(LOGIN_PROFILE_KEY);
		if (!raw) return null;
		const data = JSON.parse(raw) as Partial<LoginProfile>;
		const name = data.name?.trim();
		return name ? name : null;
	} catch {
		return null;
	}
}

export async function saveLoginName(name: string): Promise<void> {
	const sanitized = name.trim();
	if (!sanitized) return;

	const profile: LoginProfile = {
		name: sanitized,
		updatedAt: Date.now(),
	};
	await Storage.set(LOGIN_PROFILE_KEY, JSON.stringify(profile));
}

// --- Theme mode ------------------------------------------------------------

const THEME_MODE_KEY = "app_theme_mode";

export type ThemeMode = "light" | "dark";

export async function loadThemeMode(): Promise<ThemeMode | null> {
	try {
		const raw = await Storage.getString(THEME_MODE_KEY);
		if (!raw) return null;
		if (raw === "light" || raw === "dark") return raw;
		return null;
	} catch {
		return null;
	}
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
	await Storage.set(THEME_MODE_KEY, mode);
}
