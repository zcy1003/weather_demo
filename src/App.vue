<template>
  <div class="app">
    <!-- 动态天气背景 -->
    <WeatherBackground :weather-type="bgWeatherType" />

    <!-- 主体布局 -->
    <div class="layout">
      <!-- 左侧：3D 地球 -->
      <div class="globe-area">
        <Globe
          :cities-weather="citiesWeather"
          @city-selected="onCitySelected"
        />
        <!-- 左上角标题 -->
        <div class="brand">
          <span class="brand-icon">🌍</span>
          <div class="brand-text">
            <span class="brand-title">Weather Globe</span>
            <span class="brand-sub">实时天气可视化</span>
          </div>
        </div>
        <!-- 左下角图例 -->
        <div class="legend glass-card">
          <span class="legend-title">天气图例</span>
          <div class="legend-items">
            <div v-for="(cfg, key) in WEATHER_CONFIG" :key="key" class="legend-item">
              <span>{{ cfg.icon }}</span>
              <span>{{ cfg.label }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：天气面板 -->
      <div class="panel-area">
        <WeatherPanel
          :current-city="currentCity"
          :current-weather="currentWeather"
          :forecast="forecast"
          :loading="loading"
          @city-selected="onCitySelected"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import Globe from './components/Globe.vue'
import WeatherPanel from './components/WeatherPanel.vue'
import WeatherBackground from './components/WeatherBackground.vue'
import { WEATHER_CONFIG, MAJOR_CITIES } from './data/cities'
import { getCurrentWeather, getWeatherForecast } from './api/weather'

const currentCity    = ref(null)
const currentWeather = ref(null)
const forecast       = ref([])
const loading        = ref(false)
const citiesWeather  = ref(new Map())

// 背景天气类型：优先用已选城市，否则随机
const bgWeatherType = computed(() =>
  currentWeather.value?.weather || 'clear'
)

// 选择城市后加载天气
async function onCitySelected(city) {
  if (loading.value) return
  currentCity.value = city
  loading.value     = true
  currentWeather.value = null
  forecast.value       = []
  try {
    const [weather, forecastData] = await Promise.all([
      getCurrentWeather(city.nameEn),
      getWeatherForecast(city.nameEn)
    ])
    currentWeather.value = weather
    forecast.value       = forecastData
    // 更新地球仪上的天气缓存
    citiesWeather.value.set(city.id, {
      weather: weather.weather,
      temp:    weather.temp
    })
  } catch (err) {
    console.error('Failed to load weather:', err)
  } finally {
    loading.value = false
  }
}

// 应用启动时：用演示数据初始化所有城市天气（无需真实 API 调用）
onMounted(() => {
  const map = new Map()
  MAJOR_CITIES.forEach(city => {
    map.set(city.id, {
      weather: city.weather,
      temp:    Math.round(15 + Math.random() * 20)
    })
  })
  citiesWeather.value = map
})
</script>

<style scoped>
.app {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

.layout {
  position: relative;
  z-index: 1;
  display: flex;
  width: 100%;
  height: 100%;
}

.globe-area {
  flex: 1;
  position: relative;
  min-width: 0;
}

.panel-area {
  width: 380px;
  flex-shrink: 0;
  padding: 20px 20px 20px 0;
  display: flex;
  flex-direction: column;
}

.panel-area :deep(.weather-panel) {
  flex: 1;
  border-radius: 20px;
  background: rgba(10, 14, 39, 0.55);
  backdrop-filter: blur(24px) saturate(1.4);
  -webkit-backdrop-filter: blur(24px) saturate(1.4);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

/* 品牌标识 */
.brand {
  position: absolute;
  top: 24px; left: 24px;
  display: flex; align-items: center; gap: 12px;
  padding: 12px 18px;
  background: rgba(10, 14, 39, 0.6);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 16px;
  z-index: 10;
}
.brand-icon  { font-size: 28px; }
.brand-text  { display: flex; flex-direction: column; }
.brand-title { font-size: 16px; font-weight: 700; color: white; line-height: 1.2; }
.brand-sub   { font-size: 11px; color: rgba(255,255,255,0.45); }

/* 天气图例 */
.legend {
  position: absolute;
  bottom: 28px; left: 24px;
  padding: 12px 16px;
  background: rgba(10, 14, 39, 0.6);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 16px;
  z-index: 10;
}
.legend-title {
  font-size: 11px; font-weight: 600;
  color: rgba(255,255,255,0.4);
  text-transform: uppercase; letter-spacing: 1px;
  margin-bottom: 8px; display: block;
}
.legend-items {
  display: grid;
  grid-template-columns: repeat(4, auto);
  gap: 6px 16px;
}
.legend-item {
  display: flex; align-items: center; gap: 5px;
  font-size: 12px; color: rgba(255,255,255,0.65);
  white-space: nowrap;
}

@media (max-width: 900px) {
  .layout { flex-direction: column; }
  .panel-area { width: 100%; height: 300px; padding: 0 12px 12px; }
  .globe-area { flex: 1; }
  .legend { display: none; }
}
</style>
