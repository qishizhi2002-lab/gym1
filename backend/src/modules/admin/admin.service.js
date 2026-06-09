const { dbPool } = require('../../config/database');
const { signAdminToken } = require('../../common/admin-auth');
const { verifyPassword } = require('../../common/password');
const { badRequest, notFound, unauthorized } = require('../../common/errors');

function toInt(value, fallback = 0) {
  const number = Number.parseInt(value, 10);
  return Number.isFinite(number) ? number : fallback;
}

function requireId(value, name = 'id') {
  const id = toInt(value, 0);
  if (!id) throw badRequest(`${name} is required`);
  return id;
}

function normalizePagination(query) {
  const page = Math.max(toInt(query.page, 1), 1);
  const pageSize = Math.min(Math.max(toInt(query.pageSize, 20), 1), 100);
  return { page, pageSize, offset: (page - 1) * pageSize };
}

function optionalString(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') throw badRequest('string field is invalid');
  return value.trim();
}

function requiredString(body, field) {
  if (!body || typeof body[field] !== 'string' || !body[field].trim()) {
    throw badRequest(`${field} is required`);
  }
  return body[field].trim();
}

async function login(body) {
  const username = requiredString(body, 'username');
  const password = requiredString(body, 'password');
  const [rows] = await dbPool.execute(
    `SELECT
       au.id,
       au.username,
       au.password_hash AS passwordHash,
       au.real_name AS realName,
       au.phone,
       au.status,
       GROUP_CONCAT(r.role_code) AS roleCodes
     FROM admin_users au
     LEFT JOIN admin_user_roles aur ON aur.admin_user_id = au.id
     LEFT JOIN roles r ON r.id = aur.role_id AND r.status = 1
     WHERE au.username = :username AND au.deleted_at IS NULL
     GROUP BY au.id
     LIMIT 1`,
    { username }
  );
  const admin = rows[0];
  if (!admin || admin.status !== 1 || !verifyPassword(password, admin.passwordHash)) {
    throw unauthorized('Invalid admin username or password');
  }
  await dbPool.execute('UPDATE admin_users SET last_login_at = NOW() WHERE id = :id', { id: admin.id });
  const profile = normalizeAdmin(admin);
  return { token: signAdminToken(profile), admin: profile };
}

function profile(admin) {
  return { admin };
}

function normalizeAdmin(row) {
  return {
    id: row.id,
    username: row.username,
    realName: row.realName,
    phone: row.phone,
    status: row.status,
    roles: row.roleCodes ? row.roleCodes.split(',') : [],
  };
}

async function listUsers(query) {
  const { page, pageSize, offset } = normalizePagination(query);
  const params = { pageSize, offset };
  const where = ['u.deleted_at IS NULL'];
  if (query.phone) {
    where.push('u.phone LIKE :phone');
    params.phone = `%${query.phone}%`;
  }
  if (query.status) {
    where.push('u.status = :status');
    params.status = Number(query.status);
  }
  if (query.tagId) {
    where.push('EXISTS (SELECT 1 FROM user_tag_relations utr WHERE utr.user_id = u.id AND utr.tag_id = :tagId)');
    params.tagId = Number(query.tagId);
  }
  const [rows] = await dbPool.execute(
    `SELECT
       u.id,
       u.nickname,
       u.avatar,
       u.phone,
       u.openid,
       u.gender,
       u.status,
       u.last_login_at AS lastLoginAt,
       u.created_at AS createdAt,
       GROUP_CONCAT(ut.id) AS tagIds,
       GROUP_CONCAT(ut.tag_name) AS tags
     FROM users u
     LEFT JOIN user_tag_relations utr ON utr.user_id = u.id
     LEFT JOIN user_tags ut ON ut.id = utr.tag_id
     WHERE ${where.join(' AND ')}
     GROUP BY u.id
     ORDER BY u.id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );
  const [countRows] = await dbPool.execute(
    `SELECT COUNT(*) AS total
     FROM users u
     WHERE ${where.join(' AND ')}`,
    params
  );
  return {
    list: rows.map((row) => ({
      ...row,
      tags: row.tags ? row.tags.split(',') : [],
      tagIds: row.tagIds ? row.tagIds.split(',').map((id) => Number(id)).filter(Boolean) : [],
    })),
    page,
    pageSize,
    total: countRows[0]?.total || 0,
  };
}

async function updateUser(query, body) {
  const id = requireId(query.id);
  if (!body || typeof body !== 'object') throw badRequest('Request body is required');
  const data = {};
  if (body.nickname !== undefined) data.nickname = optionalString(body.nickname);
  if (body.phone !== undefined) data.phone = optionalString(body.phone);
  if (body.status !== undefined) data.status = Number(body.status);
  if (!Object.keys(data).length) throw badRequest('No user fields to update');
  await dbPool.execute(
    `UPDATE users SET ${Object.keys(data).map((field) => `${field} = :${field}`).join(', ')}
     WHERE id = :id AND deleted_at IS NULL`,
    { ...data, id }
  );
  return getUserById(id);
}

async function getUserById(id) {
  const [rows] = await dbPool.execute(
    `SELECT id, nickname, avatar, phone, openid, gender, status, created_at AS createdAt
     FROM users WHERE id = :id AND deleted_at IS NULL LIMIT 1`,
    { id }
  );
  if (!rows[0]) throw notFound('User not found');
  return rows[0];
}

async function listTags() {
  const [rows] = await dbPool.execute(
    'SELECT id, tag_name AS tagName, color, created_at AS createdAt, updated_at AS updatedAt FROM user_tags ORDER BY id DESC'
  );
  return { list: rows };
}

async function createTag(body) {
  const tagName = requiredString(body, 'tagName');
  const color = optionalString(body.color);
  const [result] = await dbPool.execute(
    'INSERT INTO user_tags (tag_name, color) VALUES (:tagName, :color)',
    { tagName, color }
  );
  return getTagById(result.insertId);
}

async function updateTag(query, body) {
  const id = requireId(query.id);
  const data = {};
  if (body.tagName !== undefined) data.tagName = requiredString(body, 'tagName');
  if (body.color !== undefined) data.color = optionalString(body.color);
  if (!Object.keys(data).length) throw badRequest('No tag fields to update');
  await dbPool.execute(
    `UPDATE user_tags SET ${Object.keys(data).map((field) => `${field === 'tagName' ? 'tag_name' : field} = :${field}`).join(', ')}
     WHERE id = :id`,
    { ...data, id }
  );
  return getTagById(id);
}

async function deleteTag(query) {
  const id = requireId(query.id);
  await dbPool.execute('DELETE FROM user_tag_relations WHERE tag_id = :id', { id });
  const [result] = await dbPool.execute('DELETE FROM user_tags WHERE id = :id', { id });
  if (!result.affectedRows) throw notFound('Tag not found');
  return { id };
}

async function getTagById(id) {
  const [rows] = await dbPool.execute(
    'SELECT id, tag_name AS tagName, color, created_at AS createdAt, updated_at AS updatedAt FROM user_tags WHERE id = :id LIMIT 1',
    { id }
  );
  if (!rows[0]) throw notFound('Tag not found');
  return rows[0];
}

async function setUserTags(body) {
  const userId = requireId(body && body.userId, 'userId');
  const tagIds = Array.isArray(body.tagIds) ? body.tagIds.map((id) => Number(id)).filter(Boolean) : [];
  const connection = await dbPool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute('DELETE FROM user_tag_relations WHERE user_id = :userId', { userId });
    for (const tagId of tagIds) {
      await connection.execute(
        'INSERT INTO user_tag_relations (user_id, tag_id) VALUES (:userId, :tagId)',
        { userId, tagId }
      );
    }
    await connection.commit();
    return { userId, tagIds };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getUserConsumption(query) {
  const userId = requireId(query.id);
  const [orders] = await dbPool.execute(
    `SELECT id, order_no AS orderNo, order_type AS orderType, pay_amount AS payAmount, status, pay_status AS payStatus, paid_at AS paidAt, created_at AS createdAt
     FROM orders WHERE user_id = :userId ORDER BY id DESC LIMIT 30`,
    { userId }
  );
  const [cardTransactions] = await dbPool.execute(
    `SELECT id, member_card_id AS memberCardId, order_id AS orderId, transaction_type AS transactionType, change_count AS changeCount, before_count AS beforeCount, after_count AS afterCount, remark, created_at AS createdAt
     FROM member_card_transactions WHERE user_id = :userId ORDER BY id DESC LIMIT 30`,
    { userId }
  );
  const [courseBookings] = await dbPool.execute(
    `SELECT cb.id, cb.session_id AS sessionId, ct.title, cb.status, cb.booked_at AS bookedAt, cb.cancelled_at AS cancelledAt, cb.checked_in_at AS checkedInAt
     FROM course_bookings cb
     INNER JOIN course_sessions cs ON cs.id = cb.session_id
     INNER JOIN course_templates ct ON ct.id = cs.template_id
     WHERE cb.user_id = :userId
     ORDER BY cb.id DESC LIMIT 30`,
    { userId }
  );
  return { orders, cardTransactions, courseBookings };
}

async function listOrders(query) {
  const { page, pageSize, offset } = normalizePagination(query);
  const params = { pageSize, offset };
  const where = ['o.deleted_at IS NULL'];

  if (query.phone) {
    where.push('u.phone LIKE :phone');
    params.phone = `%${query.phone}%`;
  }
  if (query.userId) {
    where.push('o.user_id = :userId');
    params.userId = Number(query.userId);
  }
  if (query.orderType) {
    where.push('o.order_type = :orderType');
    params.orderType = Number(query.orderType);
  }
  if (query.status) {
    where.push('o.status = :status');
    params.status = Number(query.status);
  }
  if (query.payStatus) {
    where.push('o.pay_status = :payStatus');
    params.payStatus = Number(query.payStatus);
  }
  if (query.startDate) {
    where.push('o.created_at >= :startDate');
    params.startDate = query.startDate;
  }
  if (query.endDate) {
    where.push('o.created_at <= :endDate');
    params.endDate = query.endDate;
  }

  const whereSql = where.join(' AND ');
  const [rows] = await dbPool.execute(
    `SELECT
       o.id,
       o.order_no AS orderNo,
       o.user_id AS userId,
       u.nickname,
       u.phone,
       o.order_type AS orderType,
       o.total_amount AS totalAmount,
       o.discount_amount AS discountAmount,
       o.pay_amount AS payAmount,
       o.status,
       o.pay_status AS payStatus,
       o.paid_at AS paidAt,
       o.cancelled_at AS cancelledAt,
       o.created_at AS createdAt,
       o.updated_at AS updatedAt,
       p.payment_no AS paymentNo,
       p.channel AS paymentChannel,
       p.transaction_id AS transactionId,
       p.status AS paymentStatus
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     LEFT JOIN payments p ON p.order_id = o.id
     WHERE ${whereSql}
     ORDER BY o.id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );
  const [countRows] = await dbPool.execute(
    `SELECT COUNT(*) AS total
     FROM orders o
     INNER JOIN users u ON u.id = o.user_id
     WHERE ${whereSql}`,
    params
  );

  return { list: rows, page, pageSize, total: countRows[0]?.total || 0 };
}

async function listCoaches(query) {
  const { page, pageSize, offset } = normalizePagination(query);
  const params = { pageSize, offset };
  const where = ['deleted_at IS NULL'];
  if (query.status) {
    where.push('status = :status');
    params.status = Number(query.status);
  }
  const [rows] = await dbPool.execute(
    `SELECT id, name, avatar, intro, specialty, experience, level, score, status, created_at AS createdAt, updated_at AS updatedAt
     FROM coaches WHERE ${where.join(' AND ')}
     ORDER BY id DESC LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );
  return { list: rows, page, pageSize };
}

async function createCoach(body) {
  const data = normalizeCoachBody(body);
  const [result] = await dbPool.execute(
    `INSERT INTO coaches (name, avatar, intro, specialty, experience, level, score, status)
     VALUES (:name, :avatar, :intro, :specialty, :experience, :level, :score, :status)`,
    data
  );
  return getCoachById(result.insertId);
}

async function updateCoach(query, body) {
  const id = requireId(query.id);
  const data = normalizeCoachBody(body, true);
  if (!Object.keys(data).length) throw badRequest('No coach fields to update');
  await dbPool.execute(
    `UPDATE coaches SET ${Object.keys(data).map((field) => `${field} = :${field}`).join(', ')}
     WHERE id = :id AND deleted_at IS NULL`,
    { ...data, id }
  );
  return getCoachById(id);
}

async function deleteCoach(query) {
  const id = requireId(query.id);
  const [result] = await dbPool.execute(
    'UPDATE coaches SET deleted_at = NOW(), status = 3 WHERE id = :id AND deleted_at IS NULL',
    { id }
  );
  if (!result.affectedRows) throw notFound('Coach not found');
  return { id };
}

function normalizeCoachBody(body, partial = false) {
  if (!body || typeof body !== 'object') throw badRequest('Request body is required');
  const data = {};
  if (!partial || body.name !== undefined) data.name = requiredString(body, 'name');
  if (body.avatar !== undefined) data.avatar = optionalString(body.avatar);
  if (body.intro !== undefined) data.intro = optionalString(body.intro);
  if (body.specialty !== undefined) data.specialty = optionalString(body.specialty);
  if (body.experience !== undefined) data.experience = optionalString(body.experience);
  if (body.level !== undefined) data.level = optionalString(body.level);
  if (body.score !== undefined) data.score = Number(body.score);
  if (body.status !== undefined) data.status = Number(body.status);
  if (!partial) {
    data.avatar = data.avatar || null;
    data.intro = data.intro || null;
    data.specialty = data.specialty || null;
    data.experience = data.experience || null;
    data.level = data.level || null;
    data.score = data.score || 5;
    data.status = data.status || 1;
  }
  return data;
}

async function getCoachById(id) {
  const [rows] = await dbPool.execute(
    'SELECT id, name, avatar, intro, specialty, experience, level, score, status, created_at AS createdAt, updated_at AS updatedAt FROM coaches WHERE id = :id AND deleted_at IS NULL LIMIT 1',
    { id }
  );
  if (!rows[0]) throw notFound('Coach not found');
  return rows[0];
}

async function listCourseBookings(query) {
  const sessionId = requireId(query.sessionId, 'sessionId');
  const [rows] = await dbPool.execute(
    `SELECT
       cb.id,
       cb.user_id AS userId,
       u.nickname,
       u.phone,
       cb.member_card_id AS memberCardId,
       cb.status,
       cb.queue_no AS queueNo,
       cb.booked_at AS bookedAt,
       cb.cancelled_at AS cancelledAt,
       cb.checked_in_at AS checkedInAt
     FROM course_bookings cb
     INNER JOIN users u ON u.id = cb.user_id
     WHERE cb.session_id = :sessionId
     ORDER BY cb.status ASC, cb.queue_no ASC, cb.id DESC`,
    { sessionId }
  );
  return { list: rows };
}

module.exports = {
  login,
  profile,
  listUsers,
  updateUser,
  listTags,
  createTag,
  updateTag,
  deleteTag,
  setUserTags,
  getUserConsumption,
  listOrders,
  listCoaches,
  createCoach,
  updateCoach,
  deleteCoach,
  listCourseBookings,
};
