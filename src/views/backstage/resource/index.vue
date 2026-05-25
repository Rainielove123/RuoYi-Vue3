<template>
  <div class="app-container">
    <!-- 搜索表单优化 -->
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="视频标题" prop="videoTitle">
        <el-input
          v-model="queryParams.videoTitle"
          placeholder="请输入视频标题"
          clearable
          style="width: 200px"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="所属分类" prop="categoryId">
        <el-select
          v-model="queryParams.categoryId"
          placeholder="请选择分类"
          clearable
          style="width: 150px"
        >
          <el-option
            v-for="item in categoryOptions"
            :key="item.categoryId"
            :label="item.categoryName"
            :value="item.categoryId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="适龄段" prop="ageGroup">
        <el-select
          v-model="queryParams.ageGroup"
          placeholder="请选择适龄段"
          clearable
          style="width: 120px"
        >
          <el-option label="0-2岁" value="0-2岁" />
          <el-option label="2-4岁" value="2-4岁" />
          <el-option label="4-6岁" value="4-6岁" />
          <el-option label="6-8岁" value="6-8岁" />
          <el-option label="8岁以上" value="8岁以上" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          style="width: 100px"
        >
          <el-option label="上架" value="0" />
          <el-option label="下架" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="是否推荐" prop="isRecommend">
        <el-select
          v-model="queryParams.isRecommend"
          placeholder="请选择"
          clearable
          style="width: 100px"
        >
          <el-option label="推荐" value="1" />
          <el-option label="普通" value="0" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" size="small" @click="handleQuery"><el-icon><Search /></el-icon>搜索</el-button>
        <el-button size="small" @click="resetQuery"><el-icon><Refresh /></el-icon>重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 操作按钮区域 -->
    <!--           v-hasPermi="['backstage:resource:add']" -->
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain size="small" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="success" plain size="small" :disabled="single" @click="handleUpdate" v-hasPermi="['backstage:resource:edit']">
          <el-icon><Edit /></el-icon>修改
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" plain size="small" :disabled="multiple" @click="handleDelete" v-hasPermi="['backstage:resource:remove']">
          <el-icon><Delete /></el-icon>删除
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain size="small" @click="handleExport" v-hasPermi="['backstage:resource:export']">
          <el-icon><Download /></el-icon>导出
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="info" plain size="small" @click="handleBatchUpload">
          <el-icon><Upload /></el-icon>批量上传
        </el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <!-- 数据表格优化 -->
    <el-table 
  v-loading="loading" 
  :data="resourceList" 
  @selection-change="handleSelectionChange"
  row-key="videoId"
  border
>
  <el-table-column type="selection" width="55" align="center" />
  <el-table-column label="视频ID" align="center" prop="videoId" width="80" />
  
  <el-table-column label="封面" align="center" prop="coverUrl" width="100">
    <template v-slot="scope">
      <el-image 
        v-if="scope.row.coverUrl"
        :src="scope.row.coverUrl" 
        :preview-src-list="[scope.row.coverUrl]"
        fit="cover"
        style="width: 80px; height: 45px; border-radius: 4px; cursor: pointer;"
      />
      <span v-else style="color: #ccc;">无封面</span>
    </template>
  </el-table-column>
  
  <el-table-column label="视频标题" align="center" prop="videoTitle" min-width="200" show-overflow-tooltip />
  <el-table-column label="分类" align="center" prop="categoryName" width="100" />
  <el-table-column label="适龄段" align="center" prop="ageGroup" width="90" />
  
  <el-table-column label="标签" align="center" prop="tags" width="120">
    <template v-slot="scope">
      <el-tag
        v-for="(tag, index) in (scope.row.tags ? scope.row.tags.split(',') : [])"
        :key="index"
        size="small"
        style="margin: 2px"
      >
        {{ tag }}
      </el-tag>
      <span v-if="!scope.row.tags" style="color: #ccc;">无</span>
    </template>
  </el-table-column>
  
  <el-table-column label="时长" align="center" prop="duration" width="80">
    <template v-slot="scope">
      {{ formatDuration(scope.row.duration) }}
    </template>
  </el-table-column>
  
  <el-table-column label="播放量" align="center" prop="playCount" width="80">
    <template v-slot="scope">
      <span>{{ formatNumber(scope.row.playCount) }}</span>
    </template>
  </el-table-column>
  
  <el-table-column label="点赞量" align="center" prop="likeCount" width="80">
    <template v-slot="scope">
      <span>{{ formatNumber(scope.row.likeCount) }}</span>
    </template>
  </el-table-column>
  
  <el-table-column label="排序" align="center" prop="sortOrder" width="70" />
  
  <el-table-column label="状态" align="center" prop="status" width="80">
    <template v-slot="scope">
      <el-switch
        v-model="scope.row.status"
        active-value="0"
        inactive-value="1"
        active-text="上架"
        inactive-text="下架"
        @change="handleStatusChange(scope.row)"
      />
    </template>
  </el-table-column>
  
  <!-- ✅ 这是报错的列，重点检查这里 -->
  <el-table-column label="推荐" align="center" prop="isRecommend" width="80">
    <template v-slot="scope">
      <el-tag :type="scope.row.isRecommend === '1' ? 'danger' : 'info'" size="small">
        {{ scope.row.isRecommend === '1' ? '推荐' : '普通' }}
      </el-tag>
    </template>
  </el-table-column>
  
  <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="180" fixed="right">
    <template v-slot="scope">
      <el-button size="small" link type="primary" @click="handleUpdate(scope.row)" v-hasPermi="['backstage:resource:edit']">修改</el-button>
      <el-button size="small" link type="danger" @click="handleDelete(scope.row)" v-hasPermi="['backstage:resource:remove']">删除</el-button>
      <el-button size="small" link type="primary" @click="handlePreview(scope.row)">预览</el-button>
    </template>
  </el-table-column>
</el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加/修改视频资源对话框（优化版） -->
<el-dialog :title="title" v-model="open" width="800px" append-to-body @close="handleDialogClose">
      <el-form ref="form" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="视频标题" prop="videoTitle">
              <el-input v-model="form.videoTitle" placeholder="请输入视频标题" maxlength="200" show-word-limit />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属分类" prop="categoryId">
              <el-select v-model="form.categoryId" placeholder="请选择分类" clearable style="width: 100%">
                <el-option
                  v-for="item in categoryOptions"
                  :key="item.categoryId"
                  :label="item.categoryName"
                  :value="item.categoryId"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="适龄段" prop="ageGroup">
              <el-select v-model="form.ageGroup" placeholder="请选择适龄段" clearable style="width: 100%">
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
              <el-input-number 
                v-model="form.duration" 
                :min="0" 
                :max="7200" 
                placeholder="单位：秒" 
                style="width: 100%" 
              />
              <span style="color: #909399; font-size: 12px;">
                约 {{ formatDuration(form.duration) }}
              </span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序" prop="sortOrder">
              <el-input-number v-model="form.sortOrder" :min="0" :max="999" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio :label="'0'">上架</el-radio>
                <el-radio :label="'1'">下架</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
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

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="视频标签" prop="tags">
              <el-select
                v-model="form.tagsArray"
                multiple
                filterable
                allow-create
                default-first-option
                placeholder="请选择或输入标签"
                style="width: 100%"
                @change="handleTagsChange"
              >
                <el-option label="英语启蒙" value="英语启蒙" />
                <el-option label="数学思维" value="数学思维" />
                <el-option label="科学科普" value="科学科普" />
                <el-option label="艺术手工" value="艺术手工" />
                <el-option label="情商培养" value="情商培养" />
                <el-option label="睡前故事" value="睡前故事" />
                <el-option label="生活习惯" value="生活习惯" />
                <el-option label="安全教育" value="安全教育" />
              </el-select>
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
            <img v-if="form.coverUrl" :src="form.coverUrl" class="cover-image" />
            <el-icon v-else :size="28" color="#8c939d"><Plus /></el-icon>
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
            <el-button size="small" type="primary" :loading="videoUploading">
              <el-icon v-if="!videoUploading"><Upload /></el-icon>
              {{ form.videoUrl ? '重新上传' : '点击上传视频' }}
            </el-button>
          </el-upload>
          <div v-if="videoProgress > 0 && videoProgress < 100" class="upload-progress">
            <el-progress :percentage="videoProgress" />
          </div>
          <div v-if="form.videoUrl" class="video-info">
            <span style="color: #67c23a;">✓ 已上传</span>
            <el-button link @click="previewVideo">预览</el-button>
            <el-button link @click="copyVideoUrl">复制链接</el-button>
          </div>
        </el-form-item>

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
      
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 视频预览对话框 -->
    <el-dialog title="视频预览" v-model="previewVisible" width="800px" append-to-body>
      <video
        ref="previewVideo"
        :src="previewVideoUrl"
        controls
        style="width: 100%; max-height: 400px;"
      />
    </el-dialog>

    <!-- 批量上传对话框 -->
    <el-dialog title="批量上传视频" v-model="batchUploadVisible" width="600px" append-to-body>
      <el-upload
        :action="uploadUrl"
        :headers="uploadHeaders"
        :on-success="handleBatchVideoSuccess"
        :before-upload="beforeBatchUpload"
        :on-remove="handleBatchRemove"
        :file-list="batchFileList"
        multiple
        drag
      >
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将视频文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip" slot="tip">支持批量上传多个视频文件，单个文件不超过500MB</div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button @click="batchUploadVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitBatchUpload">开始上传</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listResource, getResource, delResource, addResource, updateResource, changeStatus } from "@/api/backstage/resource"
import { listCategory } from "@/api/backstage/category"
// ✅ 修复：导入 getToken，防止 computed 报错
import { getToken } from "@/utils/auth"

export default {
  name: "Resource",
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 视频资源表格数据
      resourceList: [],
      // 分类选项
      categoryOptions: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 视频上传状态
      videoUploading: false,
      videoProgress: 0,
      // 预览相关
      previewVisible: false,
      previewVideoUrl: "",
      // 批量上传相关
      batchUploadVisible: false,
      batchFileList: [],
      // 上传配置
      uploadUrl: import.meta.env.VITE_APP_BASE_API + "/common/upload",
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        videoTitle: null,
        categoryId: null,
        ageGroup: null,
        status: null,
        isRecommend: null
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        videoTitle: [
          { required: true, message: "视频标题不能为空", trigger: "blur" },
          { min: 2, max: 200, message: "长度在 2 到 200 个字符", trigger: "blur" }
        ],
        videoUrl: [
          { required: true, message: "请上传视频文件", trigger: "change" }
        ],
        coverUrl: [
          { required: true, message: "请上传视频封面", trigger: "change" }
        ],
        categoryId: [
          { required: true, message: "请选择视频分类", trigger: "change" }
        ]
      }
    }
  },
  computed: {
    // ✅ 修复：确保 getToken 已定义
    uploadHeaders() {
      return {
        Authorization: "Bearer " + (this.$store?.getters?.token || getToken() || '')
      }
    }
  },
  created() {
    this.getList()
    this.getCategoryList()
  },
  methods: {
    /** 查询视频资源列表 */
    getList() {
      this.loading = true
      listResource(this.queryParams).then(response => {
        console.log('listResource response:', response)
        console.log('rows:', response.rows, 'total:', response.total)
        this.resourceList = response.rows || []
        this.total = response.total || 0
        this.loading = false
        this.$nextTick(() => {
          console.log('resourceList after tick:', this.resourceList)
        })
      }).catch((err) => {
        console.error('listResource error:', err)
        this.loading = false
      })
    },
    /** 查询分类列表 */
    getCategoryList() {
      listCategory({ status: "0" }).then(response => {
        this.categoryOptions = response.rows
      })
    },
    /** 格式化时长 */
    formatDuration(seconds) {
      if (!seconds || seconds <= 0) return "0秒"
      const mins = Math.floor(seconds / 60)
      const secs = seconds % 60
      return mins > 0 ? `${mins}分${secs}秒` : `${secs}秒`
    },
    /** 格式化数字（万为单位） */
    formatNumber(num) {
      if (!num) return 0
      if (num >= 10000) {
        return (num / 10000).toFixed(1) + "w"
      }
      return num
    },
    /** 状态变更 */
    handleStatusChange(row) {
      const text = row.status === "0" ? "上架" : "下架"
      this.$modal.confirm(`确认要${text}视频"${row.videoTitle}"吗？`).then(() => {
        return changeStatus(row.videoId, row.status)
      }).then(() => {
        this.$modal.msgSuccess(`${text}成功`)
        this.getList()
      }).catch(() => {
        // 取消时恢复状态
        row.status = row.status === "0" ? "1" : "0"
      })
    },
    /** 封面上传前校验 */
    beforeCoverUpload(file) {
      const isImage = file.type.startsWith("image/")
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isImage) {
        this.$modal.msgError("只能上传图片文件！")
        return false
      }
      if (!isLt2M) {
        this.$modal.msgError("图片大小不能超过 2MB！")
        return false
      }
      return true
    },
    /** 封面上传成功 */
    handleCoverSuccess(response) {
      if (response.code === 200) {
        this.form.coverUrl = response.url
        this.$refs["form"].clearValidate("coverUrl")
        this.$modal.msgSuccess("封面上传成功")
      } else {
        this.$modal.msgError(response.msg || "上传失败")
      }
    },
    /** 视频上传前校验 */
    beforeVideoUpload(file) {
      const isVideo = file.type.startsWith("video/")
      const isLt500M = file.size / 1024 / 1024 < 500

      if (!isVideo) {
        this.$modal.msgError("只能上传视频文件！")
        return false
      }
      if (!isLt500M) {
        this.$modal.msgError("视频大小不能超过 500MB！")
        return false
      }
      this.videoUploading = true
      this.videoProgress = 0
      return true
    },
    /** 视频上传进度 */
    handleVideoProgress(event) {
      this.videoProgress = Math.floor(event.percent)
    },
    /** 视频上传成功 */
    handleVideoSuccess(response) {
      this.videoUploading = false
      if (response.code === 200) {
        this.form.videoUrl = response.url
        this.videoProgress = 100
        this.$refs["form"].clearValidate("videoUrl")
        this.$modal.msgSuccess("视频上传成功")
        setTimeout(() => {
          this.videoProgress = 0
        }, 2000)
      } else {
        this.$modal.msgError(response.msg || "上传失败")
        this.videoProgress = 0
      }
    },
    /** 标签变更处理 */
    handleTagsChange(val) {
      this.form.tags = val.join(",")
    },
    /** 预览视频 */
    previewVideo() {
      this.previewVideoUrl = this.form.videoUrl
      this.previewVisible = true
    },
    /** 复制视频链接 */
    copyVideoUrl() {
      navigator.clipboard.writeText(this.form.videoUrl).then(() => {
        this.$modal.msgSuccess("链接已复制到剪贴板")
      }).catch(() => {
        this.$modal.msgError("复制失败")
      })
    },
    /** 批量上传相关 */
    handleBatchUpload() {
      this.batchFileList = []
      this.batchUploadVisible = true
    },
    handleBatchRemove(file, fileList) {
      this.batchFileList = fileList
    },
    beforeBatchUpload(file) {
      const isVideo = file.type.startsWith("video/")
      if (!isVideo) {
        this.$modal.msgError("只能上传视频文件！")
        return false
      }
      return true
    },
    handleBatchVideoSuccess(response, file, fileList) {
      if (response.code === 200) {
        file.url = response.url
        this.$modal.msgSuccess(`视频"${file.name}"上传成功`)
      } else {
        this.$modal.msgError(`视频"${file.name}"上传失败：${response.msg}`)
      }
    },
    submitBatchUpload() {
      if (this.batchFileList.length === 0) {
        this.$modal.msgWarning("请先选择要上传的视频")
        return
      }
      this.$modal.confirm(`确认上传${this.batchFileList.length}个视频吗？`).then(() => {
        // 这里可以调用批量保存接口
        this.$modal.msgSuccess("批量上传完成")
        this.batchUploadVisible = false
        this.getList()
      })
    },
    // ✅ 修复：合并并简化 cancel 方法
    cancel() {
      this.open = false
      this.reset()
    },
    // 对话框关闭回调
    handleDialogClose() {
      this.videoProgress = 0
      this.videoUploading = false
    },
    // 表单重置
    reset() {
      this.form = {
        videoId: null,
        videoTitle: null,
        coverUrl: null,
        videoUrl: null,
        duration: null,
        categoryId: null,
        tags: null,
        tagsArray: [],
        ageGroup: null,
        playCount: 0,
        likeCount: 0,
        status: "0",
        isRecommend: "0",
        sortOrder: 0,
        description: null
      }
      // 安全地清除校验
      this.$nextTick(() => {
        if (this.$refs["form"]) {
          this.$refs["form"].clearValidate()
        }
      })
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1
      this.getList()
    },
    /** 重置按钮操作 */
    resetQuery() {
      // 安全调用，防止 resetForm 缺失导致崩溃
      if (typeof this.resetForm === 'function') {
        this.resetForm("queryForm")
      }
      this.handleQuery()
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.videoId)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 - 标准写法 */
    handleAdd() {
      this.reset()
      this.title = "添加视频资源"
      this.open = true
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset()
      const videoId = row.videoId || this.ids[0]
      getResource(videoId).then(response => {
        this.form = response.data
        // 处理标签格式
        if (this.form.tags) {
          this.form.tagsArray = this.form.tags.split(",")
        }
        this.open = true
        this.title = "修改视频资源"
      })
    },
    /** 预览按钮操作 */
    handlePreview(row) {
      this.previewVideoUrl = row.videoUrl
      this.previewVisible = true
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          // 构建干净的数据对象，去掉前端专用字段
          const data = {
            videoId: this.form.videoId,
            videoTitle: this.form.videoTitle,
            coverUrl: this.form.coverUrl,
            videoUrl: this.form.videoUrl,
            duration: this.form.duration,
            categoryId: this.form.categoryId,
            tags: this.form.tagsArray && this.form.tagsArray.length > 0
              ? this.form.tagsArray.join(",")
              : this.form.tags,
            ageGroup: this.form.ageGroup,
            status: this.form.status,
            isRecommend: this.form.isRecommend,
            sortOrder: this.form.sortOrder,
            description: this.form.description
          }

          if (data.videoId) {
            updateResource(data).then(response => {
              this.$modal.msgSuccess("修改成功")
              this.open = false
              this.getList()
            }).catch(() => {})
          } else {
            addResource(data).then(response => {
              this.$modal.msgSuccess("新增成功")
              this.open = false
              this.getList()
            }).catch(() => {})
          }
        }
      })
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const videoIds = row.videoId || this.ids.join(",")
      this.$modal.confirm('是否确认删除选中的视频资源？').then(() => {
        return delResource(videoIds)
      }).then(() => {
        this.getList()
        this.$modal.msgSuccess("删除成功")
      }).catch(() => {})
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('backstage/resource/export', {
        ...this.queryParams
      }, `resource_${new Date().getTime()}.xlsx`)
    }
  }
}
</script>

<style scoped>
/* 封面上传样式 */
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
  background-color: #fafafa;
}

.cover-uploader:hover {
  border-color: #409eff;
}

.cover-uploader .cover-image {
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

.upload-progress {
  width: 300px;
  margin-top: 10px;
}

.video-info {
  margin-top: 10px;
}

/* 表格中的封面预览 */
.el-table .el-image {
  border-radius: 4px;
}
</style>