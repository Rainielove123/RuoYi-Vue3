<template>
  <el-form :model="uploadForm">
    <!-- 文件上传组件 -->
    <el-upload
      action="/dev-api/common/upload"
      :on-success="handleUploadSuccess"
      :auto-upload="true"
    >
      <el-button type="primary">点击上传</el-button>
    </el-upload>

    <!-- 显示上传后的文件名 -->
    <div v-if="uploadForm.fileName">
      <span>上传成功：</span>
      <span>{{ uploadForm.originalFilename }}</span>
    </div>
  </el-form>
</template>

<script>
export default {
  data() {
    return {
      uploadForm: {
        fileName: '',
        originalFilename: ''
      }
    };
  },
  methods: {
    handleUploadSuccess(response) {
      // 确保 response.data 是对象且包含所需字段
      if (response && response.data && response.data.code === 200) {
        this.uploadForm.fileName = response.data.fileName;
        this.uploadForm.originalFilename = response.data.originalFilename;
      }
    }
  }
};
</script>