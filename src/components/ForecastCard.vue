<template>
  <div class="forecast-card" :class="['weather-' + day.weather, { 'is-today': isToday }]">
    <div class="day-label">{{ dayLabel }}</div>
    <div class="weather-icon">{{ weatherIcon }}</div>
    <div class="temp-range">
      <span class="temp-high">{{ day.tempHigh }}°</span>
      <span class="temp-divider">/</span>
      <span class="temp-low">{{ day.tempLow }}°</span>
    </div>
    <div class="weather-desc">{{ day.weatherDesc }}</div>
    <div class="weather-meta">
      <span class="meta-item">💧 {{ day.humidity }}%</span>
      <span class="meta-item">💨 {{ day.windSpeed }}km/h</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { WEATHER_CONFIG } from '../data/cities'

const props = defineProps({
  day: { type: Object, required: true },
  isToday: { type: Boolean, default: false }
})

const WEEK_DAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

const dayLabel = computed(() => {
  if (props.isToday) return '今天'
  return WEEK_DAYS[props.day.date.getDay()]
})

const weatherIcon = computed(() => WEATHER_CONFIG[props.day.weather]?.icon || '🌤️')
</script>

<style scoped>
.forecast-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 10px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  transition: all 0.3s ease;
  cursor: default;
  min-width: 80px;
  flex: 1;
}

.forecast-card:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-3px);
}

.forecast-card.is-today {
  background: rgba(99, 179, 237, 0.2);
  border-color: rgba(99, 179, 237, 0.5);
}

.day-label {
  font-size: 12px;
  font-weight: 600;
  color: rgba(255,255,255,0.7);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.weather-icon {
  font-size: 24px;
  line-height: 1;
}

.temp-range {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 13px;
  font-weight: 500;
}

.temp-high { color: #FDD835; }
.temp-divider { color: rgba(255,255,255,0.3); }
.temp-low { color: rgba(255,255,255,0.5); }

.weather-desc {
  font-size: 11px;
  color: rgba(255,255,255,0.6);
  white-space: nowrap;
}

.weather-meta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.meta-item {
  font-size: 10px;
  color: rgba(255,255,255,0.5);
  white-space: nowrap;
}
</style>
