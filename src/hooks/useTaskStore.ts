// src/hooks/useTaskStore.ts
import { reactive, watch } from 'vue';
import { saveToLocal, loadFromLocal } from './storage';

export interface Task { id: string; subCategoryId: string; name: string; status: 'todo' | 'doing' | 'done'; startTime: string; endTime: string; hasIncome: boolean; incomeValue: number; }
export interface SubCategory { id: string; mainCategoryId: string; name: string; }
export interface MainCategory { id: string; name: string; hasIncome: boolean; }

const state = reactive({
  mainCategories: [] as MainCategory[],
  subCategories: [] as SubCategory[],
  tasks: [] as Task[]
});

// 核心：无论你在哪个页面怎么修改数据，自动实时无感写入浏览器缓存
watch(state, (newState) => {
  saveToLocal(newState);
}, { deep: true });

export function useTaskStore() {
  const initStoreFromFile = () => {
    const localData = loadFromLocal();
    if (localData) {
      state.mainCategories = localData.mainCategories || [];
      state.subCategories = localData.subCategories || [];
      state.tasks = localData.tasks || [];
    }
  };

  // 新增：导入备份文件时，全量替换当前内存数据
  const importDataToStore = (importedData: any) => {
    state.mainCategories = importedData.mainCategories || [];
    state.subCategories = importedData.subCategories || [];
    state.tasks = importedData.tasks || [];
  };

  const calculateProgress = (taskList: Task[]) => {
    if (taskList.length === 0) return 0;
    const totalWeight = taskList.reduce((sum, task) => {
      if (task.status === 'done') return sum + 100;
      if (task.status === 'doing') return sum + 50;
      return sum;
    }, 0);
    return Math.round(totalWeight / taskList.length);
  };

  const getSubProgress = (subId: string) => calculateProgress(state.tasks.filter(t => t.subCategoryId === subId));
  const getMainProgress = (mainId: string) => {
    const subIds = state.subCategories.filter(s => s.mainCategoryId === mainId).map(s => s.id);
    return calculateProgress(state.tasks.filter(t => subIds.includes(t.subCategoryId)));
  };

  const deleteMainCategory = (mainId: string) => {
    state.mainCategories = state.mainCategories.filter(m => m.id !== mainId);
    const subIds = state.subCategories.filter(s => s.mainCategoryId === mainId).map(s => s.id);
    state.subCategories = state.subCategories.filter(s => s.mainCategoryId !== mainId);
    state.tasks = state.tasks.filter(t => !subIds.includes(t.subCategoryId));
  };

  const deleteSubCategory = (subId: string) => {
    state.subCategories = state.subCategories.filter(s => s.id !== subId);
    state.tasks = state.tasks.filter(t => t.subCategoryId !== subId);
  };

  return {
    state, initStoreFromFile, importDataToStore, getSubProgress, getMainProgress,
    deleteMainCategory, deleteSubCategory
  };
}