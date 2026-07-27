# Weather Globe — 实时天气可视化

一个基于 Vue 3 + Three.js 的交互式 3D 地球天气可视化应用。

## ✨ 特性

- 🌍 **3D 交互地球**：基于 Three.js 的可旋转、缩放地球模型
- 🌦️ **实时天气显示**：世界主要城市的实时天气数据
- 🎨 **动态天气背景**：根据天气类型切换背景动画（雨、雪、雾、晴天、雷暴等）
- 📊 **详细天气信息**：温度、湿度、风速、气压、能见度
- 📅 **7天天气预报**：未来一周的天气趋势
- 💎 **磨砂玻璃 UI**：现代化 Glassmorphism 设计风格

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 配置 API Key

1. 访问 [OpenWeatherMap](https://openweathermap.org/api) 申请免费 API Key
2. 在项目根目录创建 `.env` 文件：

```env
VITE_WEATHER_API_KEY=your_api_key_here
```

> 不填写 API Key 也能运行，应用会使用演示模式（模拟数据）

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

## 🛠️ 技术栈

- **Vue 3** — 响应式框架
- **Vite** — 构建工具
- **Three.js** — 3D 渲染引擎
- **OpenWeatherMap API** — 天气数据源
- **Axios** — HTTP 请求库

## 📁 项目结构

```
weather-globe-vue/
├── public/
│   └── textures/          # 地球纹理贴图
├── src/
│   ├── api/               # API 接口
│   ├── components/        # Vue 组件
│   │   ├── Globe.vue      # 3D 地球
│   │   ├── WeatherPanel.vue     # 天气详情面板
│   │   ├── WeatherBackground.vue # 动态背景
│   │   └── ForecastCard.vue     # 预报卡片
│   ├── composables/       # 组合式函数
│   ├── data/              # 城市数据
│   ├── utils/             # 工具函数
│   └── App.vue            # 根组件
├── .env                   # 环境变量（不提交到 Git）
└── package.json
```

## 🌐 支持的城市

预配置了 30 个世界主要城市，包括北京、上海、东京、纽约、伦敦等。可以通过搜索框查找或点击地球上的城市标记。

## 📝 License

MIT

## 🙏 致谢

- [Three.js](https://threejs.org/) — 3D 渲染
- [OpenWeatherMap](https://openweathermap.org/) — 天气数据
- 地球纹理来自 [Three.js Examples](https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets)