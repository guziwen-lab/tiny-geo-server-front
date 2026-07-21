<template>
  <div id="map" class="map"></div>

  <div id="popup" class="ol-popup">
    <div id="popup-content"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

// OpenLayers
import Map from 'ol/Map'
import View from 'ol/View'
import TileLayer from 'ol/layer/Tile'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import OSM from 'ol/source/OSM'
import GeoJSON from 'ol/format/GeoJSON'
import { reqBbox } from '@/api/gis-platform/page'
import { fromLonLat, transformExtent } from 'ol/proj'
import Overlay from 'ol/Overlay'
import Style from 'ol/style/Style'
import Stroke from 'ol/style/Stroke'

let map: Map | null = null
// 创建矢量数据源
let vectorSource: VectorSource

let timer: any

let popup: Overlay

const highlightStyle = new Style({
  stroke: new Stroke({
    color: 'yellow',
    width: 3,
  }),
})

/**
 * 经度归一化
 * @param lon
 */
function normalizeLon(lon: number) {
  return ((((lon + 180) % 360) + 360) % 360) - 180
}

onMounted(() => {
  const baseLayer = new TileLayer({
    source: new OSM(),
  })

  vectorSource = new VectorSource()

  const vectorLayer = new VectorLayer({
    source: vectorSource,
  })

  map = new Map({
    target: 'map',
    layers: [baseLayer, vectorLayer],
    view: new View({
      center: fromLonLat([116.4, 39.9]),
      zoom: 10,
      extent: [-20037508.34, -20037508.34, 20037508.34, 20037508.34], // 限制范围（Web Mercator世界范围）
    }),
  })

  const doMoveEnd = async () => {
    const extent = map!.getView().calculateExtent()
    let [minX, minY, maxX, maxY] = transformExtent(
      extent,
      'EPSG:3857',
      'EPSG:4326',
    )

    let geojson = await reqBbox({
      minX: minX as number,
      minY: minY as number,
      maxX: maxX as number,
      maxY: maxY as number,
    })

    if (!geojson) {
      vectorSource.clear(true)
      return
    }

    const features = new GeoJSON().readFeatures(geojson, {
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857',
    })
    vectorSource.clear(true)
    vectorSource.addFeatures(features)
  }

  map.on('moveend', () => {
    clearTimeout(timer)

    timer = setTimeout(async () => {
      await doMoveEnd()
    }, 300)
  })

  // 创建 popup
  const container = document.getElementById('popup')!
  const content = document.getElementById('popup-content')!

  popup = new Overlay({
    element: container,
    positioning: 'bottom-center',
    stopEvent: false,
    offset: [0, -10],
  })

  map!.addOverlay(popup)

  let moveTimer: any
  let hoverFeature: any = null
  map!.on('pointermove', (evt) => {
    clearTimeout(moveTimer)

    moveTimer = setTimeout(() => {
      const feature: any = map!.forEachFeatureAtPixel(evt.pixel, (f) => f)
      if (hoverFeature && hoverFeature !== feature) {
        hoverFeature.setStyle(undefined)
        hoverFeature = null
      }

      if (feature && feature !== hoverFeature) {
        feature.setStyle(
          new Style({
            stroke: new Stroke({
              color: 'orange',
              width: 2,
            }),
          }),
        )

        hoverFeature = feature
      }

      let hit = false

      map!.forEachFeatureAtPixel(evt.pixel, () => {
        hit = true
      })

      map!.getTargetElement().style.cursor = hit ? 'pointer' : ''
    }, 50)
  })

  /**
   * 单击
   */
  map!.on('singleclick', (evt) => {
    // 只取第一个命中
    const feature: any = map!.forEachFeatureAtPixel(evt.pixel, (f) => f, {
      hitTolerance: 5,
    })

    // 清空高亮
    vectorSource.getFeatures().forEach((f) => f.setStyle(undefined))

    if (!feature) {
      popup.setPosition(undefined)
      return
    }

    // 高亮
    feature.setStyle(highlightStyle)

    const props = feature.getProperties()
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { geometry, ...rest } = props

    content.innerHTML = `
    <div>
      <b>ID:</b> ${feature.getId() || ''}<br/>
      <b>Name:</b> ${props.name || ''}<br/>
      <b>Props:</b> ${JSON.stringify(rest)}
    </div>
  `

    popup.setPosition(evt.coordinate)
  })
})

onUnmounted(() => {
  if (map) {
    map.setTarget(undefined)
    map = null
  }
})
</script>

<style scoped lang="scss">
.map {
  width: 100%;
  height: 100%;
}

.ol-popup {
  position: absolute;
  background: white;
  padding: 10px;
  border-radius: 6px;
  border: 1px solid #ccc;
  min-width: 150px;
  transform: translate(-50%, -100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}
</style>
