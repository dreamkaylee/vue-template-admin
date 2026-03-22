import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RouteLocationNormalizedLoaded } from 'vue-router'

export interface TagView extends Partial<RouteLocationNormalizedLoaded> {
  title?: string
}

export interface TagsViewResult {
  visitedViews: TagView[]
  cachedViews: string[]
}

export const useTagsViewStore = defineStore(
  'tagsView',
  () => {
    const visitedViews = ref<TagView[]>([])
    const cachedViews = ref<string[]>([])

    function addVisitedView(view: TagView) {
      if (visitedViews.value.some((v) => v.path === view.path)) return

      const mergedView = {
        ...(view
          ? {
              path: view.path,
              query: view.query,
              params: view.params,
              fullPath: view.fullPath,
              name: view.name,
              meta: view.meta,
            }
          : {}),
        title: view.meta?.title || 'no-name',
      } as TagView

      // If it's an affix tag, find the last affix tag's position and insert after it.
      // If it's not an affix tag, append to the end.
      if (mergedView.meta?.affix) {
        let lastAffixIndex = -1
        for (let i = 0; i < visitedViews.value.length; i++) {
          if (visitedViews.value[i]?.meta?.affix) {
            lastAffixIndex = i
          }
        }
        if (lastAffixIndex === -1) {
          visitedViews.value.unshift(mergedView)
        } else {
          visitedViews.value.splice(lastAffixIndex + 1, 0, mergedView)
        }
      } else {
        visitedViews.value.push(mergedView)
      }
    }

    function addCachedView(view: TagView) {
      if (cachedViews.value.includes(view.name as string)) return
      if (!view.meta?.noCache) {
        cachedViews.value.push(view.name as string)
      }
    }

    function addView(view: TagView) {
      addVisitedView(view)
      addCachedView(view)
    }

    function delVisitedView(view: TagView) {
      for (const [i, v] of visitedViews.value.entries()) {
        if (v.path === view.path) {
          visitedViews.value.splice(i, 1)
          break
        }
      }
    }

    function delCachedView(view: TagView) {
      const index = cachedViews.value.indexOf(view.name as string)
      if (index > -1) {
        cachedViews.value.splice(index, 1)
      }
    }

    function delView(view: TagView): TagsViewResult {
      delVisitedView(view)
      delCachedView(view)
      return {
        visitedViews: visitedViews.value,
        cachedViews: cachedViews.value,
      }
    }

    function delOthersVisitedViews(view: TagView) {
      visitedViews.value = visitedViews.value.filter((v) => {
        return v.meta?.affix || v.path === view.path
      })
    }

    function delOthersCachedViews(view: TagView) {
      if (view.name && cachedViews.value.includes(view.name as string)) {
        cachedViews.value = [view.name as string]
      } else {
        cachedViews.value = []
      }
    }

    function delOthersViews(view: TagView): TagsViewResult {
      delOthersVisitedViews(view)
      delOthersCachedViews(view)
      return {
        visitedViews: visitedViews.value,
        cachedViews: cachedViews.value,
      }
    }

    function delLeftVisitedViews(view: TagView) {
      const index = visitedViews.value.findIndex((v) => v.path === view.path)
      if (index > -1) {
        visitedViews.value = visitedViews.value.filter((v, i) => {
          return v.meta?.affix || i >= index
        })
      }
    }

    function delRightVisitedViews(view: TagView) {
      const index = visitedViews.value.findIndex((v) => v.path === view.path)
      if (index > -1) {
        visitedViews.value = visitedViews.value.filter((v, i) => {
          return v.meta?.affix || i <= index
        })
      }
    }

    function delLeftViews(view: TagView): TagsViewResult {
      delLeftVisitedViews(view)
      return {
        visitedViews: visitedViews.value,
        cachedViews: cachedViews.value,
      }
    }

    function delRightViews(view: TagView): TagsViewResult {
      delRightVisitedViews(view)
      return {
        visitedViews: visitedViews.value,
        cachedViews: cachedViews.value,
      }
    }

    function delAllVisitedViews() {
      const affixTags = visitedViews.value.filter((tag) => tag.meta?.affix)
      visitedViews.value = affixTags
    }

    function delAllCachedViews() {
      cachedViews.value = []
    }

    function delAllViews(): TagsViewResult {
      delAllVisitedViews()
      delAllCachedViews()
      return {
        visitedViews: visitedViews.value,
        cachedViews: cachedViews.value,
      }
    }

    function updateVisitedView(view: TagView) {
      for (const v of visitedViews.value) {
        if (v.path === view.path) {
          Object.assign(v, {
            path: view.path,
            query: view.query,
            params: view.params,
            fullPath: view.fullPath,
            name: view.name,
            meta: view.meta,
          })
          break
        }
      }
    }

    return {
      visitedViews,
      cachedViews,
      addVisitedView,
      addCachedView,
      addView,
      delVisitedView,
      delCachedView,
      delView,
      delOthersVisitedViews,
      delOthersCachedViews,
      delOthersViews,
      delLeftVisitedViews,
      delRightVisitedViews,
      delLeftViews,
      delRightViews,
      delAllVisitedViews,
      delAllCachedViews,
      delAllViews,
      updateVisitedView,
    }
  },
  {
    persist: {
      key: 'tagsView',
      storage: sessionStorage,
    },
  },
)
