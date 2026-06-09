const { dbPool } = require('../../config/database');
const { badRequest, conflict, notFound } = require('../../common/errors');

const CARD_TYPE_NAMES = {
  1: '月卡',
  2: '年卡',
  3: '次卡',
};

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

function money(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) throw badRequest('price is invalid');
  return amount.toFixed(2);
}

function withCardTypeName(row) {
  return {
    ...row,
    cardTypeName: CARD_TYPE_NAMES[row.cardType] || '未知卡',
  };
}

async function listProducts(query) {
  const { page, pageSize, offset } = normalizePagination(query);
  const params = { pageSize, offset };
  const where = ['deleted_at IS NULL'];
  if (query.cardType) {
    where.push('card_type = :cardType');
    params.cardType = Number(query.cardType);
  }
  if (query.status) {
    where.push('status = :status');
    params.status = Number(query.status);
  }
  const [rows] = await dbPool.execute(
    `SELECT
       id,
       card_name AS cardName,
       card_type AS cardType,
       duration_days AS durationDays,
       total_count AS totalCount,
       price,
       description,
       status,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM member_card_products
     WHERE ${where.join(' AND ')}
     ORDER BY id DESC
     LIMIT ${pageSize} OFFSET ${offset}`,
    params
  );
  return { list: rows.map(withCardTypeName), page, pageSize };
}

async function createProduct(body) {
  const data = normalizeProductBody(body);
  const [result] = await dbPool.execute(
    `INSERT INTO member_card_products
       (card_name, card_type, duration_days, total_count, price, description, status)
     VALUES
       (:cardName, :cardType, :durationDays, :totalCount, :price, :description, :status)`,
    data
  );
  return getProductById(result.insertId);
}

async function updateProduct(query, body) {
  const id = requireId(query.id);
  const data = normalizeProductBody(body, true);
  const fields = Object.keys(data);
  if (!fields.length) throw badRequest('No member product fields to update');
  await dbPool.execute(
    `UPDATE member_card_products
     SET ${fields.map((field) => `${productColumn(field)} = :${field}`).join(', ')}
     WHERE id = :id AND deleted_at IS NULL`,
    { ...data, id }
  );
  return getProductById(id);
}

async function deleteProduct(query) {
  const id = requireId(query.id);
  const [result] = await dbPool.execute(
    'UPDATE member_card_products SET deleted_at = NOW(), status = 2 WHERE id = :id AND deleted_at IS NULL',
    { id }
  );
  if (!result.affectedRows) throw notFound('Member card product not found');
  return { id };
}

function normalizeProductBody(body, partial = false) {
  if (!body || typeof body !== 'object') throw badRequest('Request body is required');
  const data = {};
  if (!partial || body.cardName !== undefined) data.cardName = requiredString(body, 'cardName');
  if (!partial || body.cardType !== undefined) data.cardType = normalizeCardType(body.cardType);
  if (body.durationDays !== undefined) data.durationDays = Math.max(toInt(body.durationDays, 0), 0);
  if (body.totalCount !== undefined) data.totalCount = Math.max(toInt(body.totalCount, 0), 0);
  if (body.price !== undefined) data.price = money(body.price);
  if (body.description !== undefined) data.description = optionalString(body.description);
  if (body.status !== undefined) data.status = Number(body.status);
  if (!partial) {
    data.durationDays = data.durationDays || 0;
    data.totalCount = data.totalCount || 0;
    data.price = data.price || '0.00';
    data.description = data.description || null;
    data.status = data.status || 1;
  }
  validateProductRules(data, partial);
  return data;
}

function normalizeCardType(value) {
  const type = Number(value);
  if (![1, 2, 3].includes(type)) throw badRequest('cardType must be 1, 2, or 3');
  return type;
}

function validateProductRules(data, partial) {
  if (partial && data.cardType === undefined) return;
  if (data.cardType === 3 && !data.totalCount) throw badRequest('totalCount is required for count card');
  if ([1, 2].includes(data.cardType) && !data.durationDays) {
    throw badRequest('durationDays is required for duration card');
  }
}

function productColumn(field) {
  return {
    cardName: 'card_name',
    cardType: 'card_type',
    durationDays: 'duration_days',
    totalCount: 'total_count',
    price: 'price',
    description: 'description',
    status: 'status',
  }[field];
}

async function getProductById(id, connection = dbPool) {
  const [rows] = await connection.execute(
    `SELECT
       id,
       card_name AS cardName,
       card_type AS cardType,
       duration_days AS durationDays,
       total_count AS totalCount,
       price,
       description,
       status,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM member_card_products
     WHERE id = :id AND deleted_at IS NULL
     LIMIT 1`,
    { id }
  );
  if (!rows[0]) throw notFound('Member card product not found');
  return withCardTypeName(rows[0]);
}

async function getMyCards(authUser) {
  const [rows] = await dbPool.execute(
    `SELECT
       umc.id,
       umc.product_id AS productId,
       mcp.card_name AS cardName,
       umc.card_type AS cardType,
       umc.start_time AS startTime,
       umc.expire_time AS expireTime,
       umc.remain_count AS remainCount,
       umc.status,
       umc.created_at AS createdAt
     FROM user_member_cards umc
     INNER JOIN member_card_products mcp ON mcp.id = umc.product_id
     WHERE umc.user_id = :userId
     ORDER BY umc.status ASC, umc.expire_time DESC, umc.id DESC`,
    { userId: authUser.id }
  );
  return { cards: rows.map(withCardTypeName) };
}

async function buyMemberCard(authUser, body) {
  const productId = requireId(body && body.productId, 'productId');
  const connection = await dbPool.getConnection();
  try {
    await connection.beginTransaction();
    const product = await getProductById(productId, connection);
    if (product.status !== 1) throw conflict('Member card product is not available');
    const orderNo = generateNo('M');
    const paymentNo = generateNo('P');
    const [orderResult] = await connection.execute(
      `INSERT INTO orders
         (order_no, user_id, order_type, total_amount, discount_amount, pay_amount, status, pay_status)
       VALUES
         (:orderNo, :userId, 1, :amount, 0.00, :amount, 1, 1)`,
      { orderNo, userId: authUser.id, amount: product.price }
    );
    const orderId = orderResult.insertId;
    await connection.execute(
      `INSERT INTO order_items
         (order_id, item_type, item_id, item_name, quantity, unit_price, total_price)
       VALUES
         (:orderId, 1, :productId, :itemName, 1, :price, :price)`,
      { orderId, productId, itemName: product.cardName, price: product.price }
    );
    await connection.execute(
      `INSERT INTO payments (payment_no, order_id, channel, amount, status)
       VALUES (:paymentNo, :orderId, 1, :amount, 1)`,
      { paymentNo, orderId, amount: product.price }
    );
    await connection.commit();
    return {
      order: { id: orderId, orderNo, amount: product.price },
      payment: { paymentNo, channel: 'wechat_mock' },
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function handlePaymentCallback(body) {
  if (!body || typeof body !== 'object') throw badRequest('Request body is required');
  const paymentNo = body.paymentNo || null;
  const orderNo = body.orderNo || null;
  if (!paymentNo && !orderNo) throw badRequest('paymentNo or orderNo is required');
  const transactionId = body.transactionId || paymentNo || orderNo;
  const connection = await dbPool.getConnection();
  try {
    await connection.beginTransaction();
    const payment = await lockPayment(connection, paymentNo, orderNo);
    if (payment.status === 2) {
      await connection.commit();
      return { paymentNo: payment.payment_no, orderId: payment.order_id, status: 'already_paid' };
    }
    const order = await lockOrder(connection, payment.order_id);
    if (order.order_type !== 1) throw conflict('Order is not a member card order');
    if (order.status === 2 && order.pay_status === 2) {
      await connection.commit();
      return { paymentNo: payment.payment_no, orderId: order.id, status: 'already_paid' };
    }
    await connection.execute(
      `UPDATE payments
       SET transaction_id = :transactionId,
           status = 2,
           callback_payload = :payload,
           paid_at = NOW()
       WHERE id = :paymentId`,
      {
        transactionId,
        payload: JSON.stringify(body),
        paymentId: payment.id,
      }
    );
    await connection.execute(
      'UPDATE orders SET status = 2, pay_status = 2, paid_at = NOW() WHERE id = :orderId',
      { orderId: order.id }
    );
    const card = await activateMemberCard(connection, order);
    await connection.commit();
    return { paymentNo: payment.payment_no, orderId: order.id, status: 'paid', card };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function lockPayment(connection, paymentNo, orderNo) {
  const where = paymentNo ? 'p.payment_no = :paymentNo' : 'o.order_no = :orderNo';
  const [rows] = await connection.execute(
    `SELECT p.*
     FROM payments p
     INNER JOIN orders o ON o.id = p.order_id
     WHERE ${where}
     LIMIT 1
     FOR UPDATE`,
    { paymentNo, orderNo }
  );
  if (!rows[0]) throw notFound('Payment not found');
  return rows[0];
}

async function lockOrder(connection, orderId) {
  const [rows] = await connection.execute(
    'SELECT * FROM orders WHERE id = :orderId LIMIT 1 FOR UPDATE',
    { orderId }
  );
  if (!rows[0]) throw notFound('Order not found');
  return rows[0];
}

async function activateMemberCard(connection, order) {
  const [items] = await connection.execute(
    'SELECT * FROM order_items WHERE order_id = :orderId AND item_type = 1 LIMIT 1',
    { orderId: order.id }
  );
  if (!items[0]) throw notFound('Order item not found');
  const product = await getProductById(items[0].item_id, connection);
  const existing = await lockRenewableCard(connection, order.user_id, product);
  if (existing) {
    return renewCard(connection, order, product, existing);
  }
  return createUserCard(connection, order, product);
}

async function lockRenewableCard(connection, userId, product) {
  const [rows] = await connection.execute(
    `SELECT *
     FROM user_member_cards
     WHERE user_id = :userId
       AND product_id = :productId
       AND status = 1
       AND (expire_time IS NULL OR expire_time > NOW())
     ORDER BY expire_time DESC, id DESC
     LIMIT 1
     FOR UPDATE`,
    { userId, productId: product.id }
  );
  return rows[0] || null;
}

async function createUserCard(connection, order, product) {
  const expireSql = product.cardType === 3 ? 'NULL' : `DATE_ADD(NOW(), INTERVAL ${Number(product.durationDays)} DAY)`;
  const remainCount = product.cardType === 3 ? Number(product.totalCount) : 0;
  const [result] = await connection.execute(
    `INSERT INTO user_member_cards
       (user_id, product_id, card_type, start_time, expire_time, remain_count, status)
     VALUES
       (:userId, :productId, :cardType, NOW(), ${expireSql}, :remainCount, 1)`,
    {
      userId: order.user_id,
      productId: product.id,
      cardType: product.cardType,
      remainCount,
    }
  );
  await connection.execute(
    `INSERT INTO member_card_transactions
       (user_id, member_card_id, order_id, transaction_type, change_count, before_count, after_count, remark)
     VALUES
       (:userId, :cardId, :orderId, 1, :changeCount, 0, :afterCount, :remark)`,
    {
      userId: order.user_id,
      cardId: result.insertId,
      orderId: order.id,
      changeCount: remainCount,
      afterCount: remainCount,
      remark: '会员卡购买开卡',
    }
  );
  return getUserCardById(connection, result.insertId);
}

async function renewCard(connection, order, product, existing) {
  if (product.cardType === 3) {
    const afterCount = Number(existing.remain_count) + Number(product.totalCount);
    await connection.execute(
      'UPDATE user_member_cards SET remain_count = :afterCount, status = 1 WHERE id = :cardId',
      { afterCount, cardId: existing.id }
    );
    await insertCardTransaction(connection, order, existing.id, 2, product.totalCount, existing.remain_count, afterCount, '次卡续费加次');
  } else {
    await connection.execute(
      `UPDATE user_member_cards
       SET expire_time = DATE_ADD(expire_time, INTERVAL ${Number(product.durationDays)} DAY)
       WHERE id = :cardId`,
      { cardId: existing.id }
    );
    await insertCardTransaction(connection, order, existing.id, 2, 0, existing.remain_count, existing.remain_count, '期限卡续费');
  }
  return getUserCardById(connection, existing.id);
}

async function insertCardTransaction(connection, order, cardId, type, changeCount, beforeCount, afterCount, remark) {
  await connection.execute(
    `INSERT INTO member_card_transactions
       (user_id, member_card_id, order_id, transaction_type, change_count, before_count, after_count, remark)
     VALUES
       (:userId, :cardId, :orderId, :type, :changeCount, :beforeCount, :afterCount, :remark)`,
    { userId: order.user_id, cardId, orderId: order.id, type, changeCount, beforeCount, afterCount, remark }
  );
}

async function getUserCardById(connection, cardId) {
  const [rows] = await connection.execute(
    `SELECT
       umc.id,
       umc.product_id AS productId,
       mcp.card_name AS cardName,
       umc.card_type AS cardType,
       umc.start_time AS startTime,
       umc.expire_time AS expireTime,
       umc.remain_count AS remainCount,
       umc.status
     FROM user_member_cards umc
     INNER JOIN member_card_products mcp ON mcp.id = umc.product_id
     WHERE umc.id = :cardId
     LIMIT 1`,
    { cardId }
  );
  return rows[0] ? withCardTypeName(rows[0]) : null;
}

async function sendExpiryReminders(body) {
  const days = Math.max(toInt(body && body.days, 7), 1);
  const [cards] = await dbPool.execute(
    `SELECT
       umc.id,
       umc.user_id AS userId,
       mcp.card_name AS cardName,
       umc.expire_time AS expireTime
     FROM user_member_cards umc
     INNER JOIN member_card_products mcp ON mcp.id = umc.product_id
     WHERE umc.status = 1
       AND umc.expire_time IS NOT NULL
       AND umc.expire_time BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL ${days} DAY)
       AND NOT EXISTS (
         SELECT 1 FROM notifications n
         WHERE n.user_id = umc.user_id
           AND n.biz_type = 'member_card_expire'
           AND n.biz_id = umc.id
           AND n.status = 1
       )`
  );
  for (const card of cards) {
    await dbPool.execute(
      `INSERT INTO notifications (user_id, type, title, content, biz_type, biz_id)
       VALUES (:userId, 3, :title, :content, 'member_card_expire', :cardId)`,
      {
        userId: card.userId,
        title: '会员即将到期',
        content: `${card.cardName} 即将到期，请及时续费。`,
        cardId: card.id,
      }
    );
  }
  return { remindedCount: cards.length };
}

function generateNo(prefix) {
  const time = new Date().toISOString().replace(/[-:.TZ]/g, '');
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}${time}${random}`;
}

module.exports = {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getMyCards,
  buyMemberCard,
  handlePaymentCallback,
  sendExpiryReminders,
};
