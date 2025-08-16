<template>
  <div class="qr-scanner">
    <div class="scanner-header">
      <h1>Escáner QR</h1>
      <p>Registra tu asistencia escaneando el código QR</p>
    </div>

    <div class="scanner-container">
      <div class="scanner-card">
        <div v-if="!scannerActive" class="scanner-placeholder">
          <div class="placeholder-icon">📱</div>
          <h3>Activar Escáner</h3>
          <p>Presiona el botón para activar la cámara y escanear códigos QR</p>
          <button @click="startScanner" class="start-btn" :disabled="loading">
            <span v-if="loading">Iniciando...</span>
            <span v-else>Activar Cámara</span>
          </button>
        </div>

        <div v-else class="scanner-active">
          <div class="camera-container">
            <video ref="videoElement" autoplay muted playsinline class="camera-feed"></video>
            <div class="scanner-overlay">
              <div class="scanner-frame"></div>
            </div>
          </div>
          
          <div class="scanner-controls">
            <button @click="stopScanner" class="stop-btn">Detener</button>
            <button @click="manualEntry" class="manual-btn">Entrada Manual</button>
          </div>
        </div>

        <div v-if="scanResult" class="scan-result" :class="{ success: scanResult.success, error: !scanResult.success }">
          <div class="result-icon">
            {{ scanResult.success ? '✅' : '❌' }}
          </div>
          <div class="result-content">
            <h4>{{ scanResult.success ? 'Asistencia Registrada' : 'Error en el Escaneo' }}</h4>
            <p>{{ scanResult.message }}</p>
            <small v-if="scanResult.success">{{ formatTime(new Date()) }}</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Manual Entry Modal -->
    <div v-if="showManualModal" class="modal-overlay" @click="closeManualModal">
      <div class="modal-content" @click.stop>
        <h3>Entrada Manual de Código</h3>
        <form @submit.prevent="processManualCode">
          <div class="form-group">
            <label for="manualCode">Código del Evento</label>
            <input
              id="manualCode"
              v-model="manualCode"
              type="text"
              placeholder="Ingrese el código del evento"
              required
            />
          </div>
          <div class="modal-actions">
            <button type="button" @click="closeManualModal" class="cancel-btn">Cancelar</button>
            <button type="submit" class="submit-btn">Registrar</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Recent Scans -->
    <div class="recent-scans">
      <h2>Escaneos Recientes</h2>
      <div class="scans-list">
        <div v-for="scan in recentScans" :key="scan.id" class="scan-item">
          <div class="scan-icon">{{ scan.success ? '✅' : '❌' }}</div>
          <div class="scan-details">
            <h4>{{ scan.eventName }}</h4>
            <p>{{ scan.location }}</p>
            <small>{{ formatTime(scan.timestamp) }}</small>
          </div>
          <div class="scan-status" :class="{ success: scan.success, error: !scan.success }">
            {{ scan.success ? 'Exitoso' : 'Fallido' }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import type { User } from '../types'

const videoElement = ref<HTMLVideoElement | null>(null)
const scannerActive = ref(false)
const loading = ref(false)
const scanResult = ref<{ success: boolean; message: string } | null>(null)
const showManualModal = ref(false)
const manualCode = ref('')
const user = ref<User | null>(null)

const recentScans = ref([
  {
    id: 1,
    eventName: 'Clase de Biotecnología',
    location: 'Laboratorio A - Bloque 3',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    success: true
  },
  {
    id: 2,
    eventName: 'Conferencia de Innovación',
    location: 'Auditorio Principal',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    success: true
  },
  {
    id: 3,
    eventName: 'Reunión Docentes',
    location: 'Sala de Juntas',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    success: false
  }
])

let stream: MediaStream | null = null
let scanInterval: number | null = null

onMounted(() => {
  const userData = localStorage.getItem('cba_user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
})

onUnmounted(() => {
  stopScanner()
})

const startScanner = async () => {
  loading.value = true
  try {
    stream = await navigator.mediaDevices.getUserMedia({ 
      video: { facingMode: 'environment' } 
    })
    
    if (videoElement.value) {
      videoElement.value.srcObject = stream
      scannerActive.value = true
      startScanningLoop()
    }
  } catch (error) {
    console.error('Error accessing camera:', error)
    scanResult.value = {
      success: false,
      message: 'No se pudo acceder a la cámara. Verifique los permisos.'
    }
  } finally {
    loading.value = false
  }
}

const stopScanner = () => {
  if (stream) {
    stream.getTracks().forEach(track => track.stop())
    stream = null
  }
  
  if (scanInterval) {
    clearInterval(scanInterval)
    scanInterval = null
  }
  
  scannerActive.value = false
}

const startScanningLoop = () => {
  // Simulate QR scanning - In real implementation, use a QR library like qr-scanner
  scanInterval = window.setInterval(() => {
    // Mock QR detection logic
    if (Math.random() > 0.95) { // 5% chance to simulate QR detection
      const mockQRData = `EVENT_${Math.random().toString(36).substr(2, 9)}`
      processQRCode(mockQRData)
    }
  }, 500)
}

const processQRCode = async (qrData: string) => {
  try {
    // Simulate API call to register attendance
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock successful registration
    scanResult.value = {
      success: true,
      message: `Asistencia registrada para: ${qrData}`
    }
    
    // Add to recent scans
    recentScans.value.unshift({
      id: Date.now(),
      eventName: 'Evento Escaneado',
      location: 'Ubicación detectada por GPS',
      timestamp: new Date(),
      success: true
    })
    
    // Clear result after 3 seconds
    setTimeout(() => {
      scanResult.value = null
    }, 3000)
    
  } catch (error) {
    scanResult.value = {
      success: false,
      message: 'Error al registrar asistencia. Intente nuevamente.'
    }
  }
}

const manualEntry = () => {
  showManualModal.value = true
}

const closeManualModal = () => {
  showManualModal.value = false
  manualCode.value = ''
}

const processManualCode = async () => {
  if (manualCode.value.trim()) {
    await processQRCode(manualCode.value.trim())
    closeManualModal()
  }
}

const formatTime = (timestamp: Date) => {
  return timestamp.toLocaleString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
.qr-scanner {
  max-width: 800px;
  margin: 0 auto;
}

.scanner-header {
  text-align: center;
  margin-bottom: 2rem;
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

.scanner-container {
  margin-bottom: 3rem;
}

.scanner-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.scanner-placeholder {
  text-align: center;
  padding: 3rem 2rem;
}

.placeholder-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.scanner-placeholder h3 {
  color: #2c3e50;
  margin-bottom: 1rem;
  font-size: 1.5rem;
}

.scanner-placeholder p {
  color: #7f8c8d;
  margin-bottom: 2rem;
}

.start-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 10px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.start-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.scanner-active {
  text-align: center;
}

.camera-container {
  position: relative;
  width: 100%;
  max-width: 400px;
  margin: 0 auto 2rem;
  border-radius: 15px;
  overflow: hidden;
}

.camera-feed {
  width: 100%;
  height: 300px;
  object-fit: cover;
}

.scanner-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.scanner-frame {
  width: 200px;
  height: 200px;
  border: 3px solid #667eea;
  border-radius: 15px;
  position: relative;
}

.scanner-frame::before,
.scanner-frame::after {
  content: '';
  position: absolute;
  width: 30px;
  height: 30px;
  border: 3px solid #667eea;
}

.scanner-frame::before {
  top: -3px;
  left: -3px;
  border-right: none;
  border-bottom: none;
}

.scanner-frame::after {
  bottom: -3px;
  right: -3px;
  border-left: none;
  border-top: none;
}

.scanner-controls {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.stop-btn, .manual-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.stop-btn {
  background: #e74c3c;
  color: white;
}

.manual-btn {
  background: #f39c12;
  color: white;
}

.stop-btn:hover, .manual-btn:hover {
  transform: translateY(-2px);
}

.scan-result {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  border-radius: 10px;
  margin-top: 2rem;
}

.scan-result.success {
  background: #d4edda;
  border: 1px solid #c3e6cb;
}

.scan-result.error {
  background: #f8d7da;
  border: 1px solid #f5c6cb;
}

.result-icon {
  font-size: 2rem;
}

.result-content h4 {
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

.result-content p {
  color: #7f8c8d;
  margin-bottom: 0.25rem;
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
  max-width: 400px;
}

.modal-content h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
  text-align: center;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  color: #2c3e50;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.form-group input {
  width: 100%;
  padding: 1rem;
  border: 2px solid #e1e8ed;
  border-radius: 8px;
  font-size: 1rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.cancel-btn, .submit-btn {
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
  background: #667eea;
  color: white;
}

.recent-scans {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.recent-scans h2 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.scans-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.scan-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: rgba(102, 126, 234, 0.05);
  border-radius: 10px;
}

.scan-icon {
  font-size: 1.5rem;
  width: 40px;
  text-align: center;
}

.scan-details {
  flex: 1;
}

.scan-details h4 {
  color: #2c3e50;
  margin-bottom: 0.25rem;
}

.scan-details p {
  color: #7f8c8d;
  font-size: 0.9rem;
  margin-bottom: 0.25rem;
}

.scan-details small {
  color: #bdc3c7;
  font-size: 0.8rem;
}

.scan-status {
  padding: 0.25rem 0.75rem;
  border-radius: 15px;
  font-size: 0.8rem;
  font-weight: 600;
}

.scan-status.success {
  background: #d4edda;
  color: #155724;
}

.scan-status.error {
  background: #f8d7da;
  color: #721c24;
}

@media (max-width: 768px) {
  .scanner-card {
    padding: 1.5rem;
  }
  
  .scanner-controls {
    flex-direction: column;
  }
  
  .modal-actions {
    flex-direction: column;
  }
}
</style>
