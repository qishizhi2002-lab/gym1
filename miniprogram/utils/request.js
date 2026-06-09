function request(options) {
  const app = getApp();
  const token = wx.getStorageSync('token');
  const header = {
    'content-type': 'application/json',
    ...(options.header || {})
  };

  if (token) {
    header.Authorization = `Bearer ${token}`;
  }

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${app.globalData.apiBaseUrl}${options.url}`,
      method: options.method || 'GET',
      data: options.data || {},
      header,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300 && res.data.code === 0) {
          resolve(res.data.data);
          return;
        }

        reject(res.data || { message: '\u8bf7\u6c42\u5931\u8d25' });
      },
      fail: reject
    });
  });
}

module.exports = {
  request
};
