methods: {
    handleUploadSuccess(response) {
        // 确保 response.data 是对象且包含所需字段
        if (response && response.data && response.data.code === 200) {
            this.uploadForm.fileName = response.data.fileName;
            this.uploadForm.originalFilename = response.data.originalFilename;

            // 更新父组件中的表单数据
            this.$emit('update:videoUrl', response.data.fileUrl);
            this.$emit('update:originalFilename', response.data.originalFilename);
        }
    }
}