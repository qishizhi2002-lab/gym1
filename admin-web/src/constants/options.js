export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;

export const COURSE_TYPE_OPTIONS = [
  { label: '\u56e2\u8bfe', value: 1 },
  { label: 'HIIT', value: 2 },
  { label: '\u52a8\u611f\u5355\u8f66', value: 3 },
  { label: '\u79c1\u6559\u8bfe', value: 4 },
  { label: '\u745c\u4f3d\u8bfe', value: 5 }
];

export const ENABLE_STATUS_OPTIONS = [
  { label: '\u542f\u7528', value: 1, tagType: 'success' },
  { label: '\u7981\u7528', value: 2, tagType: 'info' }
];

export const COACH_STATUS_OPTIONS = [
  { label: '\u5728\u804c', value: 1, tagType: 'success' },
  { label: '\u505c\u7528', value: 2, tagType: 'warning' },
  { label: '\u79bb\u804c', value: 3, tagType: 'info' }
];

export const COURSE_SESSION_STATUS_OPTIONS = [
  { label: '\u53ef\u9884\u7ea6', value: 1, tagType: 'success' },
  { label: '\u6ee1\u5458', value: 2, tagType: 'warning' },
  { label: '\u5df2\u5f00\u8bfe', value: 3, tagType: 'primary' },
  { label: '\u5df2\u7ed3\u675f', value: 4, tagType: 'info' },
  { label: '\u5df2\u53d6\u6d88', value: 5, tagType: 'danger' }
];

export const COACH_SCHEDULE_STATUS_OPTIONS = [
  { label: '\u53ef\u9884\u7ea6', value: 1, tagType: 'success' },
  { label: '\u5df2\u6ee1', value: 2, tagType: 'warning' },
  { label: '\u505c\u7528', value: 3, tagType: 'info' }
];

export const MEMBER_STATUS_OPTIONS = [
  { label: '\u6b63\u5e38', value: 1, tagType: 'success' },
  { label: '\u7981\u7528', value: 2, tagType: 'danger' }
];

export const PRIVATE_BOOKING_STATUS_OPTIONS = [
  { label: '\u5df2\u9884\u7ea6', value: 1, tagType: 'success' },
  { label: '\u5df2\u53d6\u6d88', value: 2, tagType: 'info' },
  { label: '\u5df2\u5b8c\u6210', value: 3, tagType: 'primary' },
  { label: '\u723d\u7ea6', value: 4, tagType: 'danger' }
];

export const COURSE_BOOKING_STATUS_OPTIONS = [
  { label: '\u5df2\u9884\u7ea6', value: 1, tagType: 'success' },
  { label: '\u5019\u8865\u4e2d', value: 2, tagType: 'warning' },
  { label: '\u5df2\u53d6\u6d88', value: 3, tagType: 'info' },
  { label: '\u5df2\u7b7e\u5230', value: 4, tagType: 'primary' },
  { label: '\u723d\u7ea6', value: 5, tagType: 'danger' },
  { label: '\u5df2\u5b8c\u6210', value: 6, tagType: 'primary' }
];

export function findOption(options, value) {
  return options.find((item) => Number(item.value) === Number(value));
}

export function optionLabel(options, value, fallback = '-') {
  return findOption(options, value)?.label || fallback;
}

export function optionTagType(options, value, fallback = 'info') {
  return findOption(options, value)?.tagType || fallback;
}
