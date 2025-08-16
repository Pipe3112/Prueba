<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h1>Dashboard</h1>
      <p>Bienvenido, {{ user?.nombre }} {{ user?.apellido }}</p>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-content">
          <h3>Asistencias Hoy</h3>
          <p class="stat-number">{{ todayAttendance }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">📅</div>
        <div class="stat-content">
          <h3>Eventos Activos</h3>
          <p class="stat-number">{{ activeEvents }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">🎯</div>
        <div class="stat-content">
          <h3>Porcentaje Asistencia</h3>
          <p class="stat-number">{{ attendancePercentage }}%</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div class="stat-content">
          <h3>Total Usuarios</h3>
          <p class="stat-number">{{ totalUsers }}</p>
        </div>
      </div>
    </div>

    <div class="quick-actions">
      <h2>Acciones Rápidas</h2>
      <div class="actions-grid">
        <router-link to="/qr-scanner" class="action-card">
          <div class="action-icon">📱</div>
          <h3>Escanear QR</h3>
          <p>Registrar asistencia con código QR</p>
        </router-link>
        
        <router-link to="/student-qr" class="action-card special" v-if="user?.rol === 'aprendiz'">
          <div class="action-icon">🎯</div>
          <h3>Mi QR Personal</h3>
          <p>Genera tu QR para asistencia</p>
        </router-link>
        
        <router-link to="/induction" class="action-card" v-if="user?.rol === 'aprendiz'">
          <div class="action-icon">🎓</div>
          <h3>Semana Inducción</h3>
          <p>Registro para nuevos aprendices</p>
        </router-link>
        
        <router-link to="/campus-tour" class="action-card">
          <div class="action-icon">🗺️</div>
          <h3>Recorrido Virtual</h3>
          <p>Explorar el campus CBA</p>
        </router-link>
        
        <router-link to="/qr-generator" class="action-card special" v-if="user?.rol !== 'aprendiz'">
          <div class="action-icon">🎯</div>
          <h3>Generar QR</h3>
          <p>Crear códigos QR para eventos</p>
        </router-link>
        
        <router-link to="/reports" class="action-card" v-if="user?.rol !== 'aprendiz'">
          <div class="action-icon">📈</div>
          <h3>Reportes</h3>
          <p>Ver estadísticas y reportes</p>
        </router-link>
      </div>
    </div>

    <div class="recent-activity">
      <h2>Actividad Reciente</h2>
      <div class="activity-list">
        <div v-for="activity in recentActivities" :key="activity.id" class="activity-item">
          <div class="activity-icon">{{ activity.icon }}</div>
          <div class="activity-content">
            <h4>{{ activity.title }}</h4>
            <p>{{ activity.description }}</p>
            <span class="activity-time">{{ formatTime(activity.timestamp) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { User } from '../types'

const user = ref<User | null>(null)
const todayAttendance = ref(12)
const activeEvents = ref(5)
const attendancePercentage = ref(87)
const totalUsers = ref(245)

const recentActivities = ref([
  {
    id: 1,
    icon: '✅',
    title: 'Asistencia Registrada',
    description: 'Clase de Biotecnología - Laboratorio A',
    timestamp: new Date(Date.now() - 30 * 60 * 1000)
  },
  {
    id: 2,
    icon: '📱',
    title: 'QR Escaneado',
    description: 'Evento: Conferencia de Innovación',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
  },
  {
    id: 3,
    icon: '🗺️',
    title: 'Recorrido Completado',
    description: 'Tour virtual del campus',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000)
  }
])

onMounted(() => {
  const userData = localStorage.getItem('cba_user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
})

const formatTime = (timestamp: Date) => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  
  if (minutes < 60) {
    return `Hace ${minutes} minutos`
  } else if (hours < 24) {
    return `Hace ${hours} horas`
  } else {
    return timestamp.toLocaleDateString()
  }
}
</script>

<style scoped>
/* Sin estilos - estructura básica */
</style>
