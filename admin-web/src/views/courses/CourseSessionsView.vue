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
            <el-select v-model="filters.courseType" clearable :placeholder="copy.all" style="width: 150px">
              <el-option
                v-for="item in COURSE_TYPE_OPTIONS"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item :label="copy.coach">
            <el-select
              v-model="filters.coachId"
              clearable
              filterable
              :loading="optionLoading"
              :placeholder="copy.all"
              style="width: 160px"
            >
              <el-option v-for="item in coachOptions" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item :label="copy.status">
            <el-select v-model="filters.status" clearable :placeholder="copy.all" style="width: 140px">
              <el-option
                v-for="item in COURSE_SESSION_STATUS_OPTIONS"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item :label="copy.startDate">
            <el-date-picker
              v-model="filters.startDate"
              type="date"
              value-format="YYYY-MM-DD"
              :placeholder="copy.startDatePlaceholder"
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item :label="copy.endDate">
            <el-date-picker
              v-model="filters.endDate"
              type="date"
              value-format="YYYY-MM-DD"
              :placeholder="copy.endDatePlaceholder"
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">{{ copy.search }}</el-button>
            <el-button @click="handleReset">{{ copy.reset }}</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table v-loading="loading" :data="rows" row-key="sessionId" border>
        <el-table-column prop="sessionId" label="ID" width="80" />
        <el-table-column :label="copy.courseTitle" min-width="170">
          <template #default="{ row }">
            <div class="course-cell">
              <el-image v-if="row.coverUrl" class="course-cover" :src="row.coverUrl" fit="cover" />
              <div v-else class="course-cover course-cover-empty">{{ copy.noCover }}</div>
              <div class="course-info">
                <div class="course-name">{{ formatEmpty(row.title) }}</div>
                <div class="course-meta">{{ optionLabel(COURSE_TYPE_OPTIONS, row.courseType) }} · {{ row.durationMinutes }} min</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column :label="copy.coach" min-width="120">
          <template #default="{ row }">{{ formatEmpty(row.coachName) }}</template>
        </el-table-column>
        <el-table-column :label="copy.store" min-width="140">
          <template #default="{ row }">{{ formatEmpty(row.storeName) }}</template>
        </el-table-column>
        <el-table-column :label="copy.time" min-width="260">
          <template #default="{ row }">
            {{ formatDateTime(row.startTime) }} - {{ formatDateTime(row.endTime) }}
          </template>
        </el-table-column>
        <el-table-column :label="copy.capacity" width="140">
          <template #default="{ row }">
            {{ Number(row.bookedCount || 0) }} / {{ Number(row.maxPeople || 0) }}
          </template>
        </el-table-column>
        <el-table-column :label="copy.waitingCount" width="90">
          <template #default="{ row }">{{ Number(row.waitingCount || 0) }}</template>
        </el-table-column>
        <el-table-column :label="copy.status" width="110">
          <template #default="{ row }">
            <el-tag :type="optionTagType(COURSE_SESSION_STATUS_OPTIONS, row.status)">
              {{ optionLabel(COURSE_SESSION_STATUS_OPTIONS, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="copy.actions" width="210" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openEdit(row)">{{ copy.edit }}</el-button>
            <el-button type="primary" link @click="openStats(row)">{{ copy.stats }}</el-button>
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
        <el-form-item :label="copy.courseTemplate" prop="templateId">
          <el-select
            v-model="form.templateId"
            filterable
            :loading="optionLoading"
            :placeholder="copy.templatePlaceholder"
            style="width: 100%"
          >
            <el-option v-for="item in templateOptions" :key="item.id" :label="item.title" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item :label="copy.coach" prop="coachId">
          <el-select
            v-model="form.coachId"
            filterable
            :loading="optionLoading"
            :placeholder="copy.coachPlaceholder"
            style="width: 100%"
          >
            <el-option v-for="item in coachOptions" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item :label="copy.store" prop="storeId">
          <el-select
            v-model="form.storeId"
            filterable
            :loading="optionLoading"
            :placeholder="copy.storePlaceholder"
            style="width: 100%"
          >
            <el-option v-for="item in storeOptions" :key="item.id" :label="item.storeName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item :label="copy.startTime" prop="startTime">
          <el-date-picker
            v-model="form.startTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="copy.startTimePlaceholder"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item :label="copy.endTime" prop="endTime">
          <el-date-picker
            v-model="form.endTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            :placeholder="copy.endTimePlaceholder"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item :label="copy.maxPeople" prop="maxPeople">
          <el-input-number v-model="form.maxPeople" :min="1" :max="999" />
        </el-form-item>
        <el-form-item :label="copy.status" prop="status">
          <el-select v-model="form.status" style="width: 200px">
            <el-option
              v-for="item in COURSE_SESSION_STATUS_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialog.visible = false">{{ copy.cancel }}</el-button>
          <el-button type="primary" :loading="dialog.submitting" @click="handleSubmit">{{ copy.save }}</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="statsDialog.visible" :title="statsTitle" width="640px" destroy-on-close>
      <el-descriptions v-loading="statsDialog.loading" :column="2" border>
        <el-descriptions-item :label="copy.bookedTotal">{{ stats.bookedTotal || 0 }}</el-descriptions-item>
        <el-descriptions-item :label="copy.waitingTotal">{{ stats.waitingTotal || 0 }}</el-descriptions-item>
        <el-descriptions-item :label="copy.checkedInTotal">{{ stats.checkedInTotal || 0 }}</el-descriptions-item>
        <el-descriptions-item :label="copy.absentTotal">{{ stats.absentTotal || 0 }}</el-descriptions-item>
        <el-descriptions-item :label="copy.cancelledTotal">{{ stats.cancelledTotal || 0 }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { listCoaches } from '../../api/admin';
import {
  createCourseSession,
  deleteCourseSession,
  getCourseSessionStats,
  listCourseSessions,
  listCourseTemplates,
  updateCourseSession
} from '../../api/course';
import { listStoreOptions } from '../../api/home';
import {
  COURSE_SESSION_STATUS_OPTIONS,
  COURSE_TYPE_OPTIONS,
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  optionLabel,
  optionTagType
} from '../../constants/options';
import { formatDateTime, formatEmpty } from '../../utils/format';
import { confirmDelete, showError, showSuccess } from '../../utils/feedback';

const copy = {
  title: '\u8bfe\u7a0b\u573a\u6b21',
  subtitle: '\u7ba1\u7406\u56e2\u8bfe\u573a\u6b21\u3001\u6559\u7ec3\u3001\u95e8\u5e97\u3001\u65f6\u95f4\u548c\u4eba\u6570\u4e0a\u9650\u3002',
  create: '\u65b0\u589e\u573a\u6b21',
  createTitle: '\u65b0\u589e\u8bfe\u7a0b\u573a\u6b21',
  editTitle: '\u7f16\u8f91\u8bfe\u7a0b\u573a\u6b21',
  all: '\u5168\u90e8',
  search: '\u641c\u7d22',
  reset: '\u91cd\u7f6e',
  courseType: '\u8bfe\u7a0b\u7c7b\u578b',
  coach: '\u6559\u7ec3',
  coachPlaceholder: '\u8bf7\u9009\u62e9\u6559\u7ec3',
  store: '\u95e8\u5e97',
  storePlaceholder: '\u8bf7\u9009\u62e9\u95e8\u5e97',
  status: '\u72b6\u6001',
  startDate: '\u5f00\u59cb\u65e5',
  endDate: '\u7ed3\u675f\u65e5',
  startDatePlaceholder: '\u5f00\u59cb\u65e5',
  endDatePlaceholder: '\u7ed3\u675f\u65e5',
  noCover: '\u65e0\u56fe',
  courseTitle: '\u8bfe\u7a0b',
  time: '\u4e0a\u8bfe\u65f6\u95f4',
  capacity: '\u5df2\u7ea6/\u4e0a\u9650',
  waitingCount: '\u5019\u8865',
  actions: '\u64cd\u4f5c',
  edit: '\u7f16\u8f91',
  stats: '\u7edf\u8ba1',
  delete: '\u5220\u9664',
  courseTemplate: '\u8bfe\u7a0b\u6a21\u677f',
  templatePlaceholder: '\u8bf7\u9009\u62e9\u8bfe\u7a0b\u6a21\u677f',
  startTime: '\u5f00\u59cb\u65f6\u95f4',
  startTimePlaceholder: '\u8bf7\u9009\u62e9\u5f00\u59cb\u65f6\u95f4',
  endTime: '\u7ed3\u675f\u65f6\u95f4',
  endTimePlaceholder: '\u8bf7\u9009\u62e9\u7ed3\u675f\u65f6\u95f4',
  maxPeople: '\u4eba\u6570\u4e0a\u9650',
  cancel: '\u53d6\u6d88',
  save: '\u4fdd\u5b58',
  createSuccess: '\u8bfe\u7a0b\u573a\u6b21\u5df2\u65b0\u589e',
  updateSuccess: '\u8bfe\u7a0b\u573a\u6b21\u5df2\u66f4\u65b0',
  deleteSuccess: '\u8bfe\u7a0b\u573a\u6b21\u5df2\u5220\u9664',
  deleteConfirm: '\u786e\u5b9a\u8981\u5220\u9664\u8be5\u8bfe\u7a0b\u573a\u6b21\u5417\uff1f\u5220\u9664\u540e\u5c0f\u7a0b\u5e8f\u5c06\u4e0d\u518d\u5c55\u793a\u8be5\u573a\u6b21\u3002',
  endBeforeStart: '\u7ed3\u675f\u65f6\u95f4\u5fc5\u987b\u665a\u4e8e\u5f00\u59cb\u65f6\u95f4',
  statsTitle: '\u573a\u6b21\u7edf\u8ba1',
  bookedTotal: '\u9884\u7ea6\u4eba\u6570',
  waitingTotal: '\u5019\u8865\u4eba\u6570',
  checkedInTotal: '\u7b7e\u5230\u4eba\u6570',
  absentTotal: '\u723d\u7ea6\u4eba\u6570',
  cancelledTotal: '\u53d6\u6d88\u4eba\u6570'
};

const loading = ref(false);
const optionLoading = ref(false);
const rows = ref([]);
const templateOptions = ref([]);
const coachOptions = ref([]);
const storeOptions = ref([]);
const formRef = ref();

const filters = reactive({
  courseType: '',
  coachId: '',
  status: '',
  startDate: '',
  endDate: ''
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

const statsDialog = reactive({
  visible: false,
  loading: false,
  title: ''
});

const stats = reactive({
  bookedTotal: 0,
  waitingTotal: 0,
  checkedInTotal: 0,
  absentTotal: 0,
  cancelledTotal: 0
});

const form = reactive(getDefaultForm());

const dialogTitle = computed(() => (dialog.mode === 'create' ? copy.createTitle : copy.editTitle));
const statsTitle = computed(() => `${copy.statsTitle}${statsDialog.title ? ` - ${statsDialog.title}` : ''}`);

const rules = {
  templateId: [{ required: true, message: copy.templatePlaceholder, trigger: 'change' }],
  coachId: [{ required: true, message: copy.coachPlaceholder, trigger: 'change' }],
  storeId: [{ required: true, message: copy.storePlaceholder, trigger: 'change' }],
  startTime: [{ required: true, message: copy.startTimePlaceholder, trigger: 'change' }],
  endTime: [
    { required: true, message: copy.endTimePlaceholder, trigger: 'change' },
    { validator: validateEndTime, trigger: 'change' }
  ],
  maxPeople: [{ required: true, message: copy.maxPeople, trigger: 'change' }],
  status: [{ required: true, message: copy.status, trigger: 'change' }]
};

function getDefaultForm() {
  return {
    templateId: '',
    coachId: '',
    storeId: '',
    startTime: '',
    endTime: '',
    maxPeople: 20,
    status: 1
  };
}

function assignForm(data) {
  Object.assign(form, getDefaultForm(), data || {});
}

function validateEndTime(rule, value, callback) {
  if (!value || !form.startTime) {
    callback();
    return;
  }

  if (new Date(value).getTime() <= new Date(form.startTime).getTime()) {
    callback(new Error(copy.endBeforeStart));
    return;
  }

  callback();
}

function toDateTimeValue(value) {
  const formatted = formatDateTime(value, '');
  return formatted ? `${formatted}:00` : '';
}

async function loadOptions() {
  optionLoading.value = true;
  try {
    const [templateData, coachData, stores] = await Promise.all([
      listCourseTemplates({ status: 1, page: 1, pageSize: 100 }),
      listCoaches({ status: 1, page: 1, pageSize: 100 }),
      listStoreOptions()
    ]);
    templateOptions.value = templateData.list || [];
    coachOptions.value = coachData.list || [];
    storeOptions.value = stores || [];
  } catch (error) {
    showError(error, '\u57fa\u7840\u9009\u9879\u52a0\u8f7d\u5931\u8d25');
  } finally {
    optionLoading.value = false;
  }
}

async function loadRows() {
  loading.value = true;
  try {
    const data = await listCourseSessions({
      ...filters,
      page: pagination.page,
      pageSize: pagination.pageSize
    });
    rows.value = data.list || [];
    pagination.total = data.total || data.count || data.totalCount || rows.value.length;
  } catch (error) {
    showError(error, '\u8bfe\u7a0b\u573a\u6b21\u5217\u8868\u52a0\u8f7d\u5931\u8d25');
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
  filters.coachId = '';
  filters.status = '';
  filters.startDate = '';
  filters.endDate = '';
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
  dialog.currentId = row.sessionId;
  assignForm({
    templateId: Number(row.templateId),
    coachId: Number(row.coachId),
    storeId: Number(row.storeId),
    startTime: toDateTimeValue(row.startTime),
    endTime: toDateTimeValue(row.endTime),
    maxPeople: Number(row.maxPeople || 20),
    status: Number(row.status || 1)
  });
  dialog.visible = true;
}

function normalizePayload() {
  return {
    templateId: Number(form.templateId),
    coachId: Number(form.coachId),
    storeId: Number(form.storeId),
    startTime: form.startTime,
    endTime: form.endTime,
    maxPeople: Number(form.maxPeople || 1),
    status: Number(form.status || 1)
  };
}

async function handleSubmit() {
  await formRef.value?.validate();
  dialog.submitting = true;
  try {
    if (dialog.mode === 'create') {
      await createCourseSession(normalizePayload());
      showSuccess(copy.createSuccess);
    } else {
      await updateCourseSession(dialog.currentId, normalizePayload());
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
    await deleteCourseSession(row.sessionId);
    showSuccess(copy.deleteSuccess);
    loadRows();
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      showError(error);
    }
  }
}

async function openStats(row) {
  statsDialog.visible = true;
  statsDialog.loading = true;
  statsDialog.title = row.title || `ID ${row.sessionId}`;
  Object.assign(stats, {
    bookedTotal: 0,
    waitingTotal: 0,
    checkedInTotal: 0,
    absentTotal: 0,
    cancelledTotal: 0
  });
  try {
    Object.assign(stats, await getCourseSessionStats({ id: row.sessionId }));
  } catch (error) {
    showError(error, '\u573a\u6b21\u7edf\u8ba1\u52a0\u8f7d\u5931\u8d25');
  } finally {
    statsDialog.loading = false;
  }
}

onMounted(async () => {
  await loadOptions();
  await loadRows();
});
</script>

<style scoped>
.course-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.course-cover {
  flex: 0 0 auto;
  width: 56px;
  height: 40px;
  border-radius: 6px;
  background: #f1f5f9;
}

.course-cover-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed #cbd5e1;
  color: #94a3b8;
  font-size: 12px;
}

.course-info {
  min-width: 0;
}

.course-name {
  color: #17202a;
  font-weight: 700;
}

.course-meta {
  margin-top: 3px;
  color: #94a3b8;
  font-size: 12px;
}
</style>
