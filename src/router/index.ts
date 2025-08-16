import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('../views/HomeView.vue')
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/LoginView.vue')
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: () => import('../views/DashboardView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/attendance',
      name: 'Attendance',
      component: () => import('../views/AttendanceView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/induction',
      name: 'Induction',
      component: () => import('../views/InductionView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/campus-tour',
      name: 'CampusTour',
      component: () => import('../views/CampusTourView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/reports',
      name: 'Reports',
      component: () => import('../views/ReportsView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/qr-scanner',
      name: 'QRScanner',
      component: () => import('../views/QRScannerView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/qr-generator',
      name: 'QRGenerator',
      component: () => import('../views/QRGeneratorView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/student-qr',
      name: 'StudentQR',
      component: () => import('../views/StudentQRView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/instructor-scanner',
      name: 'InstructorScanner',
      component: () => import('../views/InstructorScannerView.vue'),
      meta: { requiresAuth: true }
    },
  ],
})

// Navigation guard for authentication
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('cba_token')
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const publicRoutes = ['/', '/login']
  
  if (requiresAuth && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/dashboard')
  } else if (!publicRoutes.includes(to.path) && !token) {
    // Redirect to home for unauthenticated users trying to access protected routes
    next('/')
  } else {
    next()
  }
})

export default router
