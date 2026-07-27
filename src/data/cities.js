// 世界主要城市列表，含坐标和初始演示天气
export const MAJOR_CITIES = [
  { id: 1,  name: '北京',       nameEn: 'Beijing',      country: 'CN', lat: 39.91,  lng: 116.39, weather: 'clouds'  },
  { id: 2,  name: '上海',       nameEn: 'Shanghai',     country: 'CN', lat: 31.22,  lng: 121.46, weather: 'clear'   },
  { id: 3,  name: '东京',       nameEn: 'Tokyo',        country: 'JP', lat: 35.69,  lng: 139.69, weather: 'rain'    },
  { id: 4,  name: '首尔',       nameEn: 'Seoul',        country: 'KR', lat: 37.57,  lng: 126.98, weather: 'clouds'  },
  { id: 5,  name: '香港',       nameEn: 'Hong Kong',    country: 'HK', lat: 22.32,  lng: 114.17, weather: 'clear'   },
  { id: 6,  name: '新加坡',     nameEn: 'Singapore',    country: 'SG', lat: 1.36,   lng: 103.82, weather: 'thunderstorm' },
  { id: 7,  name: '孟买',       nameEn: 'Mumbai',       country: 'IN', lat: 19.08,  lng: 72.88,  weather: 'rain'    },
  { id: 8,  name: '德里',       nameEn: 'Delhi',        country: 'IN', lat: 28.66,  lng: 77.23,  weather: 'fog'     },
  { id: 9,  name: '迪拜',       nameEn: 'Dubai',        country: 'AE', lat: 25.20,  lng: 55.27,  weather: 'clear'   },
  { id: 10, name: '莫斯科',     nameEn: 'Moscow',       country: 'RU', lat: 55.75,  lng: 37.62,  weather: 'snow'    },
  { id: 11, name: '伊斯坦布尔', nameEn: 'Istanbul',     country: 'TR', lat: 41.01,  lng: 28.95,  weather: 'clouds'  },
  { id: 12, name: '开罗',       nameEn: 'Cairo',        country: 'EG', lat: 30.05,  lng: 31.25,  weather: 'clear'   },
  { id: 13, name: '内罗毕',     nameEn: 'Nairobi',      country: 'KE', lat: -1.29,  lng: 36.82,  weather: 'rain'    },
  { id: 14, name: '拉各斯',     nameEn: 'Lagos',        country: 'NG', lat: 6.45,   lng: 3.39,   weather: 'thunderstorm' },
  { id: 15, name: '伦敦',       nameEn: 'London',       country: 'GB', lat: 51.51,  lng: -0.13,  weather: 'drizzle' },
  { id: 16, name: '巴黎',       nameEn: 'Paris',        country: 'FR', lat: 48.85,  lng: 2.35,   weather: 'clouds'  },
  { id: 17, name: '柏林',       nameEn: 'Berlin',       country: 'DE', lat: 52.52,  lng: 13.41,  weather: 'rain'    },
  { id: 18, name: '马德里',     nameEn: 'Madrid',       country: 'ES', lat: 40.42,  lng: -3.70,  weather: 'clear'   },
  { id: 19, name: '罗马',       nameEn: 'Rome',         country: 'IT', lat: 41.90,  lng: 12.50,  weather: 'clear'   },
  { id: 20, name: '纽约',       nameEn: 'New York',     country: 'US', lat: 40.71,  lng: -74.01, weather: 'clouds'  },
  { id: 21, name: '洛杉矶',     nameEn: 'Los Angeles',  country: 'US', lat: 34.05,  lng: -118.24, weather: 'clear'  },
  { id: 22, name: '芝加哥',     nameEn: 'Chicago',      country: 'US', lat: 41.88,  lng: -87.63, weather: 'snow'    },
  { id: 23, name: '多伦多',     nameEn: 'Toronto',      country: 'CA', lat: 43.70,  lng: -79.42, weather: 'clouds'  },
  { id: 24, name: '墨西哥城',   nameEn: 'Mexico City',  country: 'MX', lat: 19.43,  lng: -99.13, weather: 'rain'    },
  { id: 25, name: '圣保罗',     nameEn: 'São Paulo',    country: 'BR', lat: -23.55, lng: -46.63, weather: 'thunderstorm' },
  { id: 26, name: '布宜诺斯艾利斯', nameEn: 'Buenos Aires', country: 'AR', lat: -34.61, lng: -58.38, weather: 'clear' },
  { id: 27, name: '悉尼',       nameEn: 'Sydney',       country: 'AU', lat: -33.87, lng: 151.21, weather: 'clear'   },
  { id: 28, name: '墨尔本',     nameEn: 'Melbourne',    country: 'AU', lat: -37.81, lng: 144.96, weather: 'rain'    },
  { id: 29, name: '奥斯陆',     nameEn: 'Oslo',         country: 'NO', lat: 59.91,  lng: 10.75,  weather: 'snow'    },
  { id: 30, name: '斯德哥尔摩', nameEn: 'Stockholm',    country: 'SE', lat: 59.33,  lng: 18.07,  weather: 'snow'    },
]

// 天气类型配置
export const WEATHER_CONFIG = {
  clear:       { icon: '☀️',  label: '晴天',  color: '#FFD700', bgGradient: 'linear-gradient(180deg, #1a6fc4 0%, #87CEEB 100%)' },
  clouds:      { icon: '☁️',  label: '多云',  color: '#B0C4DE', bgGradient: 'linear-gradient(180deg, #4a5568 0%, #718096 100%)' },
  rain:        { icon: '🌧️', label: '雨天',  color: '#4A9EDB', bgGradient: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)' },
  drizzle:     { icon: '🌦️', label: '小雨',  color: '#74B9E7', bgGradient: 'linear-gradient(180deg, #2d3561 0%, #44547a 100%)' },
  thunderstorm:{ icon: '⛈️', label: '雷暴',  color: '#9B59B6', bgGradient: 'linear-gradient(180deg, #0d0d1a 0%, #1a1a2e 100%)' },
  snow:        { icon: '❄️',  label: '雪天',  color: '#E0F7FA', bgGradient: 'linear-gradient(180deg, #90caf9 0%, #e3f2fd 100%)' },
  fog:         { icon: '🌫️', label: '大雾',  color: '#B2BABB', bgGradient: 'linear-gradient(180deg, #636e72 0%, #b2bec3 100%)' },
  wind:        { icon: '💨',  label: '大风',  color: '#81ECEC', bgGradient: 'linear-gradient(180deg, #2d3436 0%, #636e72 100%)' },
}

// 模拟一周天气预报
export function getMockForecast(baseWeather) {
  const types = ['clear','clouds','rain','drizzle','clouds','snow','clear','thunderstorm','fog']
  const forecasts = []
  const today = new Date()
  for (let i = 0; i < 7; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    const wt = i === 0 ? baseWeather : types[Math.floor(Math.random() * types.length)]
    forecasts.push({
      date: d,
      weather: wt,
      tempHigh: Math.round(15 + Math.random() * 20),
      tempLow:  Math.round(5  + Math.random() * 10),
      humidity: Math.round(40 + Math.random() * 50),
      windSpeed: Math.round(5 + Math.random() * 25),
      description: WEATHER_CONFIG[wt]?.label || '未知'
    })
  }
  return forecasts
}
