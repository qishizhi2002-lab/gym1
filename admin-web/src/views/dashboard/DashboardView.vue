<template>
  <el-card class="page-card" shadow="never">
    <h1 class="page-title">{{ copy.title }}</h1>
    <p class="page-subtitle">{{ copy.subtitle }}</p>
  </el-card>
</template>

<script setup>
const copy = {
  title: '\u6570\u636e\u6982\u89c8',
  subtitle: '\u5c55\u793a\u65b0\u589e\u4f1a\u5458\u3001\u9884\u7ea6\u3001\u5230\u8bfe\u7387\u548c\u8425\u6536\u6570\u636e\u3002\u4e0b\u4e00\u6b65\u63a5\u5165\u770b\u677f\u63a5\u53e3\u3002'
};
</script>
