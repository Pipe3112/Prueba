<template>
  <div class="qr-generator">
    <div class="generator-header">
      <h1>Generador de Códigos QR</h1>
      <p>Crea códigos QR para eventos, clases y actividades</p>
    </div>

    <div class="generator-content">
      <div class="generator-form">
        <div class="form-card">
          <h3>Crear Nuevo Código QR</h3>
          
          <form @submit.prevent="generateQR">
            <div class="form-row">
              <div class="form-group">
                <label>Tipo de Evento</label>
                <select v-model="qrForm.tipo" required>
                  <option value="">Seleccionar tipo</option>
                  <option value="clase">Clase</option>
                  <option value="evento">Evento</option>
                  <option value="induccion">Inducción</option>
                  <option value="reunion">Reunión</option>
                </select>
              </div>
              
              <div class="form-group">
                <label>Jornada</label>
                <select v-model="qrForm.jornada" required>
                  <option value="">Seleccionar jornada</option>
                  <option value="mañana">Mañana</option>
                  <option value="tarde">Tarde</option>
                  <option value="noche">Noche</option>
                </select>
              </div>
            </div>
            
            <div class="form-group">
              <label>Nombre del Evento</label>
              <input 
                v-model="qrForm.nombre" 
                type="text" 
                placeholder="Ej: Clase de Biotecnología - Lab A"
                required 
              />
            </div>
            
            <div class="form-group">
              <label>Descripción</label>
              <textarea 
                v-model="qrForm.descripcion" 
                rows="3"
                placeholder="Descripción detallada del evento"
              ></textarea>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>Fecha</label>
                <input v-model="qrForm.fecha" type="date" required />
              </div>
              
              <div class="form-group">
                <label>Hora Inicio</label>
                <input v-model="qrForm.horaInicio" type="time" required />
              </div>
              
              <div class="form-group">
                <label>Hora Fin</label>
                <input v-model="qrForm.horaFin" type="time" required />
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>Ubicación</label>
                <input 
                  v-model="qrForm.ubicacion" 
                  type="text" 
                  placeholder="Ej: Laboratorio A - Bloque 3"
                  required 
                />
              </div>
              
              <div class="form-group">
                <label>Duración (minutos)</label>
                <input 
                  v-model="qrForm.duracion" 
                  type="number" 
                  min="15" 
                  max="480"
                  placeholder="120"
                />
              </div>
            </div>
            
            <div class="form-group">
              <label>
                <input 
                  v-model="qrForm.requiereGPS" 
                  type="checkbox"
                /> 
                Requiere validación GPS
              </label>
              <small>Los estudiantes deben estar físicamente en el lugar</small>
            </div>
            
            <button type="submit" class="generate-btn" :disabled="loading">
              <span v-if="loading">Generando...</span>
              <span v-else>🎯 Generar Código QR</span>
            </button>
          </form>
        </div>
      </div>

      <div class="qr-display" v-if="generatedQR">
        <div class="qr-card">
          <h3>Código QR Generado</h3>
          
          <div class="qr-container">
            <div class="qr-code">
              <div class="qr-visual">
                <!-- Simulación visual del QR -->
                <div class="qr-pattern">
                  <div class="qr-squares">
                    <div v-for="i in 25" :key="i" class="qr-square" 
                         :class="{ filled: Math.random() > 0.5 }"></div>
                  </div>
                </div>
              </div>
              <div class="qr-info">
                <p><strong>Código:</strong> {{ generatedQR.codigo }}</p>
                <p><strong>Evento:</strong> {{ generatedQR.nombre }}</p>
                <p><strong>Válido:</strong> {{ formatDateTime(generatedQR.fecha, generatedQR.horaInicio) }}</p>
              </div>
            </div>
          </div>
          
          <div class="qr-actions">
            <button @click="downloadQR" class="action-btn download">
              📥 Descargar QR
            </button>
            <button @click="printQR" class="action-btn print">
              🖨️ Imprimir
            </button>
            <button @click="shareQR" class="action-btn share">
              📤 Compartir
            </button>
            <button @click="copyCode" class="action-btn copy">
              📋 Copiar Código
            </button>
          </div>
          
          <div class="qr-details">
            <h4>Detalles del Evento</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <span class="label">Tipo:</span>
                <span class="value">{{ generatedQR.tipo }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Jornada:</span>
                <span class="value">{{ generatedQR.jornada }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Ubicación:</span>
                <span class="value">{{ generatedQR.ubicacion }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Duración:</span>
                <span class="value">{{ generatedQR.duracion }} min</span>
              </div>
              <div class="detail-item">
                <span class="label">GPS:</span>
                <span class="value">{{ generatedQR.requiereGPS ? 'Requerido' : 'No requerido' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- QR History -->
    <div class="qr-history">
      <h3>Códigos QR Recientes</h3>
      <div class="history-list">
        <div 
          v-for="qr in qrHistory" 
          :key="qr.id"
          class="history-item"
          @click="selectHistoryQR(qr)"
        >
          <div class="history-info">
            <h4>{{ qr.nombre }}</h4>
            <p>{{ qr.tipo }} - {{ qr.jornada }}</p>
            <small>{{ formatDateTime(qr.fecha, qr.horaInicio) }}</small>
          </div>
          <div class="history-status" :class="{ active: qr.activo }">
            {{ qr.activo ? '🟢 Activo' : '🔴 Expirado' }}
          </div>
          <div class="history-actions">
            <button @click.stop="regenerateQR(qr)" class="mini-btn">
              🔄 Regenerar
            </button>
            <button @click.stop="toggleQRStatus(qr)" class="mini-btn">
              {{ qr.activo ? '⏸️ Pausar' : '▶️ Activar' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Instructions -->
    <div class="instructions">
      <h3>¿Cómo usar los códigos QR?</h3>
      <div class="instruction-cards">
        <div class="instruction-card">
          <div class="instruction-icon">1️⃣</div>
          <h4>Generar</h4>
          <p>Completa el formulario con los datos del evento y genera el código QR</p>
        </div>
        
        <div class="instruction-card">
          <div class="instruction-icon">2️⃣</div>
          <h4>Mostrar</h4>
          <p>Proyecta o imprime el código QR para que los estudiantes puedan escanearlo</p>
        </div>
        
        <div class="instruction-card">
          <div class="instruction-icon">3️⃣</div>
          <h4>Escanear</h4>
          <p>Los estudiantes usan la app CbaPoint para escanear y registrar su asistencia</p>
        </div>
        
        <div class="instruction-card">
          <div class="instruction-icon">4️⃣</div>
          <h4>Verificar</h4>
          <p>Consulta los reportes para ver quién registró asistencia</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { User } from '../types'

const user = ref<User | null>(null)
const loading = ref(false)

const qrForm = ref({
  tipo: '',
  jornada: '',
  nombre: '',
  descripcion: '',
  fecha: '',
  horaInicio: '',
  horaFin: '',
  ubicacion: '',
  duracion: 120,
  requiereGPS: false
})

const generatedQR = ref<any>(null)

const qrHistory = ref([
  {
    id: '1',
    codigo: 'CBA-2024-001',
    nombre: 'Clase de Biotecnología',
    tipo: 'clase',
    jornada: 'mañana',
    fecha: '2024-01-16',
    horaInicio: '08:00',
    ubicacion: 'Laboratorio A',
    duracion: 120,
    requiereGPS: true,
    activo: true,
    fechaCreacion: new Date()
  },
  {
    id: '2',
    codigo: 'CBA-2024-002',
    nombre: 'Seminario de Investigación',
    tipo: 'evento',
    jornada: 'tarde',
    fecha: '2024-01-15',
    horaInicio: '14:00',
    ubicacion: 'Auditorio Principal',
    duracion: 180,
    requiereGPS: false,
    activo: false,
    fechaCreacion: new Date(Date.now() - 24 * 60 * 60 * 1000)
  }
])

onMounted(() => {
  const userData = localStorage.getItem('cba_user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
  
  // Set default date to today
  const today = new Date().toISOString().split('T')[0]
  qrForm.value.fecha = today
})

const generateQR = async () => {
  loading.value = true
  
  try {
    // Simulate QR generation
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const codigo = `CBA-${new Date().getFullYear()}-${String(qrHistory.value.length + 1).padStart(3, '0')}`
    
    generatedQR.value = {
      ...qrForm.value,
      codigo,
      id: Date.now().toString(),
      activo: true,
      fechaCreacion: new Date()
    }
    
    // Add to history
    qrHistory.value.unshift(generatedQR.value)
    
    alert('¡Código QR generado exitosamente!')
    
  } catch (error) {
    alert('Error al generar el código QR')
  } finally {
    loading.value = false
  }
}

const downloadQR = () => {
  // Simulate download
  alert('Descargando código QR como imagen PNG...')
}

const printQR = () => {
  // Simulate print
  window.print()
}

const shareQR = () => {
  // Simulate share
  if (navigator.share && generatedQR.value) {
    navigator.share({
      title: `QR - ${generatedQR.value.nombre}`,
      text: `Código QR para: ${generatedQR.value.nombre}`,
      url: window.location.href
    })
  } else {
    alert('Función de compartir no disponible en este navegador')
  }
}

const copyCode = () => {
  if (generatedQR.value) {
    navigator.clipboard.writeText(generatedQR.value.codigo)
    alert('Código copiado al portapapeles')
  }
}

const selectHistoryQR = (qr: any) => {
  generatedQR.value = qr
}

const regenerateQR = (qr: any) => {
  const newCodigo = `CBA-${new Date().getFullYear()}-${String(qrHistory.value.length + 1).padStart(3, '0')}`
  qr.codigo = newCodigo
  qr.fechaCreacion = new Date()
  alert(`Código regenerado: ${newCodigo}`)
}

const toggleQRStatus = (qr: any) => {
  qr.activo = !qr.activo
  alert(`QR ${qr.activo ? 'activado' : 'desactivado'}`)
}

const formatDateTime = (fecha: string, hora: string) => {
  const date = new Date(`${fecha}T${hora}`)
  return date.toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
/* Sin estilos - estructura básica */
</style>
  max-width: 1400px;
  margin: 0 auto;
}

.generator-header {
  text-align: center;
  margin-bottom: 2rem;
}

.generator-header h1 {
  color: white;
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.generator-header p {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.1rem;
}

.generator-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 3rem;
}

.form-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.form-card h3 {
  color: #2c3e50;
  margin-bottom: 2rem;
  text-align: center;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  color: #2c3e50;
  font-weight: 600;
  margin-bottom: 0.5rem;
  display: block;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 1rem;
  border: 2px solid #e1e8ed;
  border-radius: 10px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #667eea;
}

.form-group small {
  color: #7f8c8d;
  font-size: 0.8rem;
  margin-top: 0.25rem;
  display: block;
}

.generate-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
  font-size: 1.1rem;
}

.generate-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.generate-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.qr-display {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.qr-card h3 {
  color: #2c3e50;
  margin-bottom: 2rem;
  text-align: center;
}

.qr-container {
  display: flex;
  justify-content: center;
  margin-bottom: 2rem;
}

.qr-code {
  text-align: center;
}

.qr-visual {
  width: 200px;
  height: 200px;
  background: white;
  border: 2px solid #e1e8ed;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1rem;
}

.qr-pattern {
  width: 160px;
  height: 160px;
}

.qr-squares {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 2px;
  width: 100%;
  height: 100%;
}

.qr-square {
  background: #f8f9fa;
  border-radius: 2px;
}

.qr-square.filled {
  background: #2c3e50;
}

.qr-info p {
  color: #2c3e50;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.qr-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

.action-btn {
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.action-btn.download {
  background: #28a745;
  color: white;
}

.action-btn.print {
  background: #6c757d;
  color: white;
}

.action-btn.share {
  background: #17a2b8;
  color: white;
}

.action-btn.copy {
  background: #ffc107;
  color: #212529;
}

.action-btn:hover {
  transform: translateY(-2px);
}

.qr-details h4 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f8f9fa;
}

.detail-item .label {
  color: #7f8c8d;
  font-weight: 600;
}

.detail-item .value {
  color: #2c3e50;
}

.qr-history {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.qr-history h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.history-item {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.3s ease;
}

.history-item:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.history-info h4 {
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.history-info p {
  color: #7f8c8d;
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
}

.history-info small {
  color: #bdc3c7;
  font-size: 0.8rem;
}

.history-status {
  display: flex;
  align-items: center;
  font-size: 0.9rem;
  font-weight: 600;
}

.history-status.active {
  color: #28a745;
}

.history-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.mini-btn {
  background: #f8f9fa;
  border: 1px solid #e1e8ed;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.mini-btn:hover {
  background: #e9ecef;
}

.instructions {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.instructions h3 {
  color: #2c3e50;
  margin-bottom: 2rem;
  text-align: center;
}

.instruction-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.instruction-card {
  text-align: center;
  padding: 1.5rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.instruction-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.instruction-card h4 {
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.instruction-card p {
  color: #7f8c8d;
  font-size: 0.9rem;
  line-height: 1.5;
}

@media (max-width: 1024px) {
  .generator-content {
    grid-template-columns: 1fr;
  }
  
  .qr-actions {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .history-item {
    grid-template-columns: 1fr;
    text-align: center;
  }
  
  .instruction-cards {
    grid-template-columns: 1fr;
  }
}

