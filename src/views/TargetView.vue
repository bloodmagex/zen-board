<template>
  <div class="target-container">
    
    <div class="dashboard-layout">
      <div class="dashboard-header">
        <h2 class="page-title">目标看盘</h2>
        <button class="apple-btn primary" @click="openModal('main')">
          <span class="icon">＋</span> 新增目标大类
        </button>
      </div>

      <div v-if="state.mainCategories.length === 0" class="empty-welcome-card">
        <div class="empty-icon">🎯</div>
        <p>当前无任何业务大类。请点击右上角新增目标大类。</p>
      </div>

      <div v-for="main in state.mainCategories" :key="main.id" class="category-block">
        <div class="main-header">
          <div class="title-meta-wrap">
            <h2 class="main-title">{{ main.name }}</h2>
            <button class="apple-btn small ghost" @click="openManageModal('main', main)">⚙️ 管理</button>
          </div>
          <button class="apple-btn small" @click="openModal('sub', main.id)">
            ＋ 添加二级分类
          </button>
        </div>
        
        <TargetCard 
          :title="main.name + ' · 总体进度'"
          :progress="getMainProgress(main.id)"
          :hasIncome="main.hasIncome"
          :taskCount="getMainTaskCount(main.id)"
        />

        <div class="sub-category-grid">
          <div v-for="sub in state.subCategories.filter(s => s.mainCategoryId === main.id)" :key="sub.id" class="sub-card-wrap">
            <div class="sub-header">
              <span class="sub-name-label">└─ {{ sub.name }}</span>
              <button class="apple-btn mini ghost" @click="openManageModal('sub', sub)">⚙️ 管理</button>
            </div>
            <TargetCard 
              :title="sub.name"
              :progress="getSubProgress(sub.id)"
              :hasIncome="false"
              :taskCount="state.tasks.filter(t => t.subCategoryId === sub.id).length"
            />
          </div>
        </div>
      </div>
    </div>

    <div v-if="modal.show" class="apple-modal-overlay" @click.self="closeModal">
      <div class="apple-modal">
        <h3>{{ modal.type === 'main' ? '新增目标大类' : '新增二级分类' }}</h3>
        
        <div class="form-item">
          <label>名称</label>
          <input 
            type="text" 
            v-model="modal.inputValue" 
            :placeholder="modal.type === 'main' ? '如：工作、学习' : '如：UI设计、文案撰写'" 
            class="apple-input-fixed"
            ref="modalInput"
            @keyup.enter="confirmModal"
          />
        </div>

        <div v-if="modal.type === 'main'" class="form-item checkbox-item">
          <label class="apple-checkbox-label">
            <input type="checkbox" v-model="modal.isIncome" />
            <span class="checkbox-text">💰 该大类目是否产生经济收入？</span>
          </label>
        </div>

        <div class="modal-actions">
          <button class="apple-btn ghost" @click="closeModal">取消</button>
          <button class="apple-btn primary" @click="confirmModal" :disabled="!modal.inputValue.trim()">确定</button>
        </div>
      </div>
    </div>

    <div v-if="manageModal.show" class="apple-modal-overlay" @click.self="closeManageModal">
      <div class="apple-modal">
        <h3>管理：{{ manageModal.type === 'main' ? '大类目' : '二级分类' }}</h3>
        
        <div class="form-item">
          <label>修改名称</label>
          <input 
            type="text" 
            v-model="manageModal.name" 
            class="apple-input-fixed" 
            @keyup.enter="confirmRename" 
          />
        </div>

        <div class="danger-zone">
          <span class="danger-title">⚠️ 危险操作</span>
          <p class="danger-desc">
            删除该分类将连带清空其下的所有相关数据，且无法恢复。
          </p>
          <button class="apple-btn danger-action" @click="confirmDelete">
            🗑️ 彻底删除
          </button>
        </div>

        <div class="modal-actions">
          <button class="apple-btn ghost" @click="closeManageModal">取消</button>
          <button class="apple-btn primary" @click="confirmRename" :disabled="!manageModal.name.trim()">保存名称</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { reactive, ref, nextTick } from 'vue';
import TargetCard from '../components/TargetCard.vue';
import { useTaskStore } from '../hooks/useTaskStore';

const { state, getSubProgress, getMainProgress, deleteMainCategory, deleteSubCategory } = useTaskStore();

const modalInput = ref(null);

const getMainTaskCount = (mainId) => {
  const subIds = state.subCategories.filter(s => s.mainCategoryId === mainId).map(s => s.id);
  return state.tasks.filter(t => subIds.includes(t.subCategoryId)).length;
};

// ================= 新增弹窗逻辑 =================
const modal = reactive({ show: false, type: 'main', targetMainId: null, inputValue: '', isIncome: false });

const openModal = (type, mainId = null) => {
  modal.type = type; modal.targetMainId = mainId; modal.inputValue = ''; modal.isIncome = false; modal.show = true;
  nextTick(() => { modalInput.value?.focus(); });
};
const closeModal = () => modal.show = false;

const confirmModal = () => {
  if (!modal.inputValue.trim()) return;
  if (modal.type === 'main') {
    state.mainCategories.push({ id: 'm_' + Date.now(), name: modal.inputValue.trim(), hasIncome: modal.isIncome });
  } else if (modal.type === 'sub' && modal.targetMainId) {
    state.subCategories.push({ id: 's_' + Date.now(), mainCategoryId: modal.targetMainId, name: modal.inputValue.trim() });
  }
  closeModal();
};

// ================= 管理（重命名/删除）弹窗逻辑 =================
const manageModal = reactive({ show: false, type: 'main', id: '', name: '' });

const openManageModal = (type, item) => {
  manageModal.type = type; manageModal.id = item.id; manageModal.name = item.name; manageModal.show = true;
};
const closeManageModal = () => manageModal.show = false;

const confirmRename = () => {
  if (!manageModal.name.trim()) return;
  const list = manageModal.type === 'main' ? state.mainCategories : state.subCategories;
  const item = list.find(i => i.id === manageModal.id);
  if (item) item.name = manageModal.name.trim();
  closeManageModal();
};

const confirmDelete = () => {
  if (confirm(`确定彻底删除吗？底下的事项也会一并清空！`)) {
    if (manageModal.type === 'main') deleteMainCategory(manageModal.id);
    else deleteSubCategory(manageModal.id);
    closeManageModal();
  }
};
</script>

<style scoped>
.target-container { min-height: calc(100vh - 70px); background-color: #f5f5f7; padding: 40px; }

/* 苹果风按钮 */
.apple-btn {
  background: #ffffff; border: 1px solid rgba(0,0,0,0.08); padding: 10px 20px; border-radius: 10px;
  font-size: 14px; font-weight: 500; color: #1d1d1f !important; cursor: pointer; transition: 0.2s;
  display: inline-flex; align-items: center; gap: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.02);
}
.apple-btn:hover { background: #fdfdfd; box-shadow: 0 4px 12px rgba(0,0,0,0.06); }
.apple-btn.primary { background: #0071e3; color: white !important; border: none; }
.apple-btn.primary:hover { background: #0077ed; }
.apple-btn.primary:disabled { background: #a1c9f2; cursor: not-allowed; }
.apple-btn.ghost { background: transparent; box-shadow: none; border: none; color: #515154 !important; }
.apple-btn.ghost:hover { background: rgba(0,0,0,0.05); }
.apple-btn.small { padding: 6px 12px; font-size: 13px; border-radius: 8px; }
.apple-btn.mini { padding: 4px 8px; font-size: 12px; border-radius: 6px; }

/* 布局 */
.dashboard-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
.page-title { font-size: 24px; color: #1d1d1f; margin: 0; font-weight: 700; }
.category-block { background: rgba(255,255,255,0.6); padding: 24px; border-radius: 20px; margin-bottom: 30px; border: 1px solid rgba(255,255,255,0.8); box-shadow: 0 4px 20px rgba(0,0,0,0.02); }
.main-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.title-meta-wrap { display: flex; align-items: center; gap: 12px; }
.main-title { font-size: 20px; font-weight: 600; margin: 0; color: #1d1d1f !important; }
.sub-category-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; margin-top: 20px; }
.sub-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; padding: 0 4px; }
.sub-name-label { font-size: 13px; color: #1d1d1f !important; font-weight: 600; }

.empty-welcome-card { text-align: center; padding: 60px 40px; color: #86868b; background: white; border-radius: 20px; }
.empty-icon { font-size: 54px; margin-bottom: 16px; opacity: 0.6; }

/* 🍎 强行覆盖深色模式的输入框 */
.apple-input-fixed {
  width: 100%; box-sizing: border-box; padding: 12px 16px; border-radius: 10px;
  border: 1px solid rgba(0,0,0,0.15); 
  background-color: #ffffff !important; 
  color: #1d1d1f !important; 
  color-scheme: light !important; 
  font-size: 15px; outline: none; transition: 0.2s;
}
.apple-input-fixed:focus { border-color: #0071e3; box-shadow: 0 0 0 3px rgba(0,113,227,0.1); }

/* 弹窗样式 */
.apple-modal-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.2); backdrop-filter: blur(5px); display: flex; justify-content: center; align-items: center; z-index: 999; }
.apple-modal { background: #ffffff; padding: 32px; border-radius: 20px; width: 380px; box-shadow: 0 20px 50px rgba(0,0,0,0.1); animation: modalPop 0.2s ease-out; color: #1d1d1f !important; }
@keyframes modalPop { 0% { transform: scale(0.95); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
.apple-modal h3 { margin: 0 0 24px 0; font-size: 18px; text-align: center; }
.form-item { margin-bottom: 20px; }
.form-item label { display: block; font-size: 13px; color: #555; margin-bottom: 8px; }

/* 危险区 */
.danger-zone { background: #fef2f2; border: 1px solid #fee2e2; padding: 16px; border-radius: 12px; margin-bottom: 24px; }
.danger-title { font-size: 13px; color: #ef4444; font-weight: 600; display: block; margin-bottom: 4px; }
.danger-desc { font-size: 12px; color: #7f1d1d; margin: 0 0 12px 0; line-height: 1.5; }
.danger-action { width: 100%; justify-content: center; background: #fef2f2; color: #ef4444 !important; border: 1px solid #fca5a5; }
.danger-action:hover { background: #ef4444; color: white !important; }

.modal-actions { display: flex; justify-content: flex-end; gap: 12px; }
.checkbox-item { display: flex; align-items: center; }
.apple-checkbox-label { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.checkbox-text { font-size: 13px; font-weight: 500; }
</style>