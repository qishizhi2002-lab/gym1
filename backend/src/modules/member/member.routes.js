const memberController = require('./member.controller');

const memberRoutes = [
  { method: 'GET', path: '/api/admin/member-card-products', handler: memberController.listProducts, roles: ['member'] },
  { method: 'POST', path: '/api/admin/member-card-products', handler: memberController.createProduct, roles: ['member'] },
  { method: 'PUT', path: '/api/admin/member-card-products', handler: memberController.updateProduct, roles: ['member'] },
  { method: 'DELETE', path: '/api/admin/member-card-products', handler: memberController.deleteProduct, roles: ['member'] },

  { method: 'GET', path: '/api/member/card', handler: memberController.getMyCards },
  { method: 'POST', path: '/api/member/buy', handler: memberController.buyMemberCard },
  { method: 'POST', path: '/api/payment/callback', handler: memberController.handlePaymentCallback },
  { method: 'POST', path: '/api/admin/member/expiry-reminders', handler: memberController.sendExpiryReminders, roles: ['member'] },
];

module.exports = {
  memberRoutes,
};
