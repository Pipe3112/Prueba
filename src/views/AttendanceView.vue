<template>
  <div class="attendance">
    <div class="attendance-header">
      <h1>Gestión de Asistencia</h1>
      <p>Registra y consulta asistencias a clases y eventos</p>
    </div>

    <div class="attendance-tabs">
      <button 
        @click="activeTab = 'register'" 
        :class="{ active: activeTab === 'register' }"
        class="tab-btn"
      >
        📝 Registrar
      </button>
      <button 
        @click="activeTab = 'history'" 
        :class="{ active: activeTab === 'history' }"
        class="tab-btn"
      >
        📊 Historial
      </button>
      <button 
        @click="activeTab = 'events'" 
        :class="{ active: activeTab === 'events' }"
        class="tab-btn"
        v-if="user?.rol !== 'aprendiz'"
      >
        🎯 Eventos
      </button>
    </div>

    <!-- Register Attendance Tab -->
    <div v-if="activeTab === 'register'" class="tab-content">
      <div class="register-section">
        <div class="quick-actions">
          <div class="action-card" @click="openQRScanner">
            <div class="action-icon">📱</div>
            <h3>Escanear QR</h3>
            <p>Registra asistencia con código QR</p>
          </div>
          
          <div class="action-card" @click="useGPSLocation">
            <div class="action-icon">📍</div>
            <h3>Ubicación GPS</h3>
            <p>Registra usando tu ubicación</p>
          </div>
          
          <div class="action-card" @click="manualAttendance">
            <div class="action-icon">✍️</div>
            <h3>Registro Manual</h3>
            <p>Ingresa código manualmente</p>
          </div>
        </div>

        <div class="current-events">
          <h3>Eventos Activos</h3>
          <div class="events-list">
            <div 
              v-for="event in activeEvents" 
              :key="event.id"
              class="event-card"
              @click="registerForEvent(event)"
            >
              <div class="event-info">
                <h4>{{ event.nombre }}</h4>
                <p>{{ event.descripcion }}</p>
                <div class="event-details">
                  <span class="event-time">⏰ {{ event.horaInicio }} - {{ event.horaFin }}</span>
                  <span class="event-location">📍 {{ event.ubicacion }}</span>
                </div>
              </div>
              <div class="event-status" :class="event.registered ? 'registered' : 'available'">
                {{ event.registered ? '✅ Registrado' : '📝 Registrar' }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- History Tab -->
    <div v-if="activeTab === 'history'" class="tab-content">
      <div class="history-section">
        <div class="history-filters">
          <div class="filter-group">
            <label>Fecha desde:</label>
            <input v-model="filters.dateFrom" type="date" />
          </div>
          <div class="filter-group">
            <label>Fecha hasta:</label>
            <input v-model="filters.dateTo" type="date" />
          </div>
          <div class="filter-group">
            <label>Tipo:</label>
            <select v-model="filters.type">
              <option value="">Todos</option>
              <option value="clase">Clases</option>
              <option value="evento">Eventos</option>
              <option value="induccion">Inducción</option>
            </select>
          </div>
          <button @click="applyFilters" class="filter-btn">Filtrar</button>
        </div>

        <div class="attendance-stats">
          <div class="stat-card">
            <div class="stat-icon">📊</div>
            <div class="stat-content">
              <h4>{{ attendanceStats.total }}</h4>
              <p>Total Asistencias</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">✅</div>
            <div class="stat-content">
              <h4>{{ attendanceStats.present }}</h4>
              <p>Presentes</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">❌</div>
            <div class="stat-content">
              <h4>{{ attendanceStats.absent }}</h4>
              <p>Ausentes</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">⏰</div>
            <div class="stat-content">
              <h4>{{ attendanceStats.late }}</h4>
              <p>Tardanzas</p>
            </div>
          </div>
        </div>

        <div class="attendance-history">
          <div class="history-table">
            <div class="table-header">
              <div class="header-cell">Fecha</div>
              <div class="header-cell">Evento</div>
              <div class="header-cell">Ubicación</div>
              <div class="header-cell">Estado</div>
              <div class="header-cell">Hora</div>
            </div>
            <div 
              v-for="record in filteredAttendance" 
              :key="record.id"
              class="table-row"
            >
              <div class="table-cell">{{ formatDate(record.fecha) }}</div>
              <div class="table-cell">{{ record.evento }}</div>
              <div class="table-cell">{{ record.ubicacion }}</div>
              <div class="table-cell">
                <span class="status-badge" :class="record.estado">
                  {{ getStatusText(record.estado) }}
                </span>
              </div>
              <div class="table-cell">{{ record.hora }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Events Management Tab (Admin/Teacher only) -->
    <div v-if="activeTab === 'events' && user?.rol !== 'aprendiz'" class="tab-content">
      <div class="events-section">
        <div class="section-header">
          <h3>Gestión de Eventos</h3>
          <button @click="showCreateEventModal = true" class="create-btn">
            ➕ Crear Evento
          </button>
        </div>

        <div class="events-grid">
          <div 
            v-for="event in managedEvents" 
            :key="event.id"
            class="managed-event-card"
          >
            <div class="event-header">
              <h4>{{ event.nombre }}</h4>
              <div class="event-actions">
                <button @click="editEvent(event)" class="edit-btn">✏️</button>
                <button @click="deleteEvent(event)" class="delete-btn">🗑️</button>
              </div>
            </div>
            <p>{{ event.descripcion }}</p>
            <div class="event-meta">
              <span>📅 {{ formatDate(event.fecha) }}</span>
              <span>⏰ {{ event.horaInicio }} - {{ event.horaFin }}</span>
              <span>📍 {{ event.ubicacion }}</span>
            </div>
            <div class="event-stats">
              <span>👥 {{ event.registrados || 0 }} registrados</span>
              <span class="event-status" :class="{ active: event.activo }">
                {{ event.activo ? '🟢 Activo' : '🔴 Inactivo' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Event Modal -->
    <div v-if="showCreateEventModal" class="modal-overlay" @click="closeCreateEventModal">
      <div class="modal-content" @click.stop>
        <h3>Crear Nuevo Evento</h3>
        <form @submit.prevent="createEvent">
          <div class="form-row">
            <div class="form-group">
              <label>Nombre del Evento</label>
              <input v-model="newEvent.nombre" type="text" required />
            </div>
            <div class="form-group">
              <label>Tipo</label>
              <select v-model="newEvent.tipo" required>
                <option value="clase">Clase</option>
                <option value="evento">Evento</option>
                <option value="induccion">Inducción</option>
              </select>
            </div>
          </div>
          
          <div class="form-group">
            <label>Descripción</label>
            <textarea v-model="newEvent.descripcion" rows="3"></textarea>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label>Fecha</label>
              <input v-model="newEvent.fecha" type="date" required />
            </div>
            <div class="form-group">
              <label>Hora Inicio</label>
              <input v-model="newEvent.horaInicio" type="time" required />
            </div>
            <div class="form-group">
              <label>Hora Fin</label>
              <input v-model="newEvent.horaFin" type="time" required />
            </div>
          </div>
          
          <div class="form-group">
            <label>Ubicación</label>
            <input v-model="newEvent.ubicacion" type="text" required />
          </div>
          
          <div class="modal-actions">
            <button type="button" @click="closeCreateEventModal" class="cancel-btn">
              Cancelar
            </button>
            <button type="submit" class="submit-btn">Crear Evento</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import type { User } from '../types'

const router = useRouter()
const user = ref<User | null>(null)
const activeTab = ref('register')
const showCreateEventModal = ref(false)

const filters = ref({
  dateFrom: '',
  dateTo: '',
  type: ''
})

const newEvent = ref({
  nombre: '',
  descripcion: '',
  tipo: 'clase',
  fecha: '',
  horaInicio: '',
  horaFin: '',
  ubicacion: ''
})

const activeEvents = ref([
  {
    id: '1',
    nombre: 'Clase de Biotecnología',
    descripcion: 'Fundamentos de biotecnología aplicada',
    horaInicio: '08:00',
    horaFin: '10:00',
    ubicacion: 'Laboratorio A',
    registered: false
  },
  {
    id: '2',
    nombre: 'Conferencia de Innovación',
    descripcion: 'Nuevas tecnologías en agricultura',
    horaInicio: '14:00',
    horaFin: '16:00',
    ubicacion: 'Auditorio Principal',
    registered: true
  }
])

const attendanceHistory = ref([
  {
    id: '1',
    fecha: new Date('2024-01-15'),
    evento: 'Clase de Biotecnología',
    ubicacion: 'Laboratorio A',
    estado: 'presente',
    hora: '08:15'
  },
  {
    id: '2',
    fecha: new Date('2024-01-14'),
    evento: 'Seminario de Investigación',
    ubicacion: 'Auditorio',
    estado: 'tardanza',
    hora: '14:20'
  },
  {
    id: '3',
    fecha: new Date('2024-01-13'),
    evento: 'Práctica de Laboratorio',
    ubicacion: 'Lab B',
    estado: 'ausente',
    hora: '--'
  }
])

const managedEvents = ref([
  {
    id: '1',
    nombre: 'Clase de Biotecnología',
    descripcion: 'Fundamentos de biotecnología aplicada',
    fecha: new Date('2024-01-20'),
    horaInicio: '08:00',
    horaFin: '10:00',
    ubicacion: 'Laboratorio A',
    activo: true,
    registrados: 25
  }
])

const attendanceStats = computed(() => ({
  total: attendanceHistory.value.length,
  present: attendanceHistory.value.filter(r => r.estado === 'presente').length,
  absent: attendanceHistory.value.filter(r => r.estado === 'ausente').length,
  late: attendanceHistory.value.filter(r => r.estado === 'tardanza').length
}))

const filteredAttendance = computed(() => {
  return attendanceHistory.value.filter(record => {
    if (filters.value.type && !record.evento.toLowerCase().includes(filters.value.type)) {
      return false
    }
    // Add date filtering logic here
    return true
  })
})

onMounted(() => {
  const userData = localStorage.getItem('cba_user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
})

const openQRScanner = () => {
  router.push('/qr-scanner')
}

const useGPSLocation = () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        alert(`Ubicación detectada: ${position.coords.latitude}, ${position.coords.longitude}`)
      },
      (error) => {
        alert('Error al obtener ubicación GPS')
      }
    )
  }
}

const manualAttendance = () => {
  const code = prompt('Ingrese el código del evento:')
  if (code) {
    alert(`Registrando asistencia con código: ${code}`)
  }
}

const registerForEvent = (event: any) => {
  if (!event.registered) {
    event.registered = true
    alert(`Registrado exitosamente para: ${event.nombre}`)
  }
}

const applyFilters = () => {
  // Filter logic is handled by computed property
  console.log('Filters applied')
}

const formatDate = (date: Date) => {
  return date.toLocaleDateString('es-CO')
}

const getStatusText = (status: string) => {
  const statusMap: { [key: string]: string } = {
    presente: 'Presente',
    ausente: 'Ausente',
    tardanza: 'Tardanza'
  }
  return statusMap[status] || status
}

const createEvent = () => {
  const event = {
    id: Date.now().toString(),
    ...newEvent.value,
    fecha: new Date(newEvent.value.fecha),
    activo: true,
    registrados: 0
  }
  
  managedEvents.value.push(event)
  closeCreateEventModal()
  alert('Evento creado exitosamente')
}

const editEvent = (event: any) => {
  alert(`Editando evento: ${event.nombre}`)
}

const deleteEvent = (event: any) => {
  if (confirm(`¿Eliminar evento "${event.nombre}"?`)) {
    const index = managedEvents.value.findIndex(e => e.id === event.id)
    if (index > -1) {
      managedEvents.value.splice(index, 1)
    }
  }
}

const closeCreateEventModal = () => {
  showCreateEventModal.value = false
  newEvent.value = {
    nombre: '',
    descripcion: '',
    tipo: 'clase',
    fecha: '',
    horaInicio: '',
    horaFin: '',
    ubicacion: ''
  }
}
</script>

<style scoped>
.attendance {
  max-width: 1200px;
  margin: 0 auto;
}

.attendance-header {
  text-align: center;
  margin-bottom: 2rem;
}

.attendance-header h1 {
  color: white;
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.attendance-header p {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.1rem;
}

.attendance-tabs {
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 2rem;
}

.tab-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
  padding: 1rem 2rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-btn.active,
.tab-btn:hover {
  background: rgba(255, 255, 255, 0.95);
  color: #2c3e50;
  border-color: white;
}

.tab-content {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.action-card {
  background: rgba(102, 126, 234, 0.05);
  border: 2px solid rgba(102, 126, 234, 0.1);
  border-radius: 15px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-card:hover {
  background: rgba(102, 126, 234, 0.1);
  border-color: rgba(102, 126, 234, 0.3);
  transform: translateY(-5px);
}

.action-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.action-card h3 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.action-card p {
  color: #7f8c8d;
  font-size: 0.9rem;
}

.current-events h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.events-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.event-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.3s ease;
}

.event-card:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.event-info h4 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.event-info p {
  color: #7f8c8d;
  margin-bottom: 0.5rem;
}

.event-details {
  display: flex;
  gap: 1rem;
  font-size: 0.9rem;
  color: #95a5a6;
}

.event-status {
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: 600;
  font-size: 0.9rem;
}

.event-status.registered {
  background: #d4edda;
  color: #155724;
}

.event-status.available {
  background: #fff3cd;
  color: #856404;
}

.history-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: rgba(102, 126, 234, 0.05);
  border-radius: 10px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-group label {
  color: #2c3e50;
  font-weight: 600;
  font-size: 0.9rem;
}

.filter-group input,
.filter-group select {
  padding: 0.75rem;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  font-size: 0.9rem;
}

.filter-btn {
  background: #667eea;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  align-self: end;
}

.attendance-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.stat-icon {
  font-size: 2rem;
}

.stat-content h4 {
  color: #667eea;
  font-size: 1.8rem;
  font-weight: 700;
  margin: 0;
}

.stat-content p {
  color: #7f8c8d;
  margin: 0;
  font-size: 0.9rem;
}

.history-table {
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.table-header {
  display: grid;
  grid-template-columns: 1fr 2fr 1.5fr 1fr 1fr;
  background: #667eea;
  color: white;
}

.header-cell {
  padding: 1rem;
  font-weight: 600;
}

.table-row {
  display: grid;
  grid-template-columns: 1fr 2fr 1.5fr 1fr 1fr;
  border-bottom: 1px solid #f8f9fa;
}

.table-row:hover {
  background: #f8f9fa;
}

.table-cell {
  padding: 1rem;
  color: #2c3e50;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 15px;
  font-size: 0.8rem;
  font-weight: 600;
}

.status-badge.presente {
  background: #d4edda;
  color: #155724;
}

.status-badge.ausente {
  background: #f8d7da;
  color: #721c24;
}

.status-badge.tardanza {
  background: #fff3cd;
  color: #856404;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.section-header h3 {
  color: #2c3e50;
  margin: 0;
}

.create-btn {
  background: #28a745;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.events-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.managed-event-card {
  background: white;
  border-radius: 10px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.event-header h4 {
  color: #2c3e50;
  margin: 0;
}

.event-actions {
  display: flex;
  gap: 0.5rem;
}

.edit-btn,
.delete-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
}

.edit-btn:hover {
  background: rgba(102, 126, 234, 0.1);
}

.delete-btn:hover {
  background: rgba(231, 76, 60, 0.1);
}

.event-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 1rem 0;
  font-size: 0.9rem;
  color: #7f8c8d;
}

.event-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #f8f9fa;
  font-size: 0.9rem;
}

.event-status.active {
  color: #28a745;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 15px;
  padding: 2rem;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-content h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
  text-align: center;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.form-group label {
  color: #2c3e50;
  font-weight: 600;
  font-size: 0.9rem;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 0.75rem;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  font-size: 0.9rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

.cancel-btn,
.submit-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.cancel-btn {
  background: #6c757d;
  color: white;
}

.submit-btn {
  background: #28a745;
  color: white;
}

@media (max-width: 768px) {
  .attendance-tabs {
    flex-direction: column;
  }
  
  .quick-actions {
    grid-template-columns: 1fr;
  }
  
  .history-filters {
    grid-template-columns: 1fr;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
  
  .events-grid {
    grid-template-columns: 1fr;
  }
  
  .modal-actions {
    flex-direction: column;
  }
}
</style>
