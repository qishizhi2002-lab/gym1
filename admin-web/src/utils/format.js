export function formatEmpty(value, fallback = '-') {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  return value;
}

function pad(value) {
  return String(value).padStart(2, '0');
}

export function formatDateTime(value, fallback = '-') {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDate(value, fallback = '-') {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatMoney(value, fallback = '-') {
  if (value === undefined || value === null || value === '') return fallback;
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return number.toFixed(2);
}

export function cleanQuery(query) {
  return Object.fromEntries(
    Object.entries(query || {}).filter(([, value]) => {
      return value !== '' && value !== null && value !== undefined;
    })
  );
}
