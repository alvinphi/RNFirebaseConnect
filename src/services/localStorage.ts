import AsyncStorage from "@react-native-async-storage/async-storage";

type StorageData = {
  [key: string]: unknown;
};

type SearchCallback = (key: string, value: unknown) => boolean;

export class StorageService {
  /**
   * Tạo mới hoặc lưu dữ liệu vào AsyncStorage
   * @param key - khóa lưu trữ
   * @param value - giá trị cần lưu
   */
  async create(key: string, value: unknown): Promise<void> {
    try {
      const serialized = JSON.stringify(value);
      await AsyncStorage.setItem(key, serialized);
    } catch (error) {
      console.error(`[StorageService.create] Error saving key "${key}":`, error);
      throw error;
    }
  }

  /**
   * Lấy dữ liệu từ AsyncStorage
   * @param key - khóa lưu trữ
   */
  async get<T = unknown>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      if (value === null) {
        return null;
      }
      return JSON.parse(value) as T;
    } catch (error) {
      console.error(`[StorageService.get] Error retrieving key "${key}":`, error);
      return null;
    }
  }

  /**
   * Cập nhật dữ liệu đã tồn tại
   * @param key - khóa lưu trữ
   * @param value - giá trị mới
   */
  async update(key: string, value: unknown): Promise<void> {
    try {
      const existing = await AsyncStorage.getItem(key);
      if (existing === null) {
        console.warn(`[StorageService.update] Key "${key}" does not exist`);
      }
      const serialized = JSON.stringify(value);
      await AsyncStorage.setItem(key, serialized);
    } catch (error) {
      console.error(`[StorageService.update] Error updating key "${key}":`, error);
      throw error;
    }
  }

  /**
   * Xóa một dữ liệu theo khóa
   * @param key - khóa lưu trữ
   */
  async delete(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`[StorageService.delete] Error deleting key "${key}":`, error);
      throw error;
    }
  }

  /**
   * Tìm kiếm dữ liệu dựa trên callback
   * @param callback - hàm kiểm tra (key, value) => boolean
   * @returns mảng chứa các khóa phù hợp
   */
  async search(callback: SearchCallback): Promise<string[]> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const result: string[] = [];

      for (const key of keys) {
        const value = await AsyncStorage.getItem(key);
        if (value !== null) {
          try {
            const parsed = JSON.parse(value);
            if (callback(key, parsed)) {
              result.push(key);
            }
          } catch {
            // Skip invalid JSON values
          }
        }
      }

      return result;
    } catch (error) {
      console.error("[StorageService.search] Error searching storage:", error);
      return [];
    }
  }

  /**
   * Xuất toàn bộ dữ liệu từ AsyncStorage
   * @returns object chứa tất cả dữ liệu
   */
  async export(): Promise<StorageData> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const exportedData: StorageData = {};

      for (const key of keys) {
        const value = await AsyncStorage.getItem(key);
        if (value !== null) {
          try {
            exportedData[key] = JSON.parse(value);
          } catch {
            // Keep raw string if not valid JSON
            exportedData[key] = value;
          }
        }
      }

      return exportedData;
    } catch (error) {
      console.error("[StorageService.export] Error exporting storage:", error);
      return {};
    }
  }

  /**
   * Nhập dữ liệu vào AsyncStorage (ghi đè dữ liệu hiện có)
   * @param data - object chứa dữ liệu cần nhập
   */
  async import(data: StorageData): Promise<void> {
    try {
      const entries = Object.entries(data);

      for (const [key, value] of entries) {
        const serialized = JSON.stringify(value);
        await AsyncStorage.setItem(key, serialized);
      }
    } catch (error) {
      console.error("[StorageService.import] Error importing storage:", error);
      throw error;
    }
  }

  /**
   * Xóa tất cả dữ liệu từ AsyncStorage
   */
  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error("[StorageService.clear] Error clearing storage:", error);
      throw error;
    }
  }

  /**
   * Lấy tất cả các khóa được lưu trữ
   * @returns mảng các khóa
   */
  async getAllKeys(): Promise<string[]> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      return keys ? [...keys] : [];
    } catch (error) {
      console.error("[StorageService.getAllKeys] Error getting keys:", error);
      return [];
    }
  }

  /**
   * Lấy thông tin kích thước dữ liệu lưu trữ
   * @returns số lượng items được lưu
   */
  async getStorageSize(): Promise<number> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      return keys.length;
    } catch (error) {
      console.error("[StorageService.getStorageSize] Error getting size:", error);
      return 0;
    }
  }
}

export const storageService = new StorageService();
