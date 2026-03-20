import React, { useState, useEffect, useRef } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Search, AlertCircle, ChevronRight, ChevronLeft,
  Smartphone, Building2, CheckCircle2, Upload, Copy,
  Droplets, FileImage, Loader2, Phone, MessageSquare, Receipt
} from 'lucide-react';

// ─── Mock account database ────────────────────────────────────────────────────
const MOCK_ACCOUNTS = [
  {
    id: '12345678', type: 'DNI',
    name: 'Juan Carlos Quispe Mamani',
    address: 'Jr. Huancavelica 342, Ica',
    jass: 'JASS Pueblo Nuevo',
    months: ['Enero 2025', 'Febrero 2025', 'Marzo 2025'],
    pricePerMonth: 18.50,
  },
  {
    id: '20600123456', type: 'RUC',
    name: 'Comercial Los Andes SAC',
    address: 'Av. Grau 1200, Nazca',
    jass: 'JASS Nazca Centro',
    months: ['Noviembre 2024', 'Diciembre 2024'],
    pricePerMonth: 35.00,
  },
  {
    id: 'COD-2024-0091', type: 'CONT',
    name: 'María Luisa Torres Vega',
    address: 'Pasaje Las Flores 78, Palpa',
    jass: 'JASS Palpa Sur',
    months: ['Octubre 2024', 'Noviembre 2024', 'Diciembre 2024', 'Enero 2025'],
    pricePerMonth: 15.00,
  },
];

const BANK_ACCOUNTS = [
  { bank: 'BCP', account: '191-12345678-0-12', cci: '002-191-001234567801-20', holder: 'SISTEMAS TROVIX SAC' },
  { bank: 'Interbank', account: '200-3098765432', cci: '003-200-003098765432-31', holder: 'SISTEMAS TROVIX SAC' },
];

const STEPS = { SEARCH: 'search', DEBT: 'debt', METHOD: 'method', YAPE: 'yape', TRANSFER: 'transfer', SUCCESS: 'success' };

// Mapeo de labels de pasos (Search, Debt, Method, Transfer/Yape, Success)
const STEP_LABELS = ['Búsqueda', 'Resumen', 'Método', 'Pago'];

const slideV = {
  enter: (d) => ({ x: d > 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
  exit: (d) => ({ x: d > 0 ? -48 : 48, opacity: 0, transition: { duration: 0.2 } }),
};

export default function PaymentPortal({ isOpen, onClose }) {
  const [step, setStep] = useState(STEPS.SEARCH);
  const [direction, setDirection] = useState(1);
  const [query, setQuery] = useState('');
  const [phone, setPhone] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [account, setAccount] = useState(null);
  const [selectedMonths, setSelectedMonths] = useState(new Set());
  const [payMethod, setPayMethod] = useState(null);
  const [voucher, setVoucher] = useState(null);
  const [voucherPreview, setVoucherPreview] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [copied, setCopied] = useState('');
  const [smsSent, setSmsSent] = useState(false);
  const [refCode] = useState(() => 'TRX-' + Math.random().toString(36).slice(2,10).toUpperCase());
  const fileRef = useRef();

  useEffect(() => {
    if (isOpen) {
      /* eslint-disable react-hooks/set-state-in-effect */
      setStep(STEPS.SEARCH); setQuery(''); setPhone(''); setSearchError('');
      setAccount(null); setSelectedMonths(new Set()); setPayMethod(null);
      setVoucher(null); setVoucherPreview(''); setConfirming(false);
      setDirection(1); setSmsSent(false);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [isOpen]);

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  const go = (next, dir = 1) => { setDirection(dir); setStep(next); };

  const handleSearch = async () => {
    setSearchError('');
    if (!query.trim()) { setSearchError('Ingresa tu DNI, RUC o Código de contrato.'); return; }
    setSearching(true);
    await new Promise(r => setTimeout(r, 1000));
    const found = MOCK_ACCOUNTS.find(a => a.id.toLowerCase() === query.trim().toLowerCase());
    setSearching(false);
    if (found) {
      setAccount(found);
      setSelectedMonths(new Set(found.months));
      go(STEPS.DEBT);
    } else {
      setSearchError('No encontramos una cuenta con ese código.');
    }
  };

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  const handleVoucherUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setVoucher(file);
    const reader = new FileReader();
    reader.onload = (ev) => setVoucherPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleConfirm = async () => {
    if (step === STEPS.TRANSFER && !voucher) return;
    setConfirming(true);
    await new Promise(r => setTimeout(r, 1400));
    setConfirming(false);
    go(STEPS.SUCCESS);
    // Simulate SMS sending after 1.5s on success
    if (phone.trim()) {
      setTimeout(() => setSmsSent(true), 1500);
    }
  };

  const toggleMonth = (m) => {
    setSelectedMonths(prev => {
      const next = new Set(prev);
      next.has(m) ? next.delete(m) : next.add(m);
      return next;
    });
  };
  const allSelected = account && selectedMonths.size === account.months.length;
  const toggleAll = () => allSelected
    ? setSelectedMonths(new Set())
    : setSelectedMonths(new Set(account.months));

  const total = account ? (selectedMonths.size * account.pricePerMonth).toFixed(2) : '0.00';
  const selectedList = account ? account.months.filter(m => selectedMonths.has(m)) : [];

  const currentStepIdx = step === STEPS.SUCCESS ? 4 :
    step === STEPS.YAPE || step === STEPS.TRANSFER ? 3 :
    [STEPS.SEARCH, STEPS.DEBT, STEPS.METHOD].indexOf(step);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div className="pp-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} />

          <div className="pp-wrapper">
            <motion.div className="pp-modal" initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={e => e.stopPropagation()}>

              {/* Gradient top bar */}
              <div className="pp-top-bar" />

              {/* Header */}
              <div className="pp-header">
                <div className="pp-logo-row">
                  <div className="pp-logo-icon"><Droplets size={16} strokeWidth={2.5} /></div>
                  <span className="pp-logo-text">TrovixSaaS</span>
                  <span className="pp-badge">Portal de Pago</span>
                </div>
                <button className="pp-close" onClick={onClose} aria-label="Cerrar"><X size={16} /></button>
              </div>

              {/* Step indicator */}
              {step !== STEPS.SUCCESS && (
                <div className="pp-stepper">
                  {STEP_LABELS.map((label, i) => (
                    <React.Fragment key={label}>
                      <div className={`pp-stepper-item ${i < currentStepIdx ? 'done' : ''} ${i === currentStepIdx ? 'active' : ''}`}>
                        <div className="pp-stepper-dot">
                          {i < currentStepIdx ? <CheckCircle2 size={12} /> : i + 1}
                        </div>
                        <span className="pp-stepper-label">{label}</span>
                      </div>
                      {i < STEP_LABELS.length - 1 && (
                        <div className={`pp-stepper-line ${i < currentStepIdx ? 'done' : ''}`} />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              )}

              {/* Content */}
              <div className="pp-content">
                <AnimatePresence mode="wait" custom={direction}>

                  {/* ── 1: Search ── */}
                  {step === STEPS.SEARCH && (
                    <motion.div key="search" className="pp-step" custom={direction}
                      variants={slideV} initial="enter" animate="center" exit="exit">
                      <div className="pp-step-heading">
                        <h2 className="pp-title">Consultar deuda</h2>
                        <p className="pp-subtitle">Ingresa tu identificador para ver los montos pendientes.</p>
                      </div>

                      <div className="pp-field-group">
                        <label className="pp-field-label">DNI / RUC / Código de contrato</label>
                        <div className="pp-search-wrap">
                          <Search size={16} className="pp-search-icon" />
                          <input
                            className={`pp-input ${searchError ? 'is-error' : ''}`}
                            placeholder="Ej: 12345678"
                            value={query}
                            onChange={e => { setQuery(e.target.value); setSearchError(''); }}
                            onKeyDown={e => e.key === 'Enter' && handleSearch()}
                            disabled={searching}
                          />
                        </div>
                        <AnimatePresence>
                          {searchError && (
                            <motion.p className="pp-field-error"
                              initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                              <AlertCircle size={13} /> {searchError}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>

                      <div className="pp-field-group">
                        <label className="pp-field-label">Número de celular <span className="pp-optional">(para recibo por SMS)</span></label>
                        <div className="pp-search-wrap">
                          <Phone size={16} className="pp-search-icon" />
                          <input
                            className="pp-input"
                            placeholder="+51 987 654 321"
                            value={phone}
                            onChange={e => setPhone(e.target.value)}
                            type="tel"
                          />
                        </div>
                      </div>

                      <button className="pp-btn-primary" onClick={handleSearch} disabled={searching}>
                        {searching
                          ? <><Loader2 size={16} className="spin-icon" /> Consultando…</>
                          : <><Search size={16} /> Consultar Deuda</>}
                      </button>

                      <div className="pp-demo-links">
                        <span>Códigos de prueba:</span>
                        {MOCK_ACCOUNTS.map(a => (
                          <button key={a.id} className="pp-demo-chip"
                            onClick={() => { setQuery(a.id); setSearchError(''); }}>
                            {a.type} · {a.id}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* ── 2: Month selection ── */}
                  {step === STEPS.DEBT && account && (
                    <motion.div key="debt" className="pp-step" custom={direction}
                      variants={slideV} initial="enter" animate="center" exit="exit">
                      <div className="pp-step-heading">
                        <h2 className="pp-title">Meses a pagar</h2>
                        <p className="pp-subtitle">Selecciona los meses que deseas cancelar en este pago.</p>
                      </div>

                      {/* Account info strip */}
                      <div className="pp-info-strip">
                        <div>
                          <p className="pp-info-name">{account.name}</p>
                          <p className="pp-info-sub">{account.address} · {account.jass}</p>
                        </div>
                        <span className="pp-id-tag">{account.type} {account.id}</span>
                      </div>

                      {/* Month list */}
                      <div className="pp-month-table">
                        <div className="pp-month-table-header">
                          <span>Mes</span>
                          <div className="pp-month-header-right">
                            <span>Monto</span>
                            <button className="pp-select-all-btn" onClick={toggleAll}>
                              {allSelected ? 'Ninguno' : 'Todos'}
                            </button>
                          </div>
                        </div>
                        {account.months.map(m => {
                          const checked = selectedMonths.has(m);
                          return (
                            <label key={m} className={`pp-month-item ${checked ? 'checked' : ''}`}>
                              <div className="pp-month-left">
                                <div className={`pp-cb ${checked ? 'on' : ''}`}>
                                  {checked && <CheckCircle2 size={18} fill="#10b981" color="white" strokeWidth={2.5} />}
                                </div>
                                <input type="checkbox" checked={checked} onChange={() => toggleMonth(m)} style={{ display: 'none' }} />
                                <span className="pp-month-name">{m}</span>
                              </div>
                              <span className={`pp-month-amt ${!checked ? 'off' : ''}`}>
                                S/ {account.pricePerMonth.toFixed(2)}
                              </span>
                            </label>
                          );
                        })}
                        <div className="pp-month-total">
                          <div>
                            <span className="pp-total-label">Total</span>
                            <span className="pp-total-count">{selectedMonths.size} mes{selectedMonths.size !== 1 ? 'es' : ''}</span>
                          </div>
                          <motion.span className="pp-total-val" key={total}
                            initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 0.2 }}>
                            S/ {total}
                          </motion.span>
                        </div>
                      </div>

                      {selectedMonths.size === 0 && (
                        <p className="pp-warn">Selecciona al menos un mes para continuar.</p>
                      )}

                      <div className="pp-btn-row">
                        <button className="pp-btn-ghost" onClick={() => go(STEPS.SEARCH, -1)}>
                          <ChevronLeft size={15} /> Volver
                        </button>
                        <button className="pp-btn-primary" style={{ flex: 1 }}
                          disabled={selectedMonths.size === 0}
                          onClick={() => go(STEPS.METHOD)}>
                          Continuar — S/ {total} <ChevronRight size={15} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* ── 3: Method ── */}
                  {step === STEPS.METHOD && (
                    <motion.div key="method" className="pp-step" custom={direction}
                      variants={slideV} initial="enter" animate="center" exit="exit">
                      <div className="pp-step-heading">
                        <h2 className="pp-title">Método de pago</h2>
                        <p className="pp-subtitle">Total a pagar: <strong>S/ {total}</strong></p>
                      </div>

                      <div className="pp-methods">
                        {[
                          { id: 'yape', icon: <Smartphone size={22} />, label: 'Yape / Plin', sub: 'Escanea el QR o usa el número', cls: 'icon-yape' },
                          { id: 'transfer', icon: <Building2 size={22} />, label: 'Transferencia Bancaria', sub: 'BCP · Interbank', cls: 'icon-bank' },
                        ].map(m => (
                          <button key={m.id}
                            className={`pp-method-row ${payMethod === m.id ? 'active' : ''}`}
                            onClick={() => setPayMethod(m.id)}>
                            <div className={`pp-method-ico ${m.cls}`}>{m.icon}</div>
                            <div className="pp-method-text">
                              <strong>{m.label}</strong>
                              <span>{m.sub}</span>
                            </div>
                            <div className={`pp-radio ${payMethod === m.id ? 'on' : ''}`} />
                          </button>
                        ))}
                      </div>

                      <div className="pp-btn-row">
                        <button className="pp-btn-ghost" onClick={() => go(STEPS.DEBT, -1)}>
                          <ChevronLeft size={15} /> Volver
                        </button>
                        <button className="pp-btn-primary" style={{ flex: 1 }}
                          disabled={!payMethod}
                          onClick={() => go(payMethod === 'yape' ? STEPS.YAPE : STEPS.TRANSFER)}>
                          Continuar <ChevronRight size={15} />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* ── 4a: Yape ── */}
                  {step === STEPS.YAPE && (
                    <motion.div key="yape" className="pp-step" custom={direction}
                      variants={slideV} initial="enter" animate="center" exit="exit">
                      <div className="pp-step-heading">
                        <h2 className="pp-title">Pago con Yape / Plin</h2>
                        <p className="pp-subtitle">Transfiere exactamente <strong>S/ {total}</strong> a:</p>
                      </div>

                      <div className="pp-yape-panel">
                        <img src="/yape_qr.png" alt="QR Yape" className="pp-qr" />
                        <div className="pp-yape-details">
                          <div className="pp-detail-row">
                            <span>Número</span>
                            <div className="pp-detail-val">
                              <strong>+51 987 654 321</strong>
                              <button className="pp-copy-btn" onClick={() => handleCopy('+51987654321', 'phone')}>
                                {copied === 'phone' ? <CheckCircle2 size={12} color="#10b981" /> : <Copy size={12} />}
                              </button>
                            </div>
                          </div>
                          <div className="pp-detail-row">
                            <span>Concepto</span>
                            <strong className="pp-detail-concept">{account?.id} · {account?.jass}</strong>
                          </div>
                          <div className="pp-detail-row">
                            <span>Monto</span>
                            <strong className="pp-detail-amount">S/ {total}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="pp-btn-row">
                        <button className="pp-btn-ghost" onClick={() => go(STEPS.METHOD, -1)}>
                          <ChevronLeft size={15} /> Volver
                        </button>
                        <button className="pp-btn-primary pp-btn-confirm" style={{ flex: 1 }}
                          disabled={confirming} onClick={handleConfirm}>
                          {confirming
                            ? <><Loader2 size={16} className="spin-icon" /> Procesando…</>
                            : <><CheckCircle2 size={16} /> Ya pagué — Confirmar</>}
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* ── 4b: Transfer ── */}
                  {step === STEPS.TRANSFER && (
                    <motion.div key="transfer" className="pp-step" custom={direction}
                      variants={slideV} initial="enter" animate="center" exit="exit">
                      <div className="pp-step-heading">
                        <h2 className="pp-title">Transferencia Bancaria</h2>
                        <p className="pp-subtitle">Transfiere exactamente <strong>S/ {total}</strong> a una de estas cuentas:</p>
                      </div>

                      <div className="pp-bank-list">
                        {BANK_ACCOUNTS.map(b => (
                          <div key={b.bank} className="pp-bank-block">
                            <div className="pp-bank-header">{b.bank}</div>
                            {[
                              { label: 'Cuenta', val: b.account, key: b.bank + '-a' },
                              { label: 'CCI', val: b.cci, key: b.bank + '-c' },
                              { label: 'Titular', val: b.holder, key: null },
                            ].map(row => (
                              <div key={row.label} className="pp-bank-row">
                                <span className="pp-bank-key">{row.label}</span>
                                <div className="pp-bank-val">
                                  <code>{row.val}</code>
                                  {row.key && (
                                    <button className="pp-copy-btn" onClick={() => handleCopy(row.val, row.key)}>
                                      {copied === row.key ? <CheckCircle2 size={12} color="#10b981" /> : <Copy size={12} />}
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>

                      <div className="pp-field-group">
                        <label className="pp-field-label">Comprobante de pago <span className="pp-required">*</span></label>
                        <input ref={fileRef} type="file" accept="image/*,application/pdf"
                          style={{ display: 'none' }} onChange={handleVoucherUpload} />
                        {voucherPreview ? (
                          <div className="pp-voucher-thumb" onClick={() => fileRef.current.click()}>
                            <img src={voucherPreview} alt="Voucher" />
                            <span><FileImage size={14} /> Cambiar archivo</span>
                          </div>
                        ) : (
                          <button className="pp-upload-zone" onClick={() => fileRef.current.click()}>
                            <Upload size={20} />
                            <span>Subir comprobante</span>
                            <span className="pp-upload-hint">JPG, PNG o PDF · máx 5 MB</span>
                          </button>
                        )}
                      </div>

                      <div className="pp-btn-row">
                        <button className="pp-btn-ghost" onClick={() => go(STEPS.METHOD, -1)}>
                          <ChevronLeft size={15} /> Volver
                        </button>
                        <button className="pp-btn-primary pp-btn-confirm" style={{ flex: 1 }}
                          disabled={!voucher || confirming} onClick={handleConfirm}>
                          {confirming
                            ? <><Loader2 size={16} className="spin-icon" /> Enviando…</>
                            : <><CheckCircle2 size={16} /> Confirmar Pago</>}
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {/* ── 5: Success + SMS ── */}
                  {step === STEPS.SUCCESS && (
                    <motion.div key="success" className="pp-step pp-success"
                      variants={slideV} initial="enter" animate="center" exit="exit" custom={1}>

                      {/* Receipt card */}
                      <div className="pp-receipt">
                        <div className="pp-receipt-header">
                          <div className="pp-receipt-check">
                            <CheckCircle2 size={28} color="#10b981" />
                          </div>
                          <div>
                            <p className="pp-receipt-title">Pago registrado</p>
                            <p className="pp-receipt-date">{new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                          </div>
                        </div>

                        <div className="pp-receipt-body">
                          <div className="pp-receipt-amount">S/ {total}</div>
                          <p className="pp-receipt-method" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                            {payMethod === 'yape' ? <><Smartphone size={14} /> Yape / Plin</> : <><Building2 size={14} /> Transferencia Bancaria</>}
                          </p>

                          <div className="pp-receipt-rows">
                            <div className="pp-receipt-row"><span>Titular</span><strong>{account?.name}</strong></div>
                            <div className="pp-receipt-row"><span>JASS</span><strong>{account?.jass}</strong></div>
                            <div className="pp-receipt-row">
                              <span>Meses pagados</span>
                              <strong>{selectedList.join(', ')}</strong>
                            </div>
                            <div className="pp-receipt-row"><span>Referencia</span><code>{refCode}</code></div>
                          </div>
                        </div>
                      </div>

                      {/* SMS status */}
                      {phone.trim() && (
                        <AnimatePresence>
                          <motion.div className={`pp-sms-status ${smsSent ? 'sent' : 'sending'}`}
                            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}>
                            {smsSent ? (
                              <>
                                <MessageSquare size={16} color="#10b981" />
                                <span>Recibo enviado por SMS a <strong>{phone}</strong></span>
                                <CheckCircle2 size={15} color="#10b981" />
                              </>
                            ) : (
                              <>
                                <Loader2 size={16} className="spin-icon" />
                                <span>Enviando recibo al {phone}…</span>
                              </>
                            )}
                          </motion.div>
                        </AnimatePresence>
                      )}

                      {/* SMS preview bubble */}
                      {smsSent && phone.trim() && (
                        <motion.div className="pp-sms-bubble"
                          initial={{ opacity: 0, scale: 0.95, y: 6 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ delay: 0.5, duration: 0.3 }}>
                          <div className="pp-sms-from">
                            <div className="pp-sms-avatar"><Droplets size={14} /></div>
                            <span>TrovixSaaS</span>
                            <span className="pp-sms-time">Ahora</span>
                          </div>
                          <div className="pp-sms-msg">
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#065f46', marginBottom: '0.2rem' }}>
                              <CheckCircle2 size={14} color="#10b981" />
                              <strong>Pago confirmado por S/ {total}</strong>
                            </span>
                            Ref: {refCode}<br />
                            Meses: {selectedList.join(', ')}<br />
                            Gracias por su pago — {account?.jass}
                          </div>
                        </motion.div>
                      )}

                      {!phone.trim() && (
                        <p className="pp-no-phone">Para recibir el recibo por SMS, ingresa tu número en el paso de búsqueda la próxima vez.</p>
                      )}

                      <button className="pp-btn-primary" onClick={onClose}>
                        <Receipt size={15} /> Cerrar
                      </button>
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
