<template>
  <div class="video-detail">
    <video-player
      class="video-player-box"
      ref="videoPlayer"
      :options="playerOptions"
      :playsinline="true"
    />
    
    <el-descriptions :column="1" border>
      <el-descriptions-item label="视频标题">{{ form.videoTitle }}</el-descriptions-item>
      <el-descriptions-item label="简介">{{ form.description }}</el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { getVideo } from '@/api/video/resource'
import 'video.js/dist/video-js.css'
import { videoPlayer } from 'vue-video-player'

const form = ref({})
const playerOptions = ref({
  autoplay: false,
  controls: true,
  sources: [{
    type: "video/mp4",
    src: ""
  }]
})

const getDetail = async (videoId) => {
  const res = await getVideo(videoId)
  form.value = res.data
  playerOptions.value.sources[0].src = res.data.videoUrl
}
</script>