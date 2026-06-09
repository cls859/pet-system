const app = getApp()

function request(url, method = 'GET', data = {}) {
  return new Promise((resolve, reject) => {
    const fullUrl = app.globalData.apiBase + url
    wx.request({
      url: fullUrl,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        'token': app.globalData.token || ''
      },
      success(res) {
        if (res.statusCode === 200) {
          resolve(res.data)
        } else {
          console.error('API ' + res.statusCode + ' ' + method + ' ' + fullUrl, res.data)
          reject(res)
        }
      },
      fail(err) {
        console.error('API fail ' + method + ' ' + fullUrl, err)
        reject(err)
      }
    })
  })
}

// 将服务端返回的相对/绝对路径转成完整可访问的 URL
function toFullImageUrl(path) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const base = app.globalData.apiBase
  return base + (path.startsWith('/') ? path : '/' + path)
}

// 通过 wx.downloadFile（走代理）下载图片，返回本地临时路径
// 真机调试时 <image src="远程URL"> 是直连不通的，必须用 downloadFile
function downloadImage(url) {
  return new Promise((resolve, reject) => {
    if (!url) { resolve(''); return }
    // 已经是 http 开头的完整 URL 则直接下载
    const fullUrl = toFullImageUrl(url)
    if (!fullUrl) { resolve(''); return }
    wx.downloadFile({
      url: fullUrl,
      success(res) {
        if (res.statusCode === 200) {
          resolve(res.tempFilePath)
        } else {
          console.warn('downloadFile failed, status:', res.statusCode, fullUrl)
          resolve('')
        }
      },
      fail(err) {
        console.warn('downloadFile fail:', fullUrl, err)
        resolve('')
      }
    })
  })
}

module.exports = {
  // 认证
  login: form => request('/auth/login', 'POST', form),
  register: form => request('/auth/register', 'POST', { ...form, role: 1 }),

  // 宠物
  getPets: (params = {}) => request('/pets', 'GET', params),
  addPet: pet => request('/pets/add', 'POST', pet),
  updatePet: pet => request('/pets/update', 'POST', pet),
  deletePet: id => request('/pets/delete/' + id, 'DELETE'),
  convertToAdoption: (id, operator) => request('/pets/convertToAdoption/' + id, 'POST', { operator }),
  getPetLogs: id => request('/pets/logs/' + id),
  getStatusStats: () => request('/pets/stats/status'),

  // 领养申请
  submitApply: data => request('/apply/submit', 'POST', data),
  getApplyList: () => request('/apply/list'),
  auditApply: data => request('/apply/audit', 'POST', data),

  // 上传
  uploadFile: filePath => new Promise((resolve, reject) => {
    wx.uploadFile({
      url: app.globalData.apiBase + '/pets/upload',
      filePath,
      name: 'file',
      header: { 'token': app.globalData.token || '' },
      success(res) {
        try {
          const obj = JSON.parse(res.data)
          resolve(obj.url || obj.data || obj)
        } catch {
          resolve(res.data)
        }
      },
      fail: reject
    })
  }),

  // 工具方法
  toFullImageUrl,
  downloadImage
}
