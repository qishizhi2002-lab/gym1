const { dbPool } = require('../../config/database');
const { signUserToken } = require('../../common/auth');
const { badRequest, notFound } = require('../../common/errors');
const { exchangeCodeForSession } = require('./wechat.client');

const USER_SELECT_FIELDS = `
  id,
  openid,
  unionid,
  nickname,
  avatar,
  phone,
  gender,
  status,
  last_login_at AS lastLoginAt,
  created_at AS createdAt,
  updated_at AS updatedAt
`;

function normalizeUser(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    openid: row.openid,
    unionid: row.unionid,
    nickname: row.nickname,
    avatar: row.avatar,
    phone: row.phone,
    gender: row.gender,
    status: row.status,
    lastLoginAt: row.lastLoginAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function validateLoginBody(body) {
  if (!body || typeof body !== 'object') {
    throw badRequest('Request body is required');
  }

  if (!body.code || typeof body.code !== 'string') {
    throw badRequest('code is required');
  }

  return {
    code: body.code.trim(),
    nickname: typeof body.nickname === 'string' ? body.nickname.trim() : null,
    avatar: typeof body.avatar === 'string' ? body.avatar.trim() : null,
    gender: Number.isInteger(body.gender) ? body.gender : 0,
  };
}

function validateUpdateBody(body) {
  if (!body || typeof body !== 'object') {
    throw badRequest('Request body is required');
  }

  const allowedFields = {};

  if (Object.prototype.hasOwnProperty.call(body, 'nickname')) {
    if (body.nickname !== null && typeof body.nickname !== 'string') {
      throw badRequest('nickname must be a string');
    }
    allowedFields.nickname = body.nickname ? body.nickname.trim() : null;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'avatar')) {
    if (body.avatar !== null && typeof body.avatar !== 'string') {
      throw badRequest('avatar must be a string');
    }
    allowedFields.avatar = body.avatar ? body.avatar.trim() : null;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'phone')) {
    if (body.phone !== null && typeof body.phone !== 'string') {
      throw badRequest('phone must be a string');
    }
    allowedFields.phone = body.phone ? body.phone.trim() : null;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'gender')) {
    if (![0, 1, 2].includes(body.gender)) {
      throw badRequest('gender must be 0, 1, or 2');
    }
    allowedFields.gender = body.gender;
  }

  if (Object.keys(allowedFields).length === 0) {
    throw badRequest('No user fields to update');
  }

  return allowedFields;
}

async function findUserById(userId) {
  const [rows] = await dbPool.execute(
    `SELECT ${USER_SELECT_FIELDS} FROM users WHERE id = :userId AND deleted_at IS NULL LIMIT 1`,
    { userId }
  );

  return normalizeUser(rows[0]);
}

async function login(body) {
  const loginData = validateLoginBody(body);
  const wechatSession = await exchangeCodeForSession(loginData.code);
  const connection = await dbPool.getConnection();

  try {
    await connection.beginTransaction();

    const [existingRows] = await connection.execute(
      `SELECT ${USER_SELECT_FIELDS} FROM users WHERE openid = :openid AND deleted_at IS NULL LIMIT 1 FOR UPDATE`,
      { openid: wechatSession.openid }
    );

    let user = normalizeUser(existingRows[0]);
    let isNewUser = false;

    if (!user) {
      const [result] = await connection.execute(
        `INSERT INTO users (openid, unionid, nickname, avatar, gender, status, last_login_at)
         VALUES (:openid, :unionid, :nickname, :avatar, :gender, 1, NOW())`,
        {
          openid: wechatSession.openid,
          unionid: wechatSession.unionid,
          nickname: loginData.nickname,
          avatar: loginData.avatar,
          gender: loginData.gender,
        }
      );

      const [createdRows] = await connection.execute(
        `SELECT ${USER_SELECT_FIELDS} FROM users WHERE id = :id LIMIT 1`,
        { id: result.insertId }
      );
      user = normalizeUser(createdRows[0]);
      isNewUser = true;
    } else {
      await connection.execute(
        `UPDATE users
         SET unionid = COALESCE(:unionid, unionid),
             nickname = COALESCE(:nickname, nickname),
             avatar = COALESCE(:avatar, avatar),
             gender = :gender,
             last_login_at = NOW()
         WHERE id = :id`,
        {
          id: user.id,
          unionid: wechatSession.unionid,
          nickname: loginData.nickname,
          avatar: loginData.avatar,
          gender: loginData.gender,
        }
      );

      const [updatedRows] = await connection.execute(
        `SELECT ${USER_SELECT_FIELDS} FROM users WHERE id = :id LIMIT 1`,
        { id: user.id }
      );
      user = normalizeUser(updatedRows[0]);
    }

    await connection.commit();

    return {
      token: signUserToken(user),
      user,
      isNewUser,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getUserInfo(authUser) {
  const user = await findUserById(authUser.id);

  if (!user) {
    throw notFound('User not found');
  }

  return {
    user,
  };
}

async function updateUserInfo(authUser, body) {
  const fields = validateUpdateBody(body);
  const assignments = Object.keys(fields).map((field) => `${toSnakeCase(field)} = :${field}`);
  const params = {
    ...fields,
    userId: authUser.id,
  };

  await dbPool.execute(
    `UPDATE users SET ${assignments.join(', ')} WHERE id = :userId AND deleted_at IS NULL`,
    params
  );

  const user = await findUserById(authUser.id);

  if (!user) {
    throw notFound('User not found');
  }

  return {
    user,
  };
}

function toSnakeCase(field) {
  const map = {
    nickname: 'nickname',
    avatar: 'avatar',
    phone: 'phone',
    gender: 'gender',
  };

  return map[field];
}

module.exports = {
  login,
  getUserInfo,
  updateUserInfo,
};
