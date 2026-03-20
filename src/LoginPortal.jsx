import React, { useState, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { X, Droplets, Eye, EyeOff, LogIn, AlertCircle, CheckCircle2, Loader2, ArrowUpRight } from 'lucide-react';

// ─── Mock Users (replace with real API calls) ──────────────────────────────
const MOCK_USERS = [
  { email: 'admin@sistemastrovix.pe', password: 'Trovix2026!', role: 'Administrador', name: 'Admin Trovix' },
  { email: 'operador@jass.pe', password: 'Jass1234#', role: 'Operador JASS', name: 'Carlos Mendoza' },
  { email: 'demo@trovix.pe', password: 'demo123', role: 'Demo', name: 'Usuario Demo' },
];

// ─── Backdrop click closes modal ───────────────────────────────────────────
export default function LoginPortal({ isOpen, onClose, onLoginSuccess, onViewJassLive }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loggedUser, setLoggedUser] = useState(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      /* eslint-disable react-hooks/set-state-in-effect */
      setEmail('');
      setPassword('');
      setError('');
      setSuccess(false);
      setLoading(false);
      setLoading(false);
      setLoggedUser(null);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) { setError('Ingresa tu correo electrónico.'); return; }
    if (!password.trim()) { setError('Ingresa tu contraseña.'); return; }

    setLoading(true);

    // Simulate API latency
    await new Promise((r) => setTimeout(r, 1400));

    const user = MOCK_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password
    );

    if (user) {
      setLoggedUser(user);
      setSuccess(true);
      setLoading(false);
      // After showing success, close and trigger callback
      setTimeout(() => {
        onClose();
        if (onLoginSuccess) {
          onLoginSuccess(user);
        }
      }, 1500);
    } else {
      setError('Correo o contraseña incorrectos. Verifica tus credenciales.');
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="login-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />

          {/* Modal wrapper – flex centering so Framer Motion y-animation doesn't shift position */}
          <div className="login-modal-wrapper">
            <motion.div
              className="login-modal"
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 24 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Ingreso al Portal de Pago"
            >
            {/* Close button */}
            <button className="login-close-btn" onClick={onClose} aria-label="Cerrar">
              <X size={18} />
            </button>

            {/* Logo */}
            <div className="login-logo-row">
              <div className="login-logo-icon">
                <Droplets size={20} strokeWidth={2.5} />
              </div>
              <span className="login-logo-text">TrovixSaaS</span>
            </div>

            <AnimatePresence mode="wait">
              {success ? (
                /* ── Success State ── */
                <motion.div
                  key="success"
                  className="login-success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="success-icon-wrap">
                    <CheckCircle2 size={40} color="#10b981" />
                  </div>
                  <h2 className="login-success-title">¡Bienvenido, {loggedUser?.name}!</h2>
                  <p className="login-success-role">{loggedUser?.role}</p>
                  <p className="login-success-msg">Redirigiendo al portal&hellip;</p>
                  <div className="success-progress-bar">
                    <div className="success-progress-fill" />
                  </div>
                </motion.div>
              ) : (
                /* ── Form State ── */
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="login-header">
                    <h2 className="login-title">Acceso al Panel Trovix</h2>
                    <p className="login-subtitle">Accede al sistema para monitorear tus nodos hídricos en tiempo real.</p>
                  </div>

                  <form onSubmit={handleSubmit} className="login-form" noValidate>
                    {/* Email */}
                    <div className="login-field">
                      <label htmlFor="login-email" className="login-label">Correo electrónico</label>
                      <input
                        id="login-email"
                        type="email"
                        className={`login-input ${error ? 'input-error' : ''}`}
                        placeholder="usuario@ejemplo.pe"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setError(''); }}
                        autoComplete="email"
                        disabled={loading}
                      />
                    </div>

                    {/* Password */}
                    <div className="login-field">
                      <div className="login-label-row">
                        <label htmlFor="login-password" className="login-label">Contraseña</label>
                        <button
                          type="button"
                          className="forgot-link"
                          onClick={() => alert('Contacta a admin@sistemastrovix.pe para recuperar tu acceso.')}
                        >
                          ¿Olvidaste tu contraseña?
                        </button>
                      </div>
                      <div className="login-password-wrap">
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          className={`login-input ${error ? 'input-error' : ''}`}
                          placeholder="••••••••••"
                          value={password}
                          onChange={(e) => { setPassword(e.target.value); setError(''); }}
                          autoComplete="current-password"
                          disabled={loading}
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() => setShowPassword((p) => !p)}
                          aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                          disabled={loading}
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    {/* Error message */}
                    <AnimatePresence>
                      {error && (
                        <motion.div
                          className="login-error"
                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                          animate={{ opacity: 1, height: 'auto', marginTop: '0.25rem' }}
                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <AlertCircle size={15} />
                          <span>{error}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Submit */}
                    <button
                      type="submit"
                      className="login-submit-btn"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 size={18} className="spin-icon" />
                          Verificando&hellip;
                        </>
                      ) : (
                        <>
                          <LogIn size={18} />
                          Ingresar al Portal
                        </>
                      )}
                    </button>
                  </form>

                  {/* Login Buttons Group */}
                  <div className="login-demo-hint" style={{ flexDirection: 'column', gap: '0.75rem', alignItems: 'stretch' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.85rem' }}>
                      <span style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></span>
                      <span>Opciones de Demo</span>
                      <span style={{ flex: 1, height: '1px', background: '#e2e8f0' }}></span>
                    </div>

                    <button
                      type="button"
                      className="demo-fill-btn"
                      onClick={() => { setEmail('demo@trovix.pe'); setPassword('demo123'); setError(''); }}
                      disabled={loading}
                      style={{ border: '1px solid #e2e8f0', background: 'white' }}
                    >
                      Usar credenciales demo
                    </button>

                    <button
                      type="button"
                      className="btn btn-highlight"
                      onClick={() => { onClose(); if (onViewJassLive) onViewJassLive(); }}
                      disabled={loading}
                      style={{ padding: '0.75rem', fontSize: '0.9rem' }}
                    >
                      Ver JASS en vivo <ArrowUpRight size={16} />
                    </button>
                  </div>

                  {/* Footer note */}
                  <p className="login-footer-note">
                    Acceso restringido a personal autorizado de Trovix o JASS afiliadas.<br />
                    <a href="mailto:admin@sistemastrovix.pe">Solicitar acceso →</a>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
