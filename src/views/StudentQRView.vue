<template>
  <div class="student-qr">
    <div class="qr-header">
      <h1>Mi QR de Asistencia</h1>
      <p>Genera tu código QR personal para que el instructor registre tu asistencia</p>
    </div>

    <div class="qr-content">
      <!-- Current QR Display -->
      <div class="current-qr-section">
        <div class="qr-card">
          <div class="qr-info-header">
            <h3>Tu Código QR Actual</h3>
            <div class="qr-status" :class="{ active: currentQR.active }">
              {{ currentQR.active ? '🟢 Activo' : '🔴 Inactivo' }}
            </div>
          </div>

          <div class="qr-display-container">
            <div class="qr-visual">
              <div class="qr-code-display">
                <!-- Simulación visual del QR personal -->
                <div class="qr-pattern">
                  <div class="qr-squares">
                    <div v-for="i in 49" :key="i" class="qr-square" 
                         :class="{ filled: getQRPattern(i) }"></div>
                  </div>
                </div>
                <div class="qr-center-logo">
                  <span>CBA</span>
                </div>
              </div>
              
              <div class="qr-details">
                <div class="student-info">
                  <h4>{{ user?.nombre || 'Estudiante' }}</h4>
                  <p><strong>Cédula:</strong> {{ user?.cedula }}</p>
                  <p><strong>Ficha:</strong> {{ user?.ficha }}</p>
                  <p><strong>Programa:</strong> {{ user?.programa || 'Biotecnología Agropecuaria' }}</p>
                </div>
                
                <div class="qr-metadata">
                  <p><strong>Código QR:</strong> {{ currentQR.codigo }}</p>
                  <p><strong>Generado:</strong> {{ formatDateTime(currentQR.fechaGeneracion) }}</p>
                  <p><strong>Válido hasta:</strong> {{ formatDateTime(currentQR.fechaExpiracion) }}</p>
                  <p><strong>Ubicación:</strong> {{ currentLocation }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="qr-actions">
            <button @click="regenerateQR" class="action-btn primary" :disabled="loading">
              <span v-if="loading">Generando...</span>
              <span v-else>🔄 Regenerar QR</span>
            </button>
            
            <button @click="shareQR" class="action-btn secondary">
              📤 Compartir
            </button>
            
            <button @click="downloadQR" class="action-btn secondary">
              📥 Descargar
            </button>
            
            <button @click="toggleQRStatus" class="action-btn" 
                    :class="currentQR.active ? 'danger' : 'success'">
              {{ currentQR.active ? '⏸️ Desactivar' : '▶️ Activar' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Instructions for Students -->
      <div class="instructions-section">
        <h3>¿Cómo funciona?</h3>
        <div class="instruction-steps">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-content">
              <h4>Genera tu QR</h4>
              <p>Tu código QR contiene tus datos personales, fecha, hora y ubicación actual</p>
            </div>
          </div>
          
          <div class="step">
            <div class="step-number">2</div>
            <div class="step-content">
              <h4>Muestra al Instructor</h4>
              <p>Presenta tu QR al docente para que lo escanee con su dispositivo</p>
            </div>
          </div>
          
          <div class="step">
            <div class="step-number">3</div>
            <div class="step-content">
              <h4>Asistencia Registrada</h4>
              <p>El instructor escanea tu QR y tu asistencia queda automáticamente registrada</p>
            </div>
          </div>
        </div>
      </div>

      <!-- QR History -->
      <div class="qr-history-section">
        <h3>Historial de QR Generados</h3>
        <div class="history-list">
          <div v-for="qr in qrHistory" :key="qr.id" class="history-item">
            <div class="history-date">
              <div class="date-day">{{ formatDay(qr.fechaGeneracion) }}</div>
              <div class="date-month">{{ formatMonth(qr.fechaGeneracion) }}</div>
            </div>
            
            <div class="history-details">
              <h4>QR de Asistencia</h4>
              <p><strong>Código:</strong> {{ qr.codigo }}</p>
              <p><strong>Hora:</strong> {{ formatTime(qr.fechaGeneracion) }}</p>
              <p><strong>Estado:</strong> 
                <span :class="qr.usado ? 'used' : 'unused'">
                  {{ qr.usado ? 'Usado por instructor' : 'No utilizado' }}
                </span>
              </p>
              <p v-if="qr.instructor"><strong>Escaneado por:</strong> {{ qr.instructor }}</p>
            </div>
            
            <div class="history-status">
              <div class="status-indicator" :class="{ 
                active: qr.activo, 
                used: qr.usado, 
                expired: isExpired(qr.fechaExpiracion) 
              }"></div>
              <span class="status-text">
                {{ getStatusText(qr) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Live Attendance Feed -->
      <div class="live-feed-section">
        <h3>Registro en Tiempo Real</h3>
        <div class="live-feed">
          <div v-for="registro in liveAttendance" :key="registro.id" class="feed-item">
            <div class="feed-icon">✅</div>
            <div class="feed-content">
              <h4>Asistencia Registrada</h4>
              <p>{{ registro.materia }} - {{ registro.instructor }}</p>
              <span class="feed-time">{{ formatTime(registro.fecha) }}</span>
            </div>
            <div class="feed-status success">Confirmado</div>
          </div>
          
          <div v-if="liveAttendance.length === 0" class="no-activity">
            <p>No hay registros de asistencia hoy</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Location Permission Modal -->
    <div v-if="showLocationModal" class="modal-overlay" @click="closeLocationModal">
      <div class="modal-content" @click.stop>
        <h3>Permiso de Ubicación</h3>
        <p>Para generar un QR más preciso, necesitamos acceso a tu ubicación actual.</p>
        <div class="modal-actions">
          <button @click="allowLocation" class="btn primary">Permitir</button>
          <button @click="denyLocation" class="btn secondary">Continuar sin ubicación</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import type { User } from '../types'

interface StudentQR {
  id: string
  codigo: string
  fechaGeneracion: Date
  fechaExpiracion: Date
  activo: boolean
  usado: boolean
  instructor?: string
  ubicacion?: string
}

const user = ref<User | null>(null)
const loading = ref(false)
const showLocationModal = ref(false)
const currentLocation = ref('Ubicación no disponible')

const currentQR = ref<StudentQR>({
  id: '1',
  codigo: '',
  fechaGeneracion: new Date(),
  fechaExpiracion: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 horas
  activo: true,
  usado: false
})

const qrHistory = ref<StudentQR[]>([
  {
    id: '2',
    codigo: 'STU-2024-001-1234567890',
    fechaGeneracion: new Date(Date.now() - 2 * 60 * 60 * 1000),
    fechaExpiracion: new Date(Date.now() + 22 * 60 * 60 * 1000),
    activo: false,
    usado: true,
    instructor: 'Prof. María González',
    ubicacion: 'Laboratorio A'
  },
  {
    id: '3',
    codigo: 'STU-2024-002-1234567890',
    fechaGeneracion: new Date(Date.now() - 24 * 60 * 60 * 1000),
    fechaExpiracion: new Date(Date.now() - 1 * 60 * 60 * 1000),
    activo: false,
    usado: false,
    ubicacion: 'Aula 201'
  }
])

const liveAttendance = ref([
  {
    id: 1,
    materia: 'Biotecnología Aplicada',
    instructor: 'Prof. María González',
    fecha: new Date(Date.now() - 30 * 60 * 1000)
  },
  {
    id: 2,
    materia: 'Microbiología',
    instructor: 'Prof. Carlos Ruiz',
    fecha: new Date(Date.now() - 2 * 60 * 60 * 1000)
  }
])

onMounted(async () => {
  const userData = localStorage.getItem('cba_user')
  if (userData) {
    user.value = JSON.parse(userData)
    generateInitialQR()
  }
  
  // Request location permission
  if (navigator.geolocation) {
    showLocationModal.value = true
  }
})

const generateInitialQR = () => {
  if (user.value) {
    const timestamp = Date.now()
    currentQR.value.codigo = `STU-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}-${user.value.cedula}`
  }
}

const regenerateQR = async () => {
  loading.value = true
  
  try {
    // Simulate QR generation
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Add current QR to history
    if (currentQR.value.codigo) {
      qrHistory.value.unshift({ ...currentQR.value })
    }
    
    // Generate new QR
    const timestamp = Date.now()
    currentQR.value = {
      id: Date.now().toString(),
      codigo: `STU-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}-${user.value?.cedula}`,
      fechaGeneracion: new Date(),
      fechaExpiracion: new Date(Date.now() + 24 * 60 * 60 * 1000),
      activo: true,
      usado: false,
      ubicacion: currentLocation.value
    }
    
    alert('¡QR regenerado exitosamente!')
    
  } catch (error) {
    alert('Error al generar el QR')
  } finally {
    loading.value = false
  }
}

const shareQR = () => {
  if (navigator.share) {
    navigator.share({
      title: 'Mi QR de Asistencia - CbaPoint',
      text: `QR de asistencia de ${user.value?.nombre}`,
      url: window.location.href
    })
  } else {
    // Fallback: copy to clipboard
    const qrData = `${user.value?.nombre} - ${currentQR.value.codigo}`
    navigator.clipboard.writeText(qrData)
    alert('Datos del QR copiados al portapapeles')
  }
}

const downloadQR = () => {
  // Simulate QR download
  alert('Descargando QR como imagen PNG...')
}

const toggleQRStatus = () => {
  currentQR.value.activo = !currentQR.value.activo
  alert(`QR ${currentQR.value.activo ? 'activado' : 'desactivado'}`)
}

const allowLocation = () => {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      currentLocation.value = `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`
      showLocationModal.value = false
      alert('Ubicación obtenida exitosamente')
    },
    (error) => {
      currentLocation.value = 'Error al obtener ubicación'
      showLocationModal.value = false
    }
  )
}

const denyLocation = () => {
  currentLocation.value = 'Ubicación no autorizada'
  showLocationModal.value = false
}

const closeLocationModal = () => {
  showLocationModal.value = false
}

const getQRPattern = (index: number): boolean => {
  // Create a pseudo-random pattern based on user data and current time
  const seed = (user.value?.cedula || '123456789') + currentQR.value.codigo
  const hash = seed.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0)
    return a & a
  }, 0)
  return (hash + index) % 3 === 0
}

const isExpired = (fecha: Date): boolean => {
  return new Date() > fecha
}

const getStatusText = (qr: StudentQR): string => {
  if (qr.usado) return 'Usado'
  if (isExpired(qr.fechaExpiracion)) return 'Expirado'
  if (qr.activo) return 'Activo'
  return 'Inactivo'
}

const formatDateTime = (fecha: Date): string => {
  return fecha.toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatTime = (fecha: Date): string => {
  return fecha.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDay = (fecha: Date): string => {
  return fecha.getDate().toString().padStart(2, '0')
}

const formatMonth = (fecha: Date): string => {
  const meses = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 
                 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']
  return meses[fecha.getMonth()]
}
</script>

<style scoped>
/* Sin estilos - estructura básica */
</style>
