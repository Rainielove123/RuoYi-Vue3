<template>
  <!-- 详情查看弹窗（收藏记录不支持编辑） -->
  <el-dialog :title="title" v-model="open" width="600px" append-to-body>
    <el-descriptions :column="1" border>
      <el-descriptions-item label="用户">
        <div class="user-info">
          <el-avatar :size="40" :src="form.userAvatar" />
          <div style="margin-left: 10px;">
            <div>{{ form.userName || '用户' + form.userId }}</div>
            <div style="font-size: 12px; color: #909399;">用户ID: {{ form.userId }}</div>
          </div>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="收藏的视频">
        <div class="video-info" @click="playVideo">
          <img :src="form.videoCover" class="video-thumb" />
          <div style="flex: 1;">
            <div>{{ form.videoTitle }}</div>
            <div style="font-size: 12px; color: #909399;">
              视频ID: {{ form.videoId }} | 时长: {{ formatDuration(form.videoDuration) }}
            </div>
          </div>
          <el-button type="primary" link>去观看</el-button>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="收藏时间">
        {{ form.createTime }}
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
import { ref, computed } from 'vue'

const open = ref(false)
const title = ref('')
const form = ref({})

/** 格式化时长 */
const formatDuration = (seconds) => {
  if (!seconds) return '0秒'
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return mins > 0 ? `${mins}分${secs}秒` : `${secs}秒`
}

/** 播放视频 */
const playVideo = () => {
  window.open(`/video/play/${form.value.videoId}`, '_blank')
}

/** 打开详情弹窗 */
const openDetail = (row) => {
  title.value = '收藏详情'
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
.user-info {
  display: flex;
  align-items: center;
}

.video-info {
  display: flex;
  gap: 10px;
  align-items: center;
  cursor: pointer;
}

.video-info:hover {
  background-color: #f5f7fa;
}

.video-thumb {
  width: 80px;
  height: 45px;
  object-fit: cover;
  border-radius: 4px;
}
</style>