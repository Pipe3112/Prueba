<template>
  <div class="instructor-scanner">
    <div class="scanner-header">
      <h1>Control de Asistencia</h1>
      <p>Escanea los códigos QR de los estudiantes para registrar su asistencia</p>
    </div>

    <div class="scanner-content">
      <!-- Class Selection -->
      <div class="class-selector">
        <div class="selector-card">
          <h3>Seleccionar Clase/Evento</h3>
          <div class="class-form">
            <div class="form-row">
              <div class="form-group">
                <label>Materia/Evento</label>
                <select v-model="selectedClass.materia" @change="updateClassInfo">
                  <option value="">Seleccionar materia</option>
                  <option value="biotecnologia">Biotecnología Aplicada</option>
                  <option value="microbiologia">Microbiología</option>
                  <option value="genetica">Genética Molecular</option>
                  <option value="bioquimica">Bioquímica</option>
                </select>
              </div>
              
              <div class="form-group">
                <label>Jornada</label>
                <select v-model="selectedClass.jornada">
                  <option value="">Seleccionar jornada</option>
                  <option value="mañana">Mañana</option>
                  <option value="tarde">Tarde</option>
                  <option value="noche">Noche</option>
                </select>
              </div>
              
              <div class="form-group">
                <label>Aula/Ubicación</label>
                <input v-model="selectedClass.ubicacion" type="text" placeholder="Ej: Laboratorio A">
              </div>
            </div>
            
            <button @click="startAttendanceSession" class="start-btn" 
                    :disabled="!canStartSession">
              🎯 Iniciar Control de Asistencia
            </button>
          </div>
        </div>
      </div>

      <!-- Active Session -->
      <div v-if="activeSession" class="active-session">
        <div class="session-info">
          <div class="session-header">
            <h3>{{ selectedClass.materia }} - {{ selectedClass.jornada }}</h3>
            <div class="session-status">
              <span class="status-indicator active"></span>
              Sesión Activa
            </div>
          </div>
          
          <div class="session-details">
            <p><strong>Ubicación:</strong> {{ selectedClass.ubicacion }}</p>
            <p><strong>Iniciado:</strong> {{ formatTime(sessionStartTime) }}</p>
            <p><strong>Estudiantes registrados:</strong> {{ attendanceList.length }}</p>
          </div>
        </div>

        <!-- QR Scanner -->
        <div class="scanner-section">
          <div class="scanner-card">
            <h4>Escáner de QR Estudiantil</h4>
            
            <div class="scanner-container">
              <div class="camera-view" :class="{ scanning: isScanning }">
                <div v-if="!cameraActive" class="camera-placeholder">
                  <div class="camera-icon">📷</div>
                  <p>Cámara inactiva</p>
                  <button @click="activateCamera" class="activate-btn">
                    Activar Cámara
                  </button>
                </div>
                
                <div v-else class="camera-active">
                  <div class="scan-area">
                    <div class="scan-frame"></div>
                    <div class="scan-line" :class="{ scanning: isScanning }"></div>
                  </div>
                  <p class="scan-instruction">
                    Solicita al estudiante que muestre su QR personal
                  </p>
                </div>
              </div>
              
              <div class="scanner-controls">
                <button @click="toggleCamera" class="control-btn">
                  {{ cameraActive ? '📷 Pausar' : '📷 Activar' }} Cámara
                </button>
                
                <button @click="showManualEntry" class="control-btn">
                  ⌨️ Entrada Manual
                </button>
                
                <button @click="endSession" class="control-btn danger">
                  ⏹️ Finalizar Sesión
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Live Attendance List -->
        <div class="attendance-list">
          <h4>Lista de Asistencia en Tiempo Real</h4>
          
          <div class="attendance-stats">
            <div class="stat-card">
              <div class="stat-number">{{ attendanceList.length }}</div>
              <div class="stat-label">Presentes</div>
            </div>
            
            <div class="stat-card">
              <div class="stat-number">{{ expectedStudents - attendanceList.length }}</div>
              <div class="stat-label">Ausentes</div>
            </div>
            
            <div class="stat-card">
              <div class="stat-number">{{ Math.round((attendanceList.length / expectedStudents) * 100) }}%</div>
              <div class="stat-label">Asistencia</div>
            </div>
          </div>
          
          <div class="student-list">
            <div v-for="student in attendanceList" :key="student.id" 
                 class="student-item" :class="{ recent: isRecent(student.timestamp) }">
              <div class="student-avatar">
                {{ student.nombre.charAt(0) }}
              </div>
              
              <div class="student-info">
                <h5>{{ student.nombre }}</h5>
                <p>Cédula: {{ student.cedula }} | Ficha: {{ student.ficha }}</p>
                <span class="timestamp">{{ formatTime(student.timestamp) }}</span>
              </div>
              
              <div class="student-status">
                <div class="status-badge present">✅ Presente</div>
                <button @click="removeStudent(student.id)" class="remove-btn">
                  ❌
                </button>
              </div>
            </div>
            
            <div v-if="attendanceList.length === 0" class="no-students">
              <p>Aún no hay estudiantes registrados</p>
              <p class="hint">Los estudiantes aparecerán aquí cuando escanees sus QR</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Manual Entry Modal -->
    <div v-if="showManualModal" class="modal-overlay" @click="closeManualModal">
      <div class="modal-content" @click.stop>
        <h3>Entrada Manual de Estudiante</h3>
        
        <div class="manual-form">
          <div class="form-group">
            <label>Cédula del Estudiante</label>
            <input v-model="manualEntryData.cedula" type="text" 
                   placeholder="Ingresa la cédula" @keyup.enter="addManualStudent">
          </div>
          
          <div class="form-group">
            <label>Nombre (Opcional)</label>
            <input v-model="manualEntryData.nombre" type="text" 
                   placeholder="Nombre del estudiante">
          </div>
          
          <div class="form-group">
            <label>Ficha (Opcional)</label>
            <input v-model="manualEntryData.ficha" type="text" 
                   placeholder="Número de ficha">
          </div>
        </div>
        
        <div class="modal-actions">
          <button @click="addManualStudent" class="btn primary">
            ✅ Agregar Estudiante
          </button>
          <button @click="closeManualModal" class="btn secondary">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { User } from '../types'

interface AttendanceRecord {
  id: string
  nombre: string
  cedula: string
  ficha: string
  timestamp: Date
  qrCode: string
}

interface ClassInfo {
  materia: string
  jornada: string
  ubicacion: string
}

const user = ref<User | null>(null)
const activeSession = ref(false)
const cameraActive = ref(false)
const isScanning = ref(false)
const sessionStartTime = ref<Date>(new Date())
const expectedStudents = ref(25)

const selectedClass = ref<ClassInfo>({
  materia: '',
  jornada: '',
  ubicacion: ''
})

const attendanceList = ref<AttendanceRecord[]>([])
const showManualModal = ref(false)

const manualEntryData = ref({
  cedula: '',
  nombre: '',
  ficha: ''
})

onMounted(() => {
  const userData = localStorage.getItem('cba_user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
})

const canStartSession = computed(() => {
  return selectedClass.value.materia && 
         selectedClass.value.jornada && 
         selectedClass.value.ubicacion
})

const updateClassInfo = () => {
  const subjects = {
    'biotecnologia': { ubicacion: 'Laboratorio A' },
    'microbiologia': { ubicacion: 'Laboratorio B' },
    'genetica': { ubicacion: 'Laboratorio C' },
    'bioquimica': { ubicacion: 'Laboratorio D' }
  }
  
  const subject = subjects[selectedClass.value.materia as keyof typeof subjects]
  if (subject && !selectedClass.value.ubicacion) {
    selectedClass.value.ubicacion = subject.ubicacion
  }
}

const startAttendanceSession = () => {
  activeSession.value = true
  sessionStartTime.value = new Date()
  attendanceList.value = []
  alert(`Sesión iniciada para ${selectedClass.value.materia}`)
}

const activateCamera = () => {
  cameraActive.value = true
  setTimeout(() => {
    isScanning.value = true
    simulateStudentScans()
  }, 1000)
}

const toggleCamera = () => {
  cameraActive.value = !cameraActive.value
  isScanning.value = cameraActive.value
}

const simulateStudentScans = () => {
  const mockStudents = [
    { nombre: 'Ana García', cedula: '1234567890', ficha: '2024001' },
    { nombre: 'Carlos López', cedula: '0987654321', ficha: '2024002' },
    { nombre: 'María Rodríguez', cedula: '1122334455', ficha: '2024003' },
    { nombre: 'Juan Pérez', cedula: '5566778899', ficha: '2024004' }
  ]
  
  let scanIndex = 0
  const scanInterval = setInterval(() => {
    if (scanIndex < mockStudents.length && cameraActive.value) {
      const student = mockStudents[scanIndex]
      addStudentToList(student.nombre, student.cedula, student.ficha, `STU-2024-${scanIndex + 1}-${student.cedula}`)
      scanIndex++
    } else {
      clearInterval(scanInterval)
    }
  }, 5000)
}

const addStudentToList = (nombre: string, cedula: string, ficha: string, qrCode: string) => {
  const existing = attendanceList.value.find(s => s.cedula === cedula)
  if (existing) {
    alert(`${nombre} ya está registrado en esta sesión`)
    return
  }
  
  const newRecord: AttendanceRecord = {
    id: Date.now().toString(),
    nombre,
    cedula,
    ficha,
    timestamp: new Date(),
    qrCode
  }
  
  attendanceList.value.unshift(newRecord)
  alert(`✅ ${nombre} registrado exitosamente`)
}

const showManualEntry = () => {
  showManualModal.value = true
}

const addManualStudent = () => {
  if (!manualEntryData.value.cedula) {
    alert('La cédula es obligatoria')
    return
  }
  
  const nombre = manualEntryData.value.nombre || `Estudiante ${manualEntryData.value.cedula}`
  const ficha = manualEntryData.value.ficha || 'Sin ficha'
  
  addStudentToList(nombre, manualEntryData.value.cedula, ficha, `MANUAL-${Date.now()}`)
  
  manualEntryData.value = { cedula: '', nombre: '', ficha: '' }
  showManualModal.value = false
}

const removeStudent = (studentId: string) => {
  const student = attendanceList.value.find(s => s.id === studentId)
  if (student && confirm(`¿Remover a ${student.nombre} de la lista?`)) {
    attendanceList.value = attendanceList.value.filter(s => s.id !== studentId)
  }
}

const endSession = () => {
  if (confirm('¿Finalizar la sesión de control de asistencia?')) {
    alert(`Asistencia guardada: ${attendanceList.value.length} estudiantes registrados`)
    
    activeSession.value = false
    cameraActive.value = false
    isScanning.value = false
    attendanceList.value = []
    
    selectedClass.value = { materia: '', jornada: '', ubicacion: '' }
  }
}

const closeManualModal = () => {
  showManualModal.value = false
  manualEntryData.value = { cedula: '', nombre: '', ficha: '' }
}

const isRecent = (timestamp: Date): boolean => {
  return Date.now() - timestamp.getTime() < 10000
}

const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.instructor-scanner {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.scanner-header {
  text-align: center;
  margin-bottom: 3rem;
}

.scanner-header h1 {
  color: white;
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.scanner-header p {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.1rem;
}

.scanner-content {
  display: grid;
  gap: 2rem;
}

.selector-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.selector-card h3 {
  color: #2c3e50;
  margin-bottom: 2rem;
  text-align: center;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  color: #2c3e50;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.form-group input,
.form-group select {
  padding: 1rem;
  border: 2px solid #e1e8ed;
  border-radius: 10px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #667eea;
}

.start-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 10px;
  font-weight: 600;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
}

.start-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.start-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.active-session {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.session-info {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 1.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.session-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.session-header h3 {
  color: #2c3e50;
  margin: 0;
}

.session-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #28a745;
  font-weight: 600;
  font-size: 0.9rem;
}

.status-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.status-indicator.active {
  background: #28a745;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
}

.session-details p {
  color: #7f8c8d;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.scanner-section {
  grid-column: 1 / -1;
}

.scanner-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.scanner-card h4 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
  text-align: center;
}

.scanner-container {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 2rem;
  align-items: start;
}

.camera-view {
  background: #f8f9fa;
  border: 3px dashed #e1e8ed;
  border-radius: 15px;
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.camera-view.scanning {
  border-color: #28a745;
  animation: scanning 2s linear infinite;
}

@keyframes scanning {
  0% { border-color: #28a745; }
  50% { border-color: #20c997; }
  100% { border-color: #28a745; }
}

.camera-placeholder {
  text-align: center;
  color: #7f8c8d;
}

.camera-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.activate-btn {
  background: #667eea;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  margin-top: 1rem;
}

.camera-active {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.scan-area {
  width: 200px;
  height: 200px;
  position: relative;
  border: 3px solid #28a745;
  border-radius: 10px;
}

.scan-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, transparent, #28a745, transparent);
  animation: scanLine 2s linear infinite;
}

@keyframes scanLine {
  0% { top: 0; }
  100% { top: calc(100% - 3px); }
}

.scan-instruction {
  color: #28a745;
  font-weight: 600;
  margin-top: 1rem;
  text-align: center;
}

.scanner-controls {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.control-btn {
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.control-btn:not(.danger) {
  background: #f8f9fa;
  color: #2c3e50;
  border: 2px solid #e1e8ed;
}

.control-btn.danger {
  background: #dc3545;
  color: white;
}

.control-btn:hover {
  transform: translateY(-2px);
}

.attendance-list {
  grid-column: 1 / -1;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.attendance-list h4 {
  color: #2c3e50;
  margin-bottom: 2rem;
}

.attendance-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 10px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.stat-number {
  font-size: 2rem;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 0.5rem;
}

.stat-label {
  color: #7f8c8d;
  font-size: 0.9rem;
}

.student-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.student-item {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.student-item.recent {
  border-left: 4px solid #28a745;
  transform: scale(1.02);
}

.student-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
}

.student-info h5 {
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.student-info p {
  color: #7f8c8d;
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
}

.timestamp {
  color: #bdc3c7;
  font-size: 0.8rem;
}

.student-status {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 15px;
  font-size: 0.8rem;
  font-weight: 600;
}

.status-badge.present {
  background: #d4edda;
  color: #155724;
}

.remove-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  opacity: 0.7;
  transition: opacity 0.3s ease;
}

.remove-btn:hover {
  opacity: 1;
}

.no-students {
  text-align: center;
  color: #7f8c8d;
  padding: 3rem;
}

.hint {
  font-size: 0.9rem;
  color: #bdc3c7;
  margin-top: 0.5rem;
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
  padding: 2rem;
  border-radius: 15px;
  max-width: 500px;
  width: 90%;
  margin: 1rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.modal-content h3 {
  color: #2c3e50;
  margin-bottom: 2rem;
  text-align: center;
}

.manual-form {
  margin-bottom: 2rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
}

.btn {
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn.primary {
  background: #667eea;
  color: white;
}

.btn.secondary {
  background: #f8f9fa;
  color: #2c3e50;
  border: 2px solid #e1e8ed;
}

.btn:hover {
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .active-session {
    grid-template-columns: 1fr;
  }
  
  .scanner-container {
    grid-template-columns: 1fr;
  }
  
  .attendance-stats {
    grid-template-columns: 1fr;
  }
}
</style>
