<script setup lang="ts">
  import { useRoute, useRouter } from 'vue-router'

  const route = useRoute()
  const router = useRouter()

  const { params, query } = route
  const { path } = params

  const _path = Array.isArray(path) ? path.join('/') : path

  if (_path) {
    router.replace({ path: '/' + _path, query })
  } else {
    router.replace({ path: '/', query })
  }
</script>

<template>
  <div />
</template>
