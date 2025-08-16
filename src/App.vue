<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import PublicNavbar from './components/PublicNavbar.vue'
import type { User } from './types'

const route = useRoute()
const router = useRouter()
const isAuthenticated = ref(false)
const isPublicPage = ref(false)
const user = ref<User | null>(null)

onMounted(() => {
  // Check if user is authenticated
  const token = localStorage.getItem('cba_token')
  isAuthenticated.value = !!token
  updatePageType()
  if (isAuthenticated.value) {
    const userData = localStorage.getItem('cba_user')
    if (userData) {
      user.value = JSON.parse(userData)
    }
  }
})

// Watch route changes to update page type
watch(route, () => {
  updatePageType()
})

const updatePageType = () => {
  const publicRoutes = ['/', '/login']
  isPublicPage.value = publicRoutes.includes(route.path)
}

const logout = () => {
  localStorage.removeItem('cba_token')
  localStorage.removeItem('cba_user')
  isAuthenticated.value = false
  router.push('/')
}
</script>

<template>
  <div id="app">
    <!-- Public Navbar for home and login pages -->
    <PublicNavbar v-if="isPublicPage" />
    
    <!-- Authenticated Header for system pages -->
    <header class="app-header" v-if="isAuthenticated && !isPublicPage">
      <div class="header-content">
        <div class="logo">
          <h1>CbaPoint 1.0</h1>
          <span>Centro de Biotecnología Agropecuaria</span>
        </div>
        <nav class="main-nav">
          <RouterLink to="/dashboard" class="nav-link">Dashboard</RouterLink>
          <RouterLink to="/attendance" class="nav-link">Asistencia</RouterLink>
          <RouterLink 
            v-if="user && user.rol === 'aprendiz'" 
            to="/student-qr" 
            class="nav-link special"
          >
            Mi QR
          </RouterLink>
          <RouterLink to="/qr-scanner" class="nav-link">Escanear QR</RouterLink>
          <RouterLink 
            v-if="user && user.rol !== 'aprendiz'" 
            to="/qr-generator" 
            class="nav-link special"
          >
            Generar QR
          </RouterLink>
          <RouterLink to="/campus-tour" class="nav-link">Recorrido</RouterLink>
          <RouterLink to="/reports" class="nav-link">Reportes</RouterLink>
          <button @click="logout" class="logout-btn">Salir</button>
        </nav>
      </div>
    </header>
    
    <main class="main-content" :class="{ 'public-page': isPublicPage }">
      <RouterView />
    </main>
  </div>
</template>

<style>
/* Navbar funcional sin diseño */
.app-header {
  display: block;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.main-nav {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-link {
  text-decoration: none;
}

.logout-btn {
  cursor: pointer;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
  }
  
  .main-nav {
    flex-wrap: wrap;
  }
}
</style>
