<template>
  <div class="calendar-container">
    
    <div class="apple-panel week-calendar-card">
      <div class="calendar-header">
        <h3>📅 本周展项成果轴</h3>
        <span class="current-week-label">仅记录结单日</span>
      </div>
      <div class="week-grid">
        <div v-for="day in weekDays" :key="day.date" class="day-column" :class="{ 'is-today': day.isToday }">
          <div class="day-header">
            <span class="weekday">{{ day.label }}</span>
            <span class="day-number">{{ day.dateSplit }}</span>
          </div>
          <div class="day-tasks-count-zone">
            <div v-if="getCompletedCountForDate(day.date) > 0" class="zen-count-badge">
              ✨ {{ getCompletedCountForDate(day.date) }} 项完成
            </div>
            <div v-else class="zen-dot-placeholder">·</div>
          </div>
        </div>
      </div>
    </div>

    <div class="apple-panel schedule-plan-panel">
      <div class="calendar-header">
        <h3>🗒️ 周期日程待办计划</h3>
        <span class="current-week-label-green">聚焦未完成事宜</span>
      </div>
      
      <div class="schedule-grid">
        <div class="schedule-bucket">
          <div class="bucket-title">⚡ 本日聚焦</div>
          <div class="bucket-list">
            <div v-for="t in schedulePlan.today" :key="t.id" class="plan-item" :class="t.status">
              <span class="status-indicator"></span>
              <p class="plan-name" :title="t.name">{{ t.name }}</p>
            </div>
            <div v-if="schedulePlan.today.length === 0" class="plan-empty">今日无挂心事</div>
          </div>
        </div>

        <div class="schedule-bucket">
          <div class="bucket-title">📅 本周待做</div>
          <div class="bucket-list">
            <div v-for="t in schedulePlan.week" :key="t.id" class="plan-item" :class="t.status">
              <span class="status-indicator"></span>
              <p class="plan-name" :title="t.name">{{ t.name }}</p>
            </div>
            <div v-if="schedulePlan.week.length === 0" class="plan-empty">本周已无积压</div>
          </div>
        </div>

        <div class="schedule-bucket">
          <div class="bucket-title">🌊 本月推进</div>
          <div class="bucket-list">
            <div v-for="t in schedulePlan.month" :key="t.id" class="plan-item" :class="t.status">
              <span class="status-indicator"></span>
              <p class="plan-name" :title="t.name">{{ t.name }}</p>
            </div>
            <div v-if="schedulePlan.month.length === 0" class="plan-empty">本月规划已清</div>
          </div>
        </div>

        <div class="schedule-bucket">
          <div class="bucket-title">🏔️ 本年宏观</div>
          <div class="bucket-list">
            <div v-for="t in schedulePlan.year" :key="t.id" class="plan-item" :class="t.status">
              <span class="status-indicator"></span>
              <p class="plan-name" :title="t.name">{{ t.name }}</p>
            </div>
            <div v-if="schedulePlan.year.length === 0" class="plan-empty">暂无年度长线</div>
          </div>
        </div>
      </div>
    </div>

    <div class="apple-panel stats-header-card">
      <div class="control-area">
        <h3 class="left-aligned-title">📊 周期数据历史大盘</h3>
        
        <div class="quick-filters">
          <button class="apple-btn small" :class="{ active: activeRangeType === 'week' }" @click="setRange('week')">本周</button>
          <button class="apple-btn small" :class="{ active: activeRangeType === 'month' }" @click="setRange('month')">本月</button>
          <button class="apple-btn small" :class="{ active: activeRangeType === 'year' }" @click="setRange('year')">本年</button>
          
          <div class="date-inputs">
            <input type="date" v-model="dateRange.start" class="zen-date-input" @change="activeRangeType = 'custom'" />
            <span class="divider-text">至</span>
            <input type="date" v-model="dateRange.end" class="zen-date-input" @change="activeRangeType = 'custom'" />
          </div>
        </div>

        <div class="advanced-filters">
          <label class="income-toggle-bar">
            <input type="checkbox" v-model="isIncomeMode" />
            <span class="toggle-text">💰 仅展示有收入的事项</span>
          </label>
        </div>
      </div>
      
      <div class="metrics-grid">
        <div class="metric-item">
          <span class="label">选定期内总事项</span>
          <div class="value-wrap"><span class="value">{{ periodMetrics.total }}</span><span class="unit">项</span></div>
        </div>
        <div class="metric-item">
          <span class="label">选定期完成率</span>
          <div class="value-wrap"><span class="value highlight-blue">{{ periodMetrics.completionRate }}</span><span class="unit highlight-blue">%</span></div>
        </div>
        <div class="metric-item financial-card">
          <span class="label">💳 选定期已结算收入</span>
          <div class="value-wrap">
            <span class="value highlight-gold">¥{{ periodMetrics.totalIncome }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="apple-panel chart-card">
      <h3>📈 选定期事项状态分布状态</h3>
      <div class="bar-chart">
        <div class="chart-row">
          <span class="row-label">已结束 ({{ periodMetrics.done }})</span>
          <div class="bar-wrap"><div class="bar done-bar" :style="{ width: periodMetrics.donePercent + '%' }"></div></div>
        </div>
        <div class="chart-row">
          <span class="row-label">进行中 ({{ periodMetrics.doing }})</span>
          <div class="bar-wrap"><div class="bar doing-bar" :style="{ width: periodMetrics.doingPercent + '%' }"></div></div>
        </div>
        <div class="chart-row">
          <span class="row-label">未开始 ({{ periodMetrics.todo }})</span>
          <div class="bar-wrap"><div class="bar todo-bar" :style="{ width: periodMetrics.todoPercent + '%' }"></div></div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useTaskStore } from '../hooks/useTaskStore';

const { state } = useTaskStore();
const activeRangeType = ref('month');
const isIncomeMode = ref(false);

const getWeekDays = () => {
  const now = new Date();
  let day = now.getDay() || 7; 
  const monday = new Date(now); monday.setDate(now.getDate() - day + 1);
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  return days.map((label, index) => {
    const date = new Date(monday); date.setDate(monday.getDate() + index);
    const dateStr = date.toISOString().split('T')[0];
    return { label, date: dateStr, dateSplit: date.getDate(), isToday: dateStr === now.toISOString().split('T')[0] };
  });
};
const weekDays = ref(getWeekDays());

const getCompletedCountForDate = (dateStr) => {
  return state.tasks.filter(t => t.endTime === dateStr && t.status === 'done').length;
};

const todayObj = new Date();
const dateRange = reactive({
  start: new Date(todayObj.getFullYear(), todayObj.getMonth(), 1).toISOString().split('T')[0],
  end: new Date(todayObj.getFullYear(), todayObj.getMonth() + 1, 0).toISOString().split('T')[0]
});

const setRange = (type) => {
  activeRangeType.value = type;
  const current = new Date();
  if (type === 'week') {
    const day = current.getDay() || 7;
    const start = new Date(current); start.setDate(current.getDate() - day + 1);
    const end = new Date(current); end.setDate(start.getDate() + 6);
    dateRange.start = start.toISOString().split('T')[0]; dateRange.end = end.toISOString().split('T')[0];
  } else if (type === 'month') {
    dateRange.start = new Date(current.getFullYear(), current.getMonth(), 1).toISOString().split('T')[0];
    dateRange.end = new Date(current.getFullYear(), current.getMonth() + 1, 0).toISOString().split('T')[0];
  } else if (type === 'year') {
    dateRange.start = `${current.getFullYear()}-01-01`; dateRange.end = `${current.getFullYear()}-12-31`;
  }
};

const schedulePlan = computed(() => {
  const nowStr = new Date().toISOString().split('T')[0];
  const current = new Date();
  const day = current.getDay() || 7;
  const mon = new Date(current); mon.setDate(current.getDate() - day + 1); mon.setHours(0,0,0,0);
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6); sun.setHours(23,59,59,999);
  
  const uncompleted = state.tasks.filter(t => t.status !== 'done');

  return {
    today: uncompleted.filter(t => t.startTime <= nowStr && t.endTime >= nowStr),
    week: uncompleted.filter(t => {
      const endT = new Date(t.endTime); return endT >= mon && endT <= sun;
    }),
    month: uncompleted.filter(t => {
      const endT = new Date(t.endTime);
      return endT.getFullYear() === current.getFullYear() && endT.getMonth() === current.getMonth();
    }),
    year: uncompleted.filter(t => {
      const endT = new Date(t.endTime); return endT.getFullYear() === current.getFullYear();
    })
  };
});

const baseFilteredTasks = computed(() => {
  return state.tasks.filter(task => {
    const inRange = task.startTime >= dateRange.start && task.startTime <= dateRange.end;
    const matchIncome = isIncomeMode.value ? task.hasIncome === true : true;
    return inRange && matchIncome;
  });
});

const periodMetrics = computed(() => {
  const total = baseFilteredTasks.value.length;
  const todo = baseFilteredTasks.value.filter(t => t.status === 'todo').length;
  const doing = baseFilteredTasks.value.filter(t => t.status === 'doing').length;
  const done = baseFilteredTasks.value.filter(t => t.status === 'done').length;
  const totalIncome = baseFilteredTasks.value.filter(t => t.status === 'done').reduce((sum, task) => sum + (task.incomeValue || 0), 0);

  return {
    total, todo, doing, done, totalIncome,
    completionRate: total > 0 ? Math.round((done / total) * 100) : 0,
    todoPercent: total > 0 ? (todo / total) * 100 : 0,
    doingPercent: total > 0 ? (doing / total) * 100 : 0,
    donePercent: total > 0 ? (done / total) * 100 : 0,
  };
});
</script>

<style scoped>
.calendar-container { padding: 40px; background-color: #f5f5f7; min-height: calc(100vh - 70px); box-sizing: border-box; }
.apple-panel { background: rgba(255, 255, 255, 0.65); backdrop-filter: blur(20px); border: 1px solid rgba(255, 255, 255, 0.8); border-radius: 20px; padding: 24px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.03); margin-bottom: 24px; color: #1d1d1f !important; }

/* 强制所有 h3 左对齐 */
.apple-panel h3 { margin: 0 0 16px 0; font-size: 18px; color: #354a5f !important; font-weight: 700; text-align: left; width: 100%; }

.calendar-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.calendar-header h3 { margin: 0; width: auto; } /* 顶部带标签的区域复原 */
.current-week-label { font-size: 12px; color: #515154 !important; background: rgba(0,0,0,0.04); padding: 4px 10px; border-radius: 6px; font-weight: 600; }
.current-week-label-green { font-size: 12px; color: #276749 !important; background: #e6fffa; padding: 4px 10px; border-radius: 6px; font-weight: 600; }

.week-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 14px; }
.day-column { background: rgba(255, 255, 255, 0.4); border-radius: 14px; padding: 12px; min-height: 80px; border: 1px solid rgba(0,0,0,0.02); display: flex; flex-direction: column; justify-content: space-between; }
.day-column.is-today { background: rgba(53, 74, 95, 0.04); border-color: rgba(53, 74, 95, 0.15); }
.day-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(0,0,0,0.02); padding-bottom: 4px; }
.weekday { font-size: 11px; color: #86868b !important; font-weight: 600; }
.day-number { font-size: 16px; font-weight: 700; color: #1d1d1f !important; }
.day-column.is-today .day-number { color: #0071e3 !important; }

.day-tasks-count-zone { display: flex; justify-content: center; align-items: center; padding: 10px 0 4px 0; }
.zen-count-badge { background-color: #eef3f0; color: #5d7b6f !important; font-size: 12px; font-weight: 700; border: 1px solid rgba(93, 123, 111, 0.2); padding: 4px 8px; border-radius: 8px; text-align: center; width: 100%; box-shadow: 0 1px 4px rgba(0,0,0,0.01); }
.zen-dot-placeholder { color: #d2d2d7 !important; font-size: 14px; font-weight: 700; }

.schedule-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
.schedule-bucket { background: rgba(255,255,255,0.4); border-radius: 14px; border: 1px solid rgba(0,0,0,0.02); padding: 16px; display: flex; flex-direction: column; min-height: 220px; }
.bucket-title { font-size: 13px; font-weight: 700; color: #354a5f !important; border-bottom: 2px solid rgba(53,74,95,0.1); padding-bottom: 8px; margin-bottom: 12px; text-align: left; }
.bucket-list { display: flex; flex-direction: column; gap: 8px; flex: 1; overflow-y: auto; }

.plan-item { background: white; padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(0,0,0,0.02); display: flex; align-items: center; gap: 8px; box-shadow: 0 2px 6px rgba(0,0,0,0.01); }
.status-indicator { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
.plan-item.todo .status-indicator { background-color: #a1a1a6; }
.plan-item.doing .status-indicator { background-color: #f59e0b; }
.plan-name { margin: 0; font-size: 13px; font-weight: 600; color: #1d1d1f !important; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: left; }
.plan-empty { text-align: center; color: #d2d2d7 !important; font-size: 12px; margin: auto; font-weight: 500; }

.stats-header-card { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 30px; }

/* 控制面板严格左对齐 */
.control-area { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
.left-aligned-title { text-align: left; width: 100%; margin: 0 0 4px 0 !important; }

.quick-filters { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.zen-date-input { background-color: #ffffff !important; border: 1px solid rgba(0,0,0,0.08) !important; border-radius: 8px; padding: 5px 12px; font-size: 13px; color: #1d1d1f !important; color-scheme: light !important; outline: none; -webkit-appearance: none; appearance: none; }
.date-inputs { display: flex; align-items: center; gap: 8px; margin-left: 6px; }
.divider-text { color: #86868b; font-size: 13px; }
.income-toggle-bar { display: flex; align-items: center; gap: 8px; cursor: pointer; background: #fff8e6; border: 1px solid rgba(245,158,11,0.15); padding: 6px 12px; border-radius: 8px; width: fit-content; }
.toggle-text { font-size: 12px; color: #b45309; font-weight: 600; }

.metrics-grid { display: flex; gap: 28px; flex-wrap: wrap; }
.metric-item { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; }
.metric-item .label { font-size: 12px; color: #86868b !important; font-weight: 500; }
.value-wrap { display: flex; align-items: baseline; gap: 2px; }
.metric-item .value { font-size: 30px; font-weight: 700; color: #1d1d1f !important; line-height: 1; }
.metric-item .unit { font-size: 13px; color: #86868b; font-weight: 600; }
.highlight-blue { color: #354a5f !important; }
.highlight-gold { color: #d69e2e !important; }
.financial-card { background: rgba(214, 158, 46, 0.06); padding: 12px 20px; border-radius: 14px; border: 1px solid rgba(214, 158, 46, 0.15); }

.bar-chart { display: flex; flex-direction: column; gap: 16px; margin-top: 10px; }
.chart-row { display: flex; align-items: center; gap: 16px; }
.row-label { width: 90px; font-size: 13px; color: #515154 !important; text-align: right; font-weight: 600; }
.bar-wrap { flex: 1; background: rgba(0,0,0,0.04); height: 12px; border-radius: 8px; overflow: hidden; }
.bar { height: 100%; border-radius: 8px; transition: width 0.6s ease; }
.todo-bar { background: linear-gradient(90deg, #d2d2d7, #a1a1a6); }
.doing-bar { background: linear-gradient(90deg, #fcd34d, #f59e0b); }
.done-bar { background: linear-gradient(90deg, #6ee7b7, #10b981); }

.apple-btn { background: #fff; border: 1px solid rgba(0,0,0,0.08); padding: 6px 14px; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer; color: #1d1d1f !important; transition: 0.2s; outline: none; }
.apple-btn:hover { background: #f5f5f7; }
.apple-btn.active { background: #354a5f; color: white !important; border-color: transparent; }
</style>