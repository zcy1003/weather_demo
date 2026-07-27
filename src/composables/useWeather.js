import { ref, computed } from 'vue'
import { getCurrentWeather, getWeatherForecast } from '../api/weather'
import { MAJOR_CITIES } from '../data/cities'

const currentCity = ref(null)
const currentWeather = ref(null)
const forecast = ref([])
const loading = ref(false)
const error = ref(null)

// 所有城市的天气数据缓存
const citiesWeather = ref(new Map())

export function useWeather() {

  // 加载指定城市的天气
  async function loadCityWeather(city) {
    loading.value = true
    error.value = null
    currentCity.value = city

    try {
      const [weather, forecastData] = await Promise.all([
        getCurrentWeather(city.nameEn),
        getWeatherForecast(city.nameEn)
      ])

      currentWeather.value = weather
      forecast.value = forecastData

      // 缓存该城市天气
      citiesWeather.value.set(city.id, {
        ...weather,
        weather: weather.weather,
        temp: weather.temp
      })

    } catch (err) {
      error.value = '加载天气数据失败'
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  // 预加载所有主要城市的天气（用于地球仪显示）
  async function preloadCitiesWeather() {
    // 分批加载，避免API限流
    const batchSize = 5
    for (let i = 0; i < MAJOR_CITIES.length; i += batchSize) {
      const batch = MAJOR_CITIES.slice(i, i + batchSize)
      await Promise.all(
        batch.map(async (city) => {
          try {
            const weather = await getCurrentWeather(city.nameEn)
            citiesWeather.value.set(city.id, {
              ...weather,
              weather: weather.weather,
              temp: weather.temp,
              cityName: city.name,
              lat: city.lat,
              lng: city.lng
            })
          } catch (err) {
            // 使用城市的默认天气类型
            citiesWeather.value.set(city.id, {
              weather: city.weather,
              temp: Math.round(15 + Math.random() * 20),
              cityName: city.name,
              lat: city.lat,
              lng: city.lng
            })
          }
        })
      )
      // 延迟避免API限流
      if (i + batchSize < MAJOR_CITIES.length) {
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
    }
  }

  // 获取城市天气（从缓存或默认）
  function getCityWeather(cityId) {
    return citiesWeather.value.get(cityId) || null
  }

  // 计算属性
  const hasWeatherData = computed(() => currentWeather.value !== null)
  const currentTemp = computed(() => currentWeather.value?.temp ?? '--')
  const currentWeatherType = computed(() => currentWeather.value?.weather ?? 'clear')

  return {
    // 状态
    currentCity,
    currentWeather,
    forecast,
    loading,
    error,
    citiesWeather,

    // 计算属性
    hasWeatherData,
    currentTemp,
    currentWeatherType,

    // 方法
    loadCityWeather,
    preloadCitiesWeather,
    getCityWeather
  }
}
