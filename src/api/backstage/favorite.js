import request from '@/utils/request'

// 查询用户收藏列表
export function listFavorite(query) {
  return request({
    url: '/backstage/favorite/list',
    method: 'get',
    params: query
  })
}

// 查询用户收藏详细
export function getFavorite(favoriteId) {
  return request({
    url: '/backstage/favorite/' + favoriteId,
    method: 'get'
  })
}

// 新增用户收藏
export function addFavorite(data) {
  return request({
    url: '/backstage/favorite',
    method: 'post',
    data: data
  })
}

// 修改用户收藏
export function updateFavorite(data) {
  return request({
    url: '/backstage/favorite',
    method: 'put',
    data: data
  })
}

// 删除用户收藏
export function delFavorite(favoriteId) {
  return request({
    url: '/backstage/favorite/' + favoriteId,
    method: 'delete'
  })
}
