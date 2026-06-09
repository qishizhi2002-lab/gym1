const { request } = require('../../utils/request');

Page({
  data: {
    loading: false,
    error: '',
    copy: {
      title: '\u5065\u8eab\u623f\u4f1a\u5458\u7ba1\u7406',
      subtitle: '\u8bfe\u7a0b\u9884\u7ea6\u3001\u6559\u7ec3\u670d\u52a1\u3001\u4f1a\u5458\u6743\u76ca\u4e0e\u8bad\u7ec3\u8bb0\u5f55\u5165\u53e3\u3002',
      loading: '\u52a0\u8f7d\u4e2d...',
      banner: 'Banner',
      hotCourses: '\u70ed\u95e8\u8bfe\u7a0b',
      coaches: '\u63a8\u8350\u6559\u7ec3',
      activities: '\u6700\u65b0\u6d3b\u52a8',
      stores: '\u95e8\u5e97\u5bfc\u822a',
      emptyBanner: '\u6682\u65e0 Banner',
      emptyCourses: '\u6682\u65e0\u70ed\u95e8\u8bfe\u7a0b',
      emptyCoaches: '\u6682\u65e0\u63a8\u8350\u6559\u7ec3',
      emptyActivities: '\u6682\u65e0\u6d3b\u52a8\u8d44\u8baf',
      emptyStores: '\u6682\u65e0\u95e8\u5e97\u4fe1\u606f',
      heroTitle: '\u4eca\u65e5\u9002\u5408\u9ad8\u6548\u71c3\u8102',
      heroSubtitle: '19:30 \u56e2\u8bfe\u8fd8\u6709 6 \u4e2a\u540d\u989d',
      heroAction: '\u7acb\u5373\u9884\u7ea6',
      search: '\u641c\u7d22\u8bfe\u7a0b\u3001\u6559\u7ec3\u3001\u6d3b\u52a8',
      all: '\u5168\u90e8',
      defaultSpecialty: '\u7efc\u5408\u8bad\u7ec3',
      defaultCoach: '\u4e13\u4e1a\u6559\u7ec3',
      defaultTime: '\u8fd1\u671f\u53ef\u7ea6',
      defaultStore: '\u5065\u8eab\u95e8\u5e97',
      defaultRemain: '\u53ef\u7ea6',
      defaultActivity: '\u6d3b\u52a8\u8be6\u60c5\u5373\u5c06\u5f00\u653e',
      defaultAddress: '\u5730\u5740\u5f85\u5b8c\u5584',
      loadFailed: '\u9996\u9875\u6570\u636e\u52a0\u8f7d\u5931\u8d25'
    },
    quickActions: [
      { label: '\u8bfe\u7a0b\u9884\u7ea6', theme: 'teal' },
      { label: '\u79c1\u6559\u9884\u7ea6', theme: 'blue' },
      { label: '\u4f1a\u5458\u5361', theme: 'amber' },
      { label: '\u95e8\u5e97\u5bfc\u822a', theme: 'green' }
    ],
    mainBanner: {},
    banners: [],
    hotCourses: [],
    recommendedCoaches: [],
    latestActivities: [],
    stores: []
  },

  onLoad() {
    this.loadHomeData();
  },

  async loadHomeData() {
    this.setData({
      loading: true,
      error: ''
    });

    try {
      const data = await request({
        url: '/home'
      });

      this.setData({
        mainBanner: (data.banners || [])[0] || {},
        banners: data.banners || [],
        hotCourses: (data.hotCourses || []).map((course, index) => ({
          ...course,
          startTimeText: course.startTime || '',
          remainText: course.maxPeople ? `\u4f59${Math.max((course.maxPeople || 0) - (course.bookedCount || 0), 0)}` : '',
          coverTheme: `cover-${index % 4}`
        })),
        recommendedCoaches: (data.recommendedCoaches || []).map((coach, index) => ({
          ...coach,
          nameInitial: (coach.name || '\u6559').slice(0, 1),
          avatarTheme: `avatar-${index % 3}`,
          specialtyText: coach.specialty || this.data.copy.defaultSpecialty
        })),
        latestActivities: (data.latestActivities || []).map((activity) => ({
          ...activity,
          summaryText: activity.summary || this.data.copy.defaultActivity
        })),
        stores: (data.stores || []).map((store) => ({
          ...store,
          addressText: store.address || this.data.copy.defaultAddress
        }))
      });
    } catch (error) {
      this.setData({
        error: error.message || this.data.copy.loadFailed
      });
    } finally {
      this.setData({
        loading: false
      });
    }
  }
});
