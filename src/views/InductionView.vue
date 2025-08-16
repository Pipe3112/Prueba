<template>
  <div class="induction">
    <div class="induction-header">
      <h1>Semana de Inducción</h1>
      <p>Bienvenido al Centro de Biotecnología Agropecuaria</p>
    </div>

    <div class="induction-content">
      <div class="welcome-section">
        <div class="welcome-card">
          <div class="welcome-icon">🎓</div>
          <h2>¡Bienvenido {{ user?.nombre }}!</h2>
          <p>Tu jornada asignada: <strong>{{ user?.jornada?.toUpperCase() }}</strong></p>
          <div class="schedule-info">
            <div class="schedule-item">
              <span class="schedule-label">Horario:</span>
              <span class="schedule-time">
                {{ user?.jornada === 'mañana' ? '6:00 AM - 12:00 PM' : '1:00 PM - 7:00 PM' }}
              </span>
            </div>
            <div class="schedule-item">
              <span class="schedule-label">Programa:</span>
              <span class="schedule-program">{{ user?.programa || 'Biotecnología Agropecuaria' }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="induction-progress">
        <h3>Progreso de Inducción</h3>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
        </div>
        <p class="progress-text">{{ completedActivities }}/{{ totalActivities }} actividades completadas ({{ progressPercentage }}%)</p>
      </div>

      <div class="induction-activities">
        <h3>Actividades de Inducción</h3>
        <div class="activities-list">
          <div 
            v-for="activity in inductionActivities" 
            :key="activity.id"
            class="activity-card"
            :class="{ completed: activity.completed, current: activity.current }"
          >
            <div class="activity-status">
              <div class="status-icon">
                {{ activity.completed ? '✅' : activity.current ? '🔄' : '⏳' }}
              </div>
            </div>
            
            <div class="activity-content">
              <h4>{{ activity.titulo }}</h4>
              <p>{{ activity.descripcion }}</p>
              <div class="activity-details">
                <span class="activity-time">⏰ {{ activity.horario }}</span>
                <span class="activity-location">📍 {{ activity.ubicacion }}</span>
                <span class="activity-duration">⏱️ {{ activity.duracion }}</span>
              </div>
            </div>
            
            <div class="activity-actions">
              <button 
                v-if="activity.current && !activity.completed"
                @click="registerAttendance(activity)"
                class="register-btn"
              >
                📝 Registrar Asistencia
              </button>
              <button 
                v-if="activity.completed"
                @click="viewDetails(activity)"
                class="details-btn"
              >
                👁️ Ver Detalles
              </button>
              <span v-if="!activity.current && !activity.completed" class="pending-text">
                Pendiente
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="induction-resources">
        <h3>Recursos de Inducción</h3>
        <div class="resources-grid">
          <div class="resource-card">
            <div class="resource-icon">📋</div>
            <h4>Manual del Estudiante</h4>
            <p>Guía completa para nuevos aprendices</p>
            <button @click="downloadResource('manual')" class="download-btn">
              📥 Descargar
            </button>
          </div>
          
          <div class="resource-card">
            <div class="resource-icon">🗺️</div>
            <h4>Mapa del Campus</h4>
            <p>Ubicaciones importantes del CBA</p>
            <button @click="openCampusTour" class="view-btn">
              👁️ Ver Mapa
            </button>
          </div>
          
          <div class="resource-card">
            <div class="resource-icon">📞</div>
            <h4>Directorio de Contactos</h4>
            <p>Información de contacto importante</p>
            <button @click="viewContacts" class="contact-btn">
              📞 Ver Contactos
            </button>
          </div>
          
          <div class="resource-card">
            <div class="resource-icon">📚</div>
            <h4>Reglamento Estudiantil</h4>
            <p>Normas y políticas institucionales</p>
            <button @click="downloadResource('reglamento')" class="download-btn">
              📥 Descargar
            </button>
          </div>
        </div>
      </div>

      <div class="induction-tips">
        <h3>Consejos para tu Primera Semana</h3>
        <div class="tips-list">
          <div class="tip-item">
            <div class="tip-icon">💡</div>
            <div class="tip-content">
              <h4>Llega temprano</h4>
              <p>Arribar 15 minutos antes te ayudará a ubicarte mejor y conocer el lugar.</p>
            </div>
          </div>
          
          <div class="tip-item">
            <div class="tip-icon">👥</div>
            <div class="tip-content">
              <h4>Conoce a tus compañeros</h4>
              <p>La inducción es perfecta para hacer nuevos amigos y formar grupos de estudio.</p>
            </div>
          </div>
          
          <div class="tip-item">
            <div class="tip-icon">📱</div>
            <div class="tip-content">
              <h4>Usa CbaPoint</h4>
              <p>Registra tu asistencia con códigos QR y mantén tu progreso actualizado.</p>
            </div>
          </div>
          
          <div class="tip-item">
            <div class="tip-icon">❓</div>
            <div class="tip-content">
              <h4>Pregunta sin miedo</h4>
              <p>Los docentes y administrativos están aquí para ayudarte en tu proceso.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Activity Details Modal -->
    <div v-if="showActivityModal" class="modal-overlay" @click="closeActivityModal">
      <div class="modal-content" @click.stop>
        <h3>{{ selectedActivity?.titulo }}</h3>
        <div class="activity-detail">
          <p><strong>Descripción:</strong> {{ selectedActivity?.descripcion }}</p>
          <p><strong>Horario:</strong> {{ selectedActivity?.horario }}</p>
          <p><strong>Ubicación:</strong> {{ selectedActivity?.ubicacion }}</p>
          <p><strong>Duración:</strong> {{ selectedActivity?.duracion }}</p>
          <p><strong>Estado:</strong> 
            <span :class="selectedActivity?.completed ? 'completed' : 'pending'">
              {{ selectedActivity?.completed ? 'Completada' : 'Pendiente' }}
            </span>
          </p>
          <div v-if="selectedActivity?.completed" class="completion-info">
            <p><strong>Fecha de registro:</strong> {{ selectedActivity?.completedDate }}</p>
            <p><strong>Hora de registro:</strong> {{ selectedActivity?.completedTime }}</p>
          </div>
        </div>
        <div class="modal-actions">
          <button @click="closeActivityModal" class="close-btn">Cerrar</button>
        </div>
      </div>
    </div>

    <!-- Contacts Modal -->
    <div v-if="showContactsModal" class="modal-overlay" @click="closeContactsModal">
      <div class="modal-content" @click.stop>
        <h3>Directorio de Contactos</h3>
        <div class="contacts-list">
          <div v-for="contact in importantContacts" :key="contact.id" class="contact-item">
            <div class="contact-info">
              <h4>{{ contact.nombre }}</h4>
              <p>{{ contact.cargo }}</p>
              <p>📧 {{ contact.email }}</p>
              <p>📞 {{ contact.telefono }}</p>
              <p>📍 {{ contact.ubicacion }}</p>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button @click="closeContactsModal" class="close-btn">Cerrar</button>
        </div>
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
const showActivityModal = ref(false)
const showContactsModal = ref(false)
const selectedActivity = ref<any>(null)

const inductionActivities = ref([
  {
    id: '1',
    titulo: 'Bienvenida Institucional',
    descripcion: 'Presentación del Centro de Biotecnología Agropecuaria, misión, visión y valores.',
    horario: '8:00 AM - 9:30 AM',
    ubicacion: 'Auditorio Principal',
    duracion: '1.5 horas',
    completed: true,
    current: false,
    completedDate: '2024-01-15',
    completedTime: '8:15 AM'
  },
  {
    id: '2',
    titulo: 'Recorrido por las Instalaciones',
    descripcion: 'Tour guiado por laboratorios, aulas, biblioteca y áreas comunes.',
    horario: '9:45 AM - 11:15 AM',
    ubicacion: 'Punto de encuentro: Recepción',
    duracion: '1.5 horas',
    completed: true,
    current: false,
    completedDate: '2024-01-15',
    completedTime: '9:50 AM'
  },
  {
    id: '3',
    titulo: 'Presentación del Programa Académico',
    descripcion: 'Estructura curricular, metodología y competencias del programa.',
    horario: '11:30 AM - 12:30 PM',
    ubicacion: 'Aula Magna',
    duracion: '1 hora',
    completed: false,
    current: true
  },
  {
    id: '4',
    titulo: 'Sistemas de Información',
    descripcion: 'Capacitación en plataformas digitales y uso de CbaPoint.',
    horario: '2:00 PM - 3:30 PM',
    ubicacion: 'Sala de Sistemas',
    duracion: '1.5 horas',
    completed: false,
    current: false
  },
  {
    id: '5',
    titulo: 'Bienestar Estudiantil',
    descripcion: 'Servicios de apoyo, becas, salud y actividades extracurriculares.',
    horario: '3:45 PM - 4:45 PM',
    ubicacion: 'Oficina de Bienestar',
    duracion: '1 hora',
    completed: false,
    current: false
  }
])

const importantContacts = ref([
  {
    id: '1',
    nombre: 'Dr. María González',
    cargo: 'Coordinadora Académica',
    email: 'maria.gonzalez@cba.edu.co',
    telefono: '+57 300 123 4567',
    ubicacion: 'Oficina 201 - Bloque Administrativo'
  },
  {
    id: '2',
    nombre: 'Ing. Carlos Rodríguez',
    cargo: 'Director de Programa',
    email: 'carlos.rodriguez@cba.edu.co',
    telefono: '+57 300 234 5678',
    ubicacion: 'Oficina 105 - Bloque Académico'
  },
  {
    id: '3',
    nombre: 'Psic. Ana Martínez',
    cargo: 'Bienestar Estudiantil',
    email: 'ana.martinez@cba.edu.co',
    telefono: '+57 300 345 6789',
    ubicacion: 'Oficina de Bienestar - Planta Baja'
  }
])

const completedActivities = computed(() => 
  inductionActivities.value.filter(activity => activity.completed).length
)

const totalActivities = computed(() => inductionActivities.value.length)

const progressPercentage = computed(() => 
  Math.round((completedActivities.value / totalActivities.value) * 100)
)

onMounted(() => {
  const userData = localStorage.getItem('cba_user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
})

const registerAttendance = (activity: any) => {
  // Simulate attendance registration
  activity.completed = true
  activity.current = false
  activity.completedDate = new Date().toLocaleDateString()
  activity.completedTime = new Date().toLocaleTimeString()
  
  // Set next activity as current
  const currentIndex = inductionActivities.value.findIndex(a => a.id === activity.id)
  if (currentIndex < inductionActivities.value.length - 1) {
    inductionActivities.value[currentIndex + 1].current = true
  }
  
  alert(`Asistencia registrada para: ${activity.titulo}`)
}

const viewDetails = (activity: any) => {
  selectedActivity.value = activity
  showActivityModal.value = true
}

const closeActivityModal = () => {
  showActivityModal.value = false
  selectedActivity.value = null
}

const downloadResource = (resourceType: string) => {
  // Simulate resource download
  alert(`Descargando ${resourceType}...`)
}

const openCampusTour = () => {
  router.push('/campus-tour')
}

const viewContacts = () => {
  showContactsModal.value = true
}

const closeContactsModal = () => {
  showContactsModal.value = false
}
</script>

<style scoped>
.induction {
  max-width: 1200px;
  margin: 0 auto;
}

.induction-header {
  text-align: center;
  margin-bottom: 2rem;
}

.induction-header h1 {
  color: white;
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.induction-header p {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.1rem;
}

.induction-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.welcome-section {
  display: flex;
  justify-content: center;
}

.welcome-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 3rem;
  text-align: center;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  max-width: 600px;
  width: 100%;
}

.welcome-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.welcome-card h2 {
  color: #2c3e50;
  font-size: 2rem;
  margin-bottom: 1rem;
}

.welcome-card > p {
  color: #667eea;
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 2rem;
}

.schedule-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.schedule-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 10px;
}

.schedule-label {
  color: #2c3e50;
  font-weight: 600;
}

.schedule-time,
.schedule-program {
  color: #667eea;
  font-weight: 600;
}

.induction-progress {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.induction-progress h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
  text-align: center;
}

.progress-bar {
  width: 100%;
  height: 20px;
  background: #e1e8ed;
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 1rem;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
  transition: width 0.3s ease;
}

.progress-text {
  text-align: center;
  color: #7f8c8d;
  font-weight: 600;
}

.induction-activities {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.induction-activities h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.activities-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.activity-card {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 1.5rem;
  padding: 1.5rem;
  border-radius: 10px;
  border: 2px solid #e1e8ed;
  transition: all 0.3s ease;
}

.activity-card.completed {
  background: rgba(40, 167, 69, 0.05);
  border-color: rgba(40, 167, 69, 0.3);
}

.activity-card.current {
  background: rgba(255, 193, 7, 0.05);
  border-color: rgba(255, 193, 7, 0.5);
  box-shadow: 0 0 20px rgba(255, 193, 7, 0.2);
}

.activity-status {
  display: flex;
  align-items: center;
}

.status-icon {
  font-size: 2rem;
}

.activity-content h4 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
  font-size: 1.2rem;
}

.activity-content p {
  color: #7f8c8d;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.activity-details {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  font-size: 0.9rem;
  color: #95a5a6;
}

.activity-actions {
  display: flex;
  align-items: center;
}

.register-btn,
.details-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.register-btn {
  background: #ffc107;
  color: #212529;
}

.details-btn {
  background: #17a2b8;
  color: white;
}

.register-btn:hover,
.details-btn:hover {
  transform: translateY(-2px);
}

.pending-text {
  color: #6c757d;
  font-style: italic;
}

.induction-resources {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.induction-resources h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.resources-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.resource-card {
  background: white;
  border-radius: 10px;
  padding: 1.5rem;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease;
}

.resource-card:hover {
  transform: translateY(-5px);
}

.resource-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.resource-card h4 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.resource-card p {
  color: #7f8c8d;
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
}

.download-btn,
.view-btn,
.contact-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.download-btn {
  background: #28a745;
  color: white;
}

.view-btn {
  background: #007bff;
  color: white;
}

.contact-btn {
  background: #6f42c1;
  color: white;
}

.induction-tips {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.induction-tips h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.tips-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.tip-item {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  background: rgba(102, 126, 234, 0.05);
  border-radius: 10px;
}

.tip-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.tip-content h4 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.tip-content p {
  color: #7f8c8d;
  line-height: 1.5;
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

.activity-detail p {
  margin-bottom: 1rem;
  color: #2c3e50;
}

.completion-info {
  background: rgba(40, 167, 69, 0.1);
  padding: 1rem;
  border-radius: 8px;
  margin-top: 1rem;
}

.completed {
  color: #28a745;
  font-weight: 600;
}

.pending {
  color: #ffc107;
  font-weight: 600;
}

.contacts-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.contact-item {
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 10px;
}

.contact-info h4 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.contact-info p {
  color: #7f8c8d;
  margin-bottom: 0.25rem;
  font-size: 0.9rem;
}

.modal-actions {
  display: flex;
  justify-content: center;
  margin-top: 2rem;
}

.close-btn {
  background: #6c757d;
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

@media (max-width: 768px) {
  .activity-card {
    grid-template-columns: 1fr;
    text-align: center;
  }
  
  .activity-details {
    justify-content: center;
  }
  
  .resources-grid,
  .tips-list {
    grid-template-columns: 1fr;
  }
  
  .schedule-item {
    flex-direction: column;
    gap: 0.5rem;
    text-align: center;
  }
}
</style>
