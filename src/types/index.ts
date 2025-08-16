// Core types for CbaPoint 1.0
export interface User {
  id: string
  cedula: string
  ficha?: string
  nombre: string
  apellido: string
  email: string
  rol: 'aprendiz' | 'docente' | 'administrativo'
  jornada?: 'mañana' | 'tarde'
  programa?: string
  activo: boolean
}

export interface AttendanceRecord {
  id: string
  userId: string
  eventoId: string
  fechaHora: Date
  ubicacion?: {
    lat: number
    lng: number
  }
  tipo: 'induccion' | 'clase' | 'evento'
  estado: 'presente' | 'ausente' | 'tardanza'
}

export interface Event {
  id: string
  nombre: string
  descripcion: string
  fecha: Date
  horaInicio: string
  horaFin: string
  ubicacion: string
  coordenadas?: {
    lat: number
    lng: number
  }
  tipo: 'induccion' | 'clase' | 'evento'
  jornada?: 'mañana' | 'tarde'
  codigoQR?: string
  activo: boolean
}

export interface CampusLocation {
  id: string
  nombre: string
  descripcion: string
  coordenadas: {
    lat: number
    lng: number
  }
  tipo: 'aula' | 'laboratorio' | 'oficina' | 'area_comun' | 'punto_interes'
  imagen?: string
}

export interface QRScanResult {
  success: boolean
  data?: string
  error?: string
}

export interface AttendanceReport {
  evento: Event
  totalRegistrados: number
  presentes: number
  ausentes: number
  tardanzas: number
  porcentajeAsistencia: number
  registros: AttendanceRecord[]
}
