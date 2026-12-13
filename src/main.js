import { createApp } from 'vue';
import App from './App.vue';
import './assets/main.css';
import { router } from './router';
import { setSessionExpiredHandler } from './services/api';
import { signOut } from './services/session';

setSessionExpiredHandler(() => {
  signOut();
  const { fullPath, name } = router.currentRoute.value;
  if (name !== 'login') router.push({ name: 'login', query: { redirect: fullPath } });
});
createApp(App).use(router).mount('#app');
