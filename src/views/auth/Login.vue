`<template>
    <div class="login-container">
        <el-card class="login-card">
            <template #header>
                <h2 class="login-title">网络安全公告管理系统</h2>
            </template>

            <el-form ref="loginFormRef" :model="loginForm" :rules="loginRules" class="login-form">
                <el-form-item prop="username">
                    <el-input v-model="loginForm.username" placeholder="用户名" prefix-icon="User" />
                </el-form-item>

                <el-form-item prop="password">
                    <el-input v-model="loginForm.password" type="password" placeholder="密码" prefix-icon="Lock"
                        @keyup.enter="handleLogin" />
                </el-form-item>

                <el-form-item>
                    <el-button type="primary" :loading="loading" class="login-button" @click="handleLogin">
                        登录
                    </el-button>
                </el-form-item>
            </el-form>
        </el-card>
    </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const loginFormRef = ref(null)
const loading = ref(false)

const loginForm = reactive({
    username: '',
    password: ''
})

const loginRules = {
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' }
    ]
}

import { useUserStore } from '@/stores/user'
const userStore = useUserStore()

const handleLogin = async () => {
    if (!loginFormRef.value) return

    try {
        await loginFormRef.value.validate()
        loading.value = true
        
        // 调用登录接口
        await userStore.login(loginForm.username, loginForm.password)
        
        ElMessage.success('登录成功')

        // 跳转到之前想要访问的页面或公告列表页
        const redirect = route.query.redirect || '/announcement/list'
        router.push(redirect)
    } catch (error) {
        ElMessage.error('登录失败：' + (error.message || '用户名或密码错误'))
    } finally {
        loading.value = false
    }
}
</script>

<style scoped>
.login-container {
    height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: #f0f2f5;
}

.login-card {
    width: 100%;
    max-width: 400px;
}

.login-title {
    text-align: center;
    color: #303133;
    margin: 0;
    font-size: 24px;
}

.login-form {
    padding: 20px 0;
}

.login-button {
    width: 100%;
}
</style>`
