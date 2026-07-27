<template>
  <div class="weather-panel glass-panel">
    <!-- 城市搜索 -->
    <div class="search-section">
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="搜索城市..."
          class="search-input"
          @focus="showDropdown = true"
          @blur="onBlur"
          @input="filterCities"
        />
      </div>
      <div v-if="showDropdown && filteredCities.length" class="city-dropdown">
        <div
          v-for="city in filteredCities"
          :key="city.id"
          class="city-option"
          @mousedown.prevent="selectCity(city)"
        >
          <span class="city-name">{{ city.name }}</span>
          <span class="city-country">{{ city.nameEn }}</span>
        </div>
      </div>
    </div>

    <!-- 当前城市和天气 -->
    <div v-if="currentCity" class="current-weather">
      <div class="city-header">
        <h2 class="city-title">{{ currentCity.name }}</h2>
        <span class="city-subtitle">{{ currentCity.nameEn }}, {{ currentCity.country }}</span>
      </div>

      <div v-if="loading" class="loading-placeholder">
        <div class="loading-dots"><span></span><span></span><span></span></div>
        <p>加载天气数据...</p>
      </div>

      <template v-else-if="currentWeather">
        <!-- 主要天气展示 -->
        <div class="main-weather">
          <div class="weather-icon-large">{{ weatherIcon }}</div>
          <div class="temp-display">
            <span class="temp-value">{{ currentWeather.temp }}</span>
            <span class="temp-unit">°C</span>
          </div>
          <div class="weather-description">{{ currentWeather.weatherDesc }}</div>
          <div class="feels-like">体感温度 {{ currentWeather.feelsLike }}°C</div>
        </div>

        <!-- 天气统计 -->
        <div class="weather-stats">
          <div class="stat-item">
            <span class="stat-icon">💧</span>
            <span class="stat-value">{{ currentWeather.humidity }}%</span>
            <span class="stat-label">湿度</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">💨</span>
            <span class="stat-value">{{ currentWeather.windSpeed }}<small>km/h</small></span>
            <span class="stat-label">风速</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">👁️</span>
            <span class="stat-value">{{ currentWeather.visibility }}<small>km</small></span>
            <span class="stat-label">能见度</span>
          </div>
          <div class="stat-item">
            <span class="stat-icon">🌡️</span>
            <span class="stat-value">{{ currentWeather.pressure }}<small>hPa</small></span>
            <span class="stat-label">气压</span>
          </div>
        </div>

        <!-- 日出日落 -->
        <div class="sun-times">
          <div class="sun-item">
            <span>🌅</span>
            <span>日出 {{ sunriseTime }}</span>
          </div>
          <div class="sun-divider"></div>
          <div class="sun-item">
            <span>🌇</span>
            <span>日落 {{ sunsetTime }}</span>
          </div>
        </div>

        <!-- 7天预报 -->
        <div class="forecast-section">
          <h3 class="forecast-title">未来 7 天预报</h3>
          <div class="forecast-grid">
            <ForecastCard
              v-for="(day, i) in forecast"
              :key="i"
              :day="day"
              :is-today="i === 0"
            />
          </div>
        </div>
      </template>
    </div>

    <!-- 空状态：未选择城市 -->
    <div v-else class="empty-state">
      <div class="empty-icon">🌍</div>
      <p class="empty-title">点击地球上的城市</p>
      <p class="empty-sub">或搜索城市名称查看天气</p>
      <div class="quick-cities">
        <span class="quick-label">热门城市：</span>
        <button v-for="city in quickCities" :key="city.id" class="quick-btn" @click="selectCity(city)">
          {{ city.name }}
        </button>
      </div>
    </div>

    <!-- 演示模式提示 -->
    <div class="demo-badge">
      <span>🔑</span> 演示模式 —
      <a href="https://openweathermap.org/api" target="_blank">获取 API Key</a>
      后创建 <code>.env</code> 文件
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { MAJOR_CITIES, WEATHER_CONFIG } from '../data/cities'
import ForecastCard from './ForecastCard.vue'

const props = defineProps({
  currentCity:    { type: Object, default: null },
  currentWeather: { type: Object, default: null },
  forecast:       { type: Array,  default: () => [] },
  loading:        { type: Boolean, default: false }
})

const emit = defineEmits(['citySelected'])

const searchQuery  = ref('')
const showDropdown = ref(false)

const filteredCities = computed(() => {
  if (!searchQuery.value.trim()) return MAJOR_CITIES.slice(0, 8)
  const q = searchQuery.value.toLowerCase()
  return MAJOR_CITIES.filter(c =>
    c.name.includes(searchQuery.value) || c.nameEn.toLowerCase().includes(q)
  ).slice(0, 8)
})

const quickCities = computed(() => MAJOR_CITIES.slice(0, 6))

const weatherIcon = computed(() =>
  WEATHER_CONFIG[props.currentWeather?.weather]?.icon || '🌤️'
)

function fmtTime(ts) {
  if (!ts) return '--:--'
  const d = new Date(ts * 1000)
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}

const sunriseTime = computed(() => fmtTime(props.currentWeather?.sunrise))
const sunsetTime  = computed(() => fmtTime(props.currentWeather?.sunset))

function filterCities() { showDropdown.value = true }
function onBlur()        { setTimeout(() => { showDropdown.value = false }, 200) }

function selectCity(city) {
  searchQuery.value  = ''
  showDropdown.value = false
  emit('citySelected', city)
}
</script>

<style scoped>
.weather-panel {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px 20px;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: rgba(255,255,255,0.2) transparent;
}
.weather-panel::-webkit-scrollbar { width: 4px; }
.weather-panel::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 2px; }

/* 搜索框 */
.search-section { position: relative; }
.search-box {
  display: flex; align-items: center; gap: 10px;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 12px;
  padding: 10px 14px;
}
.search-icon { font-size: 16px; opacity: 0.6; }
.search-input {
  flex: 1; background: none; border: none; outline: none;
  color: white; font-size: 14px;
}
.search-input::placeholder { color: rgba(255,255,255,0.4); }

.city-dropdown {
  position: absolute; top: calc(100% + 6px); left: 0; right: 0; z-index: 100;
  background: rgba(15, 20, 50, 0.95);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255,255,255,0.15);
  border-radius: 12px; overflow: hidden;
}
.city-option {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 14px; cursor: pointer;
  transition: background 0.2s;
}
.city-option:hover { background: rgba(255,255,255,0.1); }
.city-name { color: white; font-size: 14px; }
.city-country { color: rgba(255,255,255,0.4); font-size: 12px; }

/* 当前城市头部 */
.city-header { text-align: center; }
.city-title { font-size: 26px; font-weight: 700; color: white; margin: 0; }
.city-subtitle { font-size: 13px; color: rgba(255,255,255,0.5); }

/* 主要天气显示 */
.main-weather { text-align: center; padding: 16px 0; }
.weather-icon-large { font-size: 64px; line-height: 1; margin-bottom: 8px; }
.temp-display { display: flex; align-items: flex-start; justify-content: center; line-height: 1; }
.temp-value { font-size: 72px; font-weight: 300; color: white; }
.temp-unit  { font-size: 28px; font-weight: 300; color: rgba(255,255,255,0.7); margin-top: 14px; }
.weather-description { font-size: 18px; color: rgba(255,255,255,0.8); margin: 4px 0; }
.feels-like { font-size: 13px; color: rgba(255,255,255,0.5); }

/* 天气统计 */
.weather-stats {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;
}
.stat-item {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  background: rgba(255,255,255,0.07);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 12px; padding: 12px 8px;
}
.stat-icon  { font-size: 18px; }
.stat-value { font-size: 18px; font-weight: 600; color: white; }
.stat-value small { font-size: 11px; font-weight: 400; opacity: 0.7; }
.stat-label { font-size: 11px; color: rgba(255,255,255,0.4); }

/* 日出日落 */
.sun-times {
  display: flex; align-items: center; gap: 12px;
  background: rgba(255,255,255,0.07);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 12px; padding: 12px 16px;
}
.sun-item { display: flex; align-items: center; gap: 8px; flex: 1; justify-content: center;
  font-size: 13px; color: rgba(255,255,255,0.7); }
.sun-divider { width: 1px; height: 30px; background: rgba(255,255,255,0.15); }

/* 预报 */
.forecast-title { font-size: 13px; font-weight: 600; color: rgba(255,255,255,0.5);
  text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
.forecast-grid { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px;
  scrollbar-width: none; }
.forecast-grid::-webkit-scrollbar { display: none; }

/* 加载状态 */
.loading-placeholder { text-align: center; padding: 32px 0; color: rgba(255,255,255,0.5); }
.loading-dots { display: flex; justify-content: center; gap: 8px; margin-bottom: 12px; }
.loading-dots span {
  width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,0.4);
  animation: dotBounce 1.2s ease-in-out infinite;
}
.loading-dots span:nth-child(2) { animation-delay: 0.2s; }
.loading-dots span:nth-child(3) { animation-delay: 0.4s; }
@keyframes dotBounce { 0%,80%,100% { transform: scale(0.8); opacity: 0.4; } 40% { transform: scale(1.2); opacity: 1; } }

/* 空状态 */
.empty-state { flex: 1; display: flex; flex-direction: column; align-items: center;
  justify-content: center; text-align: center; gap: 10px; padding: 32px 0; }
.empty-icon  { font-size: 56px; animation: float 3s ease-in-out infinite; }
@keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
.empty-title { font-size: 16px; font-weight: 600; color: rgba(255,255,255,0.8); }
.empty-sub   { font-size: 13px; color: rgba(255,255,255,0.4); }
.quick-cities { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 8px; }
.quick-label { font-size: 12px; color: rgba(255,255,255,0.4); width: 100%; text-align: center; }
.quick-btn {
  padding: 6px 14px; border-radius: 20px;
  background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
  color: white; font-size: 13px; cursor: pointer; transition: all 0.2s;
}
.quick-btn:hover { background: rgba(255,255,255,0.2); transform: translateY(-2px); }

/* 演示模式提示 */
.demo-badge {
  margin-top: auto; padding: 10px 14px;
  background: rgba(255, 193, 7, 0.1); border: 1px solid rgba(255, 193, 7, 0.25);
  border-radius: 10px; font-size: 12px; color: rgba(255,255,255,0.5);
  text-align: center;
}
.demo-badge a { color: #FFC107; text-decoration: none; }
.demo-badge a:hover { text-decoration: underline; }
.demo-badge code {
  background: rgba(255,255,255,0.1); padding: 1px 6px;
  border-radius: 4px; font-family: monospace; font-size: 11px;
}
</style>
