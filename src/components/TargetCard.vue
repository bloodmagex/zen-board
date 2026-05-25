<template>
  <div class="apple-card">
    <div class="card-header">
      <div class="title-wrap">
        <span class="icon">🎯</span>
        <span class="title">{{ title }}</span>
        <span v-if="hasIncome" class="income-badge">产出型</span>
      </div>
      <span class="task-count">{{ taskCount }} 项事宜</span>
    </div>

    <div class="card-body">
      <div class="progress-info">
        <span class="percent-text">{{ progress }}%</span>
        <span class="status-text">{{ progress === 100 ? '已达成' : '推进中' }}</span>
      </div>
      
      <div class="progress-track">
        <div class="progress-fill" :style="{ width: progress + '%' }"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: String,
  progress: Number,
  hasIncome: Boolean,
  taskCount: Number
});
</script>

<style scoped>
.apple-card {
  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04), inset 0 1px 0 rgba(255, 255, 255, 1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.apple-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.title {
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f; /* 苹果深空灰 */
  letter-spacing: 0.5px;
}

.income-badge {
  background: rgba(44, 92, 132, 0.1);
  color: #2c5c84;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 500;
}

.task-count {
  font-size: 12px;
  color: #86868b;
  font-weight: 500;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 8px;
}

.percent-text {
  font-size: 28px;
  font-weight: 700;
  color: #1d1d1f;
  line-height: 1;
}

.status-text {
  font-size: 13px;
  color: #86868b;
  font-weight: 500;
}

/* 胶囊轨道 */
.progress-track {
  height: 12px;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 10px;
  overflow: hidden;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.05);
}

/* 胶囊填充 */
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #809bb0, #2c5c84);
  border-radius: 10px;
  transition: width 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}
</style>