<template>
  <div id="map" class="map"></div>
</template>

<script setup lang="ts">
import { onMounted, watch, onUnmounted } from 'vue'

// OpenLayers
import Map from 'ol/Map'
import View from 'ol/View'
import TileLayer from 'ol/layer/Tile'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import OSM from 'ol/source/OSM'
import GeoJSON from 'ol/format/GeoJSON'
import { reqFeatureInfo } from '@/api/gis-platform/page'
import type { Extent } from 'ol/extent'
import { fromLonLat } from 'ol/proj'

const props = defineProps({
  id: String,
})

defineExpose({
  resize: () => {
    map?.updateSize()
  },
})

let getGeom = async (id: string) => {
  return await reqFeatureInfo(id)
}

let map: Map | null = null
// 创建矢量数据源
let vectorSource: VectorSource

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
    }),
  })
})

watch(
  () => props.id,
  async (id) => {
    if (!id || !map) return

    const info = await getGeom(id)

    const features = new GeoJSON().readFeatures(info.geoJson, {
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857',
    })

    vectorSource.clear()
    vectorSource.addFeatures(features)

    if (features.length > 0) {
      map.getView().fit(vectorSource.getExtent() as Extent, {
        padding: [50, 50, 50, 50],
      })
    }
  },
  { immediate: true },
)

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
</style>
