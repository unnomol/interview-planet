<script setup lang="ts">
import { logoUrl } from '../config'
import { computed } from 'vue'
import { coverLicenses } from '../data/interviews'
import { ArrowLeft, Camera } from '@lucide/vue'
import { useRoute, useRouter } from 'vue-router'
import { useCommunityStore } from '../stores/community'
import ExploreAside from '../components/ExploreAside.vue'
import PostActions from '../components/PostActions.vue'
import PostByline from '../components/PostByline.vue'
import PostCover from '../components/PostCover.vue'
import PostTags from '../components/PostTags.vue'

const store = useCommunityStore()
const router = useRouter()
const route = useRoute()
const post = computed(() => store.posts.find((item) => item.id === route.params.id))

function goBack() {
  if (window.history.state?.back) router.back()
  else router.push('/')
}
</script>
<template>
  <div class="layout">
    <article v-if="post" class="panel">
      <button class="back" @click="goBack"><ArrowLeft aria-hidden="true" :size="17" />返回</button>
      <div class="intro">
        <div>
          <PostTags :post="post" />
          <h1>{{ post.title }}</h1>
          <PostByline :post="post" />
        </div>
        <PostCover v-if="post.cover" :cover="post.cover" expandable />
      </div>
      <p>{{ post.summary }}</p>
      <section v-for="[heading, content] in post.sections" :key="heading">
        <h2>{{ heading }}</h2>
        <p>{{ content }}</p>
      </section>
      <div v-if="post.cover?.credit" class="credit">
        <Camera :size="15" aria-hidden="true" />封面摄影
        <a :href="post.cover.credit.source" target="_blank" rel="noopener noreferrer">{{
          post.cover.credit.author
        }}</a>
        <span>·</span>
        <a
          :href="coverLicenses[post.cover.credit.license]"
          target="_blank"
          rel="noopener noreferrer"
          >{{ post.cover.credit.license }}</a
        >
      </div>
      <footer>
        <button class="back" @click="goBack"><ArrowLeft aria-hidden="true" :size="17" />返回</button
        ><PostActions :post="post" />
      </footer>
    </article>
    <section v-else class="panel empty">
      <img :src="logoUrl" alt="" />
      <p>这篇面经暂时无法查看</p>
      <RouterLink to="/">返回面经广场</RouterLink>
    </section>
    <ExploreAside />
  </div>
</template>
<style scoped>
article {
  padding: 26px clamp(25px, 2.9vw, 40px);
  overflow-wrap: anywhere;
  background:
    radial-gradient(ellipse 70% 360px at top right, #7567d414, transparent), var(--surface);
}
.back {
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--muted);
  min-height: 28px;
}
.back:hover {
  color: var(--primary);
}
.intro {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 21%;
  align-items: center;
  gap: 23px;
  border-bottom: 1px solid var(--border);
  padding: 20px 0 26px;
  margin-bottom: 23px;
}
.intro > div:only-child {
  grid-column: 1 / -1;
}
.credit {
  margin-top: 28px;
  display: flex;
  align-items: center;
  gap: 7px;
  color: var(--muted);
  font-size: 13px;
}
.credit a {
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-color: var(--line);
}
.credit a:hover {
  color: var(--primary);
  text-decoration-color: currentColor;
}
.credit + footer {
  margin-top: 16px;
}
h1 {
  margin: 14px 0 16px;
  font-size: clamp(23px, 2vw, 28px);
  line-height: 1.46;
}
p {
  font-size: 16px;
  line-height: 2;
  color: var(--body);
  white-space: pre-line;
  letter-spacing: 0.25px;
}
h2 {
  display: flex;
  align-items: center;
  gap: 11px;
  font-size: 19px;
  margin: 26px 0 10px;
}
h2::before {
  content: '';
  width: 4px;
  height: 19px;
  background: linear-gradient(#af8cff, #7998ff);
  border-radius: 8px;
}
footer {
  display: flex;
  justify-content: space-between;
  padding-top: 20px;
  margin-top: 32px;
  border-top: 1px solid var(--border);
}

@media (max-width: 620px) {
  article {
    padding: 6px 16px 11px;
  }
  .back {
    min-height: 44px;
  }
  .intro {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    padding: 5px 0 18px;
    margin-bottom: 17px;
  }
  .intro :deep(.cover) {
    overflow: hidden;
    border-radius: 11px;
    background: #090c18;
  }
  .intro :deep(.cover > img) {
    max-height: clamp(185px, 58vw, 280px);
    width: 100%;
    object-fit: contain;
  }
  h1 {
    font-size: 21px;
    line-height: 1.42;
    margin: 12px 0;
  }
  h2 {
    font-size: 18px;
    margin: 21px 0 8px;
    gap: 8px;
  }
  p {
    line-height: 1.9;
    font-size: 15.5px;
  }
  .credit {
    flex-wrap: wrap;
    gap: 4px 7px;
    font-size: 12px;
  }
  footer {
    flex-wrap: wrap;
    gap: 3px 10px;
    align-items: center;
    padding-top: 9px;
    margin-top: 18px;
  }
  footer .back {
    font-size: 13px;
  }
}
</style>
