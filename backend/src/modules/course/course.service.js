const { dbPool } = require('../../config/database');
const { badRequest, conflict, notFound } = require('../../common/errors');

const COURSE_TYPE_NAMES = {
  1: '团课',
  2: 'HIIT',
  3: '动感单车',
  4: '私教课',
  5: '瑜伽课',
};

function toInt(value, fallback = 0) {
  const number = Number.parseInt(value, 10);
  return Number.isFinite(number) ? number : fallback;
}

function requireId(value, name = 'id') {
  const id = toInt(value, 0);
  if (!id) {
    throw badRequest(`${name} is required`);
  }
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
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value !== 'string') {
    throw badRequest('string field is invalid');
  }
  return value.trim();
}

async function listTemplates(query) {
  const { page, pageSize, offset } = normalizePagination(query);
  const where = ['ct.deleted_at IS NULL'];
  const params = { pageSize, offset };

  if (query.courseType) {
    where.push('ct.course_type = :courseType');
    params.courseType = Number(query.courseType);
  }
  if (query.status) {
    where.push('ct.status = :status');
    params.status = Number(query.status);
  }

  const [rows] = await dbPool.execute(
    `SELECT
       ct.id,
       ct.category_id AS categoryId,
       ct.title,
       ct.cover_url AS coverUrl,
       ct.description,
       ct.course_type AS courseType,
       ct.difficulty,
       ct.duration_minutes AS durationMinutes,
       ct.status,
       ct.created_at AS createdAt,
       ct.updated_at AS updatedAt
     FROM course_templates ct
     WHERE ${where.join(' AND ')}
     ORDER BY ct.id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );
  const [countRows] = await dbPool.execute(
    `SELECT COUNT(*) AS total
     FROM course_templates ct
     WHERE ${where.join(' AND ')}`,
    params
  );

  return { list: rows.map(withCourseTypeName), page, pageSize, total: countRows[0]?.total || 0 };
}

async function createTemplate(body) {
  const data = normalizeTemplateBody(body);
  const [result] = await dbPool.execute(
    `INSERT INTO course_templates
       (category_id, title, cover_url, description, course_type, difficulty, duration_minutes, status)
     VALUES
       (:categoryId, :title, :coverUrl, :description, :courseType, :difficulty, :durationMinutes, :status)`,
    data
  );
  return getTemplateById(result.insertId);
}

async function updateTemplate(query, body) {
  const id = requireId(query.id);
  const data = normalizeTemplateBody(body, true);
  const fields = Object.keys(data);
  if (!fields.length) throw badRequest('No course template fields to update');

  await dbPool.execute(
    `UPDATE course_templates
     SET ${fields.map((field) => `${templateColumn(field)} = :${field}`).join(', ')}
     WHERE id = :id AND deleted_at IS NULL`,
    { ...data, id }
  );

  return getTemplateById(id);
}

async function deleteTemplate(query) {
  const id = requireId(query.id);
  const [result] = await dbPool.execute(
    'UPDATE course_templates SET deleted_at = NOW(), status = 2 WHERE id = :id AND deleted_at IS NULL',
    { id }
  );
  if (!result.affectedRows) throw notFound('Course template not found');
  return { id };
}

function normalizeTemplateBody(body, partial = false) {
  if (!body || typeof body !== 'object') throw badRequest('Request body is required');
  const data = {};
  if (body.categoryId !== undefined) data.categoryId = body.categoryId ? Number(body.categoryId) : null;
  if (!partial || body.title !== undefined) data.title = requiredString(body, 'title');
  if (body.coverUrl !== undefined) data.coverUrl = optionalString(body.coverUrl);
  if (body.description !== undefined) data.description = optionalString(body.description);
  if (!partial || body.courseType !== undefined) data.courseType = requireCourseType(body.courseType);
  if (body.difficulty !== undefined) data.difficulty = Number(body.difficulty);
  if (body.durationMinutes !== undefined) data.durationMinutes = Number(body.durationMinutes);
  if (body.status !== undefined) data.status = Number(body.status);

  if (!partial) {
    data.categoryId = data.categoryId || null;
    data.coverUrl = data.coverUrl || null;
    data.description = data.description || null;
    data.difficulty = data.difficulty || 1;
    data.durationMinutes = data.durationMinutes || 60;
    data.status = data.status || 1;
  }
  return data;
}

function requireCourseType(value) {
  const type = Number(value);
  if (!COURSE_TYPE_NAMES[type]) throw badRequest('courseType is invalid');
  return type;
}

function templateColumn(field) {
  return {
    categoryId: 'category_id',
    title: 'title',
    coverUrl: 'cover_url',
    description: 'description',
    courseType: 'course_type',
    difficulty: 'difficulty',
    durationMinutes: 'duration_minutes',
    status: 'status',
  }[field];
}

async function getTemplateById(id) {
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       category_id AS categoryId,
       title,
       cover_url AS coverUrl,
       description,
       course_type AS courseType,
       difficulty,
       duration_minutes AS durationMinutes,
       status,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM course_templates
     WHERE id = :id AND deleted_at IS NULL
     LIMIT 1`,
    { id }
  );
  if (!rows[0]) throw notFound('Course template not found');
  return withCourseTypeName(rows[0]);
}

async function listSessions(query, options = {}) {
  const { page, pageSize, offset } = normalizePagination(query);
  const where = ['cs.deleted_at IS NULL', 'ct.deleted_at IS NULL'];
  const params = { pageSize, offset };

  if (options.publicOnly) {
    where.push('ct.status = 1');
    where.push('c.status = 1');
    where.push('s.status = 1');
    where.push('cs.status IN (1, 2)');
    where.push('cs.start_time > NOW()');
  }

  if (query.courseType) {
    where.push('ct.course_type = :courseType');
    params.courseType = Number(query.courseType);
  }
  if (query.coachId) {
    where.push('cs.coach_id = :coachId');
    params.coachId = Number(query.coachId);
  }
  if (query.startDate) {
    where.push('cs.start_time >= :startDate');
    params.startDate = query.startDate;
  }
  if (query.endDate) {
    where.push('cs.start_time <= :endDate');
    params.endDate = query.endDate;
  }
  if (query.status) {
    where.push('cs.status = :status');
    params.status = Number(query.status);
  }

  const [rows] = await dbPool.execute(
    `${sessionSelectSql()}
     WHERE ${where.join(' AND ')}
     ORDER BY cs.start_time ASC, cs.id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );
  const [countRows] = await dbPool.execute(
    `SELECT COUNT(*) AS total
     FROM course_sessions cs
     INNER JOIN course_templates ct ON ct.id = cs.template_id
     INNER JOIN coaches c ON c.id = cs.coach_id
     INNER JOIN stores s ON s.id = cs.store_id
     WHERE ${where.join(' AND ')}`,
    params
  );

  return { list: rows.map(withCourseTypeName), page, pageSize, total: countRows[0]?.total || 0 };
}

async function getSessionDetail(query) {
  const id = requireId(query.id);
  const [rows] = await dbPool.execute(
    `${sessionSelectSql()}
     WHERE cs.id = :id AND cs.deleted_at IS NULL AND ct.deleted_at IS NULL
     LIMIT 1`,
    { id }
  );
  if (!rows[0]) throw notFound('Course session not found');
  return { course: withCourseTypeName(rows[0]) };
}

async function listMyBookings(authUser, query) {
  const { page, pageSize, offset } = normalizePagination(query || {});
  const params = { userId: authUser.id, pageSize, offset };
  const where = ['cb.user_id = :userId', 'cs.deleted_at IS NULL', 'ct.deleted_at IS NULL'];
  const status = query && query.status;

  if (status === 'pending') {
    where.push('cb.status = 1');
    where.push('cs.start_time > NOW()');
  } else if (status === 'completed') {
    where.push('cb.status IN (4, 6)');
  } else if (status === 'cancelled') {
    where.push('cb.status = 3');
  } else if (status === 'waiting') {
    where.push('cb.status = 2');
  }

  const whereSql = where.join(' AND ');
  const [rows] = await dbPool.execute(
    `SELECT
       cb.id AS bookingId,
       cb.session_id AS sessionId,
       cb.member_card_id AS memberCardId,
       cb.status,
       cb.queue_no AS queueNo,
       cb.booked_at AS bookedAt,
       cb.cancelled_at AS cancelledAt,
       cb.checked_in_at AS checkedInAt,
       ct.title,
       ct.cover_url AS coverUrl,
       ct.course_type AS courseType,
       ct.duration_minutes AS durationMinutes,
       c.name AS coachName,
       s.store_name AS storeName,
       cs.start_time AS startTime,
       cs.end_time AS endTime
     FROM course_bookings cb
     INNER JOIN course_sessions cs ON cs.id = cb.session_id
     INNER JOIN course_templates ct ON ct.id = cs.template_id
     INNER JOIN coaches c ON c.id = cs.coach_id
     INNER JOIN stores s ON s.id = cs.store_id
     WHERE ${whereSql}
     ORDER BY cs.start_time DESC, cb.id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );
  const [countRows] = await dbPool.execute(
    `SELECT COUNT(*) AS total
     FROM course_bookings cb
     INNER JOIN course_sessions cs ON cs.id = cb.session_id
     INNER JOIN course_templates ct ON ct.id = cs.template_id
     WHERE ${whereSql}`,
    params
  );

  return {
    list: rows.map((row) => ({
      ...withCourseTypeName(row),
      statusText: bookingStatusText(row.status),
      canCancel: [1, 2].includes(Number(row.status)) && new Date(row.startTime).getTime() - Date.now() >= 2 * 60 * 60 * 1000,
    })),
    page,
    pageSize,
    total: countRows[0]?.total || 0,
  };
}

function sessionSelectSql() {
  return `SELECT
       cs.id AS sessionId,
       cs.template_id AS templateId,
       ct.title,
       ct.cover_url AS coverUrl,
       ct.description,
       ct.course_type AS courseType,
       ct.difficulty,
       ct.duration_minutes AS durationMinutes,
       cs.coach_id AS coachId,
       c.name AS coachName,
       c.avatar AS coachAvatar,
       cs.store_id AS storeId,
       s.store_name AS storeName,
       s.address AS storeAddress,
       cs.start_time AS startTime,
       cs.end_time AS endTime,
       cs.max_people AS maxPeople,
       cs.booked_count AS bookedCount,
       cs.waiting_count AS waitingCount,
       cs.status,
       cs.created_at AS createdAt,
       cs.updated_at AS updatedAt
     FROM course_sessions cs
     INNER JOIN course_templates ct ON ct.id = cs.template_id
     INNER JOIN coaches c ON c.id = cs.coach_id
     INNER JOIN stores s ON s.id = cs.store_id`;
}

async function createSession(body) {
  const data = normalizeSessionBody(body);
  const [result] = await dbPool.execute(
    `INSERT INTO course_sessions
       (template_id, coach_id, store_id, start_time, end_time, max_people, status)
     VALUES
       (:templateId, :coachId, :storeId, :startTime, :endTime, :maxPeople, :status)`,
    data
  );
  return getSessionById(result.insertId);
}

async function updateSession(query, body) {
  const id = requireId(query.id);
  const data = normalizeSessionBody(body, true);
  const fields = Object.keys(data);
  if (!fields.length) throw badRequest('No course session fields to update');

  await dbPool.execute(
    `UPDATE course_sessions
     SET ${fields.map((field) => `${sessionColumn(field)} = :${field}`).join(', ')}
     WHERE id = :id AND deleted_at IS NULL`,
    { ...data, id }
  );
  return getSessionById(id);
}

async function deleteSession(query) {
  const id = requireId(query.id);
  const [result] = await dbPool.execute(
    'UPDATE course_sessions SET deleted_at = NOW(), status = 5 WHERE id = :id AND deleted_at IS NULL',
    { id }
  );
  if (!result.affectedRows) throw notFound('Course session not found');
  return { id };
}

function normalizeSessionBody(body, partial = false) {
  if (!body || typeof body !== 'object') throw badRequest('Request body is required');
  const data = {};
  if (!partial || body.templateId !== undefined) data.templateId = requireId(body.templateId, 'templateId');
  if (!partial || body.coachId !== undefined) data.coachId = requireId(body.coachId, 'coachId');
  if (!partial || body.storeId !== undefined) data.storeId = requireId(body.storeId, 'storeId');
  if (!partial || body.startTime !== undefined) data.startTime = requiredString(body, 'startTime');
  if (!partial || body.endTime !== undefined) data.endTime = requiredString(body, 'endTime');
  if (!partial || body.maxPeople !== undefined) data.maxPeople = Math.max(requireId(body.maxPeople, 'maxPeople'), 1);
  if (body.status !== undefined) data.status = Number(body.status);
  if (!partial) data.status = data.status || 1;
  return data;
}

function sessionColumn(field) {
  return {
    templateId: 'template_id',
    coachId: 'coach_id',
    storeId: 'store_id',
    startTime: 'start_time',
    endTime: 'end_time',
    maxPeople: 'max_people',
    status: 'status',
  }[field];
}

async function getSessionById(id) {
  const [rows] = await dbPool.execute(
    `${sessionSelectSql()}
     WHERE cs.id = :id AND cs.deleted_at IS NULL
     LIMIT 1`,
    { id }
  );
  if (!rows[0]) throw notFound('Course session not found');
  return withCourseTypeName(rows[0]);
}

async function bookCourse(authUser, body) {
  const sessionId = requireId(body && body.sessionId, 'sessionId');
  const requestedCardId = body && body.memberCardId ? Number(body.memberCardId) : null;
  const connection = await dbPool.getConnection();

  try {
    await connection.beginTransaction();
    const session = await lockSession(connection, sessionId);
    assertBookableSession(session);

    const existing = await lockBooking(connection, authUser.id, sessionId);
    if (existing && [1, 2, 4].includes(existing.status)) {
      throw conflict('Course already booked');
    }

    const isConfirmed = session.booked_count < session.max_people;
    const card = await lockValidMemberCard(connection, authUser.id, requestedCardId, Boolean(requestedCardId));
    let bookingId = existing ? existing.id : null;
    let queueNo = null;

    if (isConfirmed) {
      await consumeCardIfNeeded(connection, authUser.id, card, '课程预约扣次');
      await connection.execute(
        `UPDATE course_sessions
         SET booked_count = booked_count + 1,
             status = CASE WHEN booked_count + 1 >= max_people THEN 2 ELSE status END
         WHERE id = :sessionId`,
        { sessionId }
      );
    } else {
      queueNo = await nextQueueNo(connection, sessionId);
      await connection.execute(
        'UPDATE course_sessions SET waiting_count = waiting_count + 1 WHERE id = :sessionId',
        { sessionId }
      );
    }

    if (bookingId) {
      await connection.execute(
        `UPDATE course_bookings
         SET member_card_id = :memberCardId,
             status = :status,
             queue_no = :queueNo,
             booked_at = NOW(),
             cancelled_at = NULL,
             checked_in_at = NULL
         WHERE id = :bookingId`,
        {
          bookingId,
          memberCardId: card ? card.id : null,
          status: isConfirmed ? 1 : 2,
          queueNo,
        }
      );
    } else {
      const [result] = await connection.execute(
        `INSERT INTO course_bookings (user_id, session_id, member_card_id, status, queue_no)
         VALUES (:userId, :sessionId, :memberCardId, :status, :queueNo)`,
        {
          userId: authUser.id,
          sessionId,
          memberCardId: card ? card.id : null,
          status: isConfirmed ? 1 : 2,
          queueNo,
        }
      );
      bookingId = result.insertId;
    }

    await connection.commit();
    return {
      booking: await getBookingById(bookingId),
      bookingStatus: isConfirmed ? 'booked' : 'waiting',
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function cancelBooking(authUser, body) {
  const bookingId = body && body.bookingId ? Number(body.bookingId) : null;
  const sessionId = body && body.sessionId ? Number(body.sessionId) : null;
  if (!bookingId && !sessionId) throw badRequest('bookingId or sessionId is required');
  const connection = await dbPool.getConnection();

  try {
    await connection.beginTransaction();
    let promotedWaiting = false;
    const booking = await lockUserBooking(connection, authUser.id, bookingId, sessionId);
    if (!booking) throw notFound('Booking not found');
    if (![1, 2].includes(booking.status)) throw conflict('Booking cannot be cancelled');

    const session = await lockSession(connection, booking.session_id);
    assertCancelable(session);

    await connection.execute(
      'UPDATE course_bookings SET status = 3, cancelled_at = NOW() WHERE id = :bookingId',
      { bookingId: booking.id }
    );

    if (booking.status === 2) {
      await connection.execute(
        'UPDATE course_sessions SET waiting_count = GREATEST(waiting_count - 1, 0) WHERE id = :sessionId',
        { sessionId: booking.session_id }
      );
    } else {
      await refundCardIfNeeded(connection, authUser.id, booking.member_card_id, '课程取消返还');
      await connection.execute(
        `UPDATE course_sessions
         SET booked_count = GREATEST(booked_count - 1, 0),
             status = CASE WHEN status = 2 THEN 1 ELSE status END
         WHERE id = :sessionId`,
        { sessionId: booking.session_id }
      );
      promotedWaiting = await promoteWaitingBooking(connection, booking.session_id);
    }

    await connection.commit();
    return { bookingId: booking.id, status: 'cancelled', promotedWaiting };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function checkInBooking(body) {
  const bookingId = requireId(body && body.bookingId, 'bookingId');
  const [result] = await dbPool.execute(
    `UPDATE course_bookings
     SET status = 4, checked_in_at = NOW()
     WHERE id = :bookingId AND status = 1`,
    { bookingId }
  );
  if (!result.affectedRows) throw notFound('Active booking not found');
  return { bookingId, status: 'checked_in' };
}

async function getSessionStats(query) {
  const sessionId = requireId(query.id);
  const [[stats]] = await dbPool.execute(
    `SELECT
       :sessionId AS sessionId,
       SUM(CASE WHEN status IN (1, 4, 5, 6) THEN 1 ELSE 0 END) AS bookedTotal,
       SUM(CASE WHEN status = 2 THEN 1 ELSE 0 END) AS waitingTotal,
       SUM(CASE WHEN status = 4 THEN 1 ELSE 0 END) AS checkedInTotal,
       SUM(CASE WHEN status = 5 THEN 1 ELSE 0 END) AS absentTotal,
       SUM(CASE WHEN status = 3 THEN 1 ELSE 0 END) AS cancelledTotal
     FROM course_bookings
     WHERE session_id = :sessionId`,
    { sessionId }
  );
  return stats;
}

async function lockSession(connection, sessionId) {
  const [rows] = await connection.execute(
    `SELECT
       cs.*,
       ct.status AS template_status,
       c.status AS coach_status,
       s.status AS store_status
     FROM course_sessions cs
     INNER JOIN course_templates ct ON ct.id = cs.template_id
     INNER JOIN coaches c ON c.id = cs.coach_id
     INNER JOIN stores s ON s.id = cs.store_id
     WHERE cs.id = :sessionId AND cs.deleted_at IS NULL
     LIMIT 1
     FOR UPDATE`,
    { sessionId }
  );
  if (!rows[0]) throw notFound('Course session not found');
  return rows[0];
}

function assertBookableSession(session) {
  if (![1, 2].includes(session.status)) throw conflict('Course session is not bookable');
  if (session.template_status !== 1 || session.coach_status !== 1 || session.store_status !== 1) {
    throw conflict('Course session is not available');
  }
  if (new Date(session.start_time).getTime() <= Date.now()) {
    throw conflict('课程已经开始了');
  }
}

function assertCancelable(session) {
  const start = new Date(session.start_time).getTime();
  if (start - Date.now() < 2 * 60 * 60 * 1000) {
    throw conflict('Booking can only be cancelled at least 2 hours before class');
  }
}

async function lockBooking(connection, userId, sessionId) {
  const [rows] = await connection.execute(
    `SELECT * FROM course_bookings
     WHERE user_id = :userId AND session_id = :sessionId
     LIMIT 1
     FOR UPDATE`,
    { userId, sessionId }
  );
  return rows[0] || null;
}

async function lockUserBooking(connection, userId, bookingId, sessionId) {
  const where = bookingId ? 'id = :bookingId' : 'session_id = :sessionId';
  const [rows] = await connection.execute(
    `SELECT * FROM course_bookings
     WHERE user_id = :userId AND ${where}
     LIMIT 1
     FOR UPDATE`,
    { userId, bookingId, sessionId }
  );
  return rows[0] || null;
}

async function lockValidMemberCard(connection, userId, memberCardId, required = true) {
  const extra = memberCardId ? 'AND id = :memberCardId' : '';
  const [rows] = await connection.execute(
    `SELECT * FROM user_member_cards
     WHERE user_id = :userId
       ${extra}
       AND status = 1
       AND start_time <= NOW()
       AND (expire_time IS NULL OR expire_time > NOW())
       AND (card_type IN (1, 2) OR remain_count > 0)
     ORDER BY expire_time ASC, id ASC
     LIMIT 1
     FOR UPDATE`,
    { userId, memberCardId }
  );
  if (!rows[0] && required) throw conflict('No valid member card available');
  return rows[0] || null;
}

async function consumeCardIfNeeded(connection, userId, card, remark) {
  if (!card) return;
  if (card.card_type !== 3) return;
  if (card.remain_count <= 0) throw conflict('Member card count is not enough');
  const afterCount = card.remain_count - 1;
  await connection.execute(
    `UPDATE user_member_cards
     SET remain_count = :afterCount,
         status = CASE WHEN :afterCount = 0 THEN 3 ELSE status END
     WHERE id = :cardId`,
    { afterCount, cardId: card.id }
  );
  await connection.execute(
    `INSERT INTO member_card_transactions
       (user_id, member_card_id, transaction_type, change_count, before_count, after_count, remark)
     VALUES
       (:userId, :cardId, 3, -1, :beforeCount, :afterCount, :remark)`,
    { userId, cardId: card.id, beforeCount: card.remain_count, afterCount, remark }
  );
}

async function refundCardIfNeeded(connection, userId, cardId, remark) {
  if (!cardId) return;
  const [rows] = await connection.execute(
    'SELECT * FROM user_member_cards WHERE id = :cardId AND user_id = :userId LIMIT 1 FOR UPDATE',
    { cardId, userId }
  );
  const card = rows[0];
  if (!card || card.card_type !== 3) return;
  const afterCount = card.remain_count + 1;
  await connection.execute(
    'UPDATE user_member_cards SET remain_count = :afterCount, status = 1 WHERE id = :cardId',
    { afterCount, cardId }
  );
  await connection.execute(
    `INSERT INTO member_card_transactions
       (user_id, member_card_id, transaction_type, change_count, before_count, after_count, remark)
     VALUES
       (:userId, :cardId, 4, 1, :beforeCount, :afterCount, :remark)`,
    { userId, cardId, beforeCount: card.remain_count, afterCount, remark }
  );
}

async function nextQueueNo(connection, sessionId) {
  const [[row]] = await connection.execute(
    'SELECT COALESCE(MAX(queue_no), 0) + 1 AS queueNo FROM course_bookings WHERE session_id = :sessionId',
    { sessionId }
  );
  return row.queueNo;
}

async function promoteWaitingBooking(connection, sessionId) {
  const [rows] = await connection.execute(
    `SELECT * FROM course_bookings
     WHERE session_id = :sessionId AND status = 2
     ORDER BY queue_no ASC, id ASC
     LIMIT 1
     FOR UPDATE`,
    { sessionId }
  );
  const waiting = rows[0];
  if (!waiting) return false;
  const card = await lockValidMemberCard(connection, waiting.user_id, waiting.member_card_id, Boolean(waiting.member_card_id));
  await consumeCardIfNeeded(connection, waiting.user_id, card, '候补转正扣次');
  await connection.execute(
    `UPDATE course_bookings
     SET status = 1, queue_no = NULL, member_card_id = :cardId
     WHERE id = :bookingId`,
    { bookingId: waiting.id, cardId: card ? card.id : null }
  );
  await connection.execute(
    `UPDATE course_sessions
     SET booked_count = booked_count + 1,
         waiting_count = GREATEST(waiting_count - 1, 0),
         status = CASE WHEN booked_count + 1 >= max_people THEN 2 ELSE 1 END
     WHERE id = :sessionId`,
    { sessionId }
  );
  return true;
}

async function getBookingById(bookingId) {
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       user_id AS userId,
       session_id AS sessionId,
       member_card_id AS memberCardId,
       status,
       queue_no AS queueNo,
       booked_at AS bookedAt,
       cancelled_at AS cancelledAt,
       checked_in_at AS checkedInAt
     FROM course_bookings
     WHERE id = :bookingId
     LIMIT 1`,
    { bookingId }
  );
  if (!rows[0]) throw notFound('Booking not found');
  return rows[0];
}

function withCourseTypeName(row) {
  return {
    ...row,
    courseTypeName: COURSE_TYPE_NAMES[row.courseType] || '未知课程',
  };
}

function bookingStatusText(status) {
  return {
    1: '待上课',
    2: '候补中',
    3: '已取消',
    4: '已完成',
    5: '爽约',
    6: '已完成',
  }[Number(status)] || '未知';
}

module.exports = {
  listTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  listSessions,
  getSessionDetail,
  listMyBookings,
  createSession,
  updateSession,
  deleteSession,
  bookCourse,
  cancelBooking,
  checkInBooking,
  getSessionStats,
};
