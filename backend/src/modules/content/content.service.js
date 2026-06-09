const { dbPool } = require('../../config/database');
const { badRequest, notFound } = require('../../common/errors');

const SORT_DIRECTIONS = new Set(['ASC', 'DESC']);

function toInt(value, fallback) {
  const number = Number.parseInt(value, 10);
  return Number.isFinite(number) ? number : fallback;
}

function requireId(query) {
  const id = toInt(query.id, 0);

  if (!id) {
    throw badRequest('id is required');
  }

  return id;
}

function normalizePagination(query) {
  const page = Math.max(toInt(query.page, 1), 1);
  const pageSize = Math.min(Math.max(toInt(query.pageSize, 20), 1), 100);

  return {
    page,
    pageSize,
    offset: (page - 1) * pageSize,
  };
}

function assertRequiredString(body, field) {
  if (!body || typeof body[field] !== 'string' || !body[field].trim()) {
    throw badRequest(`${field} is required`);
  }

  return body[field].trim();
}

function nullableString(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  if (typeof value !== 'string') {
    throw badRequest('string field is invalid');
  }

  return value.trim();
}

function normalizeStatus(value, fallback = 1) {
  const status = value === undefined ? fallback : Number(value);

  if (!Number.isInteger(status)) {
    throw badRequest('status must be an integer');
  }

  return status;
}

async function listBanners(query) {
  const { page, pageSize, offset } = normalizePagination(query);
  const status = query.status ? Number(query.status) : null;
  const params = { pageSize, offset };
  const where = [];

  if (status) {
    where.push('status = :status');
    params.status = status;
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       title,
       image_url AS imageUrl,
       link_type AS linkType,
       link_value AS linkValue,
       sort_order AS sortOrder,
       status,
       start_at AS startAt,
       end_at AS endAt,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM banners
     ${whereSql}
     ORDER BY sort_order ASC, id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );

  return { list: rows, page, pageSize };
}

async function createBanner(body) {
  const data = normalizeBannerBody(body);
  const [result] = await dbPool.execute(
    `INSERT INTO banners
       (title, image_url, link_type, link_value, sort_order, status, start_at, end_at)
     VALUES
       (:title, :imageUrl, :linkType, :linkValue, :sortOrder, :status, :startAt, :endAt)`,
    data
  );

  return getBannerById(result.insertId);
}

async function updateBanner(query, body) {
  const id = requireId(query);
  const data = normalizeBannerBody(body, true);
  const fields = Object.keys(data);

  if (!fields.length) {
    throw badRequest('No banner fields to update');
  }

  await dbPool.execute(
    `UPDATE banners SET ${fields.map((field) => `${toBannerColumn(field)} = :${field}`).join(', ')}
     WHERE id = :id`,
    { ...data, id }
  );

  return getBannerById(id);
}

async function deleteBanner(query) {
  const id = requireId(query);
  const [result] = await dbPool.execute('DELETE FROM banners WHERE id = :id', { id });

  if (!result.affectedRows) {
    throw notFound('Banner not found');
  }

  return { id };
}

function normalizeBannerBody(body, partial = false) {
  if (!body || typeof body !== 'object') {
    throw badRequest('Request body is required');
  }

  const data = {};

  if (!partial || body.title !== undefined) {
    data.title = assertRequiredString(body, 'title');
  }
  if (!partial || body.imageUrl !== undefined) {
    data.imageUrl = assertRequiredString(body, 'imageUrl');
  }
  if (body.linkType !== undefined) data.linkType = Number(body.linkType);
  if (body.linkValue !== undefined) data.linkValue = nullableString(body.linkValue);
  if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder);
  if (body.status !== undefined) data.status = normalizeStatus(body.status);
  if (body.startAt !== undefined) data.startAt = nullableString(body.startAt);
  if (body.endAt !== undefined) data.endAt = nullableString(body.endAt);

  if (!partial) {
    data.linkType = data.linkType || 0;
    data.linkValue = data.linkValue || null;
    data.sortOrder = data.sortOrder || 0;
    data.status = data.status || 1;
    data.startAt = data.startAt || null;
    data.endAt = data.endAt || null;
  }

  return data;
}

async function getBannerById(id) {
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       title,
       image_url AS imageUrl,
       link_type AS linkType,
       link_value AS linkValue,
       sort_order AS sortOrder,
       status,
       start_at AS startAt,
       end_at AS endAt,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM banners
     WHERE id = :id
     LIMIT 1`,
    { id }
  );

  if (!rows[0]) {
    throw notFound('Banner not found');
  }

  return rows[0];
}

function toBannerColumn(field) {
  return {
    title: 'title',
    imageUrl: 'image_url',
    linkType: 'link_type',
    linkValue: 'link_value',
    sortOrder: 'sort_order',
    status: 'status',
    startAt: 'start_at',
    endAt: 'end_at',
  }[field];
}

async function listArticles(query) {
  const { page, pageSize, offset } = normalizePagination(query);
  const params = { pageSize, offset };
  const where = ['deleted_at IS NULL'];

  if (query.articleType) {
    where.push('article_type = :articleType');
    params.articleType = Number(query.articleType);
  }
  if (query.status) {
    where.push('status = :status');
    params.status = Number(query.status);
  }

  const [rows] = await dbPool.execute(
    `SELECT
       id,
       title,
       cover_url AS coverUrl,
       summary,
       content,
       article_type AS articleType,
       status,
       view_count AS viewCount,
       published_at AS publishedAt,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM articles
     WHERE ${where.join(' AND ')}
     ORDER BY published_at DESC, id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );

  return { list: rows, page, pageSize };
}

async function createArticle(body) {
  const data = normalizeArticleBody(body);
  const [result] = await dbPool.execute(
    `INSERT INTO articles
       (title, cover_url, summary, content, article_type, status, published_at)
     VALUES
       (:title, :coverUrl, :summary, :content, :articleType, :status, :publishedAt)`,
    data
  );

  return getArticleById(result.insertId);
}

async function updateArticle(query, body) {
  const id = requireId(query);
  const data = normalizeArticleBody(body, true);
  const fields = Object.keys(data);

  if (!fields.length) {
    throw badRequest('No article fields to update');
  }

  await dbPool.execute(
    `UPDATE articles SET ${fields.map((field) => `${toArticleColumn(field)} = :${field}`).join(', ')}
     WHERE id = :id AND deleted_at IS NULL`,
    { ...data, id }
  );

  return getArticleById(id);
}

async function deleteArticle(query) {
  const id = requireId(query);
  const [result] = await dbPool.execute(
    'UPDATE articles SET deleted_at = NOW() WHERE id = :id AND deleted_at IS NULL',
    { id }
  );

  if (!result.affectedRows) {
    throw notFound('Article not found');
  }

  return { id };
}

function normalizeArticleBody(body, partial = false) {
  if (!body || typeof body !== 'object') {
    throw badRequest('Request body is required');
  }

  const data = {};

  if (!partial || body.title !== undefined) data.title = assertRequiredString(body, 'title');
  if (body.coverUrl !== undefined) data.coverUrl = nullableString(body.coverUrl);
  if (body.summary !== undefined) data.summary = nullableString(body.summary);
  if (body.content !== undefined) data.content = nullableString(body.content);
  if (body.articleType !== undefined) data.articleType = Number(body.articleType);
  if (body.status !== undefined) data.status = normalizeStatus(body.status);
  if (body.publishedAt !== undefined) data.publishedAt = nullableString(body.publishedAt);

  if (!partial) {
    data.coverUrl = data.coverUrl || null;
    data.summary = data.summary || null;
    data.content = data.content || null;
    data.articleType = data.articleType || 1;
    data.status = data.status || 1;
    data.publishedAt = data.publishedAt || null;
  }

  return data;
}

async function getArticleById(id) {
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       title,
       cover_url AS coverUrl,
       summary,
       content,
       article_type AS articleType,
       status,
       view_count AS viewCount,
       published_at AS publishedAt,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM articles
     WHERE id = :id AND deleted_at IS NULL
     LIMIT 1`,
    { id }
  );

  if (!rows[0]) {
    throw notFound('Article not found');
  }

  return rows[0];
}

function toArticleColumn(field) {
  return {
    title: 'title',
    coverUrl: 'cover_url',
    summary: 'summary',
    content: 'content',
    articleType: 'article_type',
    status: 'status',
    publishedAt: 'published_at',
  }[field];
}

async function listCategories(query) {
  const { page, pageSize, offset } = normalizePagination(query);
  const params = { pageSize, offset };
  const where = [];

  if (query.bizType) {
    where.push('biz_type = :bizType');
    params.bizType = query.bizType;
  }
  if (query.status) {
    where.push('status = :status');
    params.status = Number(query.status);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const direction = SORT_DIRECTIONS.has(String(query.direction || '').toUpperCase())
    ? String(query.direction).toUpperCase()
    : 'ASC';

  const [rows] = await dbPool.execute(
    `SELECT
       id,
       biz_type AS bizType,
       parent_id AS parentId,
       category_name AS categoryName,
       sort_order AS sortOrder,
       status,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM categories
     ${whereSql}
     ORDER BY sort_order ${direction}, id ASC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );

  return { list: rows, page, pageSize };
}

async function createCategory(body) {
  const data = normalizeCategoryBody(body);
  const [result] = await dbPool.execute(
    `INSERT INTO categories (biz_type, parent_id, category_name, sort_order, status)
     VALUES (:bizType, :parentId, :categoryName, :sortOrder, :status)`,
    data
  );

  return getCategoryById(result.insertId);
}

async function updateCategory(query, body) {
  const id = requireId(query);
  const data = normalizeCategoryBody(body, true);
  const fields = Object.keys(data);

  if (!fields.length) {
    throw badRequest('No category fields to update');
  }

  await dbPool.execute(
    `UPDATE categories SET ${fields.map((field) => `${toCategoryColumn(field)} = :${field}`).join(', ')}
     WHERE id = :id`,
    { ...data, id }
  );

  return getCategoryById(id);
}

async function deleteCategory(query) {
  const id = requireId(query);
  const [result] = await dbPool.execute('UPDATE categories SET status = 2 WHERE id = :id', { id });

  if (!result.affectedRows) {
    throw notFound('Category not found');
  }

  return { id };
}

function normalizeCategoryBody(body, partial = false) {
  if (!body || typeof body !== 'object') {
    throw badRequest('Request body is required');
  }

  const data = {};

  if (!partial || body.bizType !== undefined) data.bizType = assertRequiredString(body, 'bizType');
  if (!partial || body.categoryName !== undefined) {
    data.categoryName = assertRequiredString(body, 'categoryName');
  }
  if (body.parentId !== undefined) data.parentId = body.parentId ? Number(body.parentId) : null;
  if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder);
  if (body.status !== undefined) data.status = normalizeStatus(body.status);

  if (!partial) {
    data.parentId = data.parentId || null;
    data.sortOrder = data.sortOrder || 0;
    data.status = data.status || 1;
  }

  return data;
}

async function getCategoryById(id) {
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       biz_type AS bizType,
       parent_id AS parentId,
       category_name AS categoryName,
       sort_order AS sortOrder,
       status,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM categories
     WHERE id = :id
     LIMIT 1`,
    { id }
  );

  if (!rows[0]) {
    throw notFound('Category not found');
  }

  return rows[0];
}

function toCategoryColumn(field) {
  return {
    bizType: 'biz_type',
    parentId: 'parent_id',
    categoryName: 'category_name',
    sortOrder: 'sort_order',
    status: 'status',
  }[field];
}

module.exports = {
  listBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  listArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
