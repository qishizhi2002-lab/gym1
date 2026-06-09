const { request } = require('../../utils/request');

Page({
  data: {
    loading: false,
    activeStatus: 'pending',
    copy: {
      title: '\u6211\u7684\u9884\u7ea6',
      subtitle: '\u67e5\u770b\u56e2\u8bfe\u9884\u7ea6\u72b6\u6001\uff0c\u5f00\u8bfe\u524d 2 \u5c0f\u65f6\u53ef\u53d6\u6d88\u3002',
      loading: '\u52a0\u8f7d\u4e2d...',
      empty: '\u6682\u65e0\u9884\u7ea6',
      cancel: '\u53d6\u6d88\u9884\u7ea6',
      cancelSuccess: '\u53d6\u6d88\u6210\u529f',
      promoted: '\u5df2\u91ca\u653e\u540d\u989d\uff0c\u5982\u6709\u5019\u8865\u7528\u6237\uff0c\u7cfb\u7edf\u5c06\u81ea\u52a8\u8865\u4f4d',
      cancelFailed: '\u53d6\u6d88\u5931\u8d25',
      loadFailed: '\u9884\u7ea6\u52a0\u8f7d\u5931\u8d25',
      confirmCancelTitle: '\u786e\u5b9a\u53d6\u6d88\u9884\u7ea6\uff1f',
      confirmCancelContent: '\u53ea\u80fd\u5728\u5f00\u8bfe\u524d 2 \u5c0f\u65f6\u53d6\u6d88\u9884\u7ea6\u3002',
      cannotCancel: '\u5f00\u8bfe\u524d 2 \u5c0f\u65f6\u5185\u4e0d\u53ef\u53d6\u6d88',
      defaultCoach: '\u4e13\u4e1a\u6559\u7ec3',
      defaultStore: '\u5065\u8eab\u95e8\u5e97'
    },
    filters: [
      { label: '\u5f85\u4e0a\u8bfe', value: 'pending' },
      { label: '\u5019\u8865\u4e2d', value: 'waiting' },
      { label: '\u5df2\u5b8c\u6210', value: 'completed' },
      { label: '\u5df2\u53d6\u6d88', value: 'cancelled' }
    ],
    bookings: []
  },

  onShow() {
    if (!wx.getStorageSync('token')) {
      wx.showToast({
        title: '\u8bf7\u5148\u767b\u5f55',
        icon: 'none'
      });
      wx.switchTab({ url: '/pages/profile/profile' });
      return;
    }

    this.loadBookings();
  },

  selectStatus(event) {
    this.setData({
      activeStatus: event.currentTarget.dataset.value
    });
    this.loadBookings();
  },

  async loadBookings() {
    this.setData({ loading: true });
    try {
      const data = await request({
        url: `/course/bookings?status=${this.data.activeStatus}`
      });
      this.setData({
        bookings: (data.list || []).map((item, index) => ({
          ...item,
          coverTheme: `cover-${index % 4}`,
          timeText: `${item.startTime || '-'} - ${item.endTime || '-'}`,
          metaText: `${item.coachName || this.data.copy.defaultCoach} / ${item.storeName || this.data.copy.defaultStore}`
        }))
      });
    } catch (error) {
      wx.showToast({
        title: error.message || error.errMsg || this.data.copy.loadFailed,
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  cancelBooking(event) {
    const bookingId = event.currentTarget.dataset.id;
    const booking = this.data.bookings.find((item) => Number(item.bookingId) === Number(bookingId));

    if (!booking || !booking.canCancel) {
      wx.showToast({
        title: this.data.copy.cannotCancel,
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: this.data.copy.confirmCancelTitle,
      content: this.data.copy.confirmCancelContent,
      success: async (res) => {
        if (!res.confirm) return;

        try {
          const data = await request({
            url: '/course/cancel',
            method: 'POST',
            data: { bookingId }
          });

          wx.showToast({
            title: this.data.copy.cancelSuccess,
            icon: 'success'
          });

          if (data.promotedWaiting) {
            setTimeout(() => {
              wx.showModal({
                title: this.data.copy.cancelSuccess,
                content: this.data.copy.promoted,
                showCancel: false
              });
            }, 500);
          }

          this.loadBookings();
        } catch (error) {
          wx.showToast({
            title: error.message || error.errMsg || this.data.copy.cancelFailed,
            icon: 'none'
          });
        }
      }
    });
  }
});
