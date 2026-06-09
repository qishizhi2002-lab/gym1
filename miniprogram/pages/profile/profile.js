const { request } = require('../../utils/request');

Page({
  data: {
    copy: {
      title: '\u6211\u7684',
      subtitle: '\u767b\u5f55\u540e\u53ef\u67e5\u770b\u4f1a\u5458\u5361\u3001\u9884\u7ea6\u548c\u8ba2\u5355\u3002',
      login: '\u5fae\u4fe1\u767b\u5f55',
      logoutName: '\u672a\u767b\u5f55',
      logoutInitial: '\u672a',
      phone: '\u624b\u673a\u53f7',
      edit: '\u7f16\u8f91',
      unbound: '\u672a\u7ed1\u5b9a',
      expireAt: '\u6709\u6548\u671f\u81f3',
      remainCount: '\u5269\u4f59\u56e2\u8bfe\u6b21\u6570',
      renew: '\u7eed\u8d39',
      services: '\u6211\u7684\u670d\u52a1',
      recentBooking: '\u8fd1\u671f\u9884\u7ea6',
      demoCourse: '\u71c3\u8102\u640f\u51fb',
      demoCourseTime: '\u4eca\u5929 19:30 / Kelly',
      checkin: '\u7b7e\u5230',
      defaultCard: '\u5e74\u5361\u4f1a\u5458',
      loginFailed: '\u767b\u5f55\u5931\u8d25',
      codeFailed: '\u83b7\u53d6\u767b\u5f55\u51ed\u8bc1\u5931\u8d25',
      updated: '\u8d44\u6599\u5df2\u66f4\u65b0',
      updateFailed: '\u66f4\u65b0\u5931\u8d25',
      defaultName: '\u5065\u8eab\u4f1a\u5458'
    },
    serviceActions: [
      { label: '\u6211\u7684\u9884\u7ea6', theme: 'teal', url: '/pages/my-bookings/my-bookings' },
      { label: '\u4f1a\u5458\u5361', theme: 'amber' },
      { label: '\u6d88\u8d39\u8bb0\u5f55', theme: 'blue' },
      { label: '\u6211\u7684\u8bc4\u4ef7', theme: 'green' }
    ],
    user: null,
    userInitial: '\u4f1a',
    primaryCard: {},
    cards: [],
    isLoggedIn: false,
    loading: false
  },

  onShow() {
    if (wx.getStorageSync('token')) {
      this.loadUserInfo();
      this.loadMemberCards();
    }
  },

  login() {
    this.setData({ loading: true });

    wx.login({
      success: async ({ code }) => {
        try {
          const data = await request({
            url: '/user/login',
            method: 'POST',
            data: { code }
          });

          wx.setStorageSync('token', data.token);
          this.setUser(data.user);
          this.loadMemberCards();
        } catch (error) {
          wx.showToast({
            title: error.message || this.data.copy.loginFailed,
            icon: 'none'
          });
        } finally {
          this.setData({ loading: false });
        }
      },
      fail: () => {
        this.setData({ loading: false });
        wx.showToast({
          title: this.data.copy.codeFailed,
          icon: 'none'
        });
      }
    });
  },

  setUser(user) {
    const name = (user && user.nickname) || this.data.copy.defaultName;

    this.setData({
      user,
      userInitial: name.slice(0, 1),
      isLoggedIn: !!user
    });
  },

  async loadUserInfo() {
    try {
      const data = await request({
        url: '/user/info'
      });

      this.setUser(data.user);
    } catch (error) {
      wx.removeStorageSync('token');
      this.setData({
        user: null,
        cards: [],
        primaryCard: {},
        isLoggedIn: false
      });
    }
  },

  async loadMemberCards() {
    try {
      const data = await request({
        url: '/member/card'
      });

      this.setData({
        cards: data.cards || [],
        primaryCard: (data.cards || [])[0] || {}
      });
    } catch (error) {
      this.setData({
        cards: [],
        primaryCard: {}
      });
    }
  },

  async updateDemoProfile() {
    try {
      const data = await request({
        url: '/user/update',
        method: 'PUT',
        data: {
          nickname: this.data.copy.defaultName
        }
      });

      this.setUser(data.user);
      wx.showToast({
        title: this.data.copy.updated,
        icon: 'success'
      });
    } catch (error) {
      wx.showToast({
        title: error.message || this.data.copy.updateFailed,
        icon: 'none'
      });
    }
  },

  openService(event) {
    const url = event.currentTarget.dataset.url;

    if (!url) return;

    if (!wx.getStorageSync('token')) {
      wx.showToast({
        title: '\u8bf7\u5148\u767b\u5f55',
        icon: 'none'
      });
      return;
    }

    wx.navigateTo({ url });
  }
});
