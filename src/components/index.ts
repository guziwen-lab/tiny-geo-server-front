import type { App, Component } from 'vue'
import SvgIcon from './SvgIcon/index.vue'
import Pagination from './Pagination/index.vue'
import Datepicker from './DatePicker/index.vue'
import ElIconPicker from './ElIconPicker/index.vue'
import AdcodePicker from './AdcodePicker/index.vue'
import SearchCard from './SearchCard/index.vue'
import DictionaryPicker from './DictionaryPicker/index.vue'

import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const allGlobalComponents: Record<string, Component> = {
  SvgIcon,
  Pagination,
  Datepicker,
  ElIconPicker,
  AdcodePicker,
  SearchCard,
  DictionaryPicker,
}

export default {
  install(app: App) {
    Object.entries(allGlobalComponents).forEach(([name, component]) => {
      app.component(name, component)
    })

    for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
      app.component(key, component)
    }
  },
}
