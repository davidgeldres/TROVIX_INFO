import React, { useEffect, useState, useRef } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { MapPin, BellRing, Users, Activity, BarChart3, ChevronRight, Droplets, ShieldCheck, ArrowRight, CheckCircle2, Menu, X, Quote, ArrowUpRight, ArrowUp, Globe, Heart, Smartphone, FileText, Plug2, Mail, Linkedin, Trophy, Settings2 } from 'lucide-react';
import PaymentPortal from './PaymentPortal';
import LoginPortal from './LoginPortal';
import Dashboard from './Dashboard';
import LiveMonitor from './LiveMonitor';

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 3);
    }, 15000);
    return () => clearInterval(timer);
  }, []);
  const [scrolled, setScrolled] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loggedUser, setLoggedUser] = useState(null);
  const [isPublicViewing, setIsPublicViewing] = useState(false);
  const bentoGridRef = useRef(null);

  // Advanced Parallax & Scroll Effects
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, -80]); /* More subtle parallax */
  const y2 = useTransform(scrollY, [0, 1000], [0, 80]);
  const opacityFade = useTransform(scrollY, [0, 500], [1, 0]);
  const scaleDown = useTransform(scrollY, [0, 500], [1, 0.95]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (e, id) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      window.scrollTo({
        top: element.offsetTop - 80,
        behavior: 'smooth'
      });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 } /* Faster stagger */
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100, damping: 20 }
    }
  };

  if (loggedUser) {
    return <Dashboard user={loggedUser} onLogout={() => setLoggedUser(null)} />;
  }

  if (isPublicViewing) {
    return <Dashboard isPublic={true} onExitPublic={() => setIsPublicViewing(false)} />;
  }

  return (
    <div className="app-container">
      {/* Immersive Background Layers */}
      <div className="ambient-glow"></div>
      <div className="dots-pattern"></div>
      <div className="grid-overlay"></div>

      {/* Navigation */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container navbar-inner">
          <motion.a
            href="#"
            onClick={(e) => scrollToSection(e, 'inicio')}
            className="logo"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="logo-icon-wrap">
              <Droplets size={16} strokeWidth={2.5} />
            </div>
            <span>Trovix</span>
          </motion.a>

          <motion.div
            className="nav-links"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          >
            <a href="#inicio" onClick={(e) => scrollToSection(e, 'inicio')} className="nav-link">Plataforma</a>
            <a href="#hardware" onClick={(e) => scrollToSection(e, 'hardware')} className="nav-link">Hardware IoT</a>
            <a href="#plataforma" onClick={(e) => scrollToSection(e, 'plataforma')} className="nav-link">Cómo funciona</a>
            <a href="#métricas" onClick={(e) => scrollToSection(e, 'métricas')} className="nav-link">Impacto</a>
            <a href="#equipo" onClick={(e) => scrollToSection(e, 'equipo')} className="nav-link">Equipo</a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="nav-actions"
          >
            <button className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.6rem 1.2rem' }} onClick={() => setPaymentOpen(true)}>
              Pague en Línea
            </button>
            <button className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.6rem 1.2rem' }} onClick={() => setLoginOpen(true)}>
              Acceso <ArrowUpRight size={14} />
            </button>
            <button className="btn btn-highlight" onClick={(e) => scrollToSection(e, 'contacto')}>
              Agendar Demo <ChevronRight size={16} />
            </button>
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </motion.div>
        </div>
      </nav>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="mobile-nav open"
            initial={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <a href="#inicio" onClick={(e) => scrollToSection(e, 'inicio')} className="mobile-nav-link">Plataforma</a>
            <a href="#hardware" onClick={(e) => scrollToSection(e, 'hardware')} className="mobile-nav-link">Hardware IoT</a>
            <a href="#plataforma" onClick={(e) => scrollToSection(e, 'plataforma')} className="mobile-nav-link">Cómo funciona</a>
            <a href="#métricas" onClick={(e) => scrollToSection(e, 'métricas')} className="mobile-nav-link">Impacto</a>
            <a href="#equipo" onClick={(e) => scrollToSection(e, 'equipo')} className="mobile-nav-link">Equipo</a>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', padding: '0 2rem' }}>
              <button className="btn btn-highlight" style={{ width: '100%' }} onClick={() => { setMobileMenuOpen(false); scrollToSection({ preventDefault: () => {} }, 'contacto'); }}>Agendar Demo</button>
              <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => { setMobileMenuOpen(false); setPaymentOpen(true); }}>Pague en Línea</button>
              <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => { setMobileMenuOpen(false); setLoginOpen(true); }}>Acceso al Panel</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. HERO (PRIMERA SECCIÓN) */}
      <main id="inicio" className="hero container">
        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          style={{ opacity: opacityFade, scale: scaleDown }}
        >
          Digitalizamos el agua para proteger la vida.
        </motion.h1>
        <motion.p
          className="hero-description"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          style={{ opacity: opacityFade, scale: scaleDown }}
        >
          Monitoreo IoT en tiempo real y automatización de reportes regulatorios para JASS, municipalidades y agroindustria.
        </motion.p>
        <motion.div
          className="hero-buttons"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          style={{ opacity: opacityFade, scale: scaleDown }}
        >
          <a href="#contacto" onClick={(e) => scrollToSection(e, 'contacto')} style={{ textDecoration: 'none' }}>
            <button className="btn btn-primary" style={{ padding: '1.25rem 2.5rem', fontSize: '1.05rem' }}>
              Agendar una Demostración <ChevronRight size={18} />
            </button>
          </a>
          <a href="#contacto" onClick={(e) => scrollToSection(e, 'contacto')} style={{ textDecoration: 'none' }}>
            <button className="btn btn-secondary" style={{ padding: '1.25rem 2.5rem', fontSize: '1.05rem' }}>
              Solicitar Cotización
            </button>
          </a>
        </motion.div>
        
        {/* Dashboard Frame (Video Placeholder) */}
        <motion.div
          className="dashboard-preview-wrapper"
          style={{ y: y1 }}
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="dashboard-glow"></div>
          <div className="dashboard-preview">
            <div className="dashboard-header">
              <div className="window-controls">
                <div className="window-control" style={{ background: '#ff5f56' }}></div>
                <div className="window-control" style={{ background: '#ffbd2e' }}></div>
                <div className="window-control" style={{ background: '#27c93f' }}></div>
              </div>
              <div className="window-address">
                <div className="address-bar" onClick={() => window.open('https://app.sistemastrovix.pe', '_blank')}>
                  <ShieldCheck size={12} color="#10b981" /> app.sistemastrovix.pe
                </div>
              </div>
            </div>
            <div className="animated-placeholder" style={{ cursor: 'default', padding: 0, height: '100%', alignItems: 'stretch', justifyContent: 'stretch' }}>
              <LiveMonitor isHero={true} />
            </div>
          </div>
        </motion.div>
      </main>

      {/* 2. RESPALDO INSTITUCIONAL */}
      <section className="trusted-by container">
        <h3 className="trusted-title">Respaldo Institucional y Reconocimientos</h3>
        <div className="trusted-logos">
          <div className="trusted-logo"><Trophy size={14} style={{ display: 'inline', marginRight: '5px' }} />MINAM – 1er Lugar Datathon 2025</div>
          <div className="trusted-logo">Hult Prize UTP 2026</div>
          <div className="trusted-logo">Hub Tecnológico ICA</div>
          <div className="trusted-logo">DIGESA (DS-031)</div>
          <div className="trusted-logo">SUNASS</div>
        </div>
      </section>

      {/* 3. PROBLEMA */}
      <section id="problema" className="features-section" style={{ background: 'var(--bg-secondary)', padding: '2.5rem 0' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '1.5rem' }}>
            <motion.h2
              className="section-title"
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
            >
              El alto costo de operar a ciegas.
            </motion.h2>
            <motion.p
              className="section-subtitle"
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.8 }}
            >
              Hoy, la gestión del agua depende de muestreos manuales. Cuando se detecta un problema, la población ya estuvo expuesta por días.
            </motion.p>
          </div>

          <div className="bento-grid">
            <motion.div className="bento-card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div className="bento-icon"><Activity size={24} color="#ef4444" /></div>
              <h3 className="bento-title">5+ Días de reacción</h3>
              <p className="bento-text">
                Tiempo promedio para detectar contaminación mediante métodos tradicionales.
              </p>
            </motion.div>
            <motion.div className="bento-card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
              <div className="bento-icon"><ShieldCheck size={24} color="#f59e0b" /></div>
              <h3 className="bento-title">34 de 70 sistemas en riesgo</h3>
              <p className="bento-text">
                Más del 50% de sistemas rurales operan sin monitoreo básico de cloro.
              </p>
            </motion.div>
            <motion.div className="bento-card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
              <div className="bento-icon"><BarChart3 size={24} color="#3b82f6" /></div>
              <h3 className="bento-title">S/ 50,000 Costo SCADA</h3>
              <p className="bento-text">
                Los sistemas importados son inaccesibles para municipalidades y JASS.
              </p>
            </motion.div>
          </div>

          <div style={{ marginTop: '4rem', display: 'flex', gap: '2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <a href="#hardware" onClick={(e) => scrollToSection(e, 'hardware')} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem', color: '#ef4444', fontWeight: 700, textDecoration: 'none', cursor: 'pointer' }}>
              <X size={16} /> Retrasos Críticos
            </a>
            <a href="#hardware" onClick={(e) => scrollToSection(e, 'hardware')} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem', color: '#ef4444', fontWeight: 700, textDecoration: 'none', cursor: 'pointer' }}>
              <X size={16} /> Multas Regulatorias
            </a>
            <a href="#hardware" onClick={(e) => scrollToSection(e, 'hardware')} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem', color: '#ef4444', fontWeight: 700, textDecoration: 'none', cursor: 'pointer' }}>
              <X size={16} /> Riesgos Sanitarios
            </a>
          </div>
        </div>
      </section>

      {/* 4. SOLUCIÓN (TROVIX) & 5. TECNOLOGÍA */}
      <section id="hardware" className="hardware-section" style={{ padding: '2.5rem 0' }}>
        <div className="ambient-glow" style={{ top: '50%', background: 'radial-gradient(circle, rgba(16, 185, 129, 0.05) 0%, transparent 60%)' }}></div>
        <div className="hardware-wrapper container">
          <motion.div
            className="hardware-text"
            style={{ y: y2 }}
          >
            <motion.h2
              className="hardware-title"
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
            >
              Sentinel KRX:<br />
              <span className="text-gradient" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', WebkitBackgroundClip: 'text' }}>La solución central.</span>
            </motion.h2>
            <motion.p
              className="hardware-desc"
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.8 }}
            >
              Nuestro nodo IoT modular mide parámetros críticos 24/7. Fabricado en Perú para eliminar costos de importación.
            </motion.p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
              <div>
                <h4 style={{ fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '0.75rem', letterSpacing: '0.1em' }}>PARÁMETROS</h4>
                <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {['pH', 'Turbidez', 'Temperatura', 'Conductividad', 'Cloro residual'].map(p => (
                    <li key={p} style={{ fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle2 size={14} color="#10b981" /> {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 style={{ fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', marginBottom: '0.75rem', letterSpacing: '0.1em' }}>CARACTERÍSTICAS</h4>
                <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {['Sonda IP68', 'Comunicación M2M', 'Arquitectura Modular', 'Plug & Play'].map(p => (
                    <li key={p} style={{ fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle2 size={14} color="#10b981" /> {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="hardware-display"
            initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="hardware-ring"></div>
            <div className="hardware-image-wrap">
              <div className="hardware-status-badge top-right" style={{ zIndex: 10 }}>
                <div className="status-dot pulse-green"></div>
                Monitoreo 24/7
              </div>
              <div className="hardware-status-badge bottom-left" style={{ zIndex: 10 }}>
                <div className="status-dot static-blue"></div>
                Diseño Local
              </div>
              <img src="/sentinel-krx.png" alt="Sentinel KRX" className="hardware-image-main" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 6. CÓMO FUNCIONA */}
      <section id="plataforma" className="features-section" style={{ background: 'var(--bg-primary)', position: 'relative', overflow: 'hidden', padding: '6rem 0' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '2.5rem' }}>
            <motion.h2
              className="section-title"
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
            >
              Cómo funciona.
            </motion.h2>
            <motion.p
              className="section-subtitle"
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.8 }}
            >
              Del sensor al reporte, un proceso simplificado para el cumplimiento normativo.
            </motion.p>
          </div>

          <div className="carousel-progress-container" style={{ width: '100%', height: '4px', background: 'rgba(0,0,0,0.03)', borderRadius: '2px', marginBottom: '2rem', position: 'relative', overflow: 'hidden' }}>
             <motion.div 
               key={activeStep}
               initial={{ width: '0%' }}
               animate={{ width: '100%' }}
               transition={{ duration: 15, ease: "linear" }}
               style={{ height: '100%', background: 'var(--accent-primary)', boxShadow: '0 0 10px rgba(0,0,0,0.1)' }}
             />
          </div>

          <div className="bento-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', maxWidth: '1200px', margin: '0 auto' }}>
            {[
              {
                title: 'Instalación en menos de 24 horas',
                text: 'Implementamos el hardware Sentinel KRX en tu reservorio de forma rápida y sin interrupciones del servicio.',
                icon: <Activity size={24} />,
              },
              {
                title: 'Transmisión 4G / LoRa',
                text: 'Los datos se envían a la nube con caché offline, asegurando que nunca se pierda un solo dato.',
                icon: <Globe size={24} />,
              },
              {
                title: 'Dashboards y Reportes',
                text: 'Visualización en tiempo real y generación automática de reportes para SUNASS y DIGESA.',
                icon: <BarChart3 size={24} />,
              }
            ].map((step, idx) => (
              <motion.div 
                key={idx}
                className={`bento-card ${activeStep === idx ? 'active-carousel-card' : ''}`}
                animate={{ 
                  scale: activeStep === idx ? 1.02 : 1,
                  opacity: activeStep === idx ? 1 : 0.5,
                  borderColor: activeStep === idx ? 'var(--accent-primary)' : 'rgba(0,0,0,0.05)',
                  y: activeStep === idx ? -5 : 0
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                style={{ 
                  cursor: 'pointer',
                  position: 'relative',
                  border: '1px solid transparent',
                  background: activeStep === idx ? 'rgba(0,0,0,0.02)' : 'var(--bg-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  padding: '1.5rem 1.25rem',
                  justifyContent: 'center',
                  minHeight: '220px',
                  borderRadius: '20px'
                }}
                onClick={() => setActiveStep(idx)}
              >
                <div className="bento-icon" style={{ 
                  color: 'var(--text-primary)',
                  marginBottom: '1rem',
                  width: '48px',
                  height: '48px',
                  background: 'white',
                  margin: '0 auto 1.25rem',
                  boxShadow: activeStep === idx ? '0 8px 16px rgba(0,0,0,0.05)' : 'none'
                }}>{step.icon}</div>
                <h3 className="bento-title" style={{ fontSize: '1rem', marginBottom: '0.5rem', fontWeight: 800 }}>{step.title}</h3>
                <p className="bento-text" style={{ fontSize: '0.8rem', lineHeight: '1.4', color: 'var(--text-secondary)' }}>{step.text}</p>
                
                {activeStep === idx && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ 
                      marginTop: '1rem',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      background: 'black',
                      color: 'white',
                      fontSize: '0.55rem',
                      fontWeight: 800,
                      letterSpacing: '0.05em'
                    }}
                  >
                    PASO {idx + 1}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIO */}
      <section className="testimonials-section">
        <div className="testimonials-wrapper container">
          <motion.div
            className="testimonial-card"
            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <Quote size={40} color="#cbd5e1" style={{ position: 'absolute', top: '2.5rem', left: '2.5rem', opacity: 0.5 }} />
            <p className="testimonial-text">
              “Esto nos ahorraría días de trabajo y multas. Actualmente dependemos de una muestra física cada semana y cuando detectamos el problema ya es tarde. Con esto podríamos reaccionar en minutos.”
            </p>
            <div className="testimonial-author">
              <span className="author-name">Operador JASS La Tinguiña</span>
              <span className="author-role">Ica, 2025</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 8. IMPACTO Y MÉTRICAS */}
      <section id="métricas" className="metrics-section">
        <div className="container">
          <motion.div 
            className="metrics-header"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title" style={{ color: 'white', marginBottom: '1rem' }}>Impacto real en la gestión.</h2>
            <p style={{ color: '#94a3b8', fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto' }}>Resultados medibles y cumplimiento normativo acelerado.</p>
          </motion.div>
          
          <div className="metrics-grid">
            {[
              { num: '20%', label: 'Más accesible que SCADA tradicional', sub: 'Reducción de costos CAPEX' },
              { num: 'DS-031', label: 'Cumplimiento Automático de DIGESA', sub: 'Reportabilidad instantánea' },
              { num: '24h', label: 'Instalación en menos de un día', sub: 'Despliegue Plug & Play' },
              { num: 'MINAM', label: 'Reconocimiento Nacional 2025', sub: 'Sostenibilidad premiada' },
            ].map((m, idx) => (
              <motion.div 
                key={m.num}
                className="metric-card"
                initial={{ opacity: 0, scale: 0.9, y: 40 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.6, type: 'spring', stiffness: 100 }}
              >
                <div className="metric-card-inner">
                  <span className="metric-number">{m.num}</span>
                  <span className="metric-label">{m.label}</span>
                  <span className="metric-sub">{m.sub}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. MISIÓN Y VISIÓN */}
      <section className="identity-section">
        <div className="container">
          <motion.div
            className="identity-header"
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
          >
            <h2 className="section-title">Nuestra Identidad</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Democratizando el acceso al monitoreo hídrico.
            </p>
          </motion.div>
          
          <div className="identity-grid">
            <motion.div
              className="identity-card"
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
              style={{ borderTop: `4px solid #3b82f6` }}
            >
              <div className="identity-icon-wrap" style={{ background: `#3b82f610` }}>
                <Droplets size={32} color="#3b82f6" strokeWidth={1.5} />
              </div>
              <div className="identity-label" style={{ color: '#3b82f6' }}>MISIÓN</div>
              <p className="identity-text">
                Democratizar el acceso a tecnología de monitoreo hídrico mediante innovación local, permitiendo gestionar el agua de forma segura, eficiente y con cumplimiento normativo.
              </p>
              <div className="identity-ods">
                {['ODS 6', 'ODS 3', 'ODS 9'].map(ods => (
                  <span key={ods} className="ods-tag" style={{ background: `#3b82f610`, color: '#3b82f6', borderColor: `#3b82f625` }}>{ods}</span>
                ))}
              </div>
            </motion.div>
            <motion.div
              className="identity-card"
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
              style={{ borderTop: `4px solid #10b981` }}
            >
              <div className="identity-icon-wrap" style={{ background: `#10b98110` }}>
                <Globe size={32} color="#10b981" strokeWidth={1.5} />
              </div>
              <div className="identity-label" style={{ color: '#10b981' }}>VISIÓN</div>
              <p className="identity-text">
                Ser la infraestructura tecnológica estándar en Perú y Latinoamérica para la telemetría hídrica.
              </p>
              <div className="identity-ods">
                {['ODS 6', 'ODS 3', 'ODS 9'].map(ods => (
                  <span key={ods} className="ods-tag" style={{ background: `#10b98110`, color: '#10b981', borderColor: `#10b98125` }}>{ods}</span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 10. EQUIPO */}
      <section id="equipo" className="team-section">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <h2 className="section-title">El Equipo</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>Innovación peruana para el mundo.</p>
          </div>
          <div className="team-grid">
            {[
              { name: 'Kevin Díaz', role: 'CEO', initials: 'KD', color: '#3b82f6' },
              { name: 'Junior Xavier', role: 'CTO', initials: 'JX', color: '#8b5cf6' },
              { name: 'Jhoana', role: 'CGO', initials: 'JH', color: '#ec4899' },
              { name: 'Karla', role: 'COO', initials: 'KR', color: '#10b981' },
              { name: 'David', role: 'Frontend Developer', initials: 'DV', color: '#f59e0b' },
            ].map((m, i) => (
              <motion.div
                key={m.name}
                className="team-card"
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.1 }}
              >
                <div className="team-avatar" style={{ background: `${m.color}15`, color: m.color, borderColor: `${m.color}30` }}>{m.initials}</div>
                <div className="team-name">{m.name}</div>
                <div className="team-role" style={{ color: m.color }}>{m.role}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. CALL TO ACTION FINAL */}
      <section id="contacto" className="cta-section" style={{ padding: '3.5rem 0' }}>
        <div className="container">
          <motion.h2
            className="cta-title"
            initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
          >
            ¿Listo para digitalizar<br />tu gestión hídrica?
          </motion.h2>
          <motion.p
            style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', margin: '0 auto 3rem', maxWidth: '520px', textAlign: 'center' }}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
          >
            Evita multas desde el primer mes. Te contactamos en 24 horas.
          </motion.p>
          <motion.form
            className="contact-form-container"
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.target);
              const msg = `Nombre: ${d.get('n')}\nEmpresa: ${d.get('e')}\nReservorios: ${d.get('r')}\nMensaje: ${d.get('m')}`;
              window.open(`mailto:mindnwot@gmail.com?subject=Solicitud Trovix&body=${encodeURIComponent(msg)}`);
            }}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1xl', gap: '1rem', marginBottom: '1rem' }}>
              <input name="n" required placeholder="Nombre completo" className="contact-input" />
              <input name="e" required placeholder="Empresa / entidad" className="contact-input" />
              <input name="c" type="email" required placeholder="Correo electrónico" className="contact-input" />
              <input name="r" type="number" required placeholder="Número de reservorios" className="contact-input" />
            </div>
            <textarea name="m" required placeholder="Mensaje" rows={4} className="contact-input" style={{ marginBottom: '1.5rem' }} />
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1.25rem', fontSize: '1rem' }}>Enviar Solicitud</button>
            <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: '#64748b' }}>
              Correo directo: <a href="mailto:mindnwot@gmail.com" style={{ color: 'var(--accent-secondary)', fontWeight: 700 }}>mindnwot@gmail.com</a>
            </p>
          </motion.form>
        </div>
      </section>

      {/* 12. FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-col" style={{ gridColumn: 'span 2' }}>
              <div className="logo" style={{ marginBottom: '1.5rem' }}>
                <div style={{ background: '#000', padding: '6px', borderRadius: '8px', color: 'white' }}><Droplets size={20} /></div>
                Trovix – Sistemas Trovix SAC
              </div>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>Tecnología IoT para monitoreo hídrico fabricada en Ica, Perú.</p>
              <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#64748b' }}>RUC: 20600000000</p>
            </div>
            <div className="footer-col">
              <h4>Enlaces</h4>
              <div className="footer-links">
                <a href="#">Privacidad de datos</a>
                <a href="#">Términos contractuales</a>
                <a href="#">Soporte técnico</a>
              </div>
            </div>
            <div className="footer-col">
              <h4>Contacto</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>mindnwot@gmail.com</p>
              <p style={{ marginTop: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>Hecho en Ica, Perú 🇵🇪</p>
            </div>
          </div>
          <div className="footer-bottom" style={{ textAlign: 'center', borderTop: '1px solid var(--glass-border)', marginTop: '4rem', paddingTop: '2rem' }}>
            <p>© 2026 Sistemas Trovix SAC. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
      {/* Login Portal Modal */}
      <LoginPortal 
        isOpen={loginOpen} 
        onClose={() => setLoginOpen(false)} 
        onLoginSuccess={(u) => setLoggedUser(u)} 
        onViewJassLive={() => setIsPublicViewing(true)}
      />
      {/* Payment Portal Modal */}
      <PaymentPortal isOpen={paymentOpen} onClose={() => setPaymentOpen(false)} />
    </div>
  );
}

export default App;
