import request from '../utils/request';

export function getHomeData() {
  return request.get('/home');
}

export async function listStoreOptions() {
  const data = await getHomeData();
  return data.stores || [];
}
