<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ copy.title }}</h1>
        <p class="page-subtitle">{{ copy.subtitle }}</p>
      </div>
    </div>

    <el-card class="table-card" shadow="never">
      <div class="table-toolbar">
        <el-form class="filter-form" :model="filters" inline>
          <el-form-item :label="copy.phone">
            <el-input v-model.trim="filters.phone" clearable :placeholder="copy.phonePlaceholder" style="width: 170px" @keyup.enter="handleSearch" />
          </el-form-item>
          <el-form-item :label="copy.orderType">
            <el-select v-model="filters.orderType" clearable :placeholder="copy.all" style="width: 140px">
              <el-option v-for="item in orderTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item :label="copy.orderStatus">
            <el-select v-model="filters.status" clearable :placeholder="copy.all" style="width: 140px">
              <el-option v-for="item in orderStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item :label="copy.payStatus">
            <el-select v-model="filters.payStatus" clearable :placeholder="copy.all" style="width: 140px">
              <el-option v-for="item in payStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item :label="copy.startDate">
            <el-date-picker v-model="filters.startDate" type="date" value-format="YYYY-MM-DD" :placeholder="copy.startDate" style="width: 150px" />
          </el-form-item>
          <el-form-item :label="copy.endDate">
            <el-date-picker v-model="filters.endDate" type="date" value-format="YYYY-MM-DD" :placeholder="copy.endDate" style="width: 150px" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">{{ copy.search }}</el-button>
            <el-button @click="handleReset">{{ copy.reset }}</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table v-loading="loading" :data="rows" row-key="id" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="orderNo" :label="copy.orderNo" min-width="180" />
        <el-table-column :label="copy.member" min-width="150">
          <template #default="{ row }">{{ row.nickname || row.phone || `ID ${row.userId}` }}</template>
        </el-table-column>
        <el-table-column :label="copy.orderType" width="110">
          <template #default="{ row }">{{ optionLabel(orderTypeOptions, row.orderType) }}</template>
        </el-table-column>
        <el-table-column :label="copy.amount" min-width="190">
          <template #default="{ row }">
            <div>{{ copy.payAmount }} {{ formatMoney(row.payAmount) }}</div>
            <div class="text-muted amount-sub">{{ copy.totalAmount }} {{ formatMoney(row.totalAmount) }}</div>
          </template>
        </el-table-column>
        <el-table-column :label="copy.orderStatus" width="110">
          <template #default="{ row }">
            <el-tag :type="optionTagType(orderStatusOptions, row.status)">
              {{ optionLabel(orderStatusOptions, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="copy.payStatus" width="110">
          <template #default="{ row }">
            <el-tag :type="optionTagType(payStatusOptions, row.payStatus)">
              {{ optionLabel(payStatusOptions, row.payStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="copy.paymentNo" min-width="170">
          <template #default="{ row }">{{ formatEmpty(row.paymentNo) }}</template>
        </el-table-column>
        <el-table-column :label="copy.transactionId" min-width="180">
          <template #default="{ row }">{{ formatEmpty(row.transactionId) }}</template>
        </el-table-column>
        <el-table-column :label="copy.paidAt" min-width="160">
          <template #default="{ row }">{{ formatDateTime(row.paidAt) }}</template>
        </el-table-column>
        <el-table-column :label="copy.createdAt" min-width="160">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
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
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { listOrders } from '../../api/admin';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, optionLabel, optionTagType } from '../../constants/options';
import { formatDateTime, formatEmpty, formatMoney } from '../../utils/format';
import { showError } from '../../utils/feedback';

const copy = {
  title: '\u8ba2\u5355\u7ba1\u7406',
  subtitle: '\u67e5\u770b\u8ba2\u5355\u3001\u652f\u4ed8\u72b6\u6001\u548c\u652f\u4ed8\u6d41\u6c34\u4fe1\u606f\u3002',
  phone: '\u624b\u673a\u53f7',
  phonePlaceholder: '\u8bf7\u8f93\u5165\u624b\u673a\u53f7',
  orderType: '\u8ba2\u5355\u7c7b\u578b',
  orderStatus: '\u8ba2\u5355\u72b6\u6001',
  payStatus: '\u652f\u4ed8\u72b6\u6001',
  startDate: '\u5f00\u59cb\u65e5',
  endDate: '\u7ed3\u675f\u65e5',
  all: '\u5168\u90e8',
  search: '\u641c\u7d22',
  reset: '\u91cd\u7f6e',
  orderNo: '\u8ba2\u5355\u53f7',
  member: '\u4f1a\u5458',
  amount: '\u91d1\u989d',
  payAmount: '\u5b9e\u4ed8',
  totalAmount: '\u539f\u4ef7',
  paymentNo: '\u652f\u4ed8\u5355\u53f7',
  transactionId: '\u4ea4\u6613\u6d41\u6c34',
  paidAt: '\u652f\u4ed8\u65f6\u95f4',
  createdAt: '\u521b\u5efa\u65f6\u95f4'
};

const orderTypeOptions = [
  { label: '\u4f1a\u5458\u5361', value: 1, tagType: 'primary' },
  { label: '\u79c1\u6559\u8bfe', value: 2, tagType: 'success' },
  { label: '\u5546\u54c1', value: 3, tagType: 'info' }
];

const orderStatusOptions = [
  { label: '\u5f85\u652f\u4ed8', value: 1, tagType: 'warning' },
  { label: '\u5df2\u652f\u4ed8', value: 2, tagType: 'success' },
  { label: '\u5df2\u53d6\u6d88', value: 3, tagType: 'info' },
  { label: '\u5df2\u5b8c\u6210', value: 4, tagType: 'primary' },
  { label: '\u9000\u6b3e\u4e2d', value: 5, tagType: 'warning' },
  { label: '\u5df2\u9000\u6b3e', value: 6, tagType: 'danger' }
];

const payStatusOptions = [
  { label: '\u672a\u652f\u4ed8', value: 1, tagType: 'warning' },
  { label: '\u5df2\u652f\u4ed8', value: 2, tagType: 'success' },
  { label: '\u652f\u4ed8\u5931\u8d25', value: 3, tagType: 'danger' },
  { label: '\u5df2\u9000\u6b3e', value: 4, tagType: 'info' }
];

const loading = ref(false);
const rows = ref([]);
const filters = reactive({ phone: '', orderType: '', status: '', payStatus: '', startDate: '', endDate: '' });
const pagination = reactive({ page: DEFAULT_PAGE, pageSize: DEFAULT_PAGE_SIZE, total: 0 });

async function loadRows() {
  loading.value = true;
  try {
    const data = await listOrders({
      ...filters,
      page: pagination.page,
      pageSize: pagination.pageSize
    });
    rows.value = data.list || [];
    pagination.total = data.total || rows.value.length;
  } catch (error) {
    showError(error, '\u8ba2\u5355\u5217\u8868\u52a0\u8f7d\u5931\u8d25');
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
  filters.orderType = '';
  filters.status = '';
  filters.payStatus = '';
  filters.startDate = '';
  filters.endDate = '';
  handleSearch();
}

function handleSizeChange() {
  pagination.page = DEFAULT_PAGE;
  loadRows();
}

onMounted(loadRows);
</script>

<style scoped>
.amount-sub {
  margin-top: 2px;
  font-size: 12px;
}
</style>
