const { verifyUserToken } = require('../../common/auth');
const memberService = require('./member.service');

async function listProducts(request) {
  return memberService.listProducts(request.query);
}

async function createProduct(request) {
  return memberService.createProduct(request.body);
}

async function updateProduct(request) {
  return memberService.updateProduct(request.query, request.body);
}

async function deleteProduct(request) {
  return memberService.deleteProduct(request.query);
}

async function getMyCards(request) {
  return memberService.getMyCards(verifyUserToken(request));
}

async function buyMemberCard(request) {
  return memberService.buyMemberCard(verifyUserToken(request), request.body);
}

async function handlePaymentCallback(request) {
  return memberService.handlePaymentCallback(request.body);
}

async function sendExpiryReminders(request) {
  return memberService.sendExpiryReminders(request.body);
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
