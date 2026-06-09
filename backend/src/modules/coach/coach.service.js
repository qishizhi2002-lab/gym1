const { dbPool } = require('../../config/database');
const { badRequest, conflict, notFound } = require('../../common/errors');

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

function requiredString(body, field) {
  if (!body || typeof body[field] !== 'string' || !body[field].trim()) {
    throw badRequest(`${field} is required`);
  }
  return body[field].trim();
}

function optionalString(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') throw badRequest('string field is invalid');
  return value.trim();
}

async function listCoaches(query) {
  const { page, pageSize, offset } = normalizePagination(query);
  const params = { pageSize, offset };
  const where = ['deleted_at IS NULL', 'status = 1'];

  if (query.keyword) {
    where.push('(name LIKE :keyword OR specialty LIKE :keyword)');
    params.keyword = `%${query.keyword}%`;
  }

  const [rows] = await dbPool.execute(
    `SELECT
       id,
       name,
       avatar,
       intro,
       specialty,
       experience,
       level,
       score,
       status
     FROM coaches
     WHERE ${where.join(' AND ')}
     ORDER BY score DESC, id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );
  const [countRows] = await dbPool.execute(
    `SELECT COUNT(*) AS total
     FROM coaches
     WHERE ${where.join(' AND ')}`,
    params
  );

  return { list: rows, page, pageSize, total: countRows[0]?.total || 0 };
}

async function getCoachDetail(query) {
  const id = requireId(query.id);
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       name,
       avatar,
       intro,
       specialty,
       experience,
       level,
       score,
       status
     FROM coaches
     WHERE id = :id AND status = 1 AND deleted_at IS NULL
     LIMIT 1`,
    { id }
  );
  if (!rows[0]) throw notFound('Coach not found');

  const [schedules] = await dbPool.execute(
    `SELECT
       cs.id,
       cs.store_id AS storeId,
       s.store_name AS storeName,
       cs.start_time AS startTime,
       cs.end_time AS endTime,
       cs.max_private_slots AS maxPrivateSlots,
       cs.booked_slots AS bookedSlots,
       cs.status
     FROM coach_schedules cs
     INNER JOIN stores s ON s.id = cs.store_id
     WHERE cs.coach_id = :id
       AND cs.status IN (1, 2)
       AND cs.start_time >= NOW()
     ORDER BY cs.start_time ASC
     LIMIT 10`,
    { id }
  );

  const [reviews] = await dbPool.execute(
    `SELECT
       cr.id,
       cr.user_id AS userId,
       u.nickname,
       cr.score,
       cr.content,
       cr.created_at AS createdAt
     FROM coach_reviews cr
     INNER JOIN users u ON u.id = cr.user_id
     WHERE cr.coach_id = :id AND cr.status = 1
     ORDER BY cr.id DESC
     LIMIT 10`,
    { id }
  );

  return { coach: rows[0], schedules, reviews };
}

async function listSchedules(query) {
  const { page, pageSize, offset } = normalizePagination(query);
  const where = [];
  const params = { pageSize, offset };
  if (query.coachId) {
    where.push('cs.coach_id = :coachId');
    params.coachId = Number(query.coachId);
  }
  if (query.status) {
    where.push('cs.status = :status');
    params.status = Number(query.status);
  }
  if (query.startDate) {
    where.push('cs.start_time >= :startDate');
    params.startDate = query.startDate;
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await dbPool.execute(
    `${scheduleSelectSql()} ${whereSql}
     ORDER BY cs.start_time ASC, cs.id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );
  return { list: rows, page, pageSize };
}

async function listPrivateLessonBookings(query) {
  const { page, pageSize, offset } = normalizePagination(query);
  const where = [];
  const params = { pageSize, offset };

  if (query.userId) {
    where.push('plb.user_id = :userId');
    params.userId = Number(query.userId);
  }
  if (query.coachId) {
    where.push('plb.coach_id = :coachId');
    params.coachId = Number(query.coachId);
  }
  if (query.scheduleId) {
    where.push('plb.schedule_id = :scheduleId');
    params.scheduleId = Number(query.scheduleId);
  }
  if (query.status) {
    where.push('plb.status = :status');
    params.status = Number(query.status);
  }
  if (query.startDate) {
    where.push('plb.start_time >= :startDate');
    params.startDate = query.startDate;
  }
  if (query.endDate) {
    where.push('plb.start_time <= :endDate');
    params.endDate = query.endDate;
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await dbPool.execute(
    `SELECT
       plb.id,
       plb.user_id AS userId,
       u.nickname,
       u.phone,
       plb.coach_id AS coachId,
       c.name AS coachName,
       cs.store_id AS storeId,
       s.store_name AS storeName,
       plb.schedule_id AS scheduleId,
       plb.package_id AS packageId,
       plb.start_time AS startTime,
       plb.end_time AS endTime,
       plb.status,
       plb.remark,
       plb.booked_at AS bookedAt,
       plb.cancelled_at AS cancelledAt,
       plb.completed_at AS completedAt
     FROM private_lesson_bookings plb
     INNER JOIN users u ON u.id = plb.user_id
     INNER JOIN coaches c ON c.id = plb.coach_id
     INNER JOIN coach_schedules cs ON cs.id = plb.schedule_id
     INNER JOIN stores s ON s.id = cs.store_id
     ${whereSql}
     ORDER BY plb.start_time DESC, plb.id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );
  const [countRows] = await dbPool.execute(
    `SELECT COUNT(*) AS total
     FROM private_lesson_bookings plb
     INNER JOIN users u ON u.id = plb.user_id
     INNER JOIN coaches c ON c.id = plb.coach_id
     INNER JOIN coach_schedules cs ON cs.id = plb.schedule_id
     INNER JOIN stores s ON s.id = cs.store_id
     ${whereSql}`,
    params
  );

  return { list: rows, page, pageSize, total: countRows[0]?.total || 0 };
}

function scheduleSelectSql() {
  return `SELECT
       cs.id,
       cs.coach_id AS coachId,
       c.name AS coachName,
       cs.store_id AS storeId,
       s.store_name AS storeName,
       cs.start_time AS startTime,
       cs.end_time AS endTime,
       cs.max_private_slots AS maxPrivateSlots,
       cs.booked_slots AS bookedSlots,
       cs.status,
       cs.created_at AS createdAt,
       cs.updated_at AS updatedAt
     FROM coach_schedules cs
     INNER JOIN coaches c ON c.id = cs.coach_id
     INNER JOIN stores s ON s.id = cs.store_id`;
}

async function createSchedule(body) {
  const data = normalizeScheduleBody(body);
  const [result] = await dbPool.execute(
    `INSERT INTO coach_schedules
       (coach_id, store_id, start_time, end_time, max_private_slots, status)
     VALUES
       (:coachId, :storeId, :startTime, :endTime, :maxPrivateSlots, :status)`,
    data
  );
  return getScheduleById(result.insertId);
}

async function updateSchedule(query, body) {
  const id = requireId(query.id);
  const data = normalizeScheduleBody(body, true);
  const fields = Object.keys(data);
  if (!fields.length) throw badRequest('No schedule fields to update');
  await dbPool.execute(
    `UPDATE coach_schedules
     SET ${fields.map((field) => `${scheduleColumn(field)} = :${field}`).join(', ')}
     WHERE id = :id`,
    { ...data, id }
  );
  return getScheduleById(id);
}

async function deleteSchedule(query) {
  const id = requireId(query.id);
  const [result] = await dbPool.execute('UPDATE coach_schedules SET status = 3 WHERE id = :id', { id });
  if (!result.affectedRows) throw notFound('Schedule not found');
  return { id };
}

function normalizeScheduleBody(body, partial = false) {
  if (!body || typeof body !== 'object') throw badRequest('Request body is required');
  const data = {};
  if (!partial || body.coachId !== undefined) data.coachId = requireId(body.coachId, 'coachId');
  if (!partial || body.storeId !== undefined) data.storeId = requireId(body.storeId, 'storeId');
  if (!partial || body.startTime !== undefined) data.startTime = requiredString(body, 'startTime');
  if (!partial || body.endTime !== undefined) data.endTime = requiredString(body, 'endTime');
  if (body.maxPrivateSlots !== undefined) data.maxPrivateSlots = Math.max(requireId(body.maxPrivateSlots, 'maxPrivateSlots'), 1);
  if (body.status !== undefined) data.status = Number(body.status);
  if (!partial) {
    data.maxPrivateSlots = data.maxPrivateSlots || 1;
    data.status = data.status || 1;
  }
  return data;
}

function scheduleColumn(field) {
  return {
    coachId: 'coach_id',
    storeId: 'store_id',
    startTime: 'start_time',
    endTime: 'end_time',
    maxPrivateSlots: 'max_private_slots',
    status: 'status',
  }[field];
}

async function getScheduleById(id) {
  const [rows] = await dbPool.execute(`${scheduleSelectSql()} WHERE cs.id = :id LIMIT 1`, { id });
  if (!rows[0]) throw notFound('Schedule not found');
  return rows[0];
}

async function bookPrivateLesson(authUser, body) {
  const scheduleId = requireId(body && body.scheduleId, 'scheduleId');
  const requestedPackageId = body && body.packageId ? Number(body.packageId) : null;
  const remark = optionalString(body && body.remark);
  return createPrivateLessonBooking({
    userId: authUser.id,
    scheduleId,
    packageId: requestedPackageId,
    remark,
  });
}

async function adminBookPrivateLesson(body) {
  const userId = requireId(body && body.userId, 'userId');
  const scheduleId = requireId(body && body.scheduleId, 'scheduleId');
  const packageId = body && body.packageId ? Number(body.packageId) : null;
  const remark = optionalString(body && body.remark);
  return createPrivateLessonBooking({
    userId,
    scheduleId,
    packageId,
    remark,
  });
}

async function createPrivateLessonBooking({ userId, scheduleId, packageId, remark }) {
  const connection = await dbPool.getConnection();
  try {
    await connection.beginTransaction();
    const schedule = await lockSchedule(connection, scheduleId);
    assertScheduleBookable(schedule);
    const pkg = await lockPrivatePackage(connection, userId, schedule.coach_id, packageId);
    const afterCount = pkg.remain_count - 1;
    await connection.execute(
      `UPDATE user_private_lesson_packages
       SET remain_count = :afterCount,
           status = CASE WHEN :afterCount = 0 THEN 3 ELSE status END
       WHERE id = :packageId`,
      { afterCount, packageId: pkg.id }
    );
    await connection.execute(
      `UPDATE coach_schedules
       SET booked_slots = booked_slots + 1,
           status = CASE WHEN booked_slots + 1 >= max_private_slots THEN 2 ELSE status END
       WHERE id = :scheduleId`,
      { scheduleId }
    );
    const [result] = await connection.execute(
      `INSERT INTO private_lesson_bookings
         (user_id, coach_id, schedule_id, package_id, start_time, end_time, status, remark)
       VALUES
         (:userId, :coachId, :scheduleId, :packageId, :startTime, :endTime, 1, :remark)`,
      {
        userId,
        coachId: schedule.coach_id,
        scheduleId,
        packageId: pkg.id,
        startTime: schedule.start_time,
        endTime: schedule.end_time,
        remark,
      }
    );
    await connection.commit();
    return { booking: await getPrivateBookingById(result.insertId) };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function cancelPrivateLesson(authUser, body) {
  const bookingId = requireId(body && body.bookingId, 'bookingId');
  const connection = await dbPool.getConnection();
  try {
    await connection.beginTransaction();
    const booking = await lockPrivateBooking(connection, bookingId, authUser.id);
    if (!booking) throw notFound('Private lesson booking not found');
    if (booking.status !== 1) throw conflict('Private lesson booking cannot be cancelled');
    await connection.execute(
      'UPDATE private_lesson_bookings SET status = 2, cancelled_at = NOW() WHERE id = :bookingId',
      { bookingId }
    );
    await returnPrivateLessonCount(connection, booking.package_id, authUser.id);
    await connection.execute(
      `UPDATE coach_schedules
       SET booked_slots = GREATEST(booked_slots - 1, 0),
           status = CASE WHEN status = 2 THEN 1 ELSE status END
       WHERE id = :scheduleId`,
      { scheduleId: booking.schedule_id }
    );
    await connection.commit();
    return { bookingId, status: 'cancelled' };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function completePrivateLesson(body) {
  const bookingId = requireId(body && body.bookingId, 'bookingId');
  const [result] = await dbPool.execute(
    `UPDATE private_lesson_bookings
     SET status = 3, completed_at = NOW()
     WHERE id = :bookingId AND status = 1`,
    { bookingId }
  );
  if (!result.affectedRows) throw notFound('Active private lesson booking not found');
  return { bookingId, status: 'completed' };
}

async function createReview(authUser, body) {
  const coachId = requireId(body && body.coachId, 'coachId');
  const score = Number(body && body.score);
  if (!Number.isInteger(score) || score < 1 || score > 5) throw badRequest('score must be 1-5');
  const content = optionalString(body.content);
  const bizType = optionalString(body.bizType) || 'private_lesson';
  const bizId = body.bizId ? Number(body.bizId) : null;
  const [result] = await dbPool.execute(
    `INSERT INTO coach_reviews (coach_id, user_id, biz_type, biz_id, score, content, status)
     VALUES (:coachId, :userId, :bizType, :bizId, :score, :content, 1)`,
    { coachId, userId: authUser.id, bizType, bizId, score, content }
  );
  await refreshCoachScore(coachId);
  return getReviewById(result.insertId);
}

async function listReviews(query) {
  const coachId = requireId(query.coachId, 'coachId');
  const { page, pageSize, offset } = normalizePagination(query);
  const [rows] = await dbPool.execute(
    `SELECT
       cr.id,
       cr.coach_id AS coachId,
       cr.user_id AS userId,
       u.nickname,
       cr.biz_type AS bizType,
       cr.biz_id AS bizId,
       cr.score,
       cr.content,
       cr.created_at AS createdAt
     FROM coach_reviews cr
     INNER JOIN users u ON u.id = cr.user_id
     WHERE cr.coach_id = :coachId AND cr.status = 1
     ORDER BY cr.id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    { coachId, pageSize, offset }
  );
  return { list: rows, page, pageSize };
}

async function lockSchedule(connection, scheduleId) {
  const [rows] = await connection.execute(
    `SELECT cs.*, c.status AS coach_status
     FROM coach_schedules cs
     INNER JOIN coaches c ON c.id = cs.coach_id
     WHERE cs.id = :scheduleId
     LIMIT 1
     FOR UPDATE`,
    { scheduleId }
  );
  if (!rows[0]) throw notFound('Schedule not found');
  return rows[0];
}

function assertScheduleBookable(schedule) {
  if (schedule.status !== 1 && schedule.status !== 2) throw conflict('Schedule is not bookable');
  if (schedule.coach_status !== 1) throw conflict('Coach is not available');
  if (schedule.booked_slots >= schedule.max_private_slots) throw conflict('Schedule is full');
  if (new Date(schedule.start_time).getTime() <= Date.now()) throw conflict('Schedule already started');
}

async function lockPrivatePackage(connection, userId, coachId, packageId) {
  const extra = packageId ? 'AND id = :packageId' : '';
  const [rows] = await connection.execute(
    `SELECT * FROM user_private_lesson_packages
     WHERE user_id = :userId
       ${extra}
       AND status = 1
       AND expire_time > NOW()
       AND remain_count > 0
       AND (coach_id IS NULL OR coach_id = :coachId)
     ORDER BY expire_time ASC, id ASC
     LIMIT 1
     FOR UPDATE`,
    { userId, coachId, packageId }
  );
  if (!rows[0]) throw conflict('No valid private lesson package available');
  return rows[0];
}

async function lockPrivateBooking(connection, bookingId, userId) {
  const [rows] = await connection.execute(
    `SELECT * FROM private_lesson_bookings
     WHERE id = :bookingId AND user_id = :userId
     LIMIT 1
     FOR UPDATE`,
    { bookingId, userId }
  );
  return rows[0] || null;
}

async function returnPrivateLessonCount(connection, packageId, userId) {
  if (!packageId) return;
  const [rows] = await connection.execute(
    'SELECT * FROM user_private_lesson_packages WHERE id = :packageId AND user_id = :userId LIMIT 1 FOR UPDATE',
    { packageId, userId }
  );
  const pkg = rows[0];
  if (!pkg) return;
  await connection.execute(
    'UPDATE user_private_lesson_packages SET remain_count = remain_count + 1, status = 1 WHERE id = :packageId',
    { packageId }
  );
}

async function getPrivateBookingById(bookingId) {
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       user_id AS userId,
       coach_id AS coachId,
       schedule_id AS scheduleId,
       package_id AS packageId,
       start_time AS startTime,
       end_time AS endTime,
       status,
       remark,
       booked_at AS bookedAt,
       cancelled_at AS cancelledAt,
       completed_at AS completedAt
     FROM private_lesson_bookings
     WHERE id = :bookingId
     LIMIT 1`,
    { bookingId }
  );
  if (!rows[0]) throw notFound('Private lesson booking not found');
  return rows[0];
}

async function refreshCoachScore(coachId) {
  await dbPool.execute(
    `UPDATE coaches c
     SET score = (
       SELECT COALESCE(ROUND(AVG(score), 2), 5.00)
       FROM coach_reviews
       WHERE coach_id = :coachId AND status = 1
     )
     WHERE c.id = :coachId`,
    { coachId }
  );
}

async function getReviewById(id) {
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       coach_id AS coachId,
       user_id AS userId,
       biz_type AS bizType,
       biz_id AS bizId,
       score,
       content,
       created_at AS createdAt
     FROM coach_reviews
     WHERE id = :id
     LIMIT 1`,
    { id }
  );
  if (!rows[0]) throw notFound('Review not found');
  return rows[0];
}

module.exports = {
  listCoaches,
  getCoachDetail,
  listSchedules,
  listPrivateLessonBookings,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  bookPrivateLesson,
  adminBookPrivateLesson,
  cancelPrivateLesson,
  completePrivateLesson,
  createReview,
  listReviews,
};
