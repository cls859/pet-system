const api = require('../../utils/api')
const app = getApp()

Page({
  data: {
    user: {},
    myApplies: [],
    myBoardingCount: 0,
    myAdoptionCount: 0,
    role: 1,
    loadingMyApplies: false
  },

  onPullDownRefresh() { this.onShow(); wx.stopPullDownRefresh() },
  onShow() {
    const info = app.globalData.userInfo || {}
    this.setData({ user: info, role: info.role != null ? info.role : 1 })
    if (info.role === 0) {
      this.fetchPetsCount()
    } else {
      this.fetchMyApplies()
    }
  },

  goAudit() { wx.navigateTo({ url: '/pages/audit/audit' }) },

  async fetchMyApplies() {
    this.setData({ loadingMyApplies: true })
    try {
      const res = await api.getApplyList()
      const list = Array.isArray(res) ? res : []
      const username = (app.globalData.userInfo || {}).username || ''
      const myItems = username ? list.filter(item => item.applicant === username) : []
      this.setData({ myApplies: myItems, loadingMyApplies: false })
    } catch {
      this.setData({ myApplies: [], loadingMyApplies: false })
    }
  },

  async fetchPetsCount() {
    try {
      const boarding = await api.getPets({ status: 0 })
      const adoption = await api.getPets({ status: 1 })
      this.setData({
        myBoardingCount: Array.isArray(boarding) ? boarding.length : 0,
        myAdoptionCount: Array.isArray(adoption) ? adoption.length : 0
      })
    } catch (e) {
      console.error('加载宠物统计失败', e)
    }
  },

  logout() {
    wx.clearStorageSync()
    app.globalData.token = ''
    app.globalData.userInfo = null
    wx.reLaunch({ url: '/pages/login/login' })
  }
})