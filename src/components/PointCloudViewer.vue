<template>
  <div class="point-cloud-container">
    <div ref="threeContainer" class="three-container"></div>
    <div class="controls">
      <button @click="resetCamera">重置视角</button>
      <button @click="toggleRotation">{{ isRotating ? '停止旋转' : '开始旋转' }}</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { PCDLoader } from 'three/examples/jsm/loaders/PCDLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const threeContainer = ref(null)
const isRotating = ref(false)

let scene, camera, renderer, controls, pointCloud
let animationId = null

const initThreeJS = () => {
  // 创建场景
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x000000)

  // 创建相机
  camera = new THREE.PerspectiveCamera(
    75,
    threeContainer.value.clientWidth / threeContainer.value.clientHeight,
    0.1,
    1000
  )
  camera.position.set(5, 5, 5)

  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(threeContainer.value.clientWidth, threeContainer.value.clientHeight)
  renderer.setPixelRatio(window.devicePixelRatio) // 解决锯齿问题
  threeContainer.value.appendChild(renderer.domElement) // 渲染器添加到容器中

  // 创建控制器
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05 // 阻尼系数，越小越灵敏

  // 添加环境光
  const ambientLight = new THREE.AmbientLight(0x404040, 0.6)
  scene.add(ambientLight)

  // 添加方向光
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
  directionalLight.position.set(10, 10, 5)
  scene.add(directionalLight)

  // 添加网格辅助线显示地面
  const gridHelper = new THREE.GridHelper(24, 24, 0x888888, 0x444444)
  gridHelper.position.y = 0.001 // 稍微抬高避免与地面点云重叠
  scene.add(gridHelper)

  // 直接创建简单点云，避免PCD文件解析问题
  createSimplePointCloud()

  // 开始渲染循环
  animate()
}

// 创建三室一厅的点云几何体
const createSimplePointCloud = () => {
  const geometry = new THREE.BufferGeometry()
  const vertices = []
  const colors = []

  // 整体地板 (y = 0)
  for (let x = -12; x <= 12; x += 0.3) {
    for (let z = -8; z <= 8; z += 0.3) {
      vertices.push(x, 0, z)
      colors.push(0.8, 0.8, 0.7) // 浅灰色地板
    }
  }

  // 外墙
  for (let y = 0; y <= 3; y += 0.2) {
    // 前墙 (z = -8)
    for (let x = -12; x <= 12; x += 0.3) {
      vertices.push(x, y, -8)
      colors.push(0.9, 0.9, 0.8) // 米白色墙壁
    }
    // 后墙 (z = 8)
    for (let x = -12; x <= 12; x += 0.3) {
      vertices.push(x, y, 8)
      colors.push(0.9, 0.9, 0.8)
    }
    // 左墙 (x = -12)
    for (let z = -8; z <= 8; z += 0.3) {
      vertices.push(-12, y, z)
      colors.push(0.9, 0.9, 0.8)
    }
    // 右墙 (x = 12)
    for (let z = -8; z <= 8; z += 0.3) {
      vertices.push(12, y, z)
      colors.push(0.9, 0.9, 0.8)
    }
  }

  // 内墙分隔房间
  for (let y = 0; y <= 3; y += 0.2) {
    // 主卧室分隔墙 (x = 4)
    for (let z = -8; z <= -2; z += 0.3) {
      vertices.push(4, y, z)
      colors.push(0.85, 0.85, 0.75)
    }
    // 次卧室分隔墙 (x = 4)
    for (let z = 2; z <= 8; z += 0.3) {
      vertices.push(4, y, z)
      colors.push(0.85, 0.85, 0.75)
    }
    // 书房分隔墙 (z = 0)
    for (let x = -12; x <= -4; x += 0.3) {
      vertices.push(x, y, 0)
      colors.push(0.85, 0.85, 0.75)
    }
    // 客厅与卧室分隔墙 (z = -2)
    for (let x = 4; x <= 12; x += 0.3) {
      vertices.push(x, y, -2)
      colors.push(0.85, 0.85, 0.75)
    }
    // 客厅与次卧分隔墙 (z = 2)
    for (let x = 4; x <= 12; x += 0.3) {
      vertices.push(x, y, 2)
      colors.push(0.85, 0.85, 0.75)
    }
  }

  // 客厅家具 - 沙发 (客厅区域: x: 4-12, z: -2-2)
  for (let x = 6; x <= 10; x += 0.2) {
    for (let z = -1.5; z <= -0.5; z += 0.2) {
      vertices.push(x, 0.4, z) // 沙发座位
      colors.push(0.2, 0.4, 0.8) // 蓝色沙发
    }
  }
  // 沙发靠背
  for (let y = 0.4; y <= 1; y += 0.1) {
    for (let x = 6; x <= 10; x += 0.2) {
      vertices.push(x, y, -1.5)
      colors.push(0.2, 0.4, 0.8)
    }
  }

  // 茶几
  for (let x = 7; x <= 9; x += 0.2) {
    for (let z = 0.5; z <= 1.5; z += 0.2) {
      vertices.push(x, 0.4, z)
      colors.push(0.6, 0.4, 0.2) // 木色茶几
    }
  }

  // 主卧室家具 - 床 (主卧区域: x: 4-12, z: -8--2)
  for (let x = 8; x <= 11; x += 0.2) {
    for (let z = -7; z <= -4; z += 0.2) {
      vertices.push(x, 0.5, z) // 床
      colors.push(0.8, 0.6, 0.4) // 米色床铺
    }
  }

  // 主卧衣柜
  for (let y = 0; y <= 2; y += 0.1) {
    for (let x = 5; x <= 6; x += 0.2) {
      for (let z = -7; z <= -5; z += 0.3) {
        vertices.push(x, y, z)
        colors.push(0.5, 0.3, 0.1) // 深棕色衣柜
      }
    }
  }

  // 次卧室家具 - 床 (次卧区域: x: 4-12, z: 2-8)
  for (let x = 8; x <= 10; x += 0.2) {
    for (let z = 4; z <= 6; z += 0.2) {
      vertices.push(x, 0.5, z) // 床
      colors.push(0.7, 0.8, 0.6) // 浅绿色床铺
    }
  }

  // 次卧书桌
  for (let x = 5; x <= 7; x += 0.2) {
    for (let z = 6; z <= 7; z += 0.2) {
      vertices.push(x, 0.7, z)
      colors.push(0.6, 0.4, 0.2) // 木色书桌
    }
  }

  // 书房家具 - 书桌 (书房区域: x: -12--4, z: 0-8)
  for (let x = -10; x <= -6; x += 0.2) {
    for (let z = 2; z <= 4; z += 0.2) {
      vertices.push(x, 0.7, z)
      colors.push(0.4, 0.2, 0.1) // 深木色书桌
    }
  }

  // 书房书架
  for (let y = 0; y <= 2.5; y += 0.1) {
    for (let x = -11; x <= -10; x += 0.2) {
      for (let z = 5; z <= 7; z += 0.3) {
        vertices.push(x, y, z)
        colors.push(0.3, 0.2, 0.1) // 深棕色书架
      }
    }
  }

  // 餐厅区域 (x: -12--4, z: -8-0)
  // 餐桌
  for (let x = -9; x <= -6; x += 0.2) {
    for (let z = -4; z <= -2; z += 0.2) {
      vertices.push(x, 0.7, z)
      colors.push(0.7, 0.5, 0.3) // 浅木色餐桌
    }
  }

  // 餐椅
  const chairPositions = [
    [-9.5, -1.5], [-7.5, -1.5], [-9.5, -4.5], [-7.5, -4.5]
  ]
  chairPositions.forEach(([x, z]) => {
    for (let chairX = x - 0.2; chairX <= x + 0.2; chairX += 0.2) {
      for (let chairZ = z - 0.2; chairZ <= z + 0.2; chairZ += 0.2) {
        vertices.push(chairX, 0.4, chairZ)
        colors.push(0.8, 0.3, 0.2) // 红色餐椅
      }
    }
  })

  const positions = new Float32Array(vertices) // 顶点位置
  const colorArray = new Float32Array(colors) // 颜色数组
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3)) // 顶点位置
  geometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3)) // 颜色数组

  const material = new THREE.PointsMaterial({
    // 点云材质
    vertexColors: true, // 启用顶点颜色
    size: 2, // 点的大小
    sizeAttenuation: false // 点是否根据距离衰减
  })

  pointCloud = new THREE.Points(geometry, material)
  scene.add(pointCloud)

  // 设置相机位置以俯视三室一厅布局
  camera.position.set(0, 20, 0)
  camera.lookAt(0, 0, 0)
  controls.target.set(0, 0, 0)
  controls.update()

  console.log('创建简单点云成功，包含', positions.length / 3, '个点')
}

const animate = () => {
  animationId = requestAnimationFrame(animate)

  // 如果开启了自动旋转
  if (isRotating.value && pointCloud) {
    pointCloud.rotation.y += 0.005
  }

  controls.update()
  renderer.render(scene, camera)
}

const resetCamera = () => {
  if (pointCloud) {
    const box = new THREE.Box3().setFromObject(pointCloud)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())

    const maxDim = Math.max(size.x, size.y, size.z)
    const fov = camera.fov * (Math.PI / 180)
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2))
    cameraZ *= 2

    camera.position.set(center.x + cameraZ, center.y + cameraZ, center.z + cameraZ)
    camera.lookAt(center)
    controls.target.copy(center)
    controls.update()
  }
}

const toggleRotation = () => {
  isRotating.value = !isRotating.value
}

const handleResize = () => {
  if (camera && renderer && threeContainer.value) {
    camera.aspect = threeContainer.value.clientWidth / threeContainer.value.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(threeContainer.value.clientWidth, threeContainer.value.clientHeight)
  }
}

onMounted(() => {
  initThreeJS()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  window.removeEventListener('resize', handleResize)

  // 清理Three.js资源
  if (renderer) {
    renderer.dispose()
  }
  if (controls) {
    controls.dispose()
  }
})
</script>

<style scoped>
.point-cloud-container {
  width: 100%;
  height: 100vh;
  position: relative;
  overflow: hidden;
}

.three-container {
  width: 100%;
  height: 100%;
}

.controls {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 100;
  display: flex;
  gap: 10px;
}

.controls button {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s;
}

.controls button:hover {
  background: rgba(255, 255, 255, 1);
}
</style>
