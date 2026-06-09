const api = require('../../utils/api')
const app = getApp()

Page({
  onUsername(e) { this.setData({ username: e.detail.value }) },
  onPassword(e) { this.setData({ password: e.detail.value }) },
  onPhone(e) { this.setData({ phone: e.detail.value }) },
  onAddress(e) { this.setData({ address: e.detail.value }) },
  onCodeInput(e) { this.setData({ codeInput: e.detail.value }) },

  data: {
    isRegister: false,
    username: '',
    password: '',
    phone: '',
    address: '',
    loginRole: 'user',
    rememberPwd: false,
    captchaText: '',
    codeInput: '',
    codeError: false
  },

  onLoad() {
    // 已有 token 则直接进主页
    if (app.globalData.token) {
      wx.switchTab({ url: '/pages/boarding/boarding' })
      return
    }
    const savedUser = wx.getStorageSync('savedUser') || ''
    const savedPwd = wx.getStorageSync('savedPwd') || ''
    const savedRemember = wx.getStorageSync('savedRemember')
    if (savedRemember && savedUser) {
      this.setData({ username: savedUser, password: savedPwd, rememberPwd: true })
    }
    this.refreshCaptcha()
  },

  refreshCaptcha() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    let code = ''
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)]
    }
    this.setData({ captchaText: code, codeInput: '', codeError: false })
  },

  toggleMode() { this.setData({ isRegister: !this.data.isRegister }) },

  onRoleChange(e) {
    const role = e.currentTarget.dataset.role
    this.setData({ loginRole: role, codeInput: '', codeError: false })
    if (role === 'user') this.refreshCaptcha()
  },

  toggleRemember() {
    this.setData({ rememberPwd: !this.data.rememberPwd })
  },

  async handleSubmit() {
    const { isRegister, username, password, phone, address, loginRole, codeInput, captchaText } = this.data
    if (!username || !password) { wx.showToast({ title: '请填写账号密码', icon: 'none' }); return }

    if (!isRegister && loginRole === 'user') {
      if (!codeInput) { wx.showToast({ title: '请输入验证码', icon: 'none' }); return }
      if (codeInput.toUpperCase() !== captchaText.toUpperCase()) {
        this.setData({ codeError: true })
        wx.showToast({ title: '验证码错误', icon: 'none' })
        this.refreshCaptcha()
        return
      }
    }

    if (this.data.rememberPwd && !isRegister) {
      wx.setStorageSync('savedUser', username)
      wx.setStorageSync('savedPwd', password)
      wx.setStorageSync('savedRemember', true)
    } else if (!isRegister) {
      wx.removeStorageSync('savedUser')
      wx.removeStorageSync('savedPwd')
      wx.removeStorageSync('savedRemember')
    }

    try {
      if (isRegister) {
        await api.register({ username, password, phone, address })
        wx.showToast({ title: '注册成功，请登录' })
        this.setData({ isRegister: false })
        this.refreshCaptcha()
      } else {
        // 管理员登录可以传 role=0，用户登录不传 role（由后端默认处理）
        const loginData = loginRole === 'admin' ? { username, password, role: 0 } : { username, password }
        const res = await api.login(loginData)
        if (res.code === 200) {
          wx.setStorageSync('petToken', res.token)
          wx.setStorageSync('petUser', res.username)
          wx.setStorageSync('petRole', res.role)
          wx.setStorageSync('petPhone', res.phone || '')
          wx.setStorageSync('petAddress', res.address || '')
          app.globalData.token = res.token
          app.globalData.userInfo = { username: res.username, role: res.role, phone: res.phone, address: res.address }
          wx.switchTab({ url: '/pages/boarding/boarding' })
        } else { wx.showToast({ title: res.msg || '登录失败', icon: 'none' }) }
      }
    } catch { wx.showToast({ title: '网络错误', icon: 'none' }) }
  }
})