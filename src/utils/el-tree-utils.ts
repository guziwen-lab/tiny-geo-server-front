import type { ElTree, TreeStoreNodesMap } from 'element-plus'

export const expandAll = (treeRef: InstanceType<typeof ElTree>) => {
  const nodes = treeRef.store.nodesMap as TreeStoreNodesMap
  for (const nodesKey in nodes) {
    const node = nodes[nodesKey] as any
    if (Array.isArray(node.childNodes) && node.childNodes.length > 0) {
      node.expanded = true
    }
  }
}

export const collapseAll = (treeRef: InstanceType<typeof ElTree>) => {
  const nodes = treeRef.store.nodesMap as TreeStoreNodesMap
  for (const nodesKey in nodes) {
    const node = nodes[nodesKey] as any
    if (Array.isArray(node.childNodes) && node.childNodes.length > 0) {
      node.expanded = false
    }
  }
}

export const expandKeys = (
  keys: string[],
  treeRef: InstanceType<typeof ElTree>,
) => {
  keys.forEach((key) => {
    expand(key, treeRef)
  })
}

export const expand = (key: string, treeRef: InstanceType<typeof ElTree>) => {
  const nodes = treeRef.store.nodesMap as TreeStoreNodesMap
  let node = nodes[key] as any
  if (Array.isArray(node.childNodes) && node.childNodes.length > 0) {
    node.expanded = true
  }

  while (node.parent && node.parent.level >= 1) {
    node = nodes[node.parent.key] as any
    if (Array.isArray(node.childNodes) && node.childNodes.length > 0) {
      node.expanded = true
    }
  }
}

export const collapse = (key: string, treeRef: InstanceType<typeof ElTree>) => {
  const nodes = treeRef.store.nodesMap as TreeStoreNodesMap
  const node = nodes[key] as any
  if (Array.isArray(node.childNodes) && node.childNodes.length > 0) {
    node.expanded = false
  }
  if (Array.isArray(node.childNodes) && node.childNodes.length > 0) {
    node.childNodes.forEach((childNode: any) => {
      collapse(childNode.key, treeRef)
    })
    node.expanded = false
  }
}
