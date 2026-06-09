const { request } = require('../../utils/request');

Page({
  data: {
    loading: false,
    error: '',
    selectedType: '',
    copy: {
      title: '\u8bfe\u7a0b\u9884\u7ea6',
      subtitle: '\u6309\u7c7b\u578b\u3001\u65f6\u95f4\u548c\u6559\u7ec3\u7b5b\u9009\u8bfe\u7a0b\uff0c\u652f\u6301\u6ee1\u5458\u5019\u8865\u3002',
      all: '\u5168\u90e8',
      loading: '\u52a0\u8f7d\u4e2d...',
      empty: '\u6682\u65e0\u8bfe\u7a0b',
      loadFailed: '\u8bfe\u7a0b\u52a0\u8f7d\u5931\u8d25',
      bookSuccess: '\u9884\u7ea6\u6210\u529f',
      waitingSuccess: '\u5df2\u52a0\u5165\u5019\u8865',
      bookFailed: '\u9884\u7ea6\u5931\u8d25',
      loginFirst: '\u8bf7\u5148\u767b\u5f55\u540e\u518d\u9884\u7ea6',
      people: '\u4eba',
      book: '\u9884\u7ea6',
      waiting: '\u5019\u8865',
      available: '\u53ef\u9884\u7ea6',
      full: '\u5019\u8865',
      started: '\u5df2\u5f00\u59cb',
      defaultType: '\u56e2\u8bfe',
      defaultCoach: '\u4e13\u4e1a\u6559\u7ec3',
      defaultTime: '\u8fd1\u671f\u53ef\u7ea6',
      defaultStore: '\u5065\u8eab\u95e8\u5e97'
    },
    filters: [
      { label: '\u5168\u90e8', value: '' },
      { label: '\u56e2\u8bfe', value: 1 },
      { label: 'HIIT', value: 2 },
      { label: '\u52a8\u611f\u5355\u8f66', value: 3 },
      { label: '\u79c1\u6559\u8bfe', value: 4 },
      { label: '\u745c\u4f3d\u8bfe', value: 5 }
    ],
    courses: []
  },

  onLoad() {
    this.loadCourses();
  },

  async loadCourses() {
    this.setData({ loading: true, error: '' });
    try {
      const query = this.data.selectedType ? `?courseType=${this.data.selectedType}` : '';
      const data = await request({
        url: `/course/list${query}`
      });
      this.setData({
        courses: (data.list || []).map((course, index) => {
          const maxPeople = course.maxPeople || 0;
          const bookedCount = course.bookedCount || 0;
          const isFull = maxPeople > 0 && bookedCount >= maxPeople;
          const isStarted = course.startTime ? new Date(course.startTime.replace(/-/g, '/')).getTime() <= Date.now() : false;

          return {
            ...course,
            isFull,
            isStarted,
            statusText: isStarted ? this.data.copy.started : (isFull ? this.data.copy.full : this.data.copy.available),
            coverTheme: `cover-${index % 4}`
          };
        })
      });
    } catch (error) {
      this.setData({
        error: error.message || this.data.copy.loadFailed
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  selectType(event) {
    this.setData({
      selectedType: event.currentTarget.dataset.value || ''
    });
    this.loadCourses();
  },

  async bookCourse(event) {
    const sessionId = event.currentTarget.dataset.id;
    const course = this.data.courses.find((item) => Number(item.sessionId) === Number(sessionId));

    if (!wx.getStorageSync('token')) {
      wx.showModal({
        title: this.data.copy.loginFirst,
        content: '\u53bb\u201c\u6211\u7684\u201d\u9875\u9762\u5b8c\u6210\u5fae\u4fe1\u767b\u5f55\u540e\u5373\u53ef\u9884\u7ea6\u8bfe\u7a0b\u3002',
        confirmText: '\u53bb\u767b\u5f55',
        success: (res) => {
          if (res.confirm) {
            wx.switchTab({ url: '/pages/profile/profile' });
          }
        }
      });
      return;
    }

    if (course && course.isStarted) {
      wx.showToast({
        title: this.data.copy.started,
        icon: 'none'
      });
      return;
    }

    try {
      const data = await request({
        url: '/course/book',
        method: 'POST',
        data: { sessionId }
      });
      wx.showToast({
        title: data.bookingStatus === 'waiting' ? this.data.copy.waitingSuccess : this.data.copy.bookSuccess,
        icon: 'success'
      });
      this.loadCourses();
    } catch (error) {
      wx.showToast({
        title: error.message || error.errMsg || this.data.copy.bookFailed,
        icon: 'none'
      });
    }
  }
});
