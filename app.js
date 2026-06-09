App({
  globalData: {
    apiBase: 'http://192.168.2.13:8080',
    token: '',
    userInfo: null
  },
  onLaunch() {
    const token = wx.getStorageSync('petToken')
    if (token) {
      this.globalData.token = token
      this.globalData.userInfo = {
        username: wx.getStorageSync('petUser'),
        role: Number(wx.getStorageSync('petRole')),
        phone: wx.getStorageSync('petPhone') || '',
        address: wx.getStorageSync('petAddress') || ''
      }
    }
  }
})
