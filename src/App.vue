<template>
  <div class="app-shell">
    
    <header class="app-nav-header">
      <div class="brand">
        <span class="logo">🪷</span>
        <h1>一心的禅意看板</h1>
      </div>
      
      <nav class="nav-menu">
        <button :class="{ active: currentView === 'target' }" @click="currentView = 'target'">🎯 目标总览</button>
        <button :class="{ active: currentView === 'list' }" @click="currentView = 'list'">🗂️ 事项清单</button>
        <button :class="{ active: currentView === 'calendar' }" @click="currentView = 'calendar'">📅 日历统计</button>
      </nav>

      <div class="data-actions">
        <input type="file" ref="fileInput" accept=".json" style="display: none;" @change="handleImport" />
        <button class="action-btn" @click="triggerFileInput" title="从 JSON 文件恢复数据">📥 导入</button>
        <button class="action-btn" @click="handleExport" title="将当前数据下载为 JSON 备份">📤 导出备份</button>
        <div class="storage-badge linked">● 自动保存运行中</div>
      </div>
    </header>

    <main class="app-body">
      <KeepAlive>
        <component :is="currentComp" />
      </KeepAlive>
    </main>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import TargetView from './views/TargetView.vue';
import ListView from './views/ListView.vue';
import CalendarView from './views/CalendarView.vue';
import { exportToJson } from './hooks/storage';
import { useTaskStore } from './hooks/useTaskStore';

const currentView = ref('target');
const { state, initStoreFromFile, importDataToStore } = useTaskStore();
const fileInput = ref(null);

const currentComp = computed(() => {
  if (currentView.value === 'list') return ListView;
  if (currentView.value === 'calendar') return CalendarView;
  return TargetView;
});

onMounted(() => { initStoreFromFile(); });
const handleExport = () => { exportToJson(state); };
const triggerFileInput = () => { fileInput.value.click(); };

const handleImport = (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const importedData = JSON.parse(e.target.result);
      if (confirm('警告：导入数据将完全覆盖当前所有内容。是否继续？')) {
        importDataToStore(importedData);
        alert('🎉 禅意数据导入成功！');
      }
    } catch (err) { alert('❌ 导入失败：JSON 格式不正确'); }
  };
  reader.readAsText(file);
  event.target.value = '';
};
</script>

<style>
body { margin: 0; background-color: #f5f5f7; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
.app-shell { display: flex; flex-direction: column; min-height: 100vh; }
.app-nav-header { display: flex; justify-content: space-between; align-items: center; background-color: rgba(255, 255, 255, 0.85); backdrop-filter: blur(12px); padding: 14px 30px; border-bottom: 1px solid rgba(0,0,0,0.06); position: sticky; top: 0; z-index: 100; }
.brand { display: flex; align-items: center; gap: 8px; }
.brand h1 { margin: 0; font-size: 18px; color: #354a5f; font-weight: 700; letter-spacing: 1px; } /* 莫兰迪深青灰 */
.logo { font-size: 22px; }
.nav-menu { display: flex; background: rgba(0,0,0,0.04); padding: 4px; border-radius: 10px; gap: 4px; }
.nav-menu button { background: transparent; color: #515154; border: none; padding: 6px 18px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; outline: none; }
.nav-menu button.active { background: white; color: #354a5f; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
.data-actions { display: flex; align-items: center; gap: 12px; }
.action-btn { background: white; border: 1px solid rgba(0,0,0,0.08); padding: 6px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; color: #1d1d1f; cursor: pointer; transition: 0.2s; outline: none; }
.action-btn:hover { background: #f5f5f7; }
.storage-badge { font-size: 11px; color: #515154; background: rgba(0,0,0,0.04); padding: 5px 12px; border-radius: 20px; font-weight: 500; }
.storage-badge.linked { color: #5d7b6f; background: #eef3f0; border: 1px solid #c9d8d1; }
.app-body { flex: 1; }
</style>