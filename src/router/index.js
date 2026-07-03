import { createRouter, createWebHashHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue';

const defaultTitle = 'SAT20 / SatoshiNet — Bitcoin-Native Execution Layer';

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomePage,
    meta: {
      title: defaultTitle
    }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
    meta: {
      title: defaultTitle
    }
  }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }

    return { top: 0 };
  }
});

router.beforeEach((to, from, next) => {
  document.title = to.meta.title || defaultTitle;
  next();
});

export default router;
