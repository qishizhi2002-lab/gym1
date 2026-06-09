<template>
  <el-container class="admin-layout">
    <el-aside class="admin-aside" width="232px">
      <div class="brand">
        <div class="brand-mark">G</div>
        <div>
          <div class="brand-title">{{ copy.brandTitle }}</div>
          <div class="brand-subtitle">Gym Admin</div>
        </div>
      </div>

      <el-menu :default-active="$route.path" router class="side-menu">
        <template v-for="item in menuItems" :key="item.path || item.index">
          <el-sub-menu v-if="item.children" :index="item.index">
            <template #title>
              <el-icon><component :is="item.icon" /></el-icon>
              <span>{{ item.label }}</span>
            </template>
            <el-menu-item v-for="child in item.children" :key="child.path" :index="child.path">
              {{ child.label }}
            </el-menu-item>
          </el-sub-menu>
          <el-menu-item v-else :index="item.path">
            <el-icon><component :is="item.icon" /></el-icon>
            <span>{{ item.label }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="admin-header">
        <div>
          <el-breadcrumb separator="/" class="breadcrumb">
            <el-breadcrumb-item>{{ copy.brandTitle }}</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
          <div class="header-title">{{ currentTitle }}</div>
        </div>
        <el-dropdown>
          <span class="admin-user">
            {{ auth.admin?.realName || auth.admin?.username || copy.admin }}
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item disabled>{{ roleText }}</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">{{ copy.logout }}</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>

      <el-main class="admin-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import {
  ArrowDown,
  Avatar,
  Calendar,
  DataLine,
  Document,
  Notebook,
  Tickets,
  User
} from '@element-plus/icons-vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const copy = {
  brandTitle: '\u5065\u8eab\u623f\u540e\u53f0',
  admin: '\u7ba1\u7406\u5458',
  logout: '\u9000\u51fa\u767b\u5f55',
  noRole: '\u6682\u65e0\u89d2\u8272'
};

const menuItems = [
  { path: '/dashboard', label: '\u6570\u636e\u6982\u89c8', icon: DataLine },
  { path: '/members', label: '\u4f1a\u5458\u7ba1\u7406', icon: User },
  {
    index: '/courses',
    label: '\u8bfe\u7a0b\u7ba1\u7406',
    icon: Notebook,
    children: [
      { path: '/courses/templates', label: '\u8bfe\u7a0b\u6a21\u677f' },
      { path: '/courses/sessions', label: '\u8bfe\u7a0b\u573a\u6b21' }
    ]
  },
  { path: '/coaches', label: '\u6559\u7ec3\u7ba1\u7406', icon: Avatar },
  { path: '/coach-schedules', label: '\u6392\u73ed\u7ba1\u7406', icon: Calendar },
  { path: '/bookings', label: '\u9884\u7ea6\u7ba1\u7406', icon: Tickets },
  { path: '/orders', label: '\u8ba2\u5355\u7ba1\u7406', icon: Document }
];

const currentTitle = computed(() => route.meta.title || '\u540e\u53f0\u7ba1\u7406');
const roleText = computed(() => (auth.roles.length ? auth.roles.join(', ') : copy.noRole));

function handleLogout() {
  auth.logout();
  router.replace('/login');
}
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
}

.admin-aside {
  border-right: 1px solid #e5e7eb;
  background: #ffffff;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 72px;
  padding: 0 20px;
  border-bottom: 1px solid #e5e7eb;
}

.brand-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #0f766e;
  color: #ffffff;
  font-weight: 800;
}

.brand-title {
  color: #17202a;
  font-size: 16px;
  font-weight: 800;
}

.brand-subtitle {
  margin-top: 2px;
  color: #94a3b8;
  font-size: 12px;
}

.side-menu {
  border-right: 0;
  padding: 12px;
}

.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 72px;
  border-bottom: 1px solid #e5e7eb;
  background: #ffffff;
}

.breadcrumb {
  margin-bottom: 6px;
}

.header-title {
  color: #17202a;
  font-size: 18px;
  font-weight: 800;
}

.admin-user {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #334155;
  cursor: pointer;
}

.admin-main {
  padding: 24px;
  background: #f4f7fb;
}
</style>
