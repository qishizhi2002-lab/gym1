<template>
  <div class="login-page">
    <el-card class="login-card" shadow="never">
      <div class="login-brand">{{ copy.title }}</div>
      <p class="login-subtitle">{{ copy.subtitle }}</p>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @keyup.enter="handleLogin"
      >
        <el-form-item :label="copy.username" prop="username">
          <el-input v-model.trim="form.username" :placeholder="copy.usernamePlaceholder" />
        </el-form-item>
        <el-form-item :label="copy.password" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            :placeholder="copy.passwordPlaceholder"
            show-password
          />
        </el-form-item>
        <el-button type="primary" class="login-button" :loading="loading" @click="handleLogin">
          {{ copy.login }}
        </el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useAuthStore } from '../stores/auth';

const copy = {
  title: '\u5065\u8eab\u623f\u540e\u53f0\u7ba1\u7406',
  subtitle: '\u8bf7\u8f93\u5165\u7ba1\u7406\u5458\u8d26\u53f7\u767b\u5f55',
  username: '\u8d26\u53f7',
  password: '\u5bc6\u7801',
  usernamePlaceholder: '\u8bf7\u8f93\u5165\u8d26\u53f7',
  passwordPlaceholder: '\u8bf7\u8f93\u5165\u5bc6\u7801',
  login: '\u767b\u5f55',
  success: '\u767b\u5f55\u6210\u529f'
};

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const formRef = ref();
const loading = ref(false);

const form = reactive({
  username: '',
  password: ''
});

const rules = {
  username: [{ required: true, message: copy.usernamePlaceholder, trigger: 'blur' }],
  password: [{ required: true, message: copy.passwordPlaceholder, trigger: 'blur' }]
};

async function handleLogin() {
  await formRef.value?.validate();

  loading.value = true;
  try {
    await auth.login({
      username: form.username,
      password: form.password
    });
    ElMessage.success(copy.success);
    router.replace(route.query.redirect || '/dashboard');
  } catch (error) {
    ElMessage.error(error.message || '\u767b\u5f55\u5931\u8d25');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: #111827;
}

.login-card {
  width: 420px;
  border: 0;
  border-radius: 8px;
}

.login-brand {
  color: #17202a;
  font-size: 24px;
  font-weight: 800;
}

.login-subtitle {
  margin: 8px 0 28px;
  color: #6b7280;
}

.login-button {
  width: 100%;
}
</style>
