const { dbPool } = require('../../config/database');

async function getHomeData() {
  const [banners, hotCourses, coaches, activities, stores] = await Promise.all([
    getBanners(),
    getHotCourses(),
    getRecommendedCoaches(),
    getLatestActivities(),
    getStores(),
  ]);

  return {
    banners,
    hotCourses,
    recommendedCoaches: coaches,
    latestActivities: activities,
    stores,
  };
}

async function getBanners() {
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       title,
       image_url AS imageUrl,
       link_type AS linkType,
       link_value AS linkValue,
       sort_order AS sortOrder
     FROM banners
     WHERE status = 1
       AND (start_at IS NULL OR start_at <= NOW())
       AND (end_at IS NULL OR end_at >= NOW())
     ORDER BY sort_order ASC, id DESC
     LIMIT 5`
  );

  return rows;
}

async function getHotCourses() {
  const [rows] = await dbPool.execute(
    `SELECT
       cs.id AS sessionId,
       ct.id AS templateId,
       ct.title,
       ct.cover_url AS coverUrl,
       ct.course_type AS courseType,
       ct.duration_minutes AS durationMinutes,
       c.id AS coachId,
       c.name AS coachName,
       s.id AS storeId,
       s.store_name AS storeName,
       cs.start_time AS startTime,
       cs.end_time AS endTime,
       cs.max_people AS maxPeople,
       cs.booked_count AS bookedCount
     FROM course_sessions cs
     INNER JOIN course_templates ct ON ct.id = cs.template_id
     INNER JOIN coaches c ON c.id = cs.coach_id
     INNER JOIN stores s ON s.id = cs.store_id
     WHERE cs.deleted_at IS NULL
       AND ct.deleted_at IS NULL
       AND c.deleted_at IS NULL
       AND s.deleted_at IS NULL
       AND cs.status IN (1, 2)
       AND ct.status = 1
       AND c.status = 1
       AND s.status = 1
       AND cs.start_time >= NOW()
     ORDER BY cs.booked_count DESC, cs.start_time ASC
     LIMIT 6`
  );

  return rows;
}

async function getRecommendedCoaches() {
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       name,
       avatar,
       specialty,
       experience,
       level,
       score
     FROM coaches
     WHERE status = 1 AND deleted_at IS NULL
     ORDER BY score DESC, id DESC
     LIMIT 6`
  );

  return rows;
}

async function getLatestActivities() {
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       title,
       cover_url AS coverUrl,
       summary,
       article_type AS articleType,
       published_at AS publishedAt
     FROM articles
     WHERE status = 2
       AND article_type IN (1, 2)
       AND deleted_at IS NULL
     ORDER BY published_at DESC, id DESC
     LIMIT 6`
  );

  return rows;
}

async function getStores() {
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       store_name AS storeName,
       phone,
       province,
       city,
       district,
       address,
       longitude,
       latitude,
       business_hours AS businessHours
     FROM stores
     WHERE status = 1 AND deleted_at IS NULL
     ORDER BY id ASC
     LIMIT 3`
  );

  return rows;
}

module.exports = {
  getHomeData,
};
