const { dbPool } = require('../../config/database');
const { badRequest } = require('../../common/errors');

function dateRange(query) {
  return {
    startDate: query.startDate || '1970-01-01',
    endDate: query.endDate || '2999-12-31',
  };
}

async function overview(query) {
  const range = dateRange(query);
  const [[members]] = await dbPool.execute(
    'SELECT COUNT(*) AS newMembers FROM users WHERE deleted_at IS NULL AND created_at BETWEEN :startDate AND :endDate',
    range
  );
  const [[active]] = await dbPool.execute(
    `SELECT COUNT(DISTINCT user_id) AS activeUsers
     FROM course_bookings
     WHERE booked_at BETWEEN :startDate AND :endDate`,
    range
  );
  const [[revenue]] = await dbPool.execute(
    `SELECT COALESCE(SUM(pay_amount), 0) AS revenue
     FROM orders
     WHERE pay_status = 2 AND paid_at BETWEEN :startDate AND :endDate`,
    range
  );
  const [[booking]] = await dbPool.execute(
    `SELECT
       COUNT(*) AS bookingTotal,
       SUM(CASE WHEN status = 4 THEN 1 ELSE 0 END) AS checkedInTotal
     FROM course_bookings
     WHERE booked_at BETWEEN :startDate AND :endDate`,
    range
  );
  const bookingTotal = Number(booking.bookingTotal || 0);
  const checkedInTotal = Number(booking.checkedInTotal || 0);
  return {
    newMembers: Number(members.newMembers || 0),
    activeUsers: Number(active.activeUsers || 0),
    revenue: Number(revenue.revenue || 0),
    bookingTotal,
    checkedInTotal,
    attendanceRate: bookingTotal ? Number((checkedInTotal / bookingTotal).toFixed(4)) : 0,
  };
}

async function hotCourses(query) {
  const range = dateRange(query);
  const [rows] = await dbPool.execute(
    `SELECT
       ct.id AS templateId,
       ct.title,
       COUNT(cb.id) AS bookingTotal,
       SUM(CASE WHEN cb.status = 4 THEN 1 ELSE 0 END) AS checkedInTotal
     FROM course_bookings cb
     INNER JOIN course_sessions cs ON cs.id = cb.session_id
     INNER JOIN course_templates ct ON ct.id = cs.template_id
     WHERE cb.booked_at BETWEEN :startDate AND :endDate
     GROUP BY ct.id, ct.title
     ORDER BY bookingTotal DESC
     LIMIT 10`,
    range
  );
  return { list: rows };
}

async function revenue(query) {
  const groupBy = query.groupBy || 'day';
  const expression = {
    day: "DATE_FORMAT(paid_at, '%Y-%m-%d')",
    week: "DATE_FORMAT(paid_at, '%x-W%v')",
    month: "DATE_FORMAT(paid_at, '%Y-%m')",
  }[groupBy];
  if (!expression) throw badRequest('groupBy must be day, week, or month');
  const range = dateRange(query);
  const [rows] = await dbPool.execute(
    `SELECT
       ${expression} AS period,
       COALESCE(SUM(pay_amount), 0) AS amount,
       COUNT(*) AS orderCount
     FROM orders
     WHERE pay_status = 2 AND paid_at BETWEEN :startDate AND :endDate
     GROUP BY period
     ORDER BY period ASC`,
    range
  );
  return { list: rows };
}

module.exports = {
  overview,
  hotCourses,
  revenue,
};
