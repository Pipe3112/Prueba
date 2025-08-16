<template>
  <nav class="public-navbar">
    <div class="navbar-content">
      <div class="navbar-brand">
        <router-link to="/" class="brand-link">
          <div class="brand-logo">🧬</div>
          <div class="brand-text">
            <h1>CbaPoint 1.0</h1>
            <span>Centro de Biotecnología Agropecuaria</span>
          </div>
        </router-link>
      </div>
      
      <div class="navbar-menu" :class="{ active: mobileMenuOpen }">
        <div class="nav-links">
          <a href="#about" class="nav-link" @click="closeMobileMenu">Quiénes Somos</a>
          <a href="#contact" class="nav-link" @click="closeMobileMenu">Contacto</a>
          <router-link to="/login" class="nav-link login-btn" @click="closeMobileMenu">
            🚀 Acceder al Sistema
          </router-link>
        </div>
      </div>
      
      <button 
        class="mobile-menu-btn" 
        @click="toggleMobileMenu"
        :class="{ active: mobileMenuOpen }"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const mobileMenuOpen = ref(false)

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

const closeMobileMenu = () => {
  mobileMenuOpen.value = false
}
</script>

<style scoped>
/* Navbar funcional sin diseño */
.navbar-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.brand-link {
  display: flex;
  align-items: center;
  text-decoration: none;
}

.navbar-menu {
  display: flex;
}

.nav-links {
  display: flex;
}

.nav-link {
  text-decoration: none;
}

.mobile-menu-btn {
  display: none;
  cursor: pointer;
}

/* Mobile Styles */
@media (max-width: 768px) {
  .navbar-content {
    padding: 1rem;
  }
  
  .brand-text h1 {
    font-size: 1.2rem;
  }
  
  .brand-text span {
    font-size: 0.7rem;
  }
  
  .mobile-menu-btn {
    display: block;
  }
  
  .navbar-menu {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: rgba(255, 255, 255, 0.98);
    backdrop-filter: blur(10px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    transform: translateY(-100%);
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
  }
  
  .navbar-menu.active {
    display: block;
    transform: translateY(0);
    opacity: 1;
    visibility: visible;
  }
  
  .nav-links {
    flex-direction: column;
    padding: 2rem;
    gap: 1rem;
    width: 100%;
  }
  
  .nav-link {
    width: 100%;
    text-align: center;
    padding: 1rem;
    border-radius: 10px;
  }
  
  .nav-link.login-btn {
    margin-top: 1rem;
  }
}

@media (max-width: 480px) {
  .brand-logo {
    width: 40px;
    height: 40px;
    font-size: 1.2rem;
  }
  
  .brand-text h1 {
    font-size: 1rem;
  }
  
  .brand-text span {
    font-size: 0.6rem;
  }
}
</style>
