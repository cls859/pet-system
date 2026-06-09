const api = require('../../utils/api')

Page({
  data: {
    speciesList: [],
    statusList: [],
    loading: true,
    hasError: false
  },

  onShow() { this.loadStats() },

  onPullDownRefresh() {
    this.loadStats().then(() => wx.stopPullDownRefresh())
  },

  async loadStats() {
    this.setData({ loading: true, hasError: false })
    try {
      const [pets, stats] = await Promise.all([
        api.getPets({ status: 0 }).catch(() => []),
        api.getStatusStats().catch(() => [])
      ])

      const count = {}
      const petList = Array.isArray(pets) ? pets : []
      petList.forEach(p => { count[p.species || '未知'] = (count[p.species || '未知'] || 0) + 1 })

      const speciesEntries = Object.entries(count)
      const maxSpecies = Math.max(...speciesEntries.map(([, v]) => v), 1)

      const statList = Array.isArray(stats) ? stats : []
      const maxStatus = Math.max(...statList.map(i => i.value || 0), 1)

      this.setData({
        speciesList: speciesEntries.map(([name, value], idx) => ({
          name,
          value,
          percent: Math.round(value / maxSpecies * 100),
          color: this.getBarColor(idx)
        })),
        statusList: statList.map((item, idx) => ({
          name: item.name || '未知',
          value: item.value || 0,
          percent: Math.round((item.value || 0) / maxStatus * 100),
          color: this.getBarColor(idx)
        })),
        loading: false
      })
    } catch {
      this.setData({ loading: false, hasError: true })
    }
  },

  getBarColor(idx) {
    const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#B37FEB']
    return colors[idx % colors.length]
  }
})