<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ copy.title }}</h1>
        <p class="page-subtitle">{{ copy.subtitle }}</p>
      </div>
      <div class="page-actions">
        <el-button type="primary" @click="openPrivateBook">{{ copy.privateBook }}</el-button>
      </div>
    </div>

    <el-card class="table-card" shadow="never">
      <el-tabs v-model="activeTab">
        <el-tab-pane :label="copy.courseBookings" name="course">
          <div class="table-toolbar">
            <el-form class="filter-form" :model="courseFilters" inline>
              <el-form-item :label="copy.session">
                <el-select
                  v-model="courseFilters.sessionId"
                  filterable
                  clearable
                  :loading="optionLoading"
                  :placeholder="copy.sessionPlaceholder"
                  style="width: 300px"
                >
                  <el-option
                    v-for="item in sessionOptions"
                    :key="item.sessionId"
                    :label="sessionLabel(item)"
                    :value="item.sessionId"
                  />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="loadCourseBookings">{{ copy.search }}</el-button>
              </el-form-item>
            </el-form>
          </div>

          <el-table v-loading="courseLoading" :data="courseRows" row-key="id" border>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column :label="copy.member" min-width="150">
              <template #default="{ row }">{{ memberLabel(row) }}</template>
            </el-table-column>
            <el-table-column :label="copy.memberCardId" width="120">
              <template #default="{ row }">{{ formatEmpty(row.memberCardId) }}</template>
            </el-table-column>
            <el-table-column :label="copy.status" width="120">
              <template #default="{ row }">
                <el-tag :type="optionTagType(COURSE_BOOKING_STATUS_OPTIONS, row.status)">
                  {{ optionLabel(COURSE_BOOKING_STATUS_OPTIONS, row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="copy.queueNo" width="100">
              <template #default="{ row }">{{ formatEmpty(row.queueNo) }}</template>
            </el-table-column>
            <el-table-column :label="copy.bookedAt" min-width="160">
              <template #default="{ row }">{{ formatDateTime(row.bookedAt) }}</template>
            </el-table-column>
            <el-table-column :label="copy.checkedInAt" min-width="160">
              <template #default="{ row }">{{ formatDateTime(row.checkedInAt) }}</template>
            </el-table-column>
            <el-table-column :label="copy.actions" width="110" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link :disabled="Number(row.status) !== 1" @click="handleCourseCheckIn(row)">
                  {{ copy.checkIn }}
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane :label="copy.privateBookings" name="private">
          <div class="table-toolbar">
            <el-form class="filter-form" :model="privateFilters" inline>
              <el-form-item :label="copy.coach">
                <el-select v-model="privateFilters.coachId" clearable filterable :loading="optionLoading" :placeholder="copy.all" style="width: 160px">
                  <el-option v-for="item in coachOptions" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
              <el-form-item :label="copy.status">
                <el-select v-model="privateFilters.status" clearable :placeholder="copy.all" style="width: 140px">
                  <el-option
                    v-for="item in PRIVATE_BOOKING_STATUS_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item :label="copy.startDate">
                <el-date-picker v-model="privateFilters.startDate" type="date" value-format="YYYY-MM-DD" :placeholder="copy.startDate" style="width: 150px" />
              </el-form-item>
              <el-form-item :label="copy.endDate">
                <el-date-picker v-model="privateFilters.endDate" type="date" value-format="YYYY-MM-DD" :placeholder="copy.endDate" style="width: 150px" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handlePrivateSearch">{{ copy.search }}</el-button>
                <el-button @click="resetPrivateFilters">{{ copy.reset }}</el-button>
              </el-form-item>
            </el-form>
          </div>

          <el-table v-loading="privateLoading" :data="privateRows" row-key="id" border>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column :label="copy.member" min-width="150">
              <template #default="{ row }">{{ memberLabel(row) }}</template>
            </el-table-column>
            <el-table-column :label="copy.coach" min-width="120">
              <template #default="{ row }">{{ formatEmpty(row.coachName) }}</template>
            </el-table-column>
            <el-table-column :label="copy.store" min-width="140">
              <template #default="{ row }">{{ formatEmpty(row.storeName) }}</template>
            </el-table-column>
            <el-table-column :label="copy.time" min-width="250">
              <template #default="{ row }">{{ formatDateTime(row.startTime) }} - {{ formatDateTime(row.endTime) }}</template>
            </el-table-column>
            <el-table-column :label="copy.status" width="120">
              <template #default="{ row }">
                <el-tag :type="optionTagType(PRIVATE_BOOKING_STATUS_OPTIONS, row.status)">
                  {{ optionLabel(PRIVATE_BOOKING_STATUS_OPTIONS, row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="copy.remark" min-width="150">
              <template #default="{ row }">{{ formatEmpty(row.remark) }}</template>
            </el-table-column>
            <el-table-column :label="copy.actions" width="110" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link :disabled="Number(row.status) !== 1" @click="handlePrivateComplete(row)">
                  {{ copy.complete }}
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="table-pagination">
            <el-pagination
              v-model:current-page="privatePagination.page"
              v-model:page-size="privatePagination.pageSize"
              layout="total, sizes, prev, pager, next, jumper"
              :page-sizes="[10, 20, 50, 100]"
              :total="privatePagination.total"
              @current-change="loadPrivateBookings"
              @size-change="handlePrivateSizeChange"
            />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="bookDialog.visible" :title="copy.privateBook" width="620px" destroy-on-close>
      <el-form ref="bookFormRef" :model="bookForm" :rules="bookRules" label-width="96px">
        <el-form-item :label="copy.member" prop="userId">
          <el-select v-model="bookForm.userId" filterable :loading="optionLoading" :placeholder="copy.userPlaceholder" style="width: 100%">
            <el-option v-for="item in userOptions" :key="item.id" :label="memberLabel(item)" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item :label="copy.schedule" prop="scheduleId">
          <el-select v-model="bookForm.scheduleId" filterable :loading="optionLoading" :placeholder="copy.schedulePlaceholder" style="width: 100%">
            <el-option v-for="item in scheduleOptions" :key="item.id" :label="scheduleLabel(item)" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item :label="copy.packageId">
          <el-input-number v-model="bookForm.packageId" :min="0" />
          <span class="form-tip">{{ copy.packageTip }}</span>
        </el-form-item>
        <el-form-item :label="copy.remark">
          <el-input v-model.trim="bookForm.remark" type="textarea" :rows="3" :placeholder="copy.remarkPlaceholder" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="bookDialog.visible = false">{{ copy.cancel }}</el-button>
          <el-button type="primary" :loading="bookDialog.submitting" @click="handlePrivateBook">{{ copy.save }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { listCourseBookings, listCoaches, listMembers } from '../../api/admin';
import { adminBookPrivateLesson, completePrivateLesson, listCoachSchedules, listPrivateLessons } from '../../api/coach';
import { checkInCourseBooking, listCourseSessions } from '../../api/course';
import {
  COURSE_BOOKING_STATUS_OPTIONS,
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  PRIVATE_BOOKING_STATUS_OPTIONS,
  optionLabel,
  optionTagType
} from '../../constants/options';
import { formatDateTime, formatEmpty } from '../../utils/format';
import { showError, showSuccess } from '../../utils/feedback';

const copy = {
  title: '\u9884\u7ea6\u7ba1\u7406',
  subtitle: '\u7ba1\u7406\u56e2\u8bfe\u9884\u7ea6\u548c\u79c1\u6559\u9884\u7ea6\uff0c\u652f\u6301\u7b7e\u5230\u3001\u5b8c\u6210\u548c\u540e\u53f0\u4ee3\u7ea6\u3002',
  courseBookings: '\u56e2\u8bfe\u9884\u7ea6',
  privateBookings: '\u79c1\u6559\u9884\u7ea6',
  privateBook: '\u540e\u53f0\u4ee3\u7ea6',
  session: '\u8bfe\u7a0b\u573a\u6b21',
  sessionPlaceholder: '\u8bf7\u9009\u62e9\u8bfe\u7a0b\u573a\u6b21',
  search: '\u641c\u7d22',
  reset: '\u91cd\u7f6e',
  all: '\u5168\u90e8',
  member: '\u4f1a\u5458',
  memberCardId: '\u4f1a\u5458\u5361ID',
  status: '\u72b6\u6001',
  queueNo: '\u6392\u961f\u53f7',
  bookedAt: '\u9884\u7ea6\u65f6\u95f4',
  checkedInAt: '\u7b7e\u5230\u65f6\u95f4',
  actions: '\u64cd\u4f5c',
  checkIn: '\u7b7e\u5230',
  coach: '\u6559\u7ec3',
  store: '\u95e8\u5e97',
  time: '\u9884\u7ea6\u65f6\u95f4',
  startDate: '\u5f00\u59cb\u65e5',
  endDate: '\u7ed3\u675f\u65e5',
  remark: '\u5907\u6ce8',
  complete: '\u5b8c\u6210',
  schedule: '\u6392\u73ed',
  userPlaceholder: '\u8bf7\u9009\u62e9\u4f1a\u5458',
  schedulePlaceholder: '\u8bf7\u9009\u62e9\u79c1\u6559\u6392\u73ed',
  packageId: '\u8bfe\u5305ID',
  packageTip: '0 \u8868\u793a\u81ea\u52a8\u9009\u62e9\u6709\u6548\u8bfe\u5305',
  remarkPlaceholder: '\u53ef\u586b\u5199\u4ee3\u7ea6\u5907\u6ce8',
  cancel: '\u53d6\u6d88',
  save: '\u4fdd\u5b58',
  checkInSuccess: '\u7b7e\u5230\u6210\u529f',
  completeSuccess: '\u79c1\u6559\u8bfe\u5df2\u5b8c\u6210',
  bookSuccess: '\u79c1\u6559\u4ee3\u7ea6\u6210\u529f'
};

const activeTab = ref('course');
const optionLoading = ref(false);
const courseLoading = ref(false);
const privateLoading = ref(false);
const courseRows = ref([]);
const privateRows = ref([]);
const sessionOptions = ref([]);
const coachOptions = ref([]);
const userOptions = ref([]);
const scheduleOptions = ref([]);
const bookFormRef = ref();

const courseFilters = reactive({ sessionId: '' });
const privateFilters = reactive({ coachId: '', status: '', startDate: '', endDate: '' });
const privatePagination = reactive({ page: DEFAULT_PAGE, pageSize: DEFAULT_PAGE_SIZE, total: 0 });
const bookDialog = reactive({ visible: false, submitting: false });
const bookForm = reactive({ userId: '', scheduleId: '', packageId: 0, remark: '' });

const bookRules = {
  userId: [{ required: true, message: copy.userPlaceholder, trigger: 'change' }],
  scheduleId: [{ required: true, message: copy.schedulePlaceholder, trigger: 'change' }]
};

function memberLabel(row) {
  return row.nickname || row.phone || `ID ${row.userId || row.id}`;
}

function sessionLabel(row) {
  return `${row.title || '课程'} | ${row.coachName || '-'} | ${formatDateTime(row.startTime)}`;
}

function scheduleLabel(row) {
  return `${row.coachName || '-'} | ${row.storeName || '-'} | ${formatDateTime(row.startTime)} - ${formatDateTime(row.endTime)}`;
}

async function loadOptions() {
  optionLoading.value = true;
  try {
    const [sessions, coaches, users, schedules] = await Promise.all([
      listCourseSessions({ page: 1, pageSize: 100 }),
      listCoaches({ status: 1, page: 1, pageSize: 100 }),
      listMembers({ status: 1, page: 1, pageSize: 100 }),
      listCoachSchedules({ status: 1, page: 1, pageSize: 100 })
    ]);
    sessionOptions.value = sessions.list || [];
    coachOptions.value = coaches.list || [];
    userOptions.value = users.list || [];
    scheduleOptions.value = schedules.list || [];
    if (!courseFilters.sessionId && sessionOptions.value[0]) {
      courseFilters.sessionId = sessionOptions.value[0].sessionId;
    }
  } catch (error) {
    showError(error, '\u57fa\u7840\u9009\u9879\u52a0\u8f7d\u5931\u8d25');
  } finally {
    optionLoading.value = false;
  }
}

async function loadCourseBookings() {
  if (!courseFilters.sessionId) {
    courseRows.value = [];
    return;
  }
  courseLoading.value = true;
  try {
    const data = await listCourseBookings(courseFilters.sessionId);
    courseRows.value = data.list || [];
  } catch (error) {
    showError(error, '\u56e2\u8bfe\u9884\u7ea6\u52a0\u8f7d\u5931\u8d25');
  } finally {
    courseLoading.value = false;
  }
}

async function handleCourseCheckIn(row) {
  try {
    await checkInCourseBooking({ bookingId: row.id });
    showSuccess(copy.checkInSuccess);
    loadCourseBookings();
  } catch (error) {
    showError(error);
  }
}

async function loadPrivateBookings() {
  privateLoading.value = true;
  try {
    const data = await listPrivateLessons({
      ...privateFilters,
      page: privatePagination.page,
      pageSize: privatePagination.pageSize
    });
    privateRows.value = data.list || [];
    privatePagination.total = data.total || privateRows.value.length;
  } catch (error) {
    showError(error, '\u79c1\u6559\u9884\u7ea6\u52a0\u8f7d\u5931\u8d25');
  } finally {
    privateLoading.value = false;
  }
}

function handlePrivateSearch() {
  privatePagination.page = DEFAULT_PAGE;
  loadPrivateBookings();
}

function resetPrivateFilters() {
  privateFilters.coachId = '';
  privateFilters.status = '';
  privateFilters.startDate = '';
  privateFilters.endDate = '';
  handlePrivateSearch();
}

function handlePrivateSizeChange() {
  privatePagination.page = DEFAULT_PAGE;
  loadPrivateBookings();
}

function openPrivateBook() {
  bookForm.userId = '';
  bookForm.scheduleId = '';
  bookForm.packageId = 0;
  bookForm.remark = '';
  bookDialog.visible = true;
}

async function handlePrivateBook() {
  await bookFormRef.value?.validate();
  bookDialog.submitting = true;
  try {
    await adminBookPrivateLesson({
      userId: Number(bookForm.userId),
      scheduleId: Number(bookForm.scheduleId),
      packageId: Number(bookForm.packageId || 0) || undefined,
      remark: bookForm.remark || null
    });
    showSuccess(copy.bookSuccess);
    bookDialog.visible = false;
    await loadOptions();
    loadPrivateBookings();
  } catch (error) {
    showError(error);
  } finally {
    bookDialog.submitting = false;
  }
}

async function handlePrivateComplete(row) {
  try {
    await completePrivateLesson({ bookingId: row.id });
    showSuccess(copy.completeSuccess);
    loadPrivateBookings();
  } catch (error) {
    showError(error);
  }
}

onMounted(async () => {
  await loadOptions();
  await Promise.all([loadCourseBookings(), loadPrivateBookings()]);
});
</script>

<style scoped>
.form-tip {
  margin-left: 10px;
  color: #94a3b8;
  font-size: 12px;
}
</style>
