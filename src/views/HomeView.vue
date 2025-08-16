<template>
  <div class="home">
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-content">
        <div class="hero-text">
          <h1>Centro de Biotecnología Agropecuaria</h1>
          <h2>CBA - SENA</h2>
          <p class="hero-subtitle">
            Formando profesionales integrales en biotecnología para el desarrollo sostenible del sector agropecuario
          </p>
          <div class="hero-buttons">
            <router-link to="/login" class="cta-button primary">
              🚀 Acceder al Sistema
            </router-link>
            <a href="#about" class="cta-button secondary">
              📖 Conoce Más
            </a>
          </div>
        </div>
        <div class="hero-image">
          <div class="hero-graphic">
            <div class="floating-card">
              <div class="card-icon">🧪</div>
              <h4>Laboratorios</h4>
              <p>Tecnología de punta</p>
            </div>
            <div class="floating-card">
              <div class="card-icon">🌱</div>
              <h4>Investigación</h4>
              <p>Innovación sostenible</p>
            </div>
            <div class="floating-card">
              <div class="card-icon">🎓</div>
              <h4>Formación</h4>
              <p>Excelencia académica</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- About Section -->
    <section id="about" class="about">
      <div class="container">
        <div class="section-header">
          <h2>¿Quiénes Somos?</h2>
          <p>Conoce nuestra institución y compromiso con la educación</p>
        </div>
        
        <div class="about-content">
          <div class="about-text">
            <h3>Centro de Biotecnología Agropecuaria</h3>
            <p>
              Somos un centro de formación especializado del SENA, dedicado a la educación técnica, tecnológica y complementaria en el área de biotecnología agropecuaria. Nuestro compromiso es formar profesionales competentes que contribuyan al desarrollo sostenible del sector agropecuario colombiano.
            </p>
            <p>
              Con más de 20 años de experiencia, hemos formado miles de profesionales que hoy lideran proyectos de innovación en biotecnología, agricultura sostenible, y desarrollo rural en todo el país.
            </p>
            
            <div class="stats">
              <div class="stat-item">
                <div class="stat-number">20+</div>
                <div class="stat-label">Años de experiencia</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">5000+</div>
                <div class="stat-label">Egresados</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">15</div>
                <div class="stat-label">Programas activos</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">98%</div>
                <div class="stat-label">Empleabilidad</div>
              </div>
            </div>
          </div>
          
          <div class="about-image">
            <div class="image-placeholder">
              <div class="placeholder-content">
                <div class="placeholder-icon">🏢</div>
                <p>Instalaciones Modernas</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Mission & Vision Section -->
    <section class="mission-vision">
      <div class="container">
        <div class="mv-grid">
          <div class="mv-card mission">
            <div class="mv-icon">🎯</div>
            <h3>Nuestra Misión</h3>
            <p>
              Formar profesionales integrales en biotecnología agropecuaria mediante programas de alta calidad, 
              promoviendo la investigación, la innovación y el desarrollo sostenible del sector agropecuario, 
              contribuyendo al crecimiento económico y social del país.
            </p>
          </div>
          
          <div class="mv-card vision">
            <div class="mv-icon">👁️</div>
            <h3>Nuestra Visión</h3>
            <p>
              Ser reconocidos como el centro de formación líder en biotecnología agropecuaria en Colombia, 
              destacándonos por la excelencia académica, la innovación tecnológica y el impacto positivo 
              en el desarrollo sostenible del sector agropecuario nacional e internacional.
            </p>
          </div>
          
          <div class="mv-card values">
            <div class="mv-icon">⭐</div>
            <h3>Nuestros Valores</h3>
            <ul>
              <li>🌱 <strong>Sostenibilidad:</strong> Compromiso con el medio ambiente</li>
              <li>🔬 <strong>Innovación:</strong> Investigación y desarrollo continuo</li>
              <li>🤝 <strong>Integridad:</strong> Ética y transparencia</li>
              <li>📚 <strong>Excelencia:</strong> Calidad en la formación</li>
              <li>🌍 <strong>Responsabilidad Social:</strong> Impacto positivo en la comunidad</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="contact">
      <div class="container">
        <div class="section-header">
          <h2>Contáctanos</h2>
          <p>Estamos aquí para resolver tus dudas y acompañarte en tu proceso de formación</p>
        </div>
        
        <div class="contact-content">
          <div class="contact-info">
            <div class="contact-card">
              <div class="contact-icon">📍</div>
              <h4>Ubicación</h4>
              <p>Km 7 Vía Mosquera - Bogotá<br>
                 Mosquera, Cundinamarca<br>
                 Colombia</p>
            </div>
            
            <div class="contact-card">
              <div class="contact-icon">📞</div>
              <h4>Teléfonos</h4>
              <p>PBX: +57 (1) 546 1500<br>
                 Línea Gratuita: 018000 910270<br>
                 WhatsApp: +57 300 123 4567</p>
            </div>
            
            <div class="contact-card">
              <div class="contact-icon">📧</div>
              <h4>Correo Electrónico</h4>
              <p>info@cba.sena.edu.co<br>
                 admisiones@cba.sena.edu.co<br>
                 bienestar@cba.sena.edu.co</p>
            </div>
            
            <div class="contact-card">
              <div class="contact-icon">🕒</div>
              <h4>Horarios de Atención</h4>
              <p>Lunes a Viernes: 6:00 AM - 10:00 PM<br>
                 Sábados: 6:00 AM - 6:00 PM<br>
                 Domingos: 8:00 AM - 4:00 PM</p>
            </div>
          </div>
          
          <div class="contact-form">
            <h3>Envíanos un Mensaje</h3>
            <form @submit.prevent="submitContactForm">
              <div class="form-row">
                <div class="form-group">
                  <label>Nombre Completo</label>
                  <input v-model="contactForm.name" type="text" required />
                </div>
                <div class="form-group">
                  <label>Correo Electrónico</label>
                  <input v-model="contactForm.email" type="email" required />
                </div>
              </div>
              
              <div class="form-group">
                <label>Mensaje</label>
                <textarea v-model="contactForm.message" rows="5" required></textarea>
              </div>
              
              <button type="submit" class="submit-btn">
                📤 Enviar Mensaje
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-section">
            <h4>CBA - SENA</h4>
            <p>Centro de Biotecnología Agropecuaria</p>
            <p>Formando el futuro del sector agropecuario</p>
          </div>
          
          <div class="footer-section">
            <h4>Enlaces Rápidos</h4>
            <ul>
              <li><a href="#about">Quiénes Somos</a></li>
              <li><a href="#contact">Contacto</a></li>
              <li><router-link to="/login">Acceder al Sistema</router-link></li>
            </ul>
          </div>
          
          <div class="footer-section">
            <h4>Síguenos</h4>
            <div class="social-links">
              <a href="#" class="social-link">📘 Facebook</a>
              <a href="#" class="social-link">📷 Instagram</a>
              <a href="#" class="social-link">🐦 Twitter</a>
              <a href="#" class="social-link">💼 LinkedIn</a>
            </div>
          </div>
        </div>
        
        <div class="footer-bottom">
          <p>&copy; 2024 Centro de Biotecnología Agropecuaria - SENA. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const contactForm = ref({
  name: '',
  email: '',
  message: ''
})

const submitContactForm = () => {
  alert('¡Gracias por tu mensaje! Te contactaremos pronto.')
  contactForm.value = { name: '', email: '', message: '' }
}
</script>

<style scoped>
/* Sin estilos - estructura básica */
    text-align: center;
  }
}

@media (max-width: 480px) {
  .hero-text h1 {
    font-size: 2rem;
  }
  
  .stats {
    grid-template-columns: 1fr;
  }
  
  .floating-card {
    position: relative;
    margin-bottom: 1rem;
  }
  
  .hero-graphic {
    height: auto;
  }
}
</style>
