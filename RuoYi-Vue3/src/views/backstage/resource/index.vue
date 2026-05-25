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
        <el-button size="small" type="primary" :loading="videoUploading">
            <i v-if="!videoUploading" class="el-icon-upload"></i>
            {{ form.videoUrl ? '重新上传' : '点击上传视频' }}
        </el-button>
    </el-upload>
    <div v-if="form.videoUrl" class="video-info">
        <span style="color: #67c23a;">✓ 已上传</span>
        <span>{{ form.originalFilename }}</span> <!-- 显示上传后的文件名 -->
        <el-button type="text" @click="previewVideo">预览</el-button>
        <el-button type="text" @click="copyVideoUrl">复制链接</el-button>
    </div>
</el-form-item>

methods: {
    // 处理视频上传成功
    handleVideoSuccess(response, file, fileList) {
        this.videoUploading = false;
        if (response.code === 200) {
            this.form.videoUrl = response.data.fileUrl;
            this.form.originalFilename = response.data.originalFilename; // 添加这行代码来保存原始文件名
            this.videoProgress = 100;
            this.$modal.msgSuccess("视频上传成功");
            setTimeout(() => {
                this.videoProgress = 0;
            }, 2000);
        } else {
            this.$modal.msgError(response.msg || "上传失败");
            this.videoProgress = 0;
        }
    },
}