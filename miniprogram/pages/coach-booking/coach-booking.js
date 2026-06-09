const { request } = require('../../utils/request');

function pad(value) {
  return String(value).padStart(2, '0');
}

function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hour = pad(date.getHours());
  const minute = pad(date.getMinutes());
  return `${month}-${day} ${hour}:${minute}`;
}

function formatTimeRange(schedule) {
  const start = formatDateTime(schedule.startTime);
  const endDate = new Date(schedule.endTime);
  const end = Number.isNaN(endDate.getTime()) ? '' : `${pad(endDate.getHours())}:${pad(endDate.getMinutes())}`;
  return end ? `${start}-${end}` : start;
}

function toNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

Page({
  data: {
    coachId: '',
    loading: false,
    booking: false,
    error: '',
    selectedScheduleId: '',
    copy: {
      loading: '\u52a0\u8f7d\u4e2d...',
      loadFailed: '\u6559\u7ec3\u9884\u7ea6\u4fe1\u606f\u52a0\u8f7d\u5931\u8d25',
      coachInfo: '\u6559\u7ec3\u4fe1\u606f',
      chooseTime: '\u9009\u62e9\u9884\u7ea6\u65f6\u95f4',
      specialty: '\u64c5\u957f',
      score: '\u8bc4\u5206',
      level: '\u7ea7\u522b',
      introFallback: '\u4e13\u6ce8\u79d1\u5b66\u8bad\u7ec3\u4e0e\u4f1a\u5458\u4f53\u9a8c',
      defaultSpecialty: '\u7efc\u5408\u8bad\u7ec3',
      defaultLevel: '\u4e13\u4e1a\u6559\u7ec3',
      remain: '\u5269\u4f59',
      slots: '\u4e2a\u540d\u989d',
      full: '\u5df2\u7ea6\u6ee1',
      unavailable: '\u8be5\u65f6\u95f4\u6bb5\u4e0d\u53ef\u9884\u7ea6',
      emptySchedules: '\u6682\u65e0\u53ef\u9884\u7ea6\u65f6\u95f4',
      emptyScheduleDesc: '\u8be5\u6559\u7ec3\u8fd1\u671f\u8fd8\u6ca1\u6709\u5f00\u653e\u79c1\u6559\u9884\u7ea6\u65f6\u95f4\uff0c\u8bf7\u7a0d\u540e\u518d\u770b\u6216\u9009\u62e9\u5176\u4ed6\u6559\u7ec3\u3002',
      refreshSchedules: '\u5237\u65b0\u65f6\u95f4',
      viewOtherCoaches: '\u67e5\u770b\u5176\u4ed6\u6559\u7ec3',
      selectFirst: '\u8bf7\u5148\u9009\u62e9\u65f6\u95f4',
      loginFirst: '\u8bf7\u5148\u767b\u5f55',
      confirm: '\u786e\u8ba4\u9884\u7ea6',
      success: '\u9884\u7ea6\u6210\u529f',
      failed: '\u9884\u7ea6\u5931\u8d25'
    },
    coach: {},
    schedules: []
  },

  onLoad(options) {
    const coachId = options && options.id ? options.id : '';
    this.setData({ coachId });
    this.loadDetail(coachId);
  },

  async loadDetail(coachId) {
    if (!coachId) {
      this.setData({ error: this.data.copy.loadFailed });
      return;
    }

    this.setData({ loading: true, error: '' });
    try {
      const data = await request({
        url: `/coach/detail?id=${coachId}`
      });

      const coach = data.coach || {};
      const schedules = (data.schedules || []).map((schedule) => {
        const id = schedule.id ? String(schedule.id) : '';
        const status = toNumber(schedule.status, 0);
        const maxPrivateSlots = toNumber(schedule.maxPrivateSlots, 0);
        const bookedSlots = toNumber(schedule.bookedSlots, 0);
        const remainCount = Math.max(maxPrivateSlots - bookedSlots, 0);
        const disabled = !id || remainCount <= 0 || status !== 1;

        return {
          ...schedule,
          id,
          status,
          maxPrivateSlots,
          bookedSlots,
          timeText: formatTimeRange(schedule),
          remainCount,
          disabled,
          selected: false,
          statusText: remainCount > 0 ? `${this.data.copy.remain}${remainCount}${this.data.copy.slots}` : this.data.copy.full
        };
      });

      this.setData({
        coach: {
          ...coach,
          nameInitial: (coach.name || '\u6559').slice(0, 1),
          specialtyText: coach.specialty || this.data.copy.defaultSpecialty,
          levelText: coach.level || this.data.copy.defaultLevel,
          scoreText: coach.score || '4.9',
          introText: coach.intro || coach.experience || this.data.copy.introFallback
        },
        schedules
      });
    } catch (error) {
      this.setData({
        error: error.message || this.data.copy.loadFailed
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  selectSchedule(event) {
    const selectedId = String(event.currentTarget.dataset.id);
    const schedule = this.data.schedules.find((item) => String(item.id) === selectedId);

    if (!schedule || schedule.disabled) {
      wx.showToast({
        title: this.data.copy.unavailable,
        icon: 'none'
      });
      return;
    }

    this.setData({
      selectedScheduleId: selectedId,
      schedules: this.data.schedules.map((item) => ({
        ...item,
        selected: String(item.id) === selectedId
      }))
    });
  },

  refreshSchedules() {
    this.loadDetail(this.data.coachId);
  },

  viewOtherCoaches() {
    const pages = getCurrentPages();

    if (pages.length > 1) {
      wx.navigateBack();
      return;
    }

    wx.switchTab({
      url: '/pages/coaches/coaches'
    });
  },

  async confirmBooking() {
    if (!wx.getStorageSync('token')) {
      wx.showToast({
        title: this.data.copy.loginFirst,
        icon: 'none'
      });
      return;
    }

    if (!this.data.selectedScheduleId) {
      wx.showToast({
        title: this.data.copy.selectFirst,
        icon: 'none'
      });
      return;
    }

    this.setData({ booking: true });
    try {
      await request({
        url: '/private-lessons/book',
        method: 'POST',
        data: {
          scheduleId: this.data.selectedScheduleId
        }
      });

      wx.showToast({
        title: this.data.copy.success,
        icon: 'success'
      });
      this.loadDetail(this.data.coachId);
    } catch (error) {
      wx.showToast({
        title: error.message || this.data.copy.failed,
        icon: 'none'
      });
    } finally {
      this.setData({ booking: false });
    }
  }
});
