import { createRouter, createWebHistory } from 'vue-router';
import { restore, session } from '@/services/session';
import ApplicationsView from '@/views/ApplicationsView.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/applications' },
    { path: '/applications/:id?', name: 'applications', component: ApplicationsView, props: true },
    { path: '/developers/:id?', name: 'developers', component: () => import('@/views/DevelopersView.vue'), props: true },
    { path: '/followers', name: 'followers', component: () => import('@/views/FollowersView.vue') },
    { path: '/users', name: 'users', component: () => import('@/views/UsersView.vue') },
    { path: '/statistics', name: 'stats', component: () => import('@/views/StatsView.vue') },
    { path: '/articles', name: 'articles', component: () => import('@/views/ArticlesView.vue') },
    { path: '/seo', name: 'seo', component: () => import('@/views/SeoView.vue') },
    { path: '/guide', name: 'guide', component: () => import('@/views/GuideView.vue') },
    { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue') },
    { path: '/:rest(.*)*', redirect: '/applications' },
  ],
});

router.beforeEach(async (to) => {
  await restore();
  if (to.name !== 'login' && !session.user) return { name: 'login', query: { redirect: to.fullPath } };
  return true;
});
