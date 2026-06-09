import { createRouter, createWebHistory } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useAuthStore } from '../stores/auth';
import AdminLayout from '../layouts/AdminLayout.vue';
import LoginView from '../views/LoginView.vue';
import DashboardView from '../views/dashboard/DashboardView.vue';
import MembersView from '../views/members/MembersView.vue';
import CourseTemplatesView from '../views/courses/CourseTemplatesView.vue';
import CourseSessionsView from '../views/courses/CourseSessionsView.vue';
import CoachesView from '../views/coaches/CoachesView.vue';
import CoachSchedulesView from '../views/schedules/CoachSchedulesView.vue';
import BookingsView from '../views/bookings/BookingsView.vue';
import OrdersView from '../views/orders/OrdersView.vue';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { public: true, title: '\u7ba1\u7406\u5458\u767b\u5f55' }
  },
  {
    path: '/',
    component: AdminLayout,
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'dashboard', component: DashboardView, meta: { title: '\u6570\u636e\u6982\u89c8' } },
      { path: 'members', name: 'members', component: MembersView, meta: { title: '\u4f1a\u5458\u7ba1\u7406' } },
      { path: 'courses/templates', name: 'courseTemplates', component: CourseTemplatesView, meta: { title: '\u8bfe\u7a0b\u6a21\u677f' } },
      { path: 'courses/sessions', name: 'courseSessions', component: CourseSessionsView, meta: { title: '\u8bfe\u7a0b\u573a\u6b21' } },
      { path: 'coaches', name: 'coaches', component: CoachesView, meta: { title: '\u6559\u7ec3\u7ba1\u7406' } },
      { path: 'coach-schedules', name: 'coachSchedules', component: CoachSchedulesView, meta: { title: '\u6392\u73ed\u7ba1\u7406' } },
      { path: 'bookings', name: 'bookings', component: BookingsView, meta: { title: '\u9884\u7ea6\u7ba1\u7406' } },
      { path: 'orders', name: 'orders', component: OrdersView, meta: { title: '\u8ba2\u5355\u7ba1\u7406' } }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();

  if (!to.meta.public && !auth.isLoggedIn) {
    return {
      path: '/login',
      query: { redirect: to.fullPath }
    };
  }

  if (to.path === '/login' && auth.isLoggedIn) {
    return '/dashboard';
  }

  if (!to.meta.public && auth.isLoggedIn) {
    try {
      await auth.ensureProfile();
    } catch (error) {
      auth.logout();
      ElMessage.error(error.message || '\u767b\u5f55\u72b6\u6001\u5df2\u5931\u6548');
      return {
        path: '/login',
        query: { redirect: to.fullPath }
      };
    }
  }

  return true;
});

export default router;
