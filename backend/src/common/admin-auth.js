const jwt = require('jsonwebtoken');
const { dbPool } = require('../config/database');
const { env } = require('../config/env');
const { forbidden, unauthorized } = require('./errors');

const ROLE_POLICY = {
  super_admin: ['*'],
  operator: ['content', 'member', 'dashboard'],
  coach_manager: ['course', 'coach'],
};

function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: String(admin.id),
      username: admin.username,
      roles: admin.roles,
      tokenType: 'admin',
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

function getBearerToken(request) {
  const authorization = request.headers.authorization || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized('Missing admin bearer token');
  return token;
}

async function verifyAdminRequest(request, requiredScopes = ['super_admin']) {
  const token = getBearerToken(request);
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch (error) {
    throw unauthorized('Invalid or expired admin token');
  }
  if (payload.tokenType !== 'admin') throw unauthorized('Invalid admin token');

  const admin = await getActiveAdmin(Number(payload.sub));
  const scopes = expandRoleScopes(admin.roles);
  const required = requiredScopes && requiredScopes.length ? requiredScopes : ['super_admin'];
  const allowed = scopes.has('*') || required.some((scope) => scopes.has(scope) || admin.roles.includes(scope));
  if (!allowed) throw forbidden('Admin permission denied');
  request.admin = admin;
  return admin;
}

async function getActiveAdmin(adminId) {
  const [rows] = await dbPool.execute(
    `SELECT
       au.id,
       au.username,
       au.real_name AS realName,
       au.phone,
       au.status,
       GROUP_CONCAT(r.role_code) AS roleCodes
     FROM admin_users au
     LEFT JOIN admin_user_roles aur ON aur.admin_user_id = au.id
     LEFT JOIN roles r ON r.id = aur.role_id AND r.status = 1
     WHERE au.id = :adminId AND au.deleted_at IS NULL AND au.status = 1
     GROUP BY au.id
     LIMIT 1`,
    { adminId }
  );
  if (!rows[0]) throw unauthorized('Admin not found or disabled');
  return {
    id: rows[0].id,
    username: rows[0].username,
    realName: rows[0].realName,
    phone: rows[0].phone,
    status: rows[0].status,
    roles: rows[0].roleCodes ? rows[0].roleCodes.split(',') : [],
  };
}

function expandRoleScopes(roles) {
  const scopes = new Set();
  for (const role of roles || []) {
    for (const scope of ROLE_POLICY[role] || []) scopes.add(scope);
  }
  return scopes;
}

module.exports = {
  signAdminToken,
  verifyAdminRequest,
};
