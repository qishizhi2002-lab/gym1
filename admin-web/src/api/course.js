import request from '../utils/request';
import { cleanQuery } from '../utils/format';

export function listCourseTemplates(params) {
  return request.get('/admin/course-templates', { params: cleanQuery(params) });
}

export function createCourseTemplate(data) {
  return request.post('/admin/course-templates', data);
}

export function updateCourseTemplate(id, data) {
  return request.put('/admin/course-templates', data, { params: { id } });
}

export function deleteCourseTemplate(id) {
  return request.delete('/admin/course-templates', { params: { id } });
}

export function listCourseSessions(params) {
  return request.get('/admin/course-sessions', { params: cleanQuery(params) });
}

export function createCourseSession(data) {
  return request.post('/admin/course-sessions', data);
}

export function updateCourseSession(id, data) {
  return request.put('/admin/course-sessions', data, { params: { id } });
}

export function deleteCourseSession(id) {
  return request.delete('/admin/course-sessions', { params: { id } });
}

export function getCourseSessionStats(params) {
  return request.get('/admin/course-sessions/stats', { params: cleanQuery(params) });
}

export function checkInCourseBooking(data) {
  return request.post('/admin/course/checkin', data);
}
