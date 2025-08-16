<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>CbaPoint 1.0</h1>
        <p>Sistema de Check-In Académico</p>
        <span>Centro de Biotecnología Agropecuaria</span>
      </div>
      
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="cedula">Cédula</label>
          <input
            id="cedula"
            v-model="loginForm.cedula"
            type="text"
            placeholder="Ingrese su cédula"
            required
            :disabled="loading"
          />
        </div>
        
        <div class="form-group">
          <label for="ficha">Ficha (Opcional para aprendices)</label>
          <input
            id="ficha"
            v-model="loginForm.ficha"
            type="text"
            placeholder="Ingrese su ficha"
            :disabled="loading"
          />
        </div>
        
        <div class="form-group">
          <label for="rol">Rol</label>
          <select id="rol" v-model="loginForm.rol" required :disabled="loading">
            <option value="">Seleccione su rol</option>
            <option value="aprendiz">Aprendiz</option>
            <option value="docente">Docente</option>
            <option value="administrativo">Administrativo</option>
          </select>
        </div>
        
        <button type="submit" class="login-btn" :disabled="loading">
          <span v-if="loading">Ingresando...</span>
          <span v-else>Ingresar</span>
        </button>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { User } from '../types'

const router = useRouter()

const loginForm = ref({
  cedula: '',
  ficha: '',
  rol: ''
})

const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  
  try {
    // Simulate API call - In real implementation, this would call your Django backend
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock user data based on login form
    const mockUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      cedula: loginForm.value.cedula,
      ficha: loginForm.value.ficha || undefined,
      nombre: 'Usuario',
      apellido: 'Demo',
      email: `${loginForm.value.cedula}@cba.edu.co`,
      rol: loginForm.value.rol as 'aprendiz' | 'docente' | 'administrativo',
      jornada: loginForm.value.rol === 'aprendiz' ? 'mañana' : undefined,
      programa: loginForm.value.rol === 'aprendiz' ? 'Biotecnología' : undefined,
      activo: true
    }
    
    // Store authentication data
    localStorage.setItem('cba_token', 'mock-jwt-token')
    localStorage.setItem('cba_user', JSON.stringify(mockUser))
    
    // Redirect to dashboard
    router.push('/dashboard')
    
  } catch {
    error.value = 'Error al iniciar sesión. Verifique sus datos.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  padding-top: 6rem; /* Account for fixed navbar */
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 3rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.login-header h1 {
  color: #2c3e50;
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.login-header p {
  color: #34495e;
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
}

.login-header span {
  color: #7f8c8d;
  font-size: 0.9rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  color: #2c3e50;
  font-weight: 600;
  font-size: 0.9rem;
}

.form-group input,
.form-group select {
  padding: 1rem;
  border: 2px solid #e1e8ed;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: white;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.login-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 1rem;
  border-radius: 10px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 1rem;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error-message {
  background: #fee;
  color: #c33;
  padding: 1rem;
  border-radius: 8px;
  text-align: center;
  font-size: 0.9rem;
}

@media (max-width: 480px) {
  .login-card {
    padding: 2rem;
    margin: 1rem;
  }
  
  .login-header h1 {
    font-size: 2rem;
  }
}
</style>
