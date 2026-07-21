<template>
  <el-popover
    trigger="click"
    :width="265"
    v-model:visible="popoverVisible"
    @hide="handlePopoverHide"
  >
    <template #reference>
      <el-button :icon="modelValue">{{ modelValue }}</el-button>
    </template>
    <div class="box">
      <div class="search-bar">
        <el-input
          class="search"
          v-model="input"
          clearable
          placeholder="搜索图标"
        />
        <el-button @click="clearSelected" v-if="modelValue" type="text">
          清除已选
        </el-button>
      </div>
      <div class="el-icon-picker">
        <div
          class="category"
          v-for="(cat, idx) in filteredIconGroups"
          :key="idx"
        >
          <div class="category-title">{{ cat[0] }}</div>

          <div class="icons">
            <component
              v-for="icon in cat[1]"
              :key="icon"
              :is="icon"
              class="icon"
              :class="{ 'icon-active': icon === modelValue }"
              @click="selectIcon(icon)"
            ></component>
          </div>
        </div>

        <div class="no-result" v-if="filteredIconGroups.length === 0">
          未找到图标
        </div>
      </div>
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

let input = ref<string>('')

const popoverVisible = ref(false)
function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && popoverVisible.value) {
    popoverVisible.value = false
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))

// 关闭时清空搜索框
function handlePopoverHide() {
  input.value = ''
}

const iconListAll = Object.keys(ElementPlusIconsVue)

const directionIcon = iconListAll.filter((name) =>
  /Arrow|Chevron|Caret|Back|Forward|Right|Left|Up|Down/i.test(name),
)

const promptIcon = iconListAll.filter((name) =>
  /Warning|Question|Info|Help|Notification|Alert/i.test(name),
)

const editIcon = iconListAll.filter((name) =>
  /Edit|Pen|Write|Brush|Crop|Remove|Delete/i.test(name),
)

const dataIcon = iconListAll.filter((name) =>
  /Chart|Graph|Data|Statistic|Board|Analysis|Report|Trend/i.test(name),
)

const brandIcon = iconListAll.filter((name) =>
  /Eleme|ElementPlus|Logo|Brand|Shop|ElemeFilled/i.test(name),
)

const commonIcon = iconListAll.filter((name) =>
  /Home|House|User|People|Setting|Tools|Gear|Lock|Unlock/i.test(name),
)

const usedIcons = new Set([
  ...directionIcon,
  ...promptIcon,
  ...editIcon,
  ...dataIcon,
  ...brandIcon,
  ...commonIcon,
])
const otherIcon = iconListAll.filter((name) => !usedIcons.has(name))

type IconCategory = readonly [string, string[]]

const direction: IconCategory = ['方向性图标', directionIcon]
const prompt: IconCategory = ['提示建议性图标', promptIcon]
const edit: IconCategory = ['编辑类图标', editIcon]
const data: IconCategory = ['数据处理类图标', dataIcon]
const brand: IconCategory = ['品牌和标识', brandIcon]
const common: IconCategory = ['通用图标', commonIcon]
const other: IconCategory = ['其他图标', otherIcon]

const allIcon: readonly IconCategory[] = [
  direction,
  prompt,
  edit,
  data,
  brand,
  common,
  other,
]

const searchText = ref('')
let debounceTimer: number | null = null

watch(input, (newVal) => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = window.setTimeout(() => {
    searchText.value = newVal.trim()
  }, 400)
})

// 辅助：转成小写并拆分成关键字（去除空项）
function getKeywords(q: string): string[] {
  return q.trim().toLowerCase().split(/\s+/).filter(Boolean)
}

// 辅助：把驼峰或 PascalCase 名称拆成带空格的串，便于搜索
function splitCamelCase(name: string): string {
  // 例如 "RightArrowFilled" -> "right arrow filled"
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .toLowerCase()
}

// 主过滤 computed：返回和原来结构一样的 IconCategory[]，但每个类别只保留匹配到的图标（或保留全部当标题匹配）
const filteredIconGroups = computed<readonly IconCategory[]>(() => {
  const q = searchText.value
  if (!q) {
    // 未输入搜索词时直接返回完整分类数组
    return allIcon
  }

  const keywords = getKeywords(q)

  // 若 keywords 里只有一个词且是数字之类的，仍然按下面逻辑处理
  const res: IconCategory[] = []

  for (const [title, icons] of allIcon) {
    const titleLC = title.toLowerCase()

    // 如果分类标题包含任一关键字 -> 直接显示该分类全部图标（方便输入中文类名）
    const titleMatches = keywords.some((k) => titleLC.includes(k))

    if (titleMatches) {
      res.push([title, icons])
      continue
    }

    // 否则对每个图标名做匹配：要求图标同时包含所有关键字（AND）
    const matched = icons.filter((icon) => {
      const iconNorm = splitCamelCase(icon) // 处理驼峰、并小写
      // iconName 也可以直接用 icon.toLowerCase()，但 splitCamelCase 更友好
      return keywords.every((k) => iconNorm.includes(k))
    })

    if (matched.length > 0) {
      res.push([title, matched])
    }
  }

  // 如果没有任何分类命中，可以返回空数组（前端可据此显示“无结果”）
  return res
})

let props = defineProps({
  modelValue: {
    type: String,
  },
})

function selectIcon(icon: string) {
  if (props.modelValue === icon) {
    // 取消选择
    emits('update:modelValue', '')
  } else {
    emits('update:modelValue', icon)
  }
}

// 显式清除当前选择（按钮用）
function clearSelected() {
  if (props.modelValue) emits('update:modelValue', '')
}

const emits = defineEmits(['update:modelValue'])
</script>

<style scoped>
.box {
  display: flex;
  flex-direction: column;
  gap: 15px;

  .search-bar {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .search {
    width: 100%;
  }

  .el-icon-picker {
    display: flex;
    flex-direction: column;
    height: 256px;
    overflow-y: scroll;

    .category {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 6px 0;
      border-bottom: 1px dashed rgba(0, 0, 0, 0.06);

      .category-title {
        font-weight: 600;
        font-size: 13px;
        color: rgba(0, 0, 0, 0.75);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .icons {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        align-items: center;

        .icon {
          width: 28px;
          height: 28px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition:
            color 0.15s,
            transform 0.08s;
        }

        .icon:hover {
          color: var(--el-color-primary);
          transform: translateY(-2px);
        }

        .icon-active {
          color: var(--el-color-primary);
        }
      }
    }

    .no-result {
      text-align: center;
      color: rgba(0, 0, 0, 0.45);
      padding: 12px 0;
    }
  }
}
</style>
