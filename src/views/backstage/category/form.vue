<template>
  <el-dialog :title="title" v-model="open" width="600px" append-to-body @close="cancel">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="上级分类" prop="parentId">
            <el-tree-select
              v-model="form.parentId"
              :data="categoryOptions"
              :props="{ value: 'categoryId', label: 'categoryName', children: 'children' }"
              placeholder="请选择上级分类（可选）"
              check-strictly
              clearable
              :default-expanded-keys="[0]"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="分类名称" prop="categoryName">
            <el-input v-model="form.categoryName" placeholder="请输入分类名称" maxlength="50" show-word-limit />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="排序" prop="sortOrder">
            <el-input-number v-model="form.sortOrder" :min="0" :max="999" placeholder="数字越小越靠前" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="form.status">
              <el-radio :value="'0'">正常</el-radio>
              <el-radio :value="'1'">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 分类图标预览（可选） -->
      <el-form-item label="分类图标" prop="icon">
        <el-upload
          :action="uploadUrl"
          :headers="uploadHeaders"
          :show-file-list="false"
          :on-success="handleIconSuccess"
          :before-upload="beforeIconUpload"
          class="icon-uploader"
        >
          <img v-if="form.icon" :src="form.icon" class="icon" />
          <el-icon v-else><Picture /></el-icon>
        </el-upload>
        <div class="upload-tip">建议尺寸：100x100，不超过500KB</div>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, toRefs } from 'vue'
import { ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'
import { addCategory, updateCategory } from '@/api/backstage/category'

const props = defineProps({
  categoryOptions: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['success'])

const formRef = ref(null)
const open = ref(false)
const title = ref('')

// 上传配置
const uploadUrl = import.meta.env.VITE_APP_BASE_API + '/common/upload'
const uploadHeaders = {
  Authorization: 'Bearer ' + localStorage.getItem('admin-token')
}

const data = reactive({
  form: {
    categoryId: undefined,
    parentId: 0,
    categoryName: '',
    sortOrder: 0,
    status: '0',
    icon: ''
  },
  rules: {
    categoryName: [
      { required: true, message: '分类名称不能为空', trigger: 'blur' },
      { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
    ]
  }
})

const { form, rules } = toRefs(data)

/** 图标上传前校验 */
const beforeIconUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt500K = file.size / 1024 < 500

  if (!isImage) {
    ElMessage.error('只能上传图片文件！')
    return false
  }
  if (!isLt500K) {
    ElMessage.error('图标大小不能超过 500KB！')
    return false
  }
  return true
}

/** 图标上传成功 */
const handleIconSuccess = (response) => {
  if (response.code === 200) {
    form.icon = response.data
    ElMessage.success('图标上传成功')
  } else {
    ElMessage.error(response.msg || '上传失败')
  }
}

/** 重置表单 */
const reset = () => {
  form.value = {
    categoryId: undefined,
    parentId: 0,
    categoryName: '',
    sortOrder: 0,
    status: '0',
    icon: ''
  }
  formRef.value?.resetFields()
}

/** 打开弹窗（新增） */
const openAdd = () => {
  reset()
  title.value = '新增分类'
  open.value = true
}

/** 打开弹窗（编辑） */
const openEdit = async (row) => {
  reset()
  title.value = '编辑分类'
  form.value = { ...row }
  open.value = true
}

/** 提交表单 */
const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (form.value.categoryId) {
          await updateCategory(form.value)
          ElMessage.success('修改成功')
        } else {
          await addCategory(form.value)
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

defineExpose({ openAdd, openEdit })
</script>

<style scoped>
.icon-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-uploader:hover {
  border-color: #409eff;
}

.icon-uploader .icon {
  width: 80px;
  height: 80px;
  object-fit: cover;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}
</style>