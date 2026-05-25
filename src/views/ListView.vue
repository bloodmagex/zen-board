<template>
  <div class="list-container">
    
    <aside class="apple-sidebar">
      <div class="sidebar-header">
        <h3>🗂️ 事项索引</h3>
      </div>
      
      <div class="sidebar-menu">
        <div 
          class="menu-item all-item" 
          :class="{ active: activeFilter.type === 'all' }"
          @click="setFilterAll"
        >
          <span class="icon">📋</span>
          <span class="text">全部清单事项</span>
        </div>

        <div class="divider"></div>

        <div v-for="main in state.mainCategories" :key="main.id" class="menu-group">
          <div 
            class="group-title" 
            :class="{ active: activeFilter.type === 'main' && activeFilter.mainId === main.id }"
            @click="setFilterMain(main.id)"
          >
            <span class="folder-icon">📁</span>
            {{ main.name }}
          </div>
          <div class="sub-menu">
            <div 
              v-for="sub in state.subCategories.filter(s => s.mainCategoryId === main.id)" 
              :key="sub.id" 
              class="menu-item sub-item"
              :class="{ active: activeFilter.type === 'sub' && activeFilter.subId === sub.id }"
              @click="setFilterSub(main.id, sub.id)"
            >
              <span class="dot"></span>
              <span class="text">{{ sub.name }}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>

    <main class="apple-main-content">
      <div class="content-header">
        <h2 class="page-title">{{ currentFilterTitle }}</h2>
        
        <div class="action-group">
          <span v-if="activeFilter.type !== 'sub'" class="help-text">
            👈 请在左侧选择具体的二级分类以添加事项
          </span>
          <button 
            class="apple-btn primary" 
            :disabled="activeFilter.type !== 'sub'"
            @click="openTaskModal()"
          >
            <span class="icon">＋</span> 新增具体事项
          </button>
        </div>
      </div>

      <div class="apple-panel">
        <div v-if="paginatedTasks.length === 0" class="empty-state">
          <div class="empty-icon">📭</div>
          <p>当前视图下没有任何事项</p>
        </div>

        <div class="task-table" v-else>
          <div class="table-row header">
            <div class="col-name">事项名称</div>
            <div class="col-path">归属路径</div>
            <div class="col-date">周期时间</div>
            <div class="col-status">当前状态</div>
            <div class="col-action">操作</div>
          </div>

          <div v-for="task in paginatedTasks" :key="task.id" class="table-row">
            <div class="col-name" :class="{ 'is-done': task.status === 'done' }">
              {{ task.name }}
              <span v-if="task.hasIncome" class="income-tag-badge">¥{{ task.incomeValue }}</span>
            </div>
            
            <div class="col-path">
              <span class="path-badge">{{ getMainNameBySubId(task.subCategoryId) }}</span>
              <span class="path-divider">/</span>
              <span class="path-badge sub">{{ getSubName(task.subCategoryId) }}</span>
            </div>
            
            <div class="col-date">{{ task.startTime.slice(5) }} 至 {{ task.endTime.slice(5) }}</div>
            
            <div class="col-status">
              <select v-model="task.status" class="zen-status-select" :class="task.status">
                <option value="todo">未开始</option>
                <option value="doing">进行中</option>
                <option value="done">已结束</option>
              </select>
            </div>
            
            <div class="col-action">
              <button class="action-btn edit" @click="openTaskModal(task)">修改</button>
              <button class="action-btn delete" @click="deleteTask(task.id)">删除</button>
            </div>
          </div>
        </div>

        <div class="pagination-bar" v-if="totalPages > 1">
          <button class="page-btn" :disabled="pagination.current === 1" @click="changePage(-1)">上一页</button>
          <span class="page-info">{{ pagination.current }} / {{ totalPages }}</span>
          <button class="page-btn" :disabled="pagination.current === totalPages" @click="changePage(1)">下一页</button>
        </div>
      </div>
    </main>

    <div v-if="modal.show" class="apple-modal-overlay" @click.self="closeModal">
      <div class="apple-modal">
        <h3>{{ modal.isEdit ? '修改事项配置' : '新增事项' }}</h3>
        
        <div class="form-item" v-if="modal.isEdit">
          <label>归属分类 (可变更)</label>
          <select v-model="modal.form.subCategoryId" class="zen-input zen-select">
            <option v-for="s in state.subCategories" :key="s.id" :value="s.id">
              {{ getMainName(s.mainCategoryId) }} ➜ {{ s.name }}
            </option>
          </select>
        </div>
        <div class="form-item" v-else>
          <label>当前归属路径</label>
          <div class="locked-path-display">
            {{ getMainNameBySubId(activeFilter.subId) }} ➜ {{ getSubName(activeFilter.subId) }}
          </div>
        </div>

        <div class="form-item">
          <label>具体事项内容</label>
          <input type="text" v-model="modal.form.name" class="zen-input" placeholder="输入要完成的工作内容..." />
        </div>

        <div class="form-item checkbox-container">
          <label class="apple-checkbox-label">
            <input type="checkbox" v-model="modal.form.hasIncome" />
            <span class="checkbox-label-text">💰 该事项是否产生额外收入？</span>
          </label>
        </div>

        <div class="form-item animation-slide" v-if="modal.form.hasIncome">
          <label>具体收入金额 (元)</label>
          <input type="number" v-model.number="modal.form.incomeValue" class="zen-input" placeholder="0.00" min="0" />
        </div>

        <div class="form-row">
          <div class="form-item"><label>开始时间</label><input type="date" v-model="modal.form.startTime" class="zen-input" /></div>
          <div class="form-item"><label>预计结束</label><input type="date" v-model="modal.form.endTime" class="zen-input" /></div>
        </div>

        <div class="modal-actions">
          <button class="apple-btn ghost" @click="closeModal">取消</button>
          <button class="apple-btn primary" @click="saveTask" :disabled="!isFormValid">确定</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, computed } from 'vue';
import { useTaskStore } from '../hooks/useTaskStore';

const { state } = useTaskStore();

// --- 基础工具 ---
const getMainName = (id) => state.mainCategories.find(m => m.id === id)?.name || '未知大类';
const getSubName = (id) => state.subCategories.find(s => s.id === id)?.name || '未知分类';
const getMainNameBySubId = (subId) => {
  const sub = state.subCategories.find(s => s.id === subId);
  return sub ? getMainName(sub.mainCategoryId) : '';
};

// --- 🍎 核心新增：左侧侧边栏筛选逻辑 ---
const activeFilter = reactive({ type: 'all', mainId: null, subId: null });
const pagination = reactive({ current: 1, size: 10 }); // 每页10条数据

const setFilterAll = () => { activeFilter.type = 'all'; activeFilter.mainId = null; activeFilter.subId = null; pagination.current = 1; };
const setFilterMain = (mainId) => { activeFilter.type = 'main'; activeFilter.mainId = mainId; activeFilter.subId = null; pagination.current = 1; };
const setFilterSub = (mainId, subId) => { activeFilter.type = 'sub'; activeFilter.mainId = mainId; activeFilter.subId = subId; pagination.current = 1; };

const currentFilterTitle = computed(() => {
  if (activeFilter.type === 'all') return '全部清单事项';
  if (activeFilter.type === 'main') return `大类：${getMainName(activeFilter.mainId)}`;
  if (activeFilter.type === 'sub') return `${getMainName(activeFilter.mainId)} / ${getSubName(activeFilter.subId)}`;
  return '';
});

// 数据过滤管道
const filteredTasks = computed(() => {
  let list = state.tasks;
  if (activeFilter.type === 'main') {
    const subIds = state.subCategories.filter(s => s.mainCategoryId === activeFilter.mainId).map(s => s.id);
    list = list.filter(t => subIds.includes(t.subCategoryId));
  } else if (activeFilter.type === 'sub') {
    list = list.filter(t => t.subCategoryId === activeFilter.subId);
  }
  // 翻转数组，让最新添加的任务排在最前面
  return list.slice().reverse();
});

// 分页计算
const totalPages = computed(() => Math.ceil(filteredTasks.value.length / pagination.size) || 1);
const paginatedTasks = computed(() => {
  const start = (pagination.current - 1) * pagination.size;
  return filteredTasks.value.slice(start, start + pagination.size);
});
const changePage = (step) => {
  const newPage = pagination.current + step;
  if (newPage >= 1 && newPage <= totalPages.value) pagination.current = newPage;
};

// --- 弹窗与表单逻辑 ---
const modal = reactive({
  show: false, isEdit: false, editId: null,
  form: { subCategoryId: '', name: '', startTime: '', endTime: '', hasIncome: false, incomeValue: 0 }
});

// 验证（新增时无需判断分类是否选择，因为已经被锁定传值了）
const isFormValid = computed(() => modal.form.subCategoryId && modal.form.name.trim() !== '');

const openTaskModal = (task = null) => {
  if (task) {
    // 修改模式
    modal.isEdit = true; modal.editId = task.id; modal.form = { ...task };
  } else {
    // 新增模式：直接把 subCategoryId 锁死为左侧选中的二级分类
    modal.isEdit = false; modal.editId = null;
    modal.form = { 
      subCategoryId: activeFilter.subId, // <--- 核心：自动绑定
      name: '', hasIncome: false, incomeValue: 0,
      startTime: new Date().toISOString().split('T')[0], 
      endTime: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
    };
  }
  modal.show = true;
};
const closeModal = () => modal.show = false;

const saveTask = () => {
  if (!isFormValid.value) return;
  if (!modal.form.hasIncome) modal.form.incomeValue = 0; 
  if (modal.isEdit) {
    const index = state.tasks.findIndex(t => t.id === modal.editId);
    if (index !== -1) state.tasks[index] = { ...state.tasks[index], ...modal.form };
  } else {
    state.tasks.push({ id: 't_' + Date.now(), status: 'todo', ...modal.form });
    // 添加完成后自动切回第一页查看最新数据
    pagination.current = 1;
  }
  closeModal();
};

const deleteTask = (id) => {
  if(confirm('确定要删除该事项吗？')) {
    const index = state.tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      state.tasks.splice(index, 1);
      // 防止删除最后一页的最后一条数据时，页码越界
      if (pagination.current > totalPages.value) pagination.current = totalPages.value || 1;
    }
  }
};
</script>

<style scoped>
/* 整体双栏布局 */
.list-container { 
  display: flex; gap: 24px; padding: 30px; 
  background-color: #f5f5f7; min-height: calc(100vh - 70px); box-sizing: border-box; 
}

/* 左侧分类树侧边栏 */
.apple-sidebar {
  width: 260px; flex-shrink: 0;
  background: rgba(255,255,255,0.65); backdrop-filter: blur(20px);
  border: 1px solid rgba(0,0,0,0.05); border-radius: 20px;
  padding: 24px 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.02);
  display: flex; flex-direction: column; max-height: calc(100vh - 130px); overflow-y: auto;
}
.sidebar-header h3 { margin: 0 0 20px 10px; font-size: 14px; color: #86868b; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }

.menu-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; cursor: pointer; transition: 0.2s; color: #1d1d1f; font-size: 14px; font-weight: 500; }
.menu-item:hover { background: rgba(0,0,0,0.04); }
.menu-item.active { background: #354a5f; color: white; }

.divider { height: 1px; background: rgba(0,0,0,0.06); margin: 12px 10px; }

.menu-group { margin-bottom: 8px; }
.group-title { padding: 8px 12px; font-size: 14px; font-weight: 600; color: #1d1d1f; cursor: pointer; border-radius: 10px; display: flex; align-items: center; gap: 8px; transition: 0.2s; }
.group-title:hover { background: rgba(0,0,0,0.04); }
.group-title.active { background: rgba(53,74,95,0.1); color: #354a5f; }

.sub-menu { padding-left: 24px; margin-top: 4px; display: flex; flex-direction: column; gap: 4px; }
.sub-item { padding: 8px 12px; font-size: 13px; color: #515154; }
.sub-item .dot { width: 6px; height: 6px; background: #d2d2d7; border-radius: 50%; transition: 0.2s; }
.sub-item.active .dot { background: white; }
.sub-item.active { background: #354a5f; color: white; }

/* 右侧主体内容 */
.apple-main-content { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 24px; }

.content-header { display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.65); padding: 20px 24px; border-radius: 20px; border: 1px solid rgba(0,0,0,0.05); }
.page-title { font-size: 22px; color: #354a5f; margin: 0; font-weight: 700; }

.action-group { display: flex; align-items: center; gap: 16px; }
.help-text { font-size: 13px; color: #86868b; font-weight: 500; }

.apple-btn { background: #ffffff; border: 1px solid rgba(0,0,0,0.06); padding: 10px 20px; border-radius: 10px; font-size: 14px; font-weight: 500; color: #1d1d1f !important; cursor: pointer; transition: 0.2s; display: inline-flex; align-items: center; gap: 6px; outline: none; }
.apple-btn:hover { background: #fdfdfd; box-shadow: 0 4px 16px rgba(0,0,0,0.04); }
.apple-btn.primary { background: #354a5f; color: white !important; border: none; font-weight: 600; }
.apple-btn.primary:disabled { background: #d2d2d7; cursor: not-allowed; opacity: 0.6; box-shadow: none; }
.apple-btn.ghost { background: transparent; border: none; color: #515154 !important; }

/* 数据表格面板 */
.apple-panel { background: rgba(255, 255, 255, 0.65); backdrop-filter: blur(20px); border: 1px solid rgba(0, 0, 0, 0.05); border-radius: 20px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.03); overflow: hidden; display: flex; flex-direction: column; }
.empty-state { text-align: center; padding: 100px 40px; color: #86868b; }
.empty-icon { font-size: 54px; margin-bottom: 16px; opacity: 0.6; }

.task-table { display: flex; flex-direction: column; }
.table-row { display: grid; grid-template-columns: minmax(180px, 3fr) 2.5fr 1.5fr 110px 120px; align-items: center; padding: 16px 24px; border-bottom: 1px solid rgba(0,0,0,0.04); color: #1d1d1f !important; }
.table-row.header { background: rgba(0,0,0,0.02); font-size: 13px; color: #86868b !important; font-weight: 600; }
.col-name { font-weight: 600; display: flex; align-items: center; gap: 8px; font-size: 14px; }
.col-name.is-done { color: #a1a1a6 !important; text-decoration: line-through; }
.income-tag-badge { background: #fff8e6; color: #b45309; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; border: 1px solid rgba(245,158,11,0.2); }
.col-date { color: #86868b; font-size: 13px; }
.col-action { display: flex; gap: 8px; justify-content: flex-end; }

.path-badge { background: rgba(0,0,0,0.04); color: #515154; padding: 4px 8px; border-radius: 6px; font-size: 11px; }
.path-divider { color: #d2d2d7; font-size: 12px; }

/* 彻底防黑框下拉 */
.zen-status-select { width: 100%; padding: 6px 10px; border-radius: 8px; border: 1px solid rgba(0,0,0,0.1) !important; font-size: 13px; font-weight: 600; outline: none; cursor: pointer; -webkit-appearance: none; appearance: none; text-align: center; }
.zen-status-select.todo { background: #f5f5f7 !important; color: #515154 !important; }
.zen-status-select.doing { background: #fff8e6 !important; color: #b45309 !important; }
.zen-status-select.done { background: #e8f5e9 !important; color: #065f46 !important; }

.action-btn { background: none; border: none; cursor: pointer; font-size: 13px; font-weight: 500; padding: 6px 10px; border-radius: 6px; }
.action-btn.edit { color: #354a5f; }
.action-btn.delete { color: #ff3b30; }

/* 分页控制栏 */
.pagination-bar { display: flex; justify-content: center; align-items: center; padding: 16px; border-top: 1px solid rgba(0,0,0,0.04); background: rgba(255,255,255,0.4); gap: 16px; }
.page-btn { background: white; border: 1px solid rgba(0,0,0,0.08); padding: 6px 16px; border-radius: 8px; font-size: 13px; cursor: pointer; color: #1d1d1f; font-weight: 500; transition: 0.2s; }
.page-btn:hover:not(:disabled) { background: #f5f5f7; }
.page-btn:disabled { color: #d2d2d7; cursor: not-allowed; background: transparent; }
.page-info { font-size: 13px; font-weight: 600; color: #515154; }

/* 弹窗及表单 */
.apple-modal-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.2); backdrop-filter: blur(10px); display: flex; justify-content: center; align-items: center; z-index: 999; }
.apple-modal { background: #ffffff; padding: 32px; border-radius: 24px; width: 440px; box-shadow: 0 24px 60px rgba(0,0,0,0.1); color: #1d1d1f !important; }
.apple-modal h3 { margin: 0 0 24px 0; font-size: 18px; text-align: center; }
.form-item { margin-bottom: 20px; }
.form-item label { display: block; font-size: 13px; color: #86868b; margin-bottom: 8px; font-weight: 500; }

/* 新增：锁定状态的路径显示 */
.locked-path-display { background: #f5f5f7; padding: 12px 14px; border-radius: 12px; font-size: 14px; font-weight: 600; color: #354a5f; border: 1px solid rgba(0,0,0,0.05); }

.zen-input { width: 100%; box-sizing: border-box; padding: 12px 14px; border-radius: 12px; border: 1px solid rgba(0,0,0,0.15) !important; background-color: #ffffff !important; color: #1d1d1f !important; font-size: 14px; outline: none; -webkit-appearance: none; appearance: none; }
.zen-input:focus { border-color: #354a5f !important; box-shadow: 0 0 0 3px rgba(53,74,95,0.1); }
.zen-select { background-image: url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23333333%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.4-12.8z%22%2F%3E%3C%2Fsvg%3E') !important; background-repeat: no-repeat !important; background-position: right 14px top 50% !important; background-size: 10px auto !important; }
.form-row { display: flex; gap: 16px; }
.form-row .form-item { flex: 1; }

.checkbox-container { padding: 4px 0; }
.apple-checkbox-label { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.checkbox-label-text { font-size: 13px; color: #1d1d1f; font-weight: 500; }
.modal-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 28px; }
</style>