const api = require('../../utils/api')
const app = getApp()

Page({
  data: {
    audits: [],
    loading: true
  },

  onShow() { this.fetchAudits() },

  onPullDownRefresh() {
    this.fetchAudits().then(() => wx.stopPullDownRefresh())
  },

  async fetchAudits() {
    this.setData({ loading: true })
    try {
      const res = await api.getApplyList({ _t: Date.now() })
      const list = Array.isArray(res) ? res : []
      // 仅展示待审核（状态非"已通过"且非"已驳回"）
      const pending = list.filter(item => item.status !== '已通过' && item.status !== '已驳回')
      this.setData({ audits: pending, loading: false })
    } catch {
      this.setData({ audits: [], loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  async doAudit(e) {
    const { id, petid, status } = e.currentTarget.dataset
    const item = this.data.audits.find(a => a.id == id)
    if (!item || item.status === '已通过' || item.status === '已驳回') {
      wx.showToast({ title: '该申请已处理', icon: 'none' })
      return
    }
    const label = status === '已通过' ? '通过' : status === '已驳回' ? '驳回' : status
    const confirmRes = await new Promise(r => wx.showModal({
      title: '确认' + label,
      content: '确定' + label + '该申请吗？',
      success: r
    }))
    if (!confirmRes.confirm) return

    wx.showLoading({ title: '处理中' })
    try {
      await api.auditApply({ id, petId: petid, status })
      wx.hideLoading()
      wx.showToast({ title: '已' + label, duration: 1200 })
      const audits = this.data.audits.filter(a => a.id != id)
      this.setData({ audits })
      this.fetchAudits()
    } catch {
      wx.hideLoading()
      wx.showToast({ title: '操作失败', icon: 'none' })
    }
  }
})