import { defineStore } from 'pinia';
import request from '../utils/request';

const TOKEN_KEY = 'gym_admin_token';
const ADMIN_KEY = 'gym_admin_profile';

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch (error) {
    return null;
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || '',
    admin: readJson(ADMIN_KEY),
    profileLoaded: Boolean(readJson(ADMIN_KEY))
  }),

  getters: {
    isLoggedIn: (state) => Boolean(state.token),
    roles: (state) => state.admin?.roles || []
  },

  actions: {
    setSession(token, admin) {
      this.token = token;
      this.admin = admin;
      this.profileLoaded = Boolean(admin);
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(ADMIN_KEY, JSON.stringify(admin || null));
    },

    async login(payload) {
      const data = await request.post('/admin/login', payload);
      this.setSession(data.token, data.admin);
      return data.admin;
    },

    async fetchProfile() {
      const data = await request.get('/admin/profile');
      this.admin = data.admin;
      this.profileLoaded = true;
      localStorage.setItem(ADMIN_KEY, JSON.stringify(data.admin || null));
      return data.admin;
    },

    async ensureProfile() {
      if (!this.token) return null;
      if (this.admin && this.profileLoaded) return this.admin;
      return this.fetchProfile();
    },

    logout() {
      this.token = '';
      this.admin = null;
      this.profileLoaded = false;
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ADMIN_KEY);
    }
  }
});
