<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ copy.title }}</h1>
        <p class="page-subtitle">{{ copy.subtitle }}</p>
      </div>
      <div class="page-actions">
        <el-button @click="openTagManager">{{ copy.manageTags }}</el-button>
      </div>
    </div>

    <el-card class="table-card" shadow="never">
      <div class="table-toolbar">
        <el-form class="filter-form" :model="filters" inline>
          <el-form-item :label="copy.phone">
            <el-input
              v-model.trim="filters.phone"
              clearable
              :placeholder="copy.phonePlaceholder"
              style="width: 180px"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item :label="copy.status">
            <el-select v-model="filters.status" clearable :placeholder="copy.all" style="width: 140px">
              <el-option
                v-for="item in MEMBER_STATUS_OPTIONS"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item :label="copy.tag">
            <el-select
              v-model="filters.tagId"
              clearable
              filterable
              :loading="tagLoading"
              :placeholder="copy.all"
              style="width: 160px"
            >
              <el-option v-for="item in tagOptions" :key="item.id" :label="item.tagName" :value="item.id" />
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
            <el-avatar v-else>{{ getInitial(row.nickname) }}</el-avatar>
          </template>
        </el-table-column>
        <el-table-column :label="copy.nickname" min-width="130">
          <template #default="{ row }">{{ formatEmpty(row.nickname) }}</template>
        </el-table-column>
        <el-table-column :label="copy.phone" min-width="130">
          <template #default="{ row }">{{ formatEmpty(row.phone) }}</template>
        </el-table-column>
        <el-table-column :label="copy.tags" min-width="190">
          <template #default="{ row }">
            <div v-if="row.tags?.length" class="tag-list">
              <el-tag
                v-for="tagName in row.tags"
                :key="tagName"
                :color="getTagColor(tagName)"
                effect="plain"
                size="small"
              >
                {{ tagName }}
              </el-tag>
            </div>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>
        <el-table-column :label="copy.status" width="100">
          <template #default="{ row }">
            <el-tag :type="optionTagType(MEMBER_STATUS_OPTIONS, row.status)">
              {{ optionLabel(MEMBER_STATUS_OPTIONS, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="copy.lastLoginAt" min-width="160">
          <template #default="{ row }">{{ formatDateTime(row.lastLoginAt) }}</template>
        </el-table-column>
        <el-table-column :label="copy.createdAt" min-width="160">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column :label="copy.actions" width="230" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openEdit(row)">{{ copy.edit }}</el-button>
            <el-button type="primary" link @click="openUserTags(row)">{{ copy.setTags }}</el-button>
            <el-button type="primary" link @click="openConsumption(row)">{{ copy.consumption }}</el-button>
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

    <el-dialog v-model="editDialog.visible" :title="copy.editTitle" width="520px" destroy-on-close>
      <el-form ref="editFormRef" :model="editForm" :rules="editRules" label-width="86px">
        <el-form-item :label="copy.nickname" prop="nickname">
          <el-input v-model.trim="editForm.nickname" :placeholder="copy.nicknamePlaceholder" />
        </el-form-item>
        <el-form-item :label="copy.phone" prop="phone">
          <el-input v-model.trim="editForm.phone" :placeholder="copy.phonePlaceholder" />
        </el-form-item>
        <el-form-item :label="copy.status" prop="status">
          <el-select v-model="editForm.status" style="width: 180px">
            <el-option
              v-for="item in MEMBER_STATUS_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="editDialog.visible = false">{{ copy.cancel }}</el-button>
          <el-button type="primary" :loading="editDialog.submitting" @click="handleEditSubmit">
            {{ copy.save }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="tagDialog.visible" :title="copy.setTagsTitle" width="520px" destroy-on-close>
      <el-form label-width="86px">
        <el-form-item :label="copy.member">
          <span>{{ tagDialog.memberName }}</span>
        </el-form-item>
        <el-form-item :label="copy.tags">
          <el-select
            v-model="tagForm.tagIds"
            multiple
            filterable
            :loading="tagLoading"
            :placeholder="copy.tagPlaceholder"
            style="width: 100%"
          >
            <el-option v-for="item in tagOptions" :key="item.id" :label="item.tagName" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="tagDialog.visible = false">{{ copy.cancel }}</el-button>
          <el-button type="primary" :loading="tagDialog.submitting" @click="handleUserTagsSubmit">
            {{ copy.save }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="tagManager.visible" :title="copy.manageTags" width="720px" destroy-on-close>
      <el-form class="tag-editor" :model="tagEditor" inline>
        <el-form-item :label="copy.tagName">
          <el-input v-model.trim="tagEditor.tagName" :placeholder="copy.tagNamePlaceholder" style="width: 180px" />
        </el-form-item>
        <el-form-item :label="copy.tagColor">
          <el-color-picker v-model="tagEditor.color" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="tagManager.submitting" @click="handleTagSubmit">
            {{ tagEditor.id ? copy.updateTag : copy.createTag }}
          </el-button>
          <el-button v-if="tagEditor.id" @click="resetTagEditor">{{ copy.cancelEdit }}</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="tagLoading" :data="tagOptions" row-key="id" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column :label="copy.tagName" min-width="160">
          <template #default="{ row }">
            <el-tag :color="row.color || undefined" effect="plain">{{ row.tagName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="copy.tagColor" min-width="130">
          <template #default="{ row }">{{ formatEmpty(row.color) }}</template>
        </el-table-column>
        <el-table-column :label="copy.createdAt" min-width="160">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column :label="copy.actions" width="150">
          <template #default="{ row }">
            <el-button type="primary" link @click="editTag(row)">{{ copy.edit }}</el-button>
            <el-button type="danger" link @click="handleDeleteTag(row)">{{ copy.delete }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-drawer v-model="consumption.visible" :title="consumptionTitle" size="70%">
      <el-tabs v-model="consumption.activeTab">
        <el-tab-pane :label="copy.orders" name="orders">
          <el-table v-loading="consumption.loading" :data="consumption.data.orders || []" row-key="id" border>
            <el-table-column prop="orderNo" :label="copy.orderNo" min-width="180" />
            <el-table-column :label="copy.orderType" width="110">
              <template #default="{ row }">{{ orderTypeLabel(row.orderType) }}</template>
            </el-table-column>
            <el-table-column :label="copy.payAmount" width="110">
              <template #default="{ row }">{{ formatMoney(row.payAmount) }}</template>
            </el-table-column>
            <el-table-column :label="copy.payStatus" width="110">
              <template #default="{ row }">{{ payStatusLabel(row.payStatus) }}</template>
            </el-table-column>
            <el-table-column :label="copy.createdAt" min-width="160">
              <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="copy.cardTransactions" name="cards">
          <el-table v-loading="consumption.loading" :data="consumption.data.cardTransactions || []" row-key="id" border>
            <el-table-column prop="memberCardId" :label="copy.memberCardId" width="120" />
            <el-table-column :label="copy.transactionType" width="120">
              <template #default="{ row }">{{ transactionTypeLabel(row.transactionType) }}</template>
            </el-table-column>
            <el-table-column prop="changeCount" :label="copy.changeCount" width="100" />
            <el-table-column :label="copy.beforeAfter" width="130">
              <template #default="{ row }">{{ row.beforeCount }} / {{ row.afterCount }}</template>
            </el-table-column>
            <el-table-column :label="copy.remark" min-width="160">
              <template #default="{ row }">{{ formatEmpty(row.remark) }}</template>
            </el-table-column>
            <el-table-column :label="copy.createdAt" min-width="160">
              <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="copy.courseBookings" name="courses">
          <el-table v-loading="consumption.loading" :data="consumption.data.courseBookings || []" row-key="id" border>
            <el-table-column prop="title" :label="copy.courseTitle" min-width="180" />
            <el-table-column prop="sessionId" :label="copy.sessionId" width="110" />
            <el-table-column :label="copy.status" width="110">
              <template #default="{ row }">
                {{ optionLabel(COURSE_BOOKING_STATUS_OPTIONS, row.status) }}
              </template>
            </el-table-column>
            <el-table-column :label="copy.bookedAt" min-width="160">
              <template #default="{ row }">{{ formatDateTime(row.bookedAt) }}</template>
            </el-table-column>
            <el-table-column :label="copy.checkedInAt" min-width="160">
              <template #default="{ row }">{{ formatDateTime(row.checkedInAt) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import {
  createUserTag,
  deleteUserTag,
  getMemberConsumption,
  listMembers,
  listUserTags,
  setMemberTags,
  updateMember,
  updateUserTag
} from '../../api/admin';
import {
  COURSE_BOOKING_STATUS_OPTIONS,
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  MEMBER_STATUS_OPTIONS,
  optionLabel,
  optionTagType
} from '../../constants/options';
import { formatDateTime, formatEmpty, formatMoney } from '../../utils/format';
import { confirmDelete, showError, showSuccess } from '../../utils/feedback';

const copy = {
  title: '\u4f1a\u5458\u7ba1\u7406',
  subtitle: '\u67e5\u770b\u4f1a\u5458\u8d44\u6599\u3001\u7ef4\u62a4\u72b6\u6001\u548c\u6807\u7b7e\uff0c\u5e76\u67e5\u8be2\u6d88\u8d39\u4e0e\u9884\u7ea6\u8bb0\u5f55\u3002',
  manageTags: '\u6807\u7b7e\u7ba1\u7406',
  phone: '\u624b\u673a\u53f7',
  phonePlaceholder: '\u8bf7\u8f93\u5165\u624b\u673a\u53f7',
  status: '\u72b6\u6001',
  tag: '\u6807\u7b7e',
  tagPlaceholder: '\u8bf7\u9009\u62e9\u6807\u7b7e',
  all: '\u5168\u90e8',
  search: '\u641c\u7d22',
  reset: '\u91cd\u7f6e',
  avatar: '\u5934\u50cf',
  nickname: '\u6635\u79f0',
  nicknamePlaceholder: '\u8bf7\u8f93\u5165\u6635\u79f0',
  tags: '\u6807\u7b7e',
  lastLoginAt: '\u6700\u540e\u767b\u5f55',
  createdAt: '\u521b\u5efa\u65f6\u95f4',
  actions: '\u64cd\u4f5c',
  edit: '\u7f16\u8f91',
  delete: '\u5220\u9664',
  setTags: '\u8bbe\u7f6e\u6807\u7b7e',
  consumption: '\u6d88\u8d39\u8bb0\u5f55',
  editTitle: '\u7f16\u8f91\u4f1a\u5458',
  setTagsTitle: '\u8bbe\u7f6e\u4f1a\u5458\u6807\u7b7e',
  member: '\u4f1a\u5458',
  cancel: '\u53d6\u6d88',
  save: '\u4fdd\u5b58',
  editSuccess: '\u4f1a\u5458\u4fe1\u606f\u5df2\u66f4\u65b0',
  setTagsSuccess: '\u4f1a\u5458\u6807\u7b7e\u5df2\u66f4\u65b0',
  tagName: '\u6807\u7b7e\u540d',
  tagNamePlaceholder: '\u8bf7\u8f93\u5165\u6807\u7b7e\u540d',
  tagColor: '\u989c\u8272',
  createTag: '\u65b0\u589e\u6807\u7b7e',
  updateTag: '\u66f4\u65b0\u6807\u7b7e',
  cancelEdit: '\u53d6\u6d88\u7f16\u8f91',
  createTagSuccess: '\u6807\u7b7e\u5df2\u65b0\u589e',
  updateTagSuccess: '\u6807\u7b7e\u5df2\u66f4\u65b0',
  deleteTagSuccess: '\u6807\u7b7e\u5df2\u5220\u9664',
  deleteTagConfirm: '\u786e\u5b9a\u8981\u5220\u9664\u8be5\u6807\u7b7e\u5417\uff1f\u5df2\u5173\u8054\u7684\u4f1a\u5458\u4e5f\u4f1a\u79fb\u9664\u8be5\u6807\u7b7e\u3002',
  orders: '\u8ba2\u5355',
  cardTransactions: '\u4f1a\u5458\u5361\u6d41\u6c34',
  courseBookings: '\u8bfe\u7a0b\u9884\u7ea6',
  orderNo: '\u8ba2\u5355\u53f7',
  orderType: '\u8ba2\u5355\u7c7b\u578b',
  payAmount: '\u5b9e\u4ed8\u91d1\u989d',
  payStatus: '\u652f\u4ed8\u72b6\u6001',
  memberCardId: '\u4f1a\u5458\u5361ID',
  transactionType: '\u6d41\u6c34\u7c7b\u578b',
  changeCount: '\u53d8\u5316',
  beforeAfter: '\u524d/\u540e',
  remark: '\u5907\u6ce8',
  courseTitle: '\u8bfe\u7a0b',
  sessionId: '\u573a\u6b21ID',
  bookedAt: '\u9884\u7ea6\u65f6\u95f4',
  checkedInAt: '\u7b7e\u5230\u65f6\u95f4'
};

const ORDER_TYPES = {
  1: '\u4f1a\u5458\u5361',
  2: '\u79c1\u6559\u8bfe',
  3: '\u5546\u54c1'
};

const PAY_STATUS = {
  1: '\u672a\u652f\u4ed8',
  2: '\u5df2\u652f\u4ed8',
  3: '\u652f\u4ed8\u5931\u8d25',
  4: '\u5df2\u9000\u6b3e'
};

const TRANSACTION_TYPES = {
  1: '\u8d2d\u4e70',
  2: '\u7eed\u8d39',
  3: '\u6263\u6b21',
  4: '\u8fd4\u8fd8',
  5: '\u9000\u6b3e',
  6: '\u540e\u53f0\u8c03\u6574'
};

const loading = ref(false);
const tagLoading = ref(false);
const rows = ref([]);
const tagOptions = ref([]);
const editFormRef = ref();

const filters = reactive({
  phone: '',
  status: '',
  tagId: ''
});

const pagination = reactive({
  page: DEFAULT_PAGE,
  pageSize: DEFAULT_PAGE_SIZE,
  total: 0
});

const editDialog = reactive({
  visible: false,
  currentId: null,
  submitting: false
});

const editForm = reactive({
  nickname: '',
  phone: '',
  status: 1
});

const tagDialog = reactive({
  visible: false,
  userId: null,
  memberName: '',
  submitting: false
});

const tagForm = reactive({
  tagIds: []
});

const tagManager = reactive({
  visible: false,
  submitting: false
});

const tagEditor = reactive({
  id: null,
  tagName: '',
  color: '#0f766e'
});

const consumption = reactive({
  visible: false,
  loading: false,
  userId: null,
  memberName: '',
  activeTab: 'orders',
  data: {
    orders: [],
    cardTransactions: [],
    courseBookings: []
  }
});

const editRules = {
  status: [{ required: true, message: copy.status, trigger: 'change' }]
};

const consumptionTitle = computed(() => {
  return `${copy.consumption}${consumption.memberName ? ` - ${consumption.memberName}` : ''}`;
});

function getInitial(name) {
  return (name || '\u4f1a').slice(0, 1);
}

function getTagColor(tagName) {
  return tagOptions.value.find((item) => item.tagName === tagName)?.color || undefined;
}

function orderTypeLabel(value) {
  return ORDER_TYPES[Number(value)] || '-';
}

function payStatusLabel(value) {
  return PAY_STATUS[Number(value)] || '-';
}

function transactionTypeLabel(value) {
  return TRANSACTION_TYPES[Number(value)] || '-';
}

async function loadTags() {
  tagLoading.value = true;
  try {
    const data = await listUserTags();
    tagOptions.value = data.list || [];
  } catch (error) {
    showError(error, '\u6807\u7b7e\u52a0\u8f7d\u5931\u8d25');
  } finally {
    tagLoading.value = false;
  }
}

async function loadRows() {
  loading.value = true;
  try {
    const data = await listMembers({
      ...filters,
      page: pagination.page,
      pageSize: pagination.pageSize
    });
    rows.value = data.list || [];
    pagination.total = data.total || data.count || data.totalCount || rows.value.length;
  } catch (error) {
    showError(error, '\u4f1a\u5458\u5217\u8868\u52a0\u8f7d\u5931\u8d25');
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  pagination.page = DEFAULT_PAGE;
  loadRows();
}

function handleReset() {
  filters.phone = '';
  filters.status = '';
  filters.tagId = '';
  handleSearch();
}

function handleSizeChange() {
  pagination.page = DEFAULT_PAGE;
  loadRows();
}

function openEdit(row) {
  editDialog.currentId = row.id;
  editForm.nickname = row.nickname || '';
  editForm.phone = row.phone || '';
  editForm.status = Number(row.status || 1);
  editDialog.visible = true;
}

async function handleEditSubmit() {
  await editFormRef.value?.validate();
  editDialog.submitting = true;
  try {
    await updateMember(editDialog.currentId, {
      nickname: editForm.nickname || null,
      phone: editForm.phone || null,
      status: Number(editForm.status || 1)
    });
    showSuccess(copy.editSuccess);
    editDialog.visible = false;
    loadRows();
  } catch (error) {
    showError(error);
  } finally {
    editDialog.submitting = false;
  }
}

function openUserTags(row) {
  tagDialog.userId = row.id;
  tagDialog.memberName = row.nickname || row.phone || `ID ${row.id}`;
  tagForm.tagIds = Array.isArray(row.tagIds) ? [...row.tagIds] : [];
  tagDialog.visible = true;
}

async function handleUserTagsSubmit() {
  tagDialog.submitting = true;
  try {
    await setMemberTags({
      userId: tagDialog.userId,
      tagIds: tagForm.tagIds
    });
    showSuccess(copy.setTagsSuccess);
    tagDialog.visible = false;
    loadRows();
  } catch (error) {
    showError(error);
  } finally {
    tagDialog.submitting = false;
  }
}

function openTagManager() {
  resetTagEditor();
  tagManager.visible = true;
  loadTags();
}

function editTag(row) {
  tagEditor.id = row.id;
  tagEditor.tagName = row.tagName || '';
  tagEditor.color = row.color || '#0f766e';
}

function resetTagEditor() {
  tagEditor.id = null;
  tagEditor.tagName = '';
  tagEditor.color = '#0f766e';
}

async function handleTagSubmit() {
  if (!tagEditor.tagName) {
    showError(new Error(copy.tagNamePlaceholder));
    return;
  }

  tagManager.submitting = true;
  try {
    if (tagEditor.id) {
      await updateUserTag(tagEditor.id, {
        tagName: tagEditor.tagName,
        color: tagEditor.color
      });
      showSuccess(copy.updateTagSuccess);
    } else {
      await createUserTag({
        tagName: tagEditor.tagName,
        color: tagEditor.color
      });
      showSuccess(copy.createTagSuccess);
    }
    resetTagEditor();
    await loadTags();
    await loadRows();
  } catch (error) {
    showError(error);
  } finally {
    tagManager.submitting = false;
  }
}

async function handleDeleteTag(row) {
  try {
    await confirmDelete(copy.deleteTagConfirm);
    await deleteUserTag(row.id);
    showSuccess(copy.deleteTagSuccess);
    await loadTags();
    await loadRows();
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      showError(error);
    }
  }
}

async function openConsumption(row) {
  consumption.visible = true;
  consumption.loading = true;
  consumption.userId = row.id;
  consumption.memberName = row.nickname || row.phone || `ID ${row.id}`;
  consumption.activeTab = 'orders';
  consumption.data = {
    orders: [],
    cardTransactions: [],
    courseBookings: []
  };
  try {
    consumption.data = await getMemberConsumption(row.id);
  } catch (error) {
    showError(error, '\u6d88\u8d39\u8bb0\u5f55\u52a0\u8f7d\u5931\u8d25');
  } finally {
    consumption.loading = false;
  }
}

onMounted(async () => {
  await loadTags();
  await loadRows();
});
</script>

<style scoped>
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-editor {
  margin-bottom: 16px;
}
</style>
