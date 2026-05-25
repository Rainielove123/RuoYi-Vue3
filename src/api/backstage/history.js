import request from '@/utils/request'

// 查询用户观看历史列表
export function listHistory(query) {
  return request({
    url: '/backstage/history/list',
    method: 'get',
    params: query
  })
}

// 查询用户观看历史详细
export function getHistory(historyId) {
  return request({
    url: '/backstage/history/' + historyId,
    method: 'get'
  })
}

// 新增用户观看历史
export function addHistory(data) {
  return request({
    url: '/backstage/history',
    method: 'post',
    data: data
  })
}

// 修改用户观看历史
export function updateHistory(data) {
  return request({
    url: '/backstage/history',
    method: 'put',
    data: data
  })
}

// 删除用户观看历史
export function delHistory(historyId) {
  return request({
    url: '/backstage/history/' + historyId,
    method: 'delete'
  })
}
