// src/hooks/storage.ts

const STORAGE_KEY = 'minimal_wbs_tracker_data';

/**
 * 隐式自动保存：直接将内存数据写入浏览器缓存
 */
export function saveToLocal(data: any): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('自动保存到浏览器缓存失败:', error);
  }
}

/**
 * 读取本地缓存：初始化时调用
 */
export function loadFromLocal(): any | null {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    return text ? JSON.parse(text) : null;
  } catch (error) {
    console.error('读取缓存失败:', error);
    return null;
  }
}

/**
 * 导出数据为 JSON 文件 (备份机制)
 */
export function exportToJson(data: any): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  // 自动生成带日期的备份文件名
  a.download = `wbs_backup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}