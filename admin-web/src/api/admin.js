import request from '../utils/request';
import { cleanQuery } from '../utils/format';

export function listMembers(params) {
  return request.get('/admin/users', { params: cleanQuery(params) });
}

export function updateMember(id, data) {
  return request.put('/admin/users', data, { params: { id } });
}

export function getMemberConsumption(id) {
  return request.get('/admin/users/consumption', { params: { id } });
}

export function listOrders(params) {
  return request.get('/admin/orders', { params: cleanQuery(params) });
}

export function listCourseBookings(sessionId) {
  return request.get('/admin/course-bookings', { params: { sessionId } });
}

export function setMemberTags(data) {
  return request.post('/admin/users/tags', data);
}

export function listUserTags(params) {
  return request.get('/admin/user-tags', { params: cleanQuery(params) });
}

export function createUserTag(data) {
  return request.post('/admin/user-tags', data);
}

export function updateUserTag(id, data) {
  return request.put('/admin/user-tags', data, { params: { id } });
}

export function deleteUserTag(id) {
  return request.delete('/admin/user-tags', { params: { id } });
}

export function listCoaches(params) {
  return request.get('/admin/coaches', { params: cleanQuery(params) });
}

export function createCoach(data) {
  return request.post('/admin/coaches', data);
}

export function updateCoach(id, data) {
  return request.put('/admin/coaches', data, { params: { id } });
}

export function deleteCoach(id) {
  return request.delete('/admin/coaches', { params: { id } });
}
