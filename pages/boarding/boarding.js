const api = require('../../utils/api')
const app = getApp()

Page({
  onSearchName(e) { this.setData({ searchName: e.detail.value }) },
  onPetName(e) { this.setData({ 'current.name': e.detail.value }) },
  onBreed(e) { this.setData({ 'current.breed': e.detail.value }) },
  onAge(e) { this.setData({ 'current.age': Number(e.detail.value) }) },
  onSpecies(e) { const i = e.detail.value; this.setData({ speciesIndex: i, 'current.species': this.data.speciesList[i] }) },
  onGender(e) { const i = e.detail.value; this.setData({ genderIndex: i, 'current.gender': this.data.genderList[i] }) },
  toggleVaccinated() { this.setData({ 'current.isVaccinated': this.data.current.isVaccinated == 1 ? 0 : 1 }) },
  toggleSterilized() { this.setData({ 'current.isSterilized': this.data.current.isSterilized == 1 ? 0 : 1 }) },
  closeAdd() { this.setData({ showAdd: false }) },
  data: {
    pets: [],
    searchName: '',
    role: 0,
    loading: true,
    showAdd: false,
    editing: false,
    current: {},
    speciesList: ['猫', '狗', '兔', '鸟', '鱼', '其他'], speciesIndex: 0, genderIndex: 0,
    genderList: ['公', '母']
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
      const res = await api.getPets({ name: this.data.searchName, status: 0 })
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

  async doSearch() { this.fetchPets() },

  openAdd() {
    this.setData({
      showAdd: true, editing: false, speciesIndex: 0, genderIndex: 0,
      current: { name: '', species: '猫', breed: '', gender: '公', age: 1, isVaccinated: 0, isSterilized: 0, imageUrl: '', _imageRemote: '' }
    })
  },

  editPet(e) {
    const id = e.currentTarget.dataset.id
    const pet = this.data.pets.find(p => p.id == id)
    if (!pet) return
    const spIdx = this.data.speciesList.indexOf(pet.species)
    const gIdx = this.data.genderList.indexOf(pet.gender)
    this.setData({ showAdd: true, editing: true, speciesIndex: spIdx >= 0 ? spIdx : 0, genderIndex: gIdx >= 0 ? gIdx : 0, current: { ...pet } })
  },

  // 操作菜单：用 ActionSheet 替代三颗按钮，窄屏不挡文字
  showActions(e) {
    const id = e.currentTarget.dataset.id
    const pet = this.data.pets.find(p => p.id == id)
    if (!pet) return
    const itemList = ['编辑', '转为领养', '删除']
    wx.showActionSheet({
      itemList,
      success: res => {
        switch (res.tapIndex) {
          case 0: this.editPet(e); break
          case 1: this.convertPet(e); break
          case 2: this.deletePet(e); break
        }
      }
    })
  },

  async savePet() {
    const { current, editing } = this.data
    if (!current.name) { wx.showToast({ title: '请填写昵称', icon: 'none' }); return }
    const data = { ...current }
    if (data._imageRemote) {
      data.imageUrl = data._imageRemote
    } else if (data.imageUrl && typeof data.imageUrl === 'string') {
      const base = app.globalData.apiBase
      if (data.imageUrl.startsWith(base)) {
        data.imageUrl = data.imageUrl.substring(base.length)
      }
    }
    delete data._imageRemote
    data.isVaccinated = Number(data.isVaccinated) || 0
    data.isSterilized = Number(data.isSterilized) || 0
    try {
      if (editing) { await api.updatePet({ ...data, operator: app.globalData.userInfo.username }) }
      else { await api.addPet({ ...data, status: 0, operator: app.globalData.userInfo.username }) }
      wx.showToast({ title: editing ? '修改成功' : '添加成功' })
      this.setData({ showAdd: false })
      this.fetchPets()
    } catch { wx.showToast({ title: '操作失败', icon: 'none' }) }
  },

  async deletePet(e) {
    const id = e.currentTarget.dataset.id
    const res = await new Promise(r => wx.showModal({ title: '确认删除', content: '此操作不可恢复', success: r }))
    if (!res.confirm) return
    try { await api.deletePet(id); wx.showToast({ title: '已删除' }); this.fetchPets() }
    catch { wx.showToast({ title: '删除失败', icon: 'none' }) }
  },

  async convertPet(e) {
    const id = e.currentTarget.dataset.id
    try { await api.convertToAdoption(id, app.globalData.userInfo.username); wx.showToast({ title: '已转为领养' }); this.fetchPets() }
    catch { wx.showToast({ title: '转换失败', icon: 'none' }) }
  },

  noop() {}, chooseImage() {
    wx.chooseImage({ count: 1, sizeType: ['compressed'], sourceType: ['album', 'camera'], success: async res => {
      wx.showLoading({ title: '上传中' })
      try {
        const serverPath = await api.uploadFile(res.tempFilePaths[0])
        const remote = typeof serverPath === 'string' ? serverPath : (serverPath.url || serverPath.data || serverPath)
        const localPath = await api.downloadImage(remote)
        this.setData({ 'current.imageUrl': localPath, 'current._imageRemote': remote })
        wx.hideLoading()
      }
      catch { wx.hideLoading(); wx.showToast({ title: '上传失败', icon: 'none' }) }
    }})
  }
})