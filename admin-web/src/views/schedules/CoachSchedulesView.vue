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
          <el-form-item :label="copy.coach">
            <el-select
              v-model="filters.coachId"
              clearable
              filterable
              :loading="optionLoading"
              :placeholder="copy.all"
              style="width: 180px"
            >
              <el-option v-for="item in coachOptions" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item :label="copy.status">
            <el-select v-model="filters.status" clearable :placeholder="copy.all" style="width: 140px">
              <el-option
                v-for="item in COACH_SCHEDULE_STATUS_OPTIONS"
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
              style="width: 160px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">{{ copy.search }}</el-button>
            <el-button @click="handleReset">{{ copy.reset }}</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table v-loading="loading" :data="rows" row-key="id" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column :label="copy.coach" min-width="130">
          <template #default="{ row }">{{ formatEmpty(row.coachName) }}</template>
        </el-table-column>
        <el-table-column :label="copy.store" min-width="160">
          <template #default="{ row }">{{ formatEmpty(row.storeName) }}</template>
        </el-table-column>
        <el-table-column :label="copy.time" min-width="260">
          <template #default="{ row }">
            {{ formatDateTime(row.startTime) }} - {{ formatDateTime(row.endTime) }}
          </template>
        </el-table-column>
        <el-table-column :label="copy.capacity" width="130">
          <template #default="{ row }">
            {{ Number(row.bookedSlots || 0) }} / {{ Number(row.maxPrivateSlots || 0) }}
          </template>
        </el-table-column>
        <el-table-column :label="copy.leftSlots" width="110">
          <template #default="{ row }">{{ getLeftSlots(row) }}</template>
        </el-table-column>
        <el-table-column :label="copy.status" width="110">
          <template #default="{ row }">
            <el-tag :type="optionTagType(COACH_SCHEDULE_STATUS_OPTIONS, row.status)">
              {{ optionLabel(COACH_SCHEDULE_STATUS_OPTIONS, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="copy.createdAt" min-width="160">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column :label="copy.actions" width="170" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openEdit(row)">{{ copy.edit }}</el-button>
            <el-button type="danger" link @click="handleDelete(row)">{{ copy.disable }}</el-button>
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
      <el-form ref="formRef" :model="form" :rules="rules" label-width="108px">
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
        <el-form-item :label="copy.maxPrivateSlots" prop="maxPrivateSlots">
          <el-input-number v-model="form.maxPrivateSlots" :min="1" :max="99" />
        </el-form-item>
        <el-form-item :label="copy.status" prop="status">
          <el-select v-model="form.status" style="width: 180px">
            <el-option
              v-for="item in COACH_SCHEDULE_STATUS_OPTIONS"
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
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { listCoaches } from '../../api/admin';
import { createCoachSchedule, deleteCoachSchedule, listCoachSchedules, updateCoachSchedule } from '../../api/coach';
import { listStoreOptions } from '../../api/home';
import {
  COACH_SCHEDULE_STATUS_OPTIONS,
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  optionLabel,
  optionTagType
} from '../../constants/options';
import { formatDateTime, formatEmpty } from '../../utils/format';
import { confirmDisable, showError, showSuccess } from '../../utils/feedback';

const copy = {
  title: '\u6392\u73ed\u7ba1\u7406',
  subtitle: '\u914d\u7f6e\u6559\u7ec3\u79c1\u6559\u53ef\u9884\u7ea6\u65f6\u95f4\u6bb5\u3002',
  create: '\u65b0\u589e\u6392\u73ed',
  createTitle: '\u65b0\u589e\u6392\u73ed',
  editTitle: '\u7f16\u8f91\u6392\u73ed',
  coach: '\u6559\u7ec3',
  coachPlaceholder: '\u8bf7\u9009\u62e9\u6559\u7ec3',
  store: '\u95e8\u5e97',
  storePlaceholder: '\u8bf7\u9009\u62e9\u95e8\u5e97',
  all: '\u5168\u90e8',
  status: '\u72b6\u6001',
  startDate: '\u5f00\u59cb\u65e5\u671f',
  startDatePlaceholder: '\u9009\u62e9\u65e5\u671f',
  search: '\u641c\u7d22',
  reset: '\u91cd\u7f6e',
  time: '\u9884\u7ea6\u65f6\u95f4',
  capacity: '\u5df2\u7ea6/\u4e0a\u9650',
  leftSlots: '\u5269\u4f59',
  startTime: '\u5f00\u59cb\u65f6\u95f4',
  startTimePlaceholder: '\u8bf7\u9009\u62e9\u5f00\u59cb\u65f6\u95f4',
  endTime: '\u7ed3\u675f\u65f6\u95f4',
  endTimePlaceholder: '\u8bf7\u9009\u62e9\u7ed3\u675f\u65f6\u95f4',
  maxPrivateSlots: '\u53ef\u9884\u7ea6\u4eba\u6570',
  createdAt: '\u521b\u5efa\u65f6\u95f4',
  actions: '\u64cd\u4f5c',
  edit: '\u7f16\u8f91',
  disable: '\u505c\u7528',
  cancel: '\u53d6\u6d88',
  save: '\u4fdd\u5b58',
  createSuccess: '\u6392\u73ed\u5df2\u65b0\u589e',
  updateSuccess: '\u6392\u73ed\u5df2\u66f4\u65b0',
  disableSuccess: '\u6392\u73ed\u5df2\u505c\u7528',
  disableConfirm: '\u786e\u5b9a\u8981\u505c\u7528\u8be5\u6392\u73ed\u5417\uff1f\u505c\u7528\u540e\u5c0f\u7a0b\u5e8f\u5c06\u4e0d\u518d\u5c55\u793a\u8be5\u65f6\u95f4\u3002',
  endBeforeStart: '\u7ed3\u675f\u65f6\u95f4\u5fc5\u987b\u665a\u4e8e\u5f00\u59cb\u65f6\u95f4'
};

const loading = ref(false);
const optionLoading = ref(false);
const rows = ref([]);
const coachOptions = ref([]);
const storeOptions = ref([]);
const formRef = ref();

const filters = reactive({
  coachId: '',
  status: '',
  startDate: ''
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
  coachId: [{ required: true, message: copy.coachPlaceholder, trigger: 'change' }],
  storeId: [{ required: true, message: copy.storePlaceholder, trigger: 'change' }],
  startTime: [{ required: true, message: copy.startTimePlaceholder, trigger: 'change' }],
  endTime: [
    { required: true, message: copy.endTimePlaceholder, trigger: 'change' },
    { validator: validateEndTime, trigger: 'change' }
  ],
  maxPrivateSlots: [{ required: true, message: copy.maxPrivateSlots, trigger: 'change' }]
};

function getDefaultForm() {
  return {
    coachId: '',
    storeId: '',
    startTime: '',
    endTime: '',
    maxPrivateSlots: 1,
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

function getLeftSlots(row) {
  return Math.max(Number(row.maxPrivateSlots || 0) - Number(row.bookedSlots || 0), 0);
}

function toDateTimeValue(value) {
  const formatted = formatDateTime(value, '');
  return formatted ? `${formatted}:00` : '';
}

async function loadOptions() {
  optionLoading.value = true;
  try {
    const [coachData, stores] = await Promise.all([
      listCoaches({ status: 1, page: 1, pageSize: 100 }),
      listStoreOptions()
    ]);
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
    const data = await listCoachSchedules({
      ...filters,
      page: pagination.page,
      pageSize: pagination.pageSize
    });
    rows.value = data.list || [];
    pagination.total = data.total || data.count || data.totalCount || rows.value.length;
  } catch (error) {
    showError(error, '\u6392\u73ed\u5217\u8868\u52a0\u8f7d\u5931\u8d25');
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  pagination.page = DEFAULT_PAGE;
  loadRows();
}

function handleReset() {
  filters.coachId = '';
  filters.status = '';
  filters.startDate = '';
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
    coachId: Number(row.coachId),
    storeId: Number(row.storeId),
    startTime: toDateTimeValue(row.startTime),
    endTime: toDateTimeValue(row.endTime),
    maxPrivateSlots: Number(row.maxPrivateSlots || 1),
    status: Number(row.status || 1)
  });
  dialog.visible = true;
}

function normalizePayload() {
  return {
    coachId: Number(form.coachId),
    storeId: Number(form.storeId),
    startTime: form.startTime,
    endTime: form.endTime,
    maxPrivateSlots: Number(form.maxPrivateSlots || 1),
    status: Number(form.status || 1)
  };
}

async function handleSubmit() {
  await formRef.value?.validate();
  dialog.submitting = true;
  try {
    if (dialog.mode === 'create') {
      await createCoachSchedule(normalizePayload());
      showSuccess(copy.createSuccess);
    } else {
      await updateCoachSchedule(dialog.currentId, normalizePayload());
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
    await confirmDisable(copy.disableConfirm);
    await deleteCoachSchedule(row.id);
    showSuccess(copy.disableSuccess);
    loadRows();
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      showError(error);
    }
  }
}

onMounted(async () => {
  await loadOptions();
  await loadRows();
});
</script>
