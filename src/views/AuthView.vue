<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { UserRound, LockKeyhole, Eye, EyeOff } from '@lucide/vue'
import {
  type FieldValidateError,
  Form as VanForm,
  Field as VanField,
  Button as VanButton,
} from 'vant'
import 'vant/es/form/style'
import 'vant/es/field/style'
import 'vant/es/button/style'
import { isDemo } from '../config'
import { useCommunityStore } from '../stores/community'

import { authError } from '../api/auth'

const route = useRoute()
const router = useRouter()
const store = useCommunityStore()
const registering = computed(() => route.name === 'register')
const heading = computed(() => {
  if (!isDemo) return registering.value ? '加入面试星球' : '欢迎回来'
  if (registering.value) return '注册体验账号'
  return store.user ? '切换体验账号' : '登录体验账号'
})
const account = ref('')
const password = ref('')
const confirmPassword = ref('')
const visible = ref(false)
const pending = ref(false)
const errorMessage = ref('')
const errors = ref<FieldValidateError[]>([])
const fieldNames: Record<string, string> = {
  account: isDemo ? '本机昵称' : '用户名',
  password: isDemo ? '演示密码' : '密码',
  confirm: '确认密码',
}

function focusField(name?: string) {
  document.getElementById('auth-' + name)?.focus()
}

function chooseNickname(event: Event) {
  const select = event.target as HTMLSelectElement
  account.value = select.value
  select.value = ''
  password.value = ''
  visible.value = false
  focusField('password')
}

async function onFailed(result: { errors: FieldValidateError[] }) {
  visible.value = false
  errors.value = result.errors
  await nextTick()
  focusField(errors.value[0]?.name)
}

const matches = (value: string) => value === password.value
const validName = (value: string) => /^[\p{L}\p{N}_-]{2,14}$/u.test(value.trim().normalize('NFKC'))
const validPassword = (value: string) => value.length >= 8 && value.length <= 128 && !!value.trim()

watch([account, password, confirmPassword, registering], () => {
  errors.value = []
  errorMessage.value = ''
})

watch(registering, () => {
  password.value = ''
  confirmPassword.value = ''
  visible.value = false
})

async function enter() {
  if (pending.value) return
  pending.value = true
  errorMessage.value = ''
  const redirect = route.query.redirect
  const valid =
    typeof redirect === 'string' &&
    /^\/(?![\\/])/.test(redirect) &&
    !router.resolve(redirect).meta.authPage
  try {
    await store.signIn(registering.value ? 'register' : 'login', account.value, password.value)
    password.value = ''
    confirmPassword.value = ''
    await router.replace(valid ? redirect : '/me')
  } catch (error) {
    visible.value = false
    errorMessage.value = authError(error)
  } finally {
    pending.value = false
  }
}
</script>
<template>
  <section class="auth">
    <div class="container">
      <div class="form-area panel">
        <h1>{{ heading }}</h1>
        <p v-if="isDemo">
          {{ store.persistent ? '账号仅在此浏览器有效。' : '刷新后账号会清空。' }}请使用测试密码。
        </p>
        <p v-else>
          {{ registering ? '注册成功后将自动登录。' : '登录后可在个人主页查看收藏和喜欢。' }}
        </p>
        <div v-if="route.query.expired === '1' && !registering" role="status" class="expired">
          登录已失效，请重新登录后继续。
        </div>
        <VanForm :key="route.path" :disabled="pending" @submit="enter" @failed="onFailed">
          <div v-if="errors.length" role="alert" class="validation">
            请检查
            <button
              v-for="error of errors"
              :key="error.name"
              type="button"
              @click="focusField(error.name)"
            >
              {{ fieldNames[error.name || ''] }}
            </button>
          </div>
          <div class="account-label">
            <label for="auth-account">{{ fieldNames.account }}</label>
            <select
              v-if="isDemo && !registering && store.demoNicknames.length"
              aria-label="选择本机账号"
              :disabled="pending"
              @change="chooseNickname"
            >
              <option value="" disabled selected>选择本机账号</option>
              <option v-for="name in store.demoNicknames" :key="name" :value="name">
                {{ name }}
              </option>
            </select>
          </div>
          <VanField
            id="auth-account"
            v-model="account"
            name="account"
            maxlength="14"
            :autocomplete="isDemo ? 'off' : 'username'"
            :placeholder="
              registering
                ? '设置' + fieldNames.account + '（2–14 个字）'
                : '输入' + fieldNames.account
            "
            :rules="[
              {
                validator: validName,
                message: '限 2–14 个字，可用中文、字母、数字、下划线和短横线',
              },
            ]"
          >
            <template #left-icon><UserRound aria-hidden="true" :size="18" /></template>
          </VanField>
          <label for="auth-password">{{ fieldNames.password }}</label>
          <VanField
            id="auth-password"
            v-model="password"
            name="password"
            :type="visible ? 'text' : 'password'"
            :autocomplete="isDemo ? 'off' : registering ? 'new-password' : 'current-password'"
            :placeholder="
              registering
                ? '设置' + fieldNames.password + '（8–128 位）'
                : '输入' + fieldNames.password
            "
            :rules="[{ validator: validPassword, message: '请输入 8–128 位密码，不能全为空格' }]"
          >
            <template #left-icon><LockKeyhole aria-hidden="true" :size="18" /></template>
            <template #right-icon
              ><button
                class="reveal"
                type="button"
                :aria-label="visible ? '隐藏密码' : '显示密码'"
                @click="visible = !visible"
              >
                <EyeOff v-if="visible" aria-hidden="true" :size="17" /><Eye
                  v-else
                  aria-hidden="true"
                  :size="17"
                /></button
            ></template>
          </VanField>
          <template v-if="registering">
            <label for="auth-confirm">确认密码</label>
            <VanField
              id="auth-confirm"
              v-model="confirmPassword"
              name="confirm"
              type="password"
              :autocomplete="isDemo ? 'off' : 'new-password'"
              :placeholder="'再次输入' + fieldNames.password"
              :rules="[{ validator: matches, message: '两次密码不一致' }]"
            >
              <template #left-icon><LockKeyhole aria-hidden="true" :size="18" /></template>
            </VanField>
          </template>
          <div v-if="errorMessage" class="auth-error" role="alert">{{ errorMessage }}</div>
          <VanButton
            native-type="submit"
            :loading="pending"
            :loading-text="registering ? '注册中…' : '登录中…'"
            type="primary"
            block
            class="primary"
            >{{ registering ? '注册并登录' : '登录' }}</VanButton
          >
        </VanForm>
        <div class="switch">
          {{ registering ? '已有账号？' : '还没有账号？' }}
          <RouterLink :to="{ name: registering ? 'login' : 'register', query: route.query }">{{
            registering ? '去登录' : '立即注册'
          }}</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
<style scoped>
.auth {
  display: flex;
  align-items: center;
  min-height: calc(100dvh - var(--header-height));
  padding: 38px 0;
  background: #030414 url('../assets/journey.webp') 35% center / cover no-repeat;
}
.container {
  display: flex;
  justify-content: flex-end;
}
.form-area {
  width: 428px;
  margin-right: 4%;
  padding: 38px 40px 32px;
  background: linear-gradient(132deg, #1c2036e8, #0e1121eb 75%);
  backdrop-filter: blur(22px);
  border: 1px solid #999def45;
  border-radius: 22px;
  box-shadow:
    0 25px 80px #01020d55,
    0 0 80px #7755fa0d;
  --van-button-primary-background: var(--gradient);
  --van-button-primary-border-color: transparent;
  --van-field-input-text-color: var(--text);
  --van-field-input-error-text-color: var(--text);
  --van-field-placeholder-text-color: var(--muted);
  --van-field-error-message-color: var(--danger);
  --van-field-error-message-font-size: 13px;
}
h1 {
  font-size: 28px;
  letter-spacing: 0.6px;
}
.form-area p {
  margin: 8px 0 26px;
  color: var(--body);
}
label {
  display: block;
  margin: 18px 0 8px;
  font-weight: 500;
  color: #e3e7fd;
}
.account-label {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.account-label label {
  margin-top: 0;
}
.account-label select {
  color: var(--primary);
  max-width: 60%;
  padding: 0 2px;
  background: transparent;
  font-size: 13px;
  border: 0;
  border-radius: 5px;
}
.account-label option {
  background: var(--surface);
  color: var(--text);
}
.van-cell {
  padding: 11px 14px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--input);
  font-size: 15px;
  transition:
    border-color var(--speed),
    box-shadow var(--speed);
}
.van-cell:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--tint);
}
.van-cell:has(.van-field__error-message) {
  border-color: #a96280;
}
.van-cell::after {
  display: none;
}
.van-cell :deep(input) {
  outline: none;
}
.van-cell :deep(.van-field__left-icon),
.van-cell :deep(.van-field__right-icon) {
  display: flex;
  align-items: flex-start;
  color: var(--muted);
}
.van-cell :deep(.van-field__left-icon) {
  padding-top: 3px;
  margin-right: 11px;
}
.van-cell :deep(.van-field__right-icon) {
  padding: 0;
  margin: 0;
}
.van-cell :deep(.van-field__error-message) {
  margin-top: 6px;
  line-height: 1.5;
}
.reveal {
  padding: 4px 6px 3px;
  border-radius: 5px;
}
.reveal:hover {
  color: var(--primary);
}
.van-button {
  margin-top: 26px;
  height: 46px;
  font-size: 16px;
  border-radius: 10px;
}
.van-button:focus-visible {
  outline: 3px solid #b5abff;
  outline-offset: 4px;
}
.expired {
  border-radius: 9px;
  background: var(--tint);
  color: #d1c5ff;
  padding: 10px 14px;
  margin-bottom: 16px;
}
.auth-error,
.validation {
  background: #f36d8c12;
  color: var(--danger);
  padding: 10px 14px;
  border-radius: 9px;
  font-size: 13px;
  margin-top: 18px;
}
.validation button {
  text-decoration: underline;
  text-underline-offset: 3px;
  margin-left: 6px;
}
.switch {
  text-align: center;
  margin-top: 22px;
  color: var(--body);
}
.switch a {
  color: var(--primary);
  font-weight: 600;
  margin-left: 5px;
}
.switch a:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
@media (max-height: 760px) {
  .auth {
    padding: 22px 0;
  }
  .form-area {
    padding-block: 26px;
  }
  .form-area p {
    margin-bottom: 18px;
  }
}

@media (max-width: 979px) {
  .form-area {
    margin: 0;
    max-width: 100%;
  }
  .auth {
    background-position: 30% center;
  }
}
@media (max-width: 740px) {
  .auth {
    align-items: flex-start;
    padding: clamp(80px, 22svh, 210px) 0 calc(36px + env(safe-area-inset-bottom));
    background:
      linear-gradient(180deg, transparent 90px, #07091a55 200px, #090b15 410px),
      #090b15 url('../assets/journey.webp') 17% top / auto 435px no-repeat;
  }
  .container {
    justify-content: center;
  }
  .form-area {
    padding: 26px clamp(18px, 5.8vw, 34px);
    border-radius: 18px;
  }
  h1 {
    font-size: 24px;
  }
  .form-area p {
    font-size: 13px;
    margin-bottom: 20px;
  }
  .van-cell {
    font-size: 16px;
    padding-inline: 12px;
  }
  .van-cell :deep(input) {
    font-size: 16px;
  }
  .van-cell :deep(input::placeholder) {
    font-size: 14px;
  }
  .reveal {
    padding: 10px;
    margin: -6px;
  }
  .switch {
    margin-top: 12px;
  }
  .switch a {
    display: inline-block;
    padding-block: 10px;
  }
  .account-label select {
    max-width: 58%;
  }
}
@media (max-width: 740px) and (max-height: 740px) {
  .auth {
    padding-top: clamp(18px, 10svh, 75px);
  }
  .form-area {
    padding-block: 20px 12px;
  }
  .form-area p {
    margin-bottom: 16px;
  }
  label {
    margin-top: 14px;
  }
  .van-button {
    margin-top: 19px;
  }
}
@media (max-height: 480px) {
  .auth {
    padding-block: 14px;
  }
}
</style>
