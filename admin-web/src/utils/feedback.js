import { ElMessage, ElMessageBox } from 'element-plus';

export function showError(error, fallback = '\u64cd\u4f5c\u5931\u8d25') {
  ElMessage.error(error?.message || fallback);
}

export function showSuccess(message = '\u64cd\u4f5c\u6210\u529f') {
  ElMessage.success(message);
}

export function confirmDelete(message = '\u786e\u5b9a\u8981\u5220\u9664\u8be5\u8bb0\u5f55\u5417\uff1f') {
  return ElMessageBox.confirm(message, '\u64cd\u4f5c\u786e\u8ba4', {
    confirmButtonText: '\u786e\u5b9a',
    cancelButtonText: '\u53d6\u6d88',
    type: 'warning'
  });
}

export function confirmDisable(message = '\u786e\u5b9a\u8981\u505c\u7528\u8be5\u8bb0\u5f55\u5417\uff1f') {
  return ElMessageBox.confirm(message, '\u64cd\u4f5c\u786e\u8ba4', {
    confirmButtonText: '\u786e\u5b9a',
    cancelButtonText: '\u53d6\u6d88',
    type: 'warning'
  });
}
