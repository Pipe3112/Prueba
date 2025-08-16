<template>
  <div class="reports">
    <div class="reports-header">
      <h1>Reportes y Estadísticas</h1>
      <p>Análisis de asistencia y participación académica</p>
    </div>

    <div class="reports-filters">
      <div class="filter-card">
        <div class="filter-group">
          <label>Período:</label>
          <select v-model="filters.period">
            <option value="today">Hoy</option>
            <option value="week">Esta Semana</option>
            <option value="month">Este Mes</option>
            <option value="custom">Personalizado</option>
          </select>
        </div>
        
        <div class="filter-group" v-if="filters.period === 'custom'">
          <label>Desde:</label>
          <input v-model="filters.dateFrom" type="date" />
        </div>
        
        <div class="filter-group" v-if="filters.period === 'custom'">
          <label>Hasta:</label>
          <input v-model="filters.dateTo" type="date" />
        </div>
        
        <div class="filter-group">
          <label>Tipo:</label>
          <select v-model="filters.type">
            <option value="all">Todos</option>
            <option value="induccion">Inducción</option>
            <option value="clase">Clases</option>
            <option value="evento">Eventos</option>
          </select>
        </div>
        
        <div class="filter-group">
          <label>Jornada:</label>
          <select v-model="filters.shift">
            <option value="all">Todas</option>
            <option value="mañana">Mañana</option>
            <option value="tarde">Tarde</option>
          </select>
        </div>
        
        <button @click="generateReport" class="generate-btn">
          📊 Generar Reporte
        </button>
      </div>
    </div>

    <div class="reports-summary">
      <div class="summary-cards">
        <div class="summary-card">
          <div class="card-icon">👥</div>
          <div class="card-content">
            <h3>{{ reportData.totalStudents }}</h3>
            <p>Total Estudiantes</p>
          </div>
        </div>
        
        <div class="summary-card">
          <div class="card-icon">📅</div>
          <div class="card-content">
            <h3>{{ reportData.totalEvents }}</h3>
            <p>Eventos Registrados</p>
          </div>
        </div>
        
        <div class="summary-card">
          <div class="card-icon">✅</div>
          <div class="card-content">
            <h3>{{ reportData.totalAttendance }}</h3>
            <p>Asistencias Totales</p>
          </div>
        </div>
        
        <div class="summary-card">
          <div class="card-icon">📈</div>
          <div class="card-content">
            <h3>{{ reportData.averageAttendance }}%</h3>
            <p>Promedio Asistencia</p>
          </div>
        </div>
      </div>
    </div>

    <div class="reports-charts">
      <div class="chart-section">
        <div class="chart-card">
          <h3>Asistencia por Día</h3>
          <div class="chart-container">
            <div class="bar-chart">
              <div 
                v-for="(day, index) in attendanceByDay" 
                :key="index"
                class="bar"
                :style="{ height: (day.percentage) + '%' }"
              >
                <div class="bar-value">{{ day.count }}</div>
                <div class="bar-label">{{ day.day }}</div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="chart-card">
          <h3>Distribución por Tipo</h3>
          <div class="chart-container">
            <div class="pie-chart">
              <div class="pie-legend">
                <div 
                  v-for="(item, index) in attendanceByType" 
                  :key="index"
                  class="legend-item"
                >
                  <div class="legend-color" :style="{ background: item.color }"></div>
                  <span>{{ item.type }}: {{ item.count }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="reports-tables">
      <div class="table-section">
        <div class="section-header">
          <h3>Detalle de Asistencias</h3>
          <div class="table-actions">
            <button @click="exportToCSV" class="export-btn">📥 Exportar CSV</button>
            <button @click="exportToPDF" class="export-btn">📄 Exportar PDF</button>
          </div>
        </div>
        
        <div class="data-table">
          <div class="table-header">
            <div class="header-cell">Fecha</div>
            <div class="header-cell">Estudiante</div>
            <div class="header-cell">Evento</div>
            <div class="header-cell">Tipo</div>
            <div class="header-cell">Jornada</div>
            <div class="header-cell">Estado</div>
            <div class="header-cell">Hora</div>
          </div>
          
          <div 
            v-for="record in paginatedRecords" 
            :key="record.id"
            class="table-row"
          >
            <div class="table-cell">{{ formatDate(record.fecha) }}</div>
            <div class="table-cell">{{ record.estudiante }}</div>
            <div class="table-cell">{{ record.evento }}</div>
            <div class="table-cell">
              <span class="type-badge" :class="record.tipo">{{ record.tipo }}</span>
            </div>
            <div class="table-cell">{{ record.jornada }}</div>
            <div class="table-cell">
              <span class="status-badge" :class="record.estado">
                {{ getStatusText(record.estado) }}
              </span>
            </div>
            <div class="table-cell">{{ record.hora }}</div>
          </div>
        </div>
        
        <div class="pagination">
          <button 
            @click="currentPage--" 
            :disabled="currentPage === 1"
            class="page-btn"
          >
            ← Anterior
          </button>
          
          <span class="page-info">
            Página {{ currentPage }} de {{ totalPages }}
          </span>
          
          <button 
            @click="currentPage++" 
            :disabled="currentPage === totalPages"
            class="page-btn"
          >
            Siguiente →
          </button>
        </div>
      </div>
    </div>

    <div class="reports-analytics">
      <div class="analytics-section">
        <h3>Análisis Avanzado</h3>
        
        <div class="analytics-cards">
          <div class="analytics-card">
            <h4>Tendencia de Asistencia</h4>
            <div class="trend-indicator" :class="{ positive: trendData.isPositive }">
              {{ trendData.isPositive ? '📈' : '📉' }}
              {{ trendData.percentage }}% vs período anterior
            </div>
            <p>{{ trendData.description }}</p>
          </div>
          
          <div class="analytics-card">
            <h4>Horarios de Mayor Asistencia</h4>
            <div class="time-slots">
              <div 
                v-for="slot in peakHours" 
                :key="slot.hour"
                class="time-slot"
              >
                <span class="time">{{ slot.hour }}</span>
                <div class="attendance-bar">
                  <div 
                    class="bar-fill" 
                    :style="{ width: slot.percentage + '%' }"
                  ></div>
                </div>
                <span class="count">{{ slot.count }}</span>
              </div>
            </div>
          </div>
          
          <div class="analytics-card">
            <h4>Estudiantes Destacados</h4>
            <div class="top-students">
              <div 
                v-for="student in topStudents" 
                :key="student.id"
                class="student-item"
              >
                <div class="student-info">
                  <span class="student-name">{{ student.name }}</span>
                  <span class="student-program">{{ student.program }}</span>
                </div>
                <div class="student-stats">
                  <span class="attendance-rate">{{ student.attendanceRate }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { User } from '../types'

const user = ref<User | null>(null)
const currentPage = ref(1)
const recordsPerPage = 10

const filters = ref({
  period: 'week',
  dateFrom: '',
  dateTo: '',
  type: 'all',
  shift: 'all'
})

const reportData = ref({
  totalStudents: 245,
  totalEvents: 28,
  totalAttendance: 1847,
  averageAttendance: 87
})

const attendanceByDay = ref([
  { day: 'Lun', count: 42, percentage: 85 },
  { day: 'Mar', count: 38, percentage: 76 },
  { day: 'Mié', count: 45, percentage: 90 },
  { day: 'Jue', count: 41, percentage: 82 },
  { day: 'Vie', count: 39, percentage: 78 },
  { day: 'Sáb', count: 25, percentage: 50 },
  { day: 'Dom', count: 15, percentage: 30 }
])

const attendanceByType = ref([
  { type: 'Clases', count: 156, color: '#667eea' },
  { type: 'Eventos', count: 89, color: '#f093fb' },
  { type: 'Inducción', count: 67, color: '#4facfe' }
])

const attendanceRecords = ref([
  {
    id: '1',
    fecha: new Date('2024-01-15'),
    estudiante: 'Juan Pérez',
    evento: 'Clase de Biotecnología',
    tipo: 'clase',
    jornada: 'mañana',
    estado: 'presente',
    hora: '08:15'
  },
  {
    id: '2',
    fecha: new Date('2024-01-15'),
    estudiante: 'María González',
    evento: 'Seminario de Investigación',
    tipo: 'evento',
    jornada: 'tarde',
    estado: 'presente',
    hora: '14:30'
  },
  {
    id: '3',
    fecha: new Date('2024-01-14'),
    estudiante: 'Carlos Rodríguez',
    evento: 'Práctica de Laboratorio',
    tipo: 'clase',
    jornada: 'mañana',
    estado: 'tardanza',
    hora: '08:45'
  },
  {
    id: '4',
    fecha: new Date('2024-01-14'),
    estudiante: 'Ana Martínez',
    evento: 'Conferencia de Innovación',
    tipo: 'evento',
    jornada: 'tarde',
    estado: 'ausente',
    hora: '--'
  },
  {
    id: '5',
    fecha: new Date('2024-01-13'),
    estudiante: 'Luis Hernández',
    evento: 'Inducción Nuevos Estudiantes',
    tipo: 'induccion',
    jornada: 'mañana',
    estado: 'presente',
    hora: '09:00'
  }
])

const trendData = ref({
  isPositive: true,
  percentage: 12,
  description: 'La asistencia ha mejorado significativamente en las últimas semanas.'
})

const peakHours = ref([
  { hour: '08:00', count: 45, percentage: 90 },
  { hour: '09:00', count: 42, percentage: 84 },
  { hour: '10:00', count: 38, percentage: 76 },
  { hour: '14:00', count: 35, percentage: 70 },
  { hour: '15:00', count: 32, percentage: 64 }
])

const topStudents = ref([
  { id: '1', name: 'María González', program: 'Biotecnología', attendanceRate: 98 },
  { id: '2', name: 'Juan Pérez', program: 'Biotecnología', attendanceRate: 95 },
  { id: '3', name: 'Ana Martínez', program: 'Biotecnología', attendanceRate: 92 }
])

const totalPages = computed(() => 
  Math.ceil(attendanceRecords.value.length / recordsPerPage)
)

const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * recordsPerPage
  const end = start + recordsPerPage
  return attendanceRecords.value.slice(start, end)
})

onMounted(() => {
  const userData = localStorage.getItem('cba_user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
})

const generateReport = () => {
  // Simulate report generation
  console.log('Generating report with filters:', filters.value)
  alert('Reporte generado exitosamente')
}

const exportToCSV = () => {
  // Simulate CSV export
  alert('Exportando a CSV...')
}

const exportToPDF = () => {
  // Simulate PDF export
  alert('Exportando a PDF...')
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
</script>

<style scoped>
.reports {
  max-width: 1400px;
  margin: 0 auto;
}

.reports-header {
  text-align: center;
  margin-bottom: 2rem;
}

.reports-header h1 {
  color: white;
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.reports-header p {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1.1rem;
}

.reports-filters {
  margin-bottom: 2rem;
}

.filter-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  align-items: end;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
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

.filter-group select,
.filter-group input {
  padding: 0.75rem;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  font-size: 0.9rem;
}

.generate-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.generate-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.reports-summary {
  margin-bottom: 2rem;
}

.summary-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.summary-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.summary-card:hover {
  transform: translateY(-5px);
}

.card-icon {
  font-size: 3rem;
}

.card-content h3 {
  color: #667eea;
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0;
}

.card-content p {
  color: #7f8c8d;
  margin: 0;
  font-size: 1rem;
}

.reports-charts {
  margin-bottom: 2rem;
}

.chart-section {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
}

.chart-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.chart-card h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
  text-align: center;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bar-chart {
  display: flex;
  align-items: end;
  gap: 1rem;
  height: 250px;
  width: 100%;
}

.bar {
  flex: 1;
  background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
  border-radius: 4px 4px 0 0;
  position: relative;
  min-height: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
}

.bar-value {
  color: white;
  font-weight: 600;
  font-size: 0.8rem;
  padding: 0.25rem;
}

.bar-label {
  position: absolute;
  bottom: -25px;
  color: #2c3e50;
  font-size: 0.8rem;
  font-weight: 600;
}

.pie-chart {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.pie-legend {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #2c3e50;
  font-weight: 600;
}

.legend-color {
  width: 20px;
  height: 20px;
  border-radius: 4px;
}

.reports-tables {
  margin-bottom: 2rem;
}

.table-section {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h3 {
  color: #2c3e50;
  margin: 0;
}

.table-actions {
  display: flex;
  gap: 1rem;
}

.export-btn {
  background: #28a745;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;
}

.export-btn:hover {
  background: #218838;
}

.data-table {
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 1rem;
}

.table-header {
  display: grid;
  grid-template-columns: 1fr 1.5fr 2fr 1fr 1fr 1fr 1fr;
  background: #667eea;
  color: white;
}

.header-cell {
  padding: 1rem;
  font-weight: 600;
  font-size: 0.9rem;
}

.table-row {
  display: grid;
  grid-template-columns: 1fr 1.5fr 2fr 1fr 1fr 1fr 1fr;
  border-bottom: 1px solid #f8f9fa;
}

.table-row:hover {
  background: #f8f9fa;
}

.table-cell {
  padding: 1rem;
  color: #2c3e50;
  font-size: 0.9rem;
}

.type-badge,
.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 15px;
  font-size: 0.8rem;
  font-weight: 600;
}

.type-badge.clase {
  background: #e3f2fd;
  color: #1976d2;
}

.type-badge.evento {
  background: #f3e5f5;
  color: #7b1fa2;
}

.type-badge.induccion {
  background: #e8f5e8;
  color: #388e3c;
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

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
}

.page-btn {
  background: #667eea;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.page-btn:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}

.page-btn:not(:disabled):hover {
  background: #5a67d8;
}

.page-info {
  color: #2c3e50;
  font-weight: 600;
}

.reports-analytics {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.analytics-section h3 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.analytics-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1.5rem;
}

.analytics-card {
  background: white;
  border-radius: 10px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.analytics-card h4 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.trend-indicator {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.trend-indicator.positive {
  color: #28a745;
}

.trend-indicator:not(.positive) {
  color: #dc3545;
}

.time-slots {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.time-slot {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 1rem;
  align-items: center;
}

.time {
  color: #2c3e50;
  font-weight: 600;
  font-size: 0.9rem;
  width: 60px;
}

.attendance-bar {
  height: 8px;
  background: #e1e8ed;
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  border-radius: 4px;
}

.count {
  color: #7f8c8d;
  font-size: 0.9rem;
  width: 30px;
  text-align: right;
}

.top-students {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.student-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.student-info {
  display: flex;
  flex-direction: column;
}

.student-name {
  color: #2c3e50;
  font-weight: 600;
}

.student-program {
  color: #7f8c8d;
  font-size: 0.9rem;
}

.attendance-rate {
  color: #28a745;
  font-weight: 700;
  font-size: 1.1rem;
}

@media (max-width: 1200px) {
  .chart-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .filter-card {
    grid-template-columns: 1fr;
  }
  
  .summary-cards {
    grid-template-columns: 1fr;
  }
  
  .table-actions {
    flex-direction: column;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
  
  .analytics-cards {
    grid-template-columns: 1fr;
  }
  
  .pagination {
    flex-direction: column;
  }
}
</style>
