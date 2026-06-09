const api = require('../../utils/api')
const app = getApp()

Page({
  closeContract() {
    this.clearSign()
    this.setData({ showContract: false })
  },
  onSearchName(e) { this.setData({ searchName: e.detail.value }) },
  data: {
    pets: [], role: 1, loading: true, searchName: '',
    showContract: false, currentPet: {},
    signCtx: null, signDrawing: false, signHasContent: false
  },

  onShow() {
    const info = app.globalData.userInfo
    this.setData({ role: info ? info.role : 1 })
    this.fetchPets()
  },

  onPullDownRefresh() {
    this.fetchPets().then(() => wx.stopPullDownRefresh())
  },

  async fetchPets() {
    this.setData({ loading: true })
    try {
      const res = await api.getPets({ status: 1, name: this.data.searchName })
      const downloadTasks = res.map(async p => {
        if (p.imageUrl) {
          p._imageRemote = p.imageUrl
          p.imageUrl = await api.downloadImage(p.imageUrl)
        }
      })
      await Promise.all(downloadTasks)
      this.setData({ pets: res, loading: false })
    } catch {
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  noop() {}, doSearch() { this.fetchPets() },

  async viewTrace(e) {
    const id = e.currentTarget.dataset.id
    const pet = this.data.pets.find(p => p.id == id)
    if (!pet) return
    try {
      let logs = await api.getPetLogs(pet.id)
      if (logs && !Array.isArray(logs) && Array.isArray(logs.data)) logs = logs.data
      if (!Array.isArray(logs) || logs.length === 0) {
        wx.showModal({ title: pet.name + ' 轨迹', content: '暂无记录', showCancel: false })
        return
      }
      const content = logs.map(l => {
        const t = l.time || l.createTime || l.operateTime || ''
        const e = l.event || l.action || l.operation || ''
        return (t || '未知时间') + ': ' + (e || '未知操作')
      }).join('\n')
      wx.showModal({ title: pet.name + ' 轨迹', content: content, showCancel: false })
    } catch { wx.showToast({ title: '加载失败', icon: 'none' }) }
  },

  openContract(e) {
    const id = e.currentTarget.dataset.id
    const pet = this.data.pets.find(p => p.id == id)
    if (!pet) return
    this.setData({ showContract: true, currentPet: pet, signHasContent: false })
    // 等 DOM 渲染后初始化 canvas
    setTimeout(() => this.initSignCanvas(), 300)
  },

  // ===== 电子签名 Canvas =====
  initSignCanvas() {
    const query = wx.createSelectorQuery()
    query.select('#signCanvas').fields({ node: true, size: true }).exec(res => {
      if (!res || !res[0] || !res[0].node) return
      const canvas = res[0].node
      const ctx = canvas.getContext('2d')
      const dpr = wx.getSystemInfoSync().pixelRatio
      const width = res[0].width
      const height = res[0].height
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.scale(dpr, dpr)
      // 白色背景
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, width, height)
      ctx.strokeStyle = '#333'
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      this._signCtx = ctx
    })
  },

  onSignStart(e) {
    if (!this._signCtx) return
    const touch = e.touches[0]
    const ctx = this._signCtx
    ctx.beginPath()
    ctx.moveTo(touch.x, touch.y)
    this.setData({ signDrawing: true, signHasContent: true })
  },

  onSignMove(e) {
    if (!this._signCtx || !this.data.signDrawing) return
    const touch = e.touches[0]
    const ctx = this._signCtx
    ctx.lineTo(touch.x, touch.y)
    ctx.stroke()
  },

  onSignEnd() {
    if (!this._signCtx) return
    this._signCtx.closePath()
    this.setData({ signDrawing: false })
  },

  clearSign() {
    if (!this._signCtx) return
    const query = wx.createSelectorQuery()
    query.select('#signCanvas').fields({ size: true }).exec(res => {
      if (!res || !res[0]) return
      const ctx = this._signCtx
      ctx.clearRect(0, 0, res[0].width, res[0].height)
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, res[0].width, res[0].height)
      this.setData({ signHasContent: false })
    })
  },

  // 导出签名为 base64
  exportSignBase64() {
    return new Promise((resolve, reject) => {
      if (!this.data.signHasContent) { resolve(''); return }
      const query = wx.createSelectorQuery()
      query.select('#signCanvas').fields({ node: true }).exec(res => {
        if (!res || !res[0] || !res[0].node) { resolve(''); return }
        wx.canvasToTempFilePath({
          canvas: res[0].node,
          fileType: 'png',
          quality: 0.8,
          success: tmpRes => {
            const fs = wx.getFileSystemManager()
            try {
              const b64 = fs.readFileSync(tmpRes.tempFilePath, 'base64')
              resolve('data:image/png;base64,' + b64)
            } catch {
              resolve(tmpRes.tempFilePath)
            }
          },
          fail: () => resolve('')
        })
      })
    })
  },

  async doApply() {
    if (!this.data.signHasContent) {
      wx.showToast({ title: '请先手写签名', icon: 'none' })
      return
    }
    wx.showLoading({ title: '提交中' })
    try {
      const signature = await this.exportSignBase64()
      await api.submitApply({
        petId: this.data.currentPet.id,
        petName: this.data.currentPet.name,
        applicant: app.globalData.userInfo.username,
        signature
      })
      wx.hideLoading()
      wx.showToast({ title: '申请已提交' })
      this.clearSign()
      this.setData({ showContract: false })
    } catch {
      wx.hideLoading()
      wx.showToast({ title: '提交失败', icon: 'none' })
    }
  }
})