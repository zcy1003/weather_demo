import axios from 'axios'

// OpenWeatherMap API Key - 用户需要申请自己的 key
// 免费版本限制: 60 calls/minute, 1,000,000 calls/month
// 申请地址: https://openweathermap.org/api
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY || 'demo'
const BASE_URL = 'https://api.openweathermap.org/data/2.5'

// 是否使用演示模式（无 API key 时使用模拟数据）
const DEMO_MODE = API_KEY === 'demo'

/**
 * 获取城市当前天气
 */
export async function getCurrentWeather(cityName) {
  if (DEMO_MODE) {
    return getMockCurrentWeather(cityName)
  }

  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        q: cityName,
        appid: API_KEY,
        units: 'metric',
        lang: 'zh_cn'
      }
    })
    return formatCurrentWeather(response.data)
  } catch (error) {
    console.error('Weather API error:', error)
    return getMockCurrentWeather(cityName)
  }
}

/**
 * 获取城市天气预报（未来5天，每3小时）
 */
export async function getWeatherForecast(cityName) {
  if (DEMO_MODE) {
    return getMockForecast(cityName)
  }

  try {
    const response = await axios.get(`${BASE_URL}/forecast`, {
      params: {
        q: cityName,
        appid: API_KEY,
        units: 'metric',
        lang: 'zh_cn'
      }
    })
    return formatForecast(response.data)
  } catch (error) {
    console.error('Forecast API error:', error)
    return getMockForecast(cityName)
  }
}

// 格式化当前天气数据
function formatCurrentWeather(data) {
  return {
    cityName: data.name,
    country: data.sys.country,
    temp: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    tempMin: Math.round(data.main.temp_min),
    tempMax: Math.round(data.main.temp_max),
    humidity: data.main.humidity,
    pressure: data.main.pressure,
    windSpeed: Math.round(data.wind.speed * 3.6), // m/s to km/h
    windDeg: data.wind.deg,
    clouds: data.clouds.all,
    visibility: Math.round(data.visibility / 1000), // meters to km
    weather: getWeatherType(data.weather[0].id),
    weatherDesc: data.weather[0].description,
    icon: data.weather[0].icon,
    sunrise: data.sys.sunrise,
    sunset: data.sys.sunset,
    timestamp: data.dt
  }
}

// 格式化预报数据（提取每天的数据）
function formatForecast(data) {
  const dailyData = {}

  data.list.forEach(item => {
    const date = new Date(item.dt * 1000).toDateString()
    if (!dailyData[date]) {
      dailyData[date] = {
        temps: [],
        weather: getWeatherType(item.weather[0].id),
        weatherDesc: item.weather[0].description,
        humidity: item.main.humidity,
        windSpeed: Math.round(item.wind.speed * 3.6),
        date: new Date(item.dt * 1000)
      }
    }
    dailyData[date].temps.push(item.main.temp)
  })

  return Object.values(dailyData).slice(0, 7).map(day => ({
    date: day.date,
    weather: day.weather,
    weatherDesc: day.weatherDesc,
    tempHigh: Math.round(Math.max(...day.temps)),
    tempLow: Math.round(Math.min(...day.temps)),
    humidity: day.humidity,
    windSpeed: day.windSpeed
  }))
}

// 根据 OpenWeatherMap 天气代码转换为本地天气类型
function getWeatherType(code) {
  if (code >= 200 && code < 300) return 'thunderstorm'
  if (code >= 300 && code < 400) return 'drizzle'
  if (code >= 500 && code < 600) return 'rain'
  if (code >= 600 && code < 700) return 'snow'
  if (code >= 700 && code < 800) return 'fog'
  if (code === 800) return 'clear'
  if (code > 800) return 'clouds'
  return 'clear'
}

// 模拟数据 - 演示模式
function getMockCurrentWeather(cityName) {
  const weatherTypes = ['clear', 'clouds', 'rain', 'snow', 'fog', 'thunderstorm', 'drizzle']
  const weather = weatherTypes[Math.floor(Math.random() * weatherTypes.length)]

  return {
    cityName,
    country: 'DEMO',
    temp: Math.round(15 + Math.random() * 20),
    feelsLike: Math.round(15 + Math.random() * 20),
    tempMin: Math.round(10 + Math.random() * 10),
    tempMax: Math.round(25 + Math.random() * 10),
    humidity: Math.round(40 + Math.random() * 50),
    pressure: Math.round(1000 + Math.random() * 30),
    windSpeed: Math.round(5 + Math.random() * 25),
    windDeg: Math.round(Math.random() * 360),
    clouds: Math.round(Math.random() * 100),
    visibility: Math.round(5 + Math.random() * 10),
    weather,
    weatherDesc: getWeatherDescription(weather),
    icon: '01d',
    sunrise: Date.now() / 1000 - 3600 * 2,
    sunset: Date.now() / 1000 + 3600 * 8,
    timestamp: Date.now() / 1000
  }
}

function getMockForecast(cityName) {
  const types = ['clear', 'clouds', 'rain', 'drizzle', 'snow', 'thunderstorm', 'fog']
  const forecasts = []
  const today = new Date()

  for (let i = 0; i < 7; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    const weather = types[Math.floor(Math.random() * types.length)]

    forecasts.push({
      date: d,
      weather,
      weatherDesc: getWeatherDescription(weather),
      tempHigh: Math.round(20 + Math.random() * 15),
      tempLow: Math.round(10 + Math.random() * 10),
      humidity: Math.round(40 + Math.random() * 50),
      windSpeed: Math.round(5 + Math.random() * 25)
    })
  }

  return forecasts
}

function getWeatherDescription(type) {
  const descriptions = {
    clear: '晴朗',
    clouds: '多云',
    rain: '雨',
    drizzle: '小雨',
    thunderstorm: '雷暴',
    snow: '雪',
    fog: '雾',
    wind: '大风'
  }
  return descriptions[type] || '未知'
}
