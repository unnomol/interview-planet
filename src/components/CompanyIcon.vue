<script setup lang="ts">
defineProps<{ name: string }>()
</script>
<template>
  <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
    <g v-if="name === '字节跳动'">
      <path fill="#3455f2" d="M3 13l6 1v22l-6-1z" />
      <path fill="#02c4c7" d="M12 3l6 1v26l-6-1z" />
      <path fill="#3768ff" d="M21 12l6-1v26l-6 1z" />
      <path fill="#00c6bc" d="M30 7l6-1v24l-6 1z" />
    </g>
    <g v-else-if="name === '腾讯'">
      <path fill="#ffb800" d="M11 30c-9 5-5 9 9 6 14 3 18-1 9-6Z" />
      <path fill="#111" d="M8 19C8-2 32-2 32 19c8 12 4 15 1 9-4 11-22 11-26 0-3 6-7 3 1-9Z" />
      <ellipse cx="20" cy="26" rx="10" ry="8.5" fill="#fff" />
      <ellipse cx="16.4" cy="11" rx="2.7" ry="4" fill="white" />
      <ellipse cx="23.6" cy="11" rx="2.7" ry="4" fill="white" />
      <ellipse cx="17.5" cy="12" rx="1.25" ry="2.1" />
      <ellipse cx="22.5" cy="12" rx="1.25" ry="2.1" />
      <path fill="#ffb400" d="M10 17q10-5.5 20 0-10 5.5-20 0" />
      <path fill="#ff3337" d="M7 18q13 5 26 0l.4 4q-8 3-17 2v6h-6v-7L7 22Z" />
    </g>
    <g v-else-if="name === '阿里巴巴'">
      <rect x="1" y="1" width="38" height="38" rx="10" fill="#ff7300" />
      <path
        fill="white"
        d="M5 23C9 14 27 6 33 12q4 4-3 11 3-6-1-9C24 12 12 17 9 22q-2 5 6 4c5 0 10-3 15-7-6 8-18 13-24 9-2-1-2-3-1-5m8-3q6-5 14-5-4 2-5 7l-2-2q-3 3-7 0"
      />
    </g>
    <g v-else-if="name === '百度'" fill="#3046ef">
      <ellipse cx="6" cy="15" rx="4" ry="6" transform="rotate(-15 6 15)" />
      <ellipse cx="15" cy="9" rx="4" ry="6" />
      <ellipse cx="25" cy="9" rx="4" ry="6" />
      <ellipse cx="34" cy="15" rx="4" ry="6" transform="rotate(15 34 15)" />
      <path d="M7 26q13-21 26 0c8 13-6 10-13 9-7 1-21 4-13-9" />
      <text x="20" y="32" text-anchor="middle" font-size="15" fill="white" font-weight="bold">
        du
      </text>
    </g>
    <g v-else>
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="10"
        :fill="name === '美团' ? '#ffda22' : '#ff2442'"
      />
      <text
        x="20"
        y="21"
        text-anchor="middle"
        dominant-baseline="central"
        :font-size="name === '美团' ? 15 : 11"
        font-weight="900"
        :fill="name === '美团' ? '#141414' : 'white'"
      >
        {{ name }}
      </text>
    </g>
  </svg>
</template>
