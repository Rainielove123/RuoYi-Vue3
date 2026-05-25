<template>
  <!-- 详情查看弹窗 -->
  <el-dialog :title="title" v-model="open" width="600px" append-to-body>
    <el-descriptions :column="1" border>
      <el-descriptions-item label="用户ID">
        {{ form.userId }}
        <el-button type="primary" link @click="viewUserDetail">查看用户详情</el-button>
      </el-descriptions-item>
      <el-descriptions-item label="视频信息">
        <div class="video-info">
          <img :src="form.videoCover" class="video-thumb" />
          <div>
            <div>{{ form.videoTitle }}</div>
            <div style="font-size: 12px; color: #909399;">视频ID: {{ form.videoId }}</div>
          </div>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="观看进度">
        <el-progress 
          :percentage="watchPercentage" 
          :format="progressFormat"
        />
      </el-descriptions-item>
      <el-descriptions-item label="本次观看时长">
        {{ formatDuration(form.watchDuration) }}
      </el-descriptions-item>
      <el-descriptions-item label="首次观看时间">
        {{ form.createTime }}
      </el-descriptions-item>
      <el-descriptions-item label="最近观看时间">
        {{ form.updateTime }}
      </el-descriptions-item>
    </el-descriptions>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const emit = defineEmits(['success'])

const open = ref(false)
const title = ref('')
const form = ref({})

/** 计算观看进度百分比 */
const watchPercentage = computed(() => {
  if (!form.value.watchProgress || !form.value.videoDuration) return 0
  return Math.round((form.value.watchProgress / form.value.videoDuration) * 100)
})

/** 格式化进度显示 */
const progressFormat = (percentage) => {
  return `${form.value.watchProgress}秒 / ${form.value.videoDuration}秒`
}

/** 格式化时长 */
const formatDuration = (seconds) => {
  if (!seconds) return '0秒'
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return mins > 0 ? `${mins}分${secs}秒` : `${secs}秒`
}

/** 查看用户详情 */
const viewUserDetail = () => {
  // 跳转到用户管理页面
  const { href } = router.resolve({
    path: '/system/user',
    query: { userId: form.value.userId }
  })
  window.open(href, '_blank')
}

/** 打开详情弹窗 */
const openDetail = (row) => {
  title.value = '观看历史详情'
  form.value = { ...row }
  open.value = true
}

/** 关闭 */
const cancel = () => {
  open.value = false
}

defineExpose({ openDetail })
</script>

<style scoped>
.video-info {
  display: flex;
  gap: 10px;
  align-items: center;
}

.video-thumb {
  width: 80px;
  height: 45px;
  object-fit: cover;
  border-radius: 4px;
}
</style>