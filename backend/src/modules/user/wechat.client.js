const https = require('https');
const { env } = require('../../config/env');
const { badRequest } = require('../../common/errors');

function requestJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (response) => {
        let body = '';

        response.on('data', (chunk) => {
          body += chunk;
        });

        response.on('end', () => {
          try {
            resolve(JSON.parse(body));
          } catch (error) {
            reject(badRequest('Invalid response from WeChat', { reason: error.message }));
          }
        });
      })
      .on('error', reject);
  });
}

async function exchangeCodeForSession(code) {
  if (!env.WECHAT_APP_ID || !env.WECHAT_APP_SECRET) {
    if (env.NODE_ENV !== 'production') {
      return {
        openid: `dev_${code}`,
        unionid: null,
        sessionKey: null,
      };
    }

    throw badRequest('WeChat app configuration is missing');
  }

  const url = new URL('https://api.weixin.qq.com/sns/jscode2session');
  url.searchParams.set('appid', env.WECHAT_APP_ID);
  url.searchParams.set('secret', env.WECHAT_APP_SECRET);
  url.searchParams.set('js_code', code);
  url.searchParams.set('grant_type', 'authorization_code');

  const data = await requestJson(url);

  if (data.errcode) {
    throw badRequest('WeChat login failed', {
      errcode: data.errcode,
      errmsg: data.errmsg,
    });
  }

  if (!data.openid) {
    throw badRequest('WeChat login response missing openid');
  }

  return {
    openid: data.openid,
    unionid: data.unionid || null,
    sessionKey: data.session_key || null,
  };
}

module.exports = {
  exchangeCodeForSession,
};
