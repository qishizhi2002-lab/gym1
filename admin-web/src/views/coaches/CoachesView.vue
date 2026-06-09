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
          <el-form-item :label="copy.keyword">
            <el-input
              v-model.trim="filters.keyword"
              clearable
              :placeholder="copy.keywordPlaceholder"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item :label="copy.status">
            <el-select v-model="filters.status" clearable :placeholder="copy.all" style="width: 140px">
              <el-option
                v-for="item in COACH_STATUS_OPTIONS"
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
        <el-table-column :label="copy.avatar" width="86">
          <template #default="{ row }">
            <el-avatar v-if="row.avatar" :src="row.avatar" />
            <el-avatar v-else>{{ getInitial(row.name) }}</el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="name" :label="copy.name" min-width="120" />
        <el-table-column :label="copy.specialty" min-width="160">
          <template #default="{ row }">{{ formatEmpty(row.specialty) }}</template>
        </el-table-column>
        <el-table-column :label="copy.level" min-width="120">
          <template #default="{ row }">{{ formatEmpty(row.level) }}</template>
        </el-table-column>
        <el-table-column prop="score" :label="copy.score" width="90" />
        <el-table-column :label="copy.status" width="100">
          <template #default="{ row }">
            <el-tag :type="optionTagType(COACH_STATUS_OPTIONS, row.status)">
              {{ optionLabel(COACH_STATUS_OPTIONS, row.status) }}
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

    <el-dialog v-model="dialog.visible" :title="dialogTitle" width="640px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="96px">
        <el-form-item :label="copy.name" prop="name">
          <el-input v-model.trim="form.name" :placeholder="copy.namePlaceholder" />
        </el-form-item>
        <el-form-item :label="copy.avatar">
          <div class="avatar-editor">
            <el-avatar :size="72" :src="avatarPreview || form.avatar">
              {{ getInitial(form.name) }}
            </el-avatar>
            <div class="avatar-controls">
              <el-input v-model.trim="form.avatar" :placeholder="copy.avatarPlaceholder" />
              <div class="avatar-actions">
                <el-button :loading="avatarUploading" @click="triggerAvatarFile">{{ copy.chooseImage }}</el-button>
                <el-button @click="clearAvatar">{{ copy.clearAvatar }}</el-button>
              </div>
              <div class="avatar-tip">{{ copy.avatarTip }}</div>
              <input
                ref="avatarInputRef"
                class="avatar-input"
                type="file"
                accept="image/*"
                @change="handleAvatarFileChange"
              />
            </div>
          </div>
        </el-form-item>
        <el-form-item :label="copy.specialty">
          <el-input v-model.trim="form.specialty" :placeholder="copy.specialtyPlaceholder" />
        </el-form-item>
        <el-form-item :label="copy.level">
          <el-input v-model.trim="form.level" :placeholder="copy.levelPlaceholder" />
        </el-form-item>
        <el-form-item :label="copy.score">
          <el-input-number v-model="form.score" :min="0" :max="5" :step="0.1" :precision="1" />
        </el-form-item>
        <el-form-item :label="copy.status">
          <el-select v-model="form.status" style="width: 180px">
            <el-option
              v-for="item in COACH_STATUS_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="copy.intro">
          <el-input v-model.trim="form.intro" type="textarea" :rows="3" :placeholder="copy.introPlaceholder" />
        </el-form-item>
        <el-form-item :label="copy.experience">
          <el-input
            v-model.trim="form.experience"
            type="textarea"
            :rows="3"
            :placeholder="copy.experiencePlaceholder"
          />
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
import { createCoach, deleteCoach, listCoaches, updateCoach } from '../../api/admin';
import { uploadImage } from '../../api/upload';
import { COACH_STATUS_OPTIONS, DEFAULT_PAGE, DEFAULT_PAGE_SIZE, optionLabel, optionTagType } from '../../constants/options';
import { formatDateTime, formatEmpty } from '../../utils/format';
import { confirmDelete, showError, showSuccess } from '../../utils/feedback';

const copy = {
  title: '\u6559\u7ec3\u7ba1\u7406',
  subtitle: '\u7ba1\u7406\u6559\u7ec3\u8d44\u6599\u3001\u64c5\u957f\u9886\u57df\u548c\u5728\u804c\u72b6\u6001\u3002',
  create: '\u65b0\u589e\u6559\u7ec3',
  editTitle: '\u7f16\u8f91\u6559\u7ec3',
  createTitle: '\u65b0\u589e\u6559\u7ec3',
  keyword: '\u5173\u952e\u8bcd',
  keywordPlaceholder: '\u59d3\u540d\u6216\u64c5\u957f',
  all: '\u5168\u90e8',
  search: '\u641c\u7d22',
  reset: '\u91cd\u7f6e',
  avatar: '\u5934\u50cf',
  name: '\u59d3\u540d',
  namePlaceholder: '\u8bf7\u8f93\u5165\u6559\u7ec3\u59d3\u540d',
  avatarPlaceholder: '\u8bf7\u8f93\u5165\u5934\u50cf URL',
  chooseImage: '\u4e0a\u4f20\u56fe\u7247',
  clearAvatar: '\u6e05\u7a7a',
  avatarTip: '\u652f\u6301 jpg\u3001png\u3001webp\u3001gif\uff0c\u6700\u5927 5MB\uff1b\u4e0a\u4f20\u6210\u529f\u540e\u4f1a\u81ea\u52a8\u5199\u5165\u5934\u50cf URL\u3002',
  uploadSuccess: '\u5934\u50cf\u4e0a\u4f20\u6210\u529f',
  uploadFileInvalid: '\u8bf7\u9009\u62e9\u56fe\u7247\u6587\u4ef6',
  specialty: '\u64c5\u957f',
  specialtyPlaceholder: '\u4f8b\u5982\uff1a\u666e\u62c9\u63d0\u3001\u529b\u91cf\u8bad\u7ec3',
  level: '\u7ea7\u522b',
  levelPlaceholder: '\u4f8b\u5982\uff1a\u9ad8\u7ea7\u6559\u7ec3',
  score: '\u8bc4\u5206',
  status: '\u72b6\u6001',
  intro: '\u7b80\u4ecb',
  introPlaceholder: '\u8bf7\u8f93\u5165\u6559\u7ec3\u7b80\u4ecb',
  experience: '\u7ecf\u9a8c',
  experiencePlaceholder: '\u8bf7\u8f93\u5165\u4ece\u4e1a\u7ecf\u9a8c',
  createdAt: '\u521b\u5efa\u65f6\u95f4',
  actions: '\u64cd\u4f5c',
  edit: '\u7f16\u8f91',
  delete: '\u5220\u9664',
  cancel: '\u53d6\u6d88',
  save: '\u4fdd\u5b58',
  createSuccess: '\u6559\u7ec3\u5df2\u65b0\u589e',
  updateSuccess: '\u6559\u7ec3\u5df2\u66f4\u65b0',
  deleteSuccess: '\u6559\u7ec3\u5df2\u5220\u9664',
  deleteConfirm: '\u786e\u5b9a\u8981\u5220\u9664\u8be5\u6559\u7ec3\u5417\uff1f\u5220\u9664\u540e\u5c06\u4e0d\u518d\u5c0f\u7a0b\u5e8f\u5c55\u793a\u3002'
};

const loading = ref(false);
const rows = ref([]);
const formRef = ref();
const avatarInputRef = ref();
const avatarPreview = ref('');
const avatarUploading = ref(false);

const filters = reactive({
  keyword: '',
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

const rules = {
  name: [{ required: true, message: copy.namePlaceholder, trigger: 'blur' }]
};

const dialogTitle = computed(() => (dialog.mode === 'create' ? copy.createTitle : copy.editTitle));

function getDefaultForm() {
  return {
    name: '',
    avatar: '',
    intro: '',
    specialty: '',
    experience: '',
    level: '',
    score: 5,
    status: 1
  };
}

function assignForm(data) {
  Object.assign(form, getDefaultForm(), data || {});
  avatarPreview.value = '';
}

function getInitial(name) {
  return (name || '\u6559').slice(0, 1);
}

async function loadRows() {
  loading.value = true;
  try {
    const data = await listCoaches({
      ...filters,
      page: pagination.page,
      pageSize: pagination.pageSize
    });
    rows.value = data.list || [];
    pagination.total = data.total || data.count || data.totalCount || rows.value.length;
  } catch (error) {
    showError(error, '\u6559\u7ec3\u5217\u8868\u52a0\u8f7d\u5931\u8d25');
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  pagination.page = DEFAULT_PAGE;
  loadRows();
}

function handleReset() {
  filters.keyword = '';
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
    name: row.name,
    avatar: row.avatar || '',
    intro: row.intro || '',
    specialty: row.specialty || '',
    experience: row.experience || '',
    level: row.level || '',
    score: Number(row.score || 5),
    status: Number(row.status || 1)
  });
  dialog.visible = true;
}

function triggerAvatarFile() {
  avatarInputRef.value?.click();
}

async function handleAvatarFileChange(event) {
  const [file] = event.target.files || [];

  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showError(new Error(copy.uploadFileInvalid));
    event.target.value = '';
    return;
  }

  avatarUploading.value = true;

  try {
    const data = await uploadImage(file);
    form.avatar = data.url;
    avatarPreview.value = data.url;
    showSuccess(copy.uploadSuccess);
  } catch (error) {
    showError(error, '\u5934\u50cf\u4e0a\u4f20\u5931\u8d25');
  } finally {
    avatarUploading.value = false;
    event.target.value = '';
  }
}

function clearAvatar() {
  form.avatar = '';
  avatarPreview.value = '';
}

function normalizePayload() {
  return {
    name: form.name,
    avatar: form.avatar || null,
    intro: form.intro || null,
    specialty: form.specialty || null,
    experience: form.experience || null,
    level: form.level || null,
    score: Number(form.score || 5),
    status: Number(form.status || 1)
  };
}

async function handleSubmit() {
  await formRef.value?.validate();
  dialog.submitting = true;
  try {
    if (dialog.mode === 'create') {
      await createCoach(normalizePayload());
      showSuccess(copy.createSuccess);
    } else {
      await updateCoach(dialog.currentId, normalizePayload());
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
    await deleteCoach(row.id);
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
.avatar-editor {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  width: 100%;
}

.avatar-controls {
  flex: 1;
  min-width: 0;
}

.avatar-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.avatar-tip {
  margin-top: 8px;
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.5;
}

.avatar-input {
  display: none;
}
</style>
