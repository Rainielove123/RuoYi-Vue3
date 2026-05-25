import request from '@/utils/request'

// 查询视频资源列表
export function listResource(query) {
  return request({
    url: '/backstage/resource/list',
    method: 'get',
    params: query
  })
}

// 查询视频资源详细
export function getResource(videoId) {
  return request({
    url: '/backstage/resource/' + videoId,
    method: 'get'
  })
}

// 新增视频资源
export function addResource(data) {
  return request({
    url: '/backstage/resource',
    method: 'post',
    data: data
  })
}

// 修改视频资源
export function updateResource(data) {
  return request({
    url: '/backstage/resource',
    method: 'put',
    data: data
  })
}

// 删除视频资源
export function delResource(videoId) {
  return request({
    url: '/backstage/resource/' + videoId,
    method: 'delete'
  })
}

// 导出视频资源
export function exportResource(query) {
  return request({
    url: '/backstage/resource/export',
    method: 'get',
    params: query
  })
}

// ✅ 添加 changeStatus 方法
export function changeStatus(videoId, status) {
  return request({
    url: '/backstage/resource/changeStatus',
    method: 'put',
    data: { videoId, status }
  })
}

// ✅ 添加 updatePlayCount 方法（可选）
export function updatePlayCount(videoId) {
  return request({
    url: '/backstage/resource/updatePlayCount/' + videoId,
    method: 'post'
  })
}

// ✅ 添加批量删除方法（可选）
export function batchDelResource(videoIds) {
  return request({
    url: '/backstage/resource/batchRemove',
    method: 'delete',
    data: { videoIds }
  })
}