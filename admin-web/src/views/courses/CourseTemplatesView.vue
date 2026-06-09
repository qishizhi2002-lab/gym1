<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ copy.title }}</h1>
        <p class="page-subtitle">{{ copy.subtitle }}</p>
      </div>
      <div class="page-actions">
        <el-button type="primary" @click="openCreate">{{ copy.create }}</el-button>
      </div>
    </div>

    <el-card class="table-card" shadow="never">
      <div class="table-toolbar">
        <el-form class="filter-form" :model="filters" inline>
          <el-form-item :label="copy.courseType">
            <el-select v-model="filters.courseType" clearable :placeholder="copy.all" style="width: 160px">
              <el-option
                v-for="item in COURSE_TYPE_OPTIONS"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item :label="copy.status">
            <el-select v-model="filters.status" clearable :placeholder="copy.all" style="width: 140px">
              <el-option
                v-for="item in ENABLE_STATUS_OPTIONS"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">{{ copy.search }}</el-button>
            <el-button @click="handleReset">{{ copy.reset }}</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table v-loading="loading" :data="rows" row-key="id" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column :label="copy.cover" width="112">
          <template #default="{ row }">
            <el-image
              v-if="row.coverUrl"
              class="cover-thumb"
              :src="row.coverUrl"
              fit="cover"
              :preview-src-list="[row.coverUrl]"
              preview-teleported
            />
            <div v-else class="cover-empty">{{ copy.noCover }}</div>
          </template>
        </el-table-column>
        <el-table-column :label="copy.courseTitle" min-width="160">
          <template #default="{ row }">{{ formatEmpty(row.title) }}</template>
        </el-table-column>
        <el-table-column :label="copy.courseType" width="120">
          <template #default="{ row }">{{ optionLabel(COURSE_TYPE_OPTIONS, row.courseType) }}</template>
        </el-table-column>
        <el-table-column :label="copy.difficulty" width="110">
          <template #default="{ row }">{{ difficultyLabel(row.difficulty) }}</template>
        </el-table-column>
        <el-table-column :label="copy.durationMinutes" width="110">
          <template #default="{ row }">{{ row.durationMinutes }} min</template>
        </el-table-column>
        <el-table-column :label="copy.categoryId" width="110">
          <template #default="{ row }">{{ formatEmpty(row.categoryId) }}</template>
        </el-table-column>
        <el-table-column :label="copy.status" width="100">
          <template #default="{ row }">
            <el-tag :type="optionTagType(ENABLE_STATUS_OPTIONS, row.status)">
              {{ optionLabel(ENABLE_STATUS_OPTIONS, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="copy.createdAt" min-width="160">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column :label="copy.actions" width="170" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openEdit(row)">{{ copy.edit }}</el-button>
            <el-button type="danger" link @click="handleDelete(row)">{{ copy.delete }}</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          @current-change="loadRows"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialog.visible" :title="dialogTitle" width="720px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="108px">
        <el-form-item :label="copy.courseTitle" prop="title">
          <el-input v-model.trim="form.title" :placeholder="copy.titlePlaceholder" />
        </el-form-item>
        <el-form-item :label="copy.cover">
          <div class="cover-editor">
            <el-image v-if="coverPreview || form.coverUrl" class="cover-preview" :src="coverPreview || form.coverUrl" fit="cover" />
            <div v-else class="cover-preview cover-placeholder">{{ copy.noCover }}</div>
            <div class="cover-controls">
              <el-input v-model.trim="form.coverUrl" :placeholder="copy.coverPlaceholder" />
              <div class="cover-actions">
                <el-button :loading="coverUploading" @click="triggerCoverFile">{{ copy.uploadCover }}</el-button>
                <el-button @click="clearCover">{{ copy.clearCover }}</el-button>
              </div>
              <div class="cover-tip">{{ copy.coverTip }}</div>
              <input
                ref="coverInputRef"
                class="cover-input"
                type="file"
                accept="image/*"
                @change="handleCoverFileChange"
              />
            </div>
          </div>
        </el-form-item>
        <el-form-item :label="copy.courseType" prop="courseType">
          <el-select v-model="form.courseType" style="width: 220px" :placeholder="copy.courseTypePlaceholder">
            <el-option
              v-for="item in COURSE_TYPE_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="copy.difficulty" prop="difficulty">
          <el-select v-model="form.difficulty" style="width: 220px">
            <el-option v-for="item in difficultyOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="copy.durationMinutes" prop="durationMinutes">
          <el-input-number v-model="form.durationMinutes" :min="5" :max="600" :step="5" />
        </el-form-item>
        <el-form-item :label="copy.categoryId">
          <el-input-number v-model="form.categoryId" :min="0" :step="1" />
          <span class="form-tip">{{ copy.categoryTip }}</span>
        </el-form-item>
        <el-form-item :label="copy.status" prop="status">
          <el-select v-model="form.status" style="width: 180px">
            <el-option
              v-for="item in ENABLE_STATUS_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="copy.description">
          <el-input v-model.trim="form.description" type="textarea" :rows="4" :placeholder="copy.descriptionPlaceholder" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">{{ copy.cancel }}</el-button>
          <el-button type="primary" :loading="dialog.submitting" @click="handleSubmit">{{ copy.save }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { createCourseTemplate, deleteCourseTemplate, listCourseTemplates, updateCourseTemplate } from '../../api/course';
import { uploadImage } from '../../api/upload';
import {
  COURSE_TYPE_OPTIONS,
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  ENABLE_STATUS_OPTIONS,
  optionLabel,
  optionTagType
} from '../../constants/options';
import { formatDateTime, formatEmpty } from '../../utils/format';
import { confirmDelete, showError, showSuccess } from '../../utils/feedback';

const copy = {
  title: '\u8bfe\u7a0b\u6a21\u677f',
  subtitle: '\u7ba1\u7406\u8bfe\u7a0b\u540d\u79f0\u3001\u5206\u7c7b\u3001\u96be\u5ea6\u3001\u65f6\u957f\u548c\u4e0a\u4e0b\u67b6\u72b6\u6001\u3002',
  create: '\u65b0\u589e\u8bfe\u7a0b',
  createTitle: '\u65b0\u589e\u8bfe\u7a0b\u6a21\u677f',
  editTitle: '\u7f16\u8f91\u8bfe\u7a0b\u6a21\u677f',
  all: '\u5168\u90e8',
  search: '\u641c\u7d22',
  reset: '\u91cd\u7f6e',
  cover: '\u5c01\u9762',
  noCover: '\u65e0\u56fe',
  uploadCover: '\u4e0a\u4f20\u5c01\u9762',
  clearCover: '\u6e05\u7a7a',
  coverPlaceholder: '\u8bf7\u8f93\u5165\u5c01\u9762 URL',
  coverTip: '\u652f\u6301 jpg\u3001png\u3001webp\u3001gif\uff0c\u6700\u5927 5MB\uff1b\u4e0a\u4f20\u6210\u529f\u540e\u4f1a\u81ea\u52a8\u5199\u5165\u5c01\u9762 URL\u3002',
  uploadSuccess: '\u5c01\u9762\u4e0a\u4f20\u6210\u529f',
  uploadFileInvalid: '\u8bf7\u9009\u62e9\u56fe\u7247\u6587\u4ef6',
  courseTitle: '\u8bfe\u7a0b\u540d\u79f0',
  titlePlaceholder: '\u8bf7\u8f93\u5165\u8bfe\u7a0b\u540d\u79f0',
  courseType: '\u8bfe\u7a0b\u7c7b\u578b',
  courseTypePlaceholder: '\u8bf7\u9009\u62e9\u8bfe\u7a0b\u7c7b\u578b',
  difficulty: '\u96be\u5ea6',
  durationMinutes: '\u65f6\u957f',
  categoryId: '\u5206\u7c7bID',
  categoryTip: '\u53ef\u9009\uff0c0 \u8868\u793a\u4e0d\u7ed1\u5b9a\u5206\u7c7b',
  status: '\u72b6\u6001',
  description: '\u8bfe\u7a0b\u4ecb\u7ecd',
  descriptionPlaceholder: '\u8bf7\u8f93\u5165\u8bfe\u7a0b\u4ecb\u7ecd',
  createdAt: '\u521b\u5efa\u65f6\u95f4',
  actions: '\u64cd\u4f5c',
  edit: '\u7f16\u8f91',
  delete: '\u5220\u9664',
  cancel: '\u53d6\u6d88',
  save: '\u4fdd\u5b58',
  createSuccess: '\u8bfe\u7a0b\u6a21\u677f\u5df2\u65b0\u589e',
  updateSuccess: '\u8bfe\u7a0b\u6a21\u677f\u5df2\u66f4\u65b0',
  deleteSuccess: '\u8bfe\u7a0b\u6a21\u677f\u5df2\u5220\u9664',
  deleteConfirm: '\u786e\u5b9a\u8981\u5220\u9664\u8be5\u8bfe\u7a0b\u6a21\u677f\u5417\uff1f\u5220\u9664\u540e\u5c0f\u7a0b\u5e8f\u5c06\u4e0d\u518d\u5c55\u793a\u8be5\u8bfe\u7a0b\u3002'
};

const difficultyOptions = [
  { label: '\u5165\u95e8', value: 1 },
  { label: '\u8fdb\u9636', value: 2 },
  { label: '\u9ad8\u9636', value: 3 }
];

const loading = ref(false);
const rows = ref([]);
const formRef = ref();
const coverInputRef = ref();
const coverPreview = ref('');
const coverUploading = ref(false);

const filters = reactive({
  courseType: '',
  status: ''
});

const pagination = reactive({
  page: DEFAULT_PAGE,
  pageSize: DEFAULT_PAGE_SIZE,
  total: 0
});

const dialog = reactive({
  visible: false,
  mode: 'create',
  currentId: null,
  submitting: false
});

const form = reactive(getDefaultForm());

const dialogTitle = computed(() => (dialog.mode === 'create' ? copy.createTitle : copy.editTitle));

const rules = {
  title: [{ required: true, message: copy.titlePlaceholder, trigger: 'blur' }],
  courseType: [{ required: true, message: copy.courseTypePlaceholder, trigger: 'change' }],
  difficulty: [{ required: true, message: copy.difficulty, trigger: 'change' }],
  durationMinutes: [{ required: true, message: copy.durationMinutes, trigger: 'change' }],
  status: [{ required: true, message: copy.status, trigger: 'change' }]
};

function getDefaultForm() {
  return {
    categoryId: 0,
    title: '',
    coverUrl: '',
    description: '',
    courseType: 1,
    difficulty: 1,
    durationMinutes: 60,
    status: 1
  };
}

function assignForm(data) {
  Object.assign(form, getDefaultForm(), data || {});
  coverPreview.value = '';
}

function difficultyLabel(value) {
  return difficultyOptions.find((item) => Number(item.value) === Number(value))?.label || '-';
}

async function loadRows() {
  loading.value = true;
  try {
    const data = await listCourseTemplates({
      ...filters,
      page: pagination.page,
      pageSize: pagination.pageSize
    });
    rows.value = data.list || [];
    pagination.total = data.total || data.count || data.totalCount || rows.value.length;
  } catch (error) {
    showError(error, '\u8bfe\u7a0b\u6a21\u677f\u5217\u8868\u52a0\u8f7d\u5931\u8d25');
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  pagination.page = DEFAULT_PAGE;
  loadRows();
}

function handleReset() {
  filters.courseType = '';
  filters.status = '';
  handleSearch();
}

function handleSizeChange() {
  pagination.page = DEFAULT_PAGE;
  loadRows();
}

function openCreate() {
  dialog.mode = 'create';
  dialog.currentId = null;
  assignForm();
  dialog.visible = true;
}

function openEdit(row) {
  dialog.mode = 'edit';
  dialog.currentId = row.id;
  assignForm({
    categoryId: Number(row.categoryId || 0),
    title: row.title || '',
    coverUrl: row.coverUrl || '',
    description: row.description || '',
    courseType: Number(row.courseType || 1),
    difficulty: Number(row.difficulty || 1),
    durationMinutes: Number(row.durationMinutes || 60),
    status: Number(row.status || 1)
  });
  dialog.visible = true;
}

function triggerCoverFile() {
  coverInputRef.value?.click();
}

async function handleCoverFileChange(event) {
  const [file] = event.target.files || [];

  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showError(new Error(copy.uploadFileInvalid));
    event.target.value = '';
    return;
  }

  coverUploading.value = true;
  try {
    const data = await uploadImage(file);
    form.coverUrl = data.url;
    coverPreview.value = data.url;
    showSuccess(copy.uploadSuccess);
  } catch (error) {
    showError(error, '\u5c01\u9762\u4e0a\u4f20\u5931\u8d25');
  } finally {
    coverUploading.value = false;
    event.target.value = '';
  }
}

function clearCover() {
  form.coverUrl = '';
  coverPreview.value = '';
}

function normalizePayload() {
  return {
    categoryId: Number(form.categoryId || 0) || null,
    title: form.title,
    coverUrl: form.coverUrl || null,
    description: form.description || null,
    courseType: Number(form.courseType || 1),
    difficulty: Number(form.difficulty || 1),
    durationMinutes: Number(form.durationMinutes || 60),
    status: Number(form.status || 1)
  };
}

async function handleSubmit() {
  await formRef.value?.validate();
  dialog.submitting = true;
  try {
    if (dialog.mode === 'create') {
      await createCourseTemplate(normalizePayload());
      showSuccess(copy.createSuccess);
    } else {
      await updateCourseTemplate(dialog.currentId, normalizePayload());
      showSuccess(copy.updateSuccess);
    }
    dialog.visible = false;
    loadRows();
  } catch (error) {
    showError(error);
  } finally {
    dialog.submitting = false;
  }
}

async function handleDelete(row) {
  try {
    await confirmDelete(copy.deleteConfirm);
    await deleteCourseTemplate(row.id);
    showSuccess(copy.deleteSuccess);
    loadRows();
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      showError(error);
    }
  }
}

onMounted(loadRows);
</script>

<style scoped>
.cover-thumb {
  width: 72px;
  height: 48px;
  border-radius: 6px;
  background: #f1f5f9;
}

.cover-empty,
.cover-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 48px;
  border: 1px dashed #cbd5e1;
  border-radius: 6px;
  color: #94a3b8;
  font-size: 12px;
}

.cover-editor {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  width: 100%;
}

.cover-preview {
  flex: 0 0 auto;
  width: 144px;
  height: 96px;
  border-radius: 8px;
  background: #f1f5f9;
}

.cover-controls {
  flex: 1;
  min-width: 0;
}

.cover-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.cover-tip,
.form-tip {
  margin-left: 10px;
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.5;
}

.cover-tip {
  margin-top: 8px;
  margin-left: 0;
}

.cover-input {
  display: none;
}
</style>
