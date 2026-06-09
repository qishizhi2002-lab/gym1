const { request } = require('../../utils/request');

Page({
  data: {
    loading: false,
    error: '',
    copy: {
      title: '\u6559\u7ec3\u56e2\u961f',
      subtitle: '\u67e5\u770b\u6559\u7ec3\u8be6\u60c5\u3001\u8bc4\u5206\u3001\u64c5\u957f\u9886\u57df\uff0c\u540e\u7eed\u53ef\u9884\u7ea6\u79c1\u6559\u8bfe\u3002',
      loading: '\u52a0\u8f7d\u4e2d...',
      empty: '\u6682\u65e0\u5728\u804c\u6559\u7ec3',
      loadFailed: '\u6559\u7ec3\u52a0\u8f7d\u5931\u8d25',
      score: '\u8bc4\u5206',
      specialty: '\u64c5\u957f',
      scoreFirst: '\u8bc4\u5206\u4f18\u5148',
      available: '\u53ef\u9884\u7ea6',
      book: '\u9884\u7ea6',
      defaultSpecialty: '\u7efc\u5408\u8bad\u7ec3',
      defaultExperience: '\u4e13\u6ce8\u79d1\u5b66\u8bad\u7ec3\u4e0e\u8bfe\u7a0b\u4f53\u9a8c',
      defaultAvailable: '\u4eca\u65e5\u53ef\u7ea6'
    },
    coaches: []
  },

  onLoad() {
    this.loadCoaches();
  },

  async loadCoaches() {
    this.setData({ loading: true, error: '' });
    try {
      const data = await request({
        url: '/coach/list'
      });
      this.setData({
        coaches: (data.list || []).map((coach, index) => ({
          ...coach,
          nameInitial: (coach.name || '\u6559').slice(0, 1),
          avatarTheme: `avatar-${index % 4}`,
          scoreText: coach.score || '4.9',
          specialtyText: coach.specialty || this.data.copy.defaultSpecialty,
          availableText: coach.availableText || this.data.copy.defaultAvailable
        }))
      });
    } catch (error) {
      this.setData({
        error: error.message || this.data.copy.loadFailed
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  goBooking(event) {
    const id = event.currentTarget.dataset.id;

    if (!id) {
      wx.showToast({
        title: '\u6559\u7ec3\u4fe1\u606f\u7f3a\u5931',
        icon: 'none'
      });
      return;
    }

    wx.navigateTo({
      url: `/pages/coach-booking/coach-booking?id=${id}`
    });
  }
});
