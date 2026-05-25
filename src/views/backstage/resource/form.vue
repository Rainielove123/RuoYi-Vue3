<template>
  <el-dialog :title="title" v-model="open" width="800px" append-to-body @close="cancel">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <!-- 基础信息 -->
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="视频标题" prop="videoTitle">
            <el-input v-model="form.videoTitle" placeholder="请输入视频标题" maxlength="200" show-word-limit />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="分类" prop="categoryId">
            <el-tree-select
              v-model="form.categoryId"
              :data="categoryOptions"
              :props="{ value: 'categoryId', label: 'categoryName', children: 'children' }"
              placeholder="请选择视频分类"
              check-strictly
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="适龄段" prop="ageGroup">
            <el-select v-model="form.ageGroup" placeholder="请选择适龄段" clearable>
              <el-option label="0-2岁" value="0-2岁" />
              <el-option label="2-4岁" value="2-4岁" />
              <el-option label="4-6岁" value="4-6岁" />
              <el-option label="6-8岁" value="6-8岁" />
              <el-option label="8岁以上" value="8岁以上" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="视频时长" prop="duration">
            <el-input-number v-model="form.duration" :min="0" :max="7200" placeholder="单位：秒" style="width: 100%" />
            <span style="color: #909399; font-size: 12px;">秒（约 {{ formatDuration(form.duration) }}）</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="排序" prop="sortOrder">
            <el-input-number v-model="form.sortOrder" :min="0" :max="999" placeholder="数字越小越靠前" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 封面图片上传 -->
      <el-form-item label="视频封面" prop="coverUrl">
        <el-upload
          :action="uploadUrl"
          :headers="uploadHeaders"
          :show-file-list="false"
          :on-success="handleCoverSuccess"
          :before-upload="beforeCoverUpload"
          class="cover-uploader"
        >
          <img v-if="form.coverUrl" :src="form.coverUrl" class="cover" />
          <el-icon v-else class="cover-uploader-icon"><Plus /></el-icon>
        </el-upload>
        <div class="upload-tip">建议尺寸：16:9，不超过2MB</div>
      </el-form-item>

      <!-- 视频文件上传 -->
      <el-form-item label="视频文件" prop="videoUrl">
        <el-upload
          :action="uploadUrl"
          :headers="uploadHeaders"
          :show-file-list="false"
          :on-success="handleVideoSuccess"
          :before-upload="beforeVideoUpload"
          :on-progress="handleVideoProgress"
          class="video-uploader"
        >
          <div class="video-upload-btn">
            <el-icon><VideoCamera /></el-icon>
            <span>{{ form.videoUrl ? '重新上传' : '点击上传视频' }}</span>
          </div>
        </el-upload>
        <div v-if="videoProgress > 0 && videoProgress < 100" class="upload-progress">
          <el-progress :percentage="videoProgress" />
        </div>
        <div v-if="form.videoUrl" class="video-preview">
          <span style="color: #67c23a;">✓ 已上传</span>
          <el-link type="primary" @click="previewVideo" style="margin-left: 10px;">预览</el-link>
        </div>
      </el-form-item>

      <!-- 标签与状态 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="视频标签" prop="tags">
            <el-select
              v-model="form.tags"
              multiple
              filterable
              allow-create
              default-first-option
              placeholder="请选择或输入标签"
              style="width: 100%"
            >
              <el-option label="英语启蒙" value="英语启蒙" />
              <el-option label="数学思维" value="数学思维" />
              <el-option label="科学科普" value="科学科普" />
              <el-option label="艺术手工" value="艺术手工" />
              <el-option label="情商培养" value="情商培养" />
              <el-option label="睡前故事" value="睡前故事" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="form.status">
              <el-radio :value="'0'">上架</el-radio>
              <el-radio :value="'1'">下架</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="是否推荐" prop="isRecommend">
            <el-switch
              v-model="form.isRecommend"
              active-value="1"
              inactive-value="0"
              active-text="推荐"
              inactive-text="普通"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 视频简介 -->
      <el-form-item label="视频简介" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="4"
          maxlength="500"
          show-word-limit
          placeholder="请输入视频简介，帮助家长和小朋友了解视频内容..."
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 视频预览对话框 -->
  <el-dialog v-model="videoPreviewVisible" title="视频预览" width="800px" append-to-body>
    <video
      ref="previewVideoRef"
      :src="form.videoUrl"
      controls
      style="width: 100%; max-height: 400px;"
    />
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, VideoCamera } from '@element-plus/icons-vue'
import { addResource, updateResource, getResource } from '@/api/backstage/resource'
import { listCategory } from '@/api/backstage/category'

const props = defineProps({
  // 编辑时的视频ID
  videoId: {
    type: Number,
    default: null
  }
})

const emit = defineEmits(['success'])

const formRef = ref(null)
const open = ref(false)
const title = ref('')
const videoProgress = ref(0)
const videoPreviewVisible = ref(false)
const previewVideoRef = ref(null)
const categoryOptions = ref([])

// 上传配置
const uploadUrl = import.meta.env.VITE_APP_BASE_API + '/common/upload'
const uploadHeaders = {
  Authorization: 'Bearer ' + localStorage.getItem('admin-token')
}

// 表单数据
const data = reactive({
  form: {
    videoId: undefined,
    videoTitle: '',
    coverUrl: '',
    videoUrl: '',
    duration: 0,
    categoryId: null,
    tags: [],
    ageGroup: '',
    playCount: 0,
    likeCount: 0,
    status: '0',
    isRecommend: '0',
    sortOrder: 0,
    description: ''
  },
  rules: {
    videoTitle: [
      { required: true, message: '视频标题不能为空', trigger: 'blur' },
      { min: 2, max: 200, message: '长度在 2 到 200 个字符', trigger: 'blur' }
    ],
    videoUrl: [{ required: true, message: '请上传视频文件', trigger: 'change' }],
    coverUrl: [{ required: true, message: '请上传视频封面', trigger: 'change' }],
    categoryId: [{ required: true, message: '请选择视频分类', trigger: 'change' }]
  }
})

const { form, rules } = toRefs(data)

/** 格式化时长显示 */
const formatDuration = (seconds) => {
  if (!seconds) return '0秒'
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return mins > 0 ? `${mins}分${secs}秒` : `${secs}秒`
}

/** 封面上传前校验 */
const beforeCoverUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件！')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB！')
    return false
  }
  return true
}

/** 视频上传前校验 */
const beforeVideoUpload = (file) => {
  const isVideo = file.type.startsWith('video/')
  const isLt500M = file.size / 1024 / 1024 < 500

  if (!isVideo) {
    ElMessage.error('只能上传视频文件！')
    return false
  }
  if (!isLt500M) {
    ElMessage.error('视频大小不能超过 500MB！')
    return false
  }
  videoProgress.value = 0
  return true
}

/** 视频上传进度 */
const handleVideoProgress = (event, file, fileList) => {
  videoProgress.value = Math.floor(event.percent)
}

/** 封面上传成功 */
const handleCoverSuccess = (response) => {
  if (response.code === 200) {
    form.coverUrl = response.data
    ElMessage.success('封面上传成功')
  } else {
    ElMessage.error(response.msg || '上传失败')
  }
}

/** 视频上传成功 */
const handleVideoSuccess = (response) => {
  if (response.code === 200) {
    form.videoUrl = response.data
    videoProgress.value = 100
    ElMessage.success('视频上传成功')
    setTimeout(() => { videoProgress.value = 0 }, 2000)
  } else {
    ElMessage.error(response.msg || '上传失败')
    videoProgress.value = 0
  }
}

/** 预览视频 */
const previewVideo = () => {
  videoPreviewVisible.value = true
}

/** 加载分类树 */
const loadCategories = async () => {
  const res = await listCategory({ pageSize: 100 })
  categoryOptions.value = buildTree(res.rows || [])
}

/** 构建树形结构 */
const buildTree = (list) => {
  const map = {}
  const tree = []

  list.forEach(item => {
    map[item.categoryId] = { ...item, children: [] }
  })

  list.forEach(item => {
    if (item.parentId === 0 || !map[item.parentId]) {
      tree.push(map[item.categoryId])
    } else {
      map[item.parentId].children.push(map[item.categoryId])
    }
  })

  return tree
}

/** 重置表单 */
const reset = () => {
  form.value = {
    videoId: undefined,
    videoTitle: '',
    coverUrl: '',
    videoUrl: '',
    duration: 0,
    categoryId: null,
    tags: [],
    ageGroup: '',
    playCount: 0,
    likeCount: 0,
    status: '0',
    isRecommend: '0',
    sortOrder: 0,
    description: ''
  }
  videoProgress.value = 0
  formRef.value?.resetFields()
}

/** 打开弹窗（新增） */
const openAdd = () => {
  reset()
  title.value = '新增视频'
  open.value = true
}

/** 打开弹窗（编辑） */
const openEdit = async (videoId) => {
  reset()
  title.value = '编辑视频'
  const res = await getVideo(videoId)
  form.value = res.data
  // 处理标签格式
  if (form.value.tags && typeof form.value.tags === 'string') {
    form.value.tags = form.value.tags.split(',')
  }
  open.value = true
}

/** 提交表单 */
const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      // 处理标签为字符串格式
      const submitData = { ...form.value }
      if (submitData.tags && Array.isArray(submitData.tags)) {
        submitData.tags = submitData.tags.join(',')
      }

      try {
        if (form.value.videoId) {
          await updateVideo(submitData)
          ElMessage.success('修改成功')
        } else {
          await addVideo(submitData)
          ElMessage.success('新增成功')
        }
        open.value = false
        emit('success')
      } catch (error) {
        ElMessage.error(error.msg || '操作失败')
      }
    }
  })
}

/** 取消 */
const cancel = () => {
  open.value = false
  reset()
}

// 加载分类数据
loadCategories()

defineExpose({ openAdd, openEdit })
</script>

<style scoped>
.cover-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 200px;
  height: 112px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cover-uploader:hover {
  border-color: #409eff;
}

.cover-uploader .cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-uploader-icon {
  font-size: 28px;
  color: #8c939d;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

.video-upload-btn {
  padding: 10px 20px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.video-upload-btn:hover {
  border-color: #409eff;
  color: #409eff;
}

.upload-progress {
  width: 300px;
  margin-top: 10px;
}

.video-preview {
  margin-top: 10px;
}
</style>