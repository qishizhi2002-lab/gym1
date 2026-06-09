import request from '../utils/request';
import { cleanQuery } from '../utils/format';

export function listCoachSchedules(params) {
  return request.get('/admin/coach-schedules', { params: cleanQuery(params) });
}

export function createCoachSchedule(data) {
  return request.post('/admin/coach-schedules', data);
}

export function updateCoachSchedule(id, data) {
  return request.put('/admin/coach-schedules', data, { params: { id } });
}

export function deleteCoachSchedule(id) {
  return request.delete('/admin/coach-schedules', { params: { id } });
}

export function listPrivateLessons(params) {
  return request.get('/admin/private-lessons', { params: cleanQuery(params) });
}

export function adminBookPrivateLesson(data) {
  return request.post('/admin/private-lessons/book', data);
}

export function completePrivateLesson(data) {
  return request.post('/admin/private-lessons/complete', data);
}
