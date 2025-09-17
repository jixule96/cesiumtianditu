<template>
  <div class="tianditu-view">
    <h1>天地图航点管理</h1>
    <div class="map-container">
      <div class="map-placeholder hide-copyright">
        <div class="mapDiv">
          <tdt-map :center="state.center" :zoom="state.zoom" :controls="state.controls" @click="handleMapClick">
            <tdt-polyline
              :path="state.waypoints.map(waypoint => waypoint.position)"
              color="black"
              :opacity="1"
              :edit="false"
              :lineStyle="state.dashed"
              :visible="state.visible"
            ></tdt-polyline>
            <tdt-marker
              v-for="(waypoint, index) in state.waypoints"
              :key="waypoint.id"
              :position="waypoint.position"
              :icon="createWaypointIcon(index + 1, state.selectedWaypoint === index)"
              :draggable="true"
              @click="handleWaypointClick(index)"
              @dragend="event => handleMarkerDragEnd(event, index)"
            ></tdt-marker>
            <tdt-marker
              v-for="segment in getLineSegments"
              :key="'distance-' + segment.index"
              :position="segment.midpointTop"
              :icon="createDistanceIcon(segment.distance)"
            ></tdt-marker>
            <tdt-marker
              v-for="segment in getLineSegments"
              :key="'add-' + segment.index"
              :position="segment.midpoint"
              :icon="createAddIcon()"
              :draggable="true"
              @dragend="event => handleAddPointDragEnd(event, segment.index)"
            ></tdt-marker>
          </tdt-map>
        </div>
      </div>
    </div>
    <div class="control-panel">
      <button @click="toggleAddMode" :class="['btn', state.addMode ? 'btn-warning' : 'btn-primary']">
        {{ state.addMode ? '取消添加' : '点击添加航点' }}
      </button>
      <button @click="clearAllWaypoints" class="btn btn-danger">清空航点</button>
      <span class="waypoint-count">当前航点数: {{ state.waypoints.length }}</span>
    </div>
  </div>
</template>

<script setup>
import { TdtMap, TdtMarker } from 'vue-tianditu'

const state = reactive({
  center: [113.280637, 23.125178],
  zoom: 12,
  controls: [
    'Zoom',
    'Scale',
    {
      name: 'MapType',
      position: 'topright',
      mapTypes: [
        {
          title: '地图',
          icon: 'http://api.tianditu.gov.cn/v4.0/image/map/maptype/vector.png',
          layer: 'TMAP_NORMAL_MAP'
        },
        // {
        //   title: '卫星',
        //   icon: ' http://api.tianditu.gov.cn/v4.0/image/map/maptype/satellite.png',
        //   layer: 'TMAP_SATELLITE_MAP'
        // },
        {
          title: '卫星混合',
          icon: 'http://api.tianditu.gov.cn/v4.0/image/map/maptype/satellitepoi.png',
          layer: 'TMAP_HYBRID_MAP'
        }
      ]
    },
    {
      name: 'OverviewMap',
      isOpen: true,
      anchor: 'bottomright'
    }
  ],
  edit: true,
  dashed: true,
  addMode: false, // 添加模式状态
  selectedWaypoint: null, // 选中的航点索引
  waypoints: [
    { id: 1, position: [113.32839, 23.14352] },
    { id: 2, position: [113.280637, 23.125178] },
    { id: 3, position: [113.3332, 23.11889] },
    { id: 4, position: [113.3352, 23.12988] },
    { id: 5, position: [113.3452, 23.13988] },
    { id: 6, position: [113.3552, 23.14988] }
  ]
})

// 创建航点图标的函数
const createWaypointIcon = (number, isSelected = false) => {
  // 根据选中状态设置颜色
  const fillColor = isSelected ? '#0066ff' : '#0066ff'
  const textColor = isSelected ? '#ff0000' : '#ffffff'

  // 创建SVG圆形图标
  const svg = `
    <svg width="30" height="30" xmlns="http://www.w3.org/2000/svg">
      <circle cx="15" cy="15" r="12" fill="${fillColor}" stroke="#ffffff" stroke-width="2"/>
      <text x="15" y="20" text-anchor="middle" fill="${textColor}" font-size="12" font-weight="bold">${number}</text>
    </svg>
  `

  // 将SVG转换为data URL
  const dataUrl = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)))

  return {
    iconUrl: dataUrl,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  }
}

// 创建距离标签图标
const createDistanceIcon = distance => {
  const svg = `
    <svg width="60" height="25" xmlns="http://www.w3.org/2000/svg">
      <rect width="60" height="25" fill="white" stroke="black" stroke-width="1" rx="3"/>
      <text x="30" y="16" text-anchor="middle" fill="black" font-size="12" font-weight="bold">${distance}m</text>
    </svg>
  `

  const dataUrl = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)))

  return {
    iconUrl: dataUrl,
    iconSize: [60, 25],
    iconAnchor: [30, 12.5]
  }
}

// 创建加号图标
const createAddIcon = () => {
  const svg = `
    <svg width="24" height="24" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" fill="white" stroke="#0066ff" stroke-width="2"/>
      <line x1="12" y1="6" x2="12" y2="18" stroke="#0066ff" stroke-width="2"/>
      <line x1="6" y1="12" x2="18" y2="12" stroke="#0066ff" stroke-width="2"/>
    </svg>
  `

  const dataUrl = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)))

  return {
    iconUrl: dataUrl,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  }
}

// 处理加号图标拖拽结束事件
const handleAddPointDragEnd = (event, segmentIndex) => {
  const newPosition = [event.target.getLngLat().lng, event.target.getLngLat().lat]

  // 创建新航点
  const newWaypoint = {
    id: Date.now(), // 使用时间戳作为唯一ID
    position: newPosition
  }

  // 在指定位置插入新航点
  state.waypoints.splice(segmentIndex + 1, 0, newWaypoint)

  // 重新排序航点（保持连续的序号）
  renumberWaypoints()

  console.log(`在段 ${segmentIndex + 1} 和 ${segmentIndex + 2} 之间添加新航点`, newPosition)
}

// 重新编号航点
const renumberWaypoints = () => {
  state.waypoints.forEach((waypoint, index) => {
    waypoint.id = index + 1
  })
}

// 计算两点之间的距离（米）
const calculateDistance = (point1, point2) => {
  const [lng1, lat1] = point1
  const [lng2, lat2] = point2

  // 使用Haversine公式计算球面距离
  const rad = Math.PI / 180
  const dLat = (lat2 - lat1) * rad
  const dLng = (lng2 - lng1) * rad
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = 6371000 * c // 地球半径（米）

  return distance
}

// 计算中点位置
const calculateMidpoint = (point1, point2) => {
  const [lng1, lat1] = point1
  const [lng2, lat2] = point2
  return [(lng1 + lng2) / 2, (lat1 + lat2) / 2]
}

// 计算中点上方位置（用于距离标签）
const calculateMidpointTop = (point1, point2) => {
  const [lng1, lat1] = point1
  const [lng2, lat2] = point2
  const midpointLng = (lng1 + lng2) / 2
  const midpointLat = (lat1 + lat2) / 2

  // 根据纬度计算偏移量（大约50米的纬度偏移）
  const latOffset = 0.00145 // 大约50米的纬度偏移

  return [midpointLng, midpointLat + latOffset]
}

// 获取所有线段的信息
const getLineSegments = computed(() => {
  const segments = []
  for (let i = 0; i < state.waypoints.length - 1; i++) {
    const start = state.waypoints[i].position
    const end = state.waypoints[i + 1].position
    const distance = calculateDistance(start, end)
    const midpoint = calculateMidpoint(start, end)
    const midpointTop = calculateMidpointTop(start, end)

    segments.push({
      index: i,
      distance: distance.toFixed(2),
      midpoint: midpoint,
      midpointTop: midpointTop
    })
  }
  return segments
})

// 切换添加模式
const toggleAddMode = () => {
  state.addMode = !state.addMode
}

// 处理航点点击事件
const handleWaypointClick = index => {
  // 如果点击的是已选中的航点，则取消选中
  if (state.selectedWaypoint === index) {
    state.selectedWaypoint = null
  } else {
    // 否则选中新的航点
    state.selectedWaypoint = index
  }
  console.log(`航点 ${index + 1} 被选中，当前选中状态:`, state.selectedWaypoint)
}

// 处理地图点击事件
const handleMapClick = event => {
  // 如果不在添加模式，取消选中状态
  if (!state.addMode) {
    state.selectedWaypoint = null
    return
  }

  const clickedPosition = [event.lnglat.lng, event.lnglat.lat]

  // 创建新航点
  const newWaypoint = {
    id: Date.now(),
    position: clickedPosition
  }

  // 添加到航点数组末尾
  state.waypoints.push(newWaypoint)

  // 重新排序航点
  renumberWaypoints()

  console.log('在地图点击位置添加新航点:', clickedPosition)
  // 注意：这里不再退出添加模式，允许连续添加
}

// 处理标记拖拽结束事件
const handleMarkerDragEnd = (event, index) => {
  const newPosition = [event.target.getLngLat().lng, event.target.getLngLat().lat]
  state.waypoints[index].position = newPosition
  console.log(`航点 ${index + 1} 移动到新位置:`, newPosition)
}
</script>

<style scoped>
.tianditu-view {
  padding: 20px 20px 20px 120px; /* 左边距120px避免与导航重叠 */
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.map-container {
  flex: 1;
  background-color: #f8f9fa;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 15px;
}

.map-placeholder {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #6c757d;
  font-size: 18px;
}

.map-placeholder p {
  margin: 10px 0;
}

.mapDiv {
  width: 100%;
  height: 100%;
}

.control-panel {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.btn-primary {
  background: #0066ff;
  color: white;
}

.btn-primary:hover {
  background: #0052cc;
}

.btn-danger {
  background: #ff4444;
  color: white;
}

.btn-danger:hover {
  background: #cc3333;
}

.btn-warning {
  background: #ff9800;
  color: white;
}

.btn-warning:hover {
  background: #e68900;
}

.waypoint-count {
  color: #666;
  font-size: 14px;
  margin-left: auto;
}

/* 隐藏天地图版权信息 */
.hide-copyright ::v-deep(.tdt-control-copyright) {
  display: none !important;
}
</style>
