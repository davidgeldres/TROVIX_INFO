import React from 'react';
import { Activity, Droplets } from 'lucide-react';

const jassDataStatic = [
  { id: 1, name: 'Molinos - Sector 1', status: 'online', health: 98 },
  { id: 2, name: 'Centro Poblado', status: 'online', health: 94 },
  { id: 3, name: 'Norte Alto', status: 'maintenance', health: 45 },
  { id: 4, name: 'Santa Rosa', status: 'online', health: 99 },
];

export default function LiveMonitor({ isHero = false, jassData = null, largeMode = false }) {
  const data = jassData || jassDataStatic;
  const online = data.filter(j => j.status === 'online').length;
  const alerts = data.filter(j => j.status !== 'online').length;
  const health = data.length > 0 ? Math.round(data.reduce((a, b) => a + (b.health || 0), 0) / data.length) : 0;
  const statusColor = { online: '#10b981', maintenance: '#f59e0b', error: '#ef4444' };

  return (
    <div className={`live-monitor-preview ${isHero ? 'hero-mode' : ''} ${largeMode ? 'large-mode' : ''}`}>
      {/* Mini KPI Row */}
      <div className="mini-kpis">
        {[
          { label: 'En Línea', val: online, color: '#10b981' },
          { label: 'Salud Red', val: `${health}%`, color: '#8b5cf6' },
          { label: 'Alertas', val: alerts, color: '#ef4444' },
        ].map(k => (
          <div key={k.label} className="mini-kpi-card">
            <span className="mini-label">{k.label}</span>
            <span className="mini-val" style={{ color: k.color }}>{k.val}</span>
          </div>
        ))}
      </div>

      {/* Main Graph Area */}
      <div className="monitor-graph-wrap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Panel Consolidado - Datos en Tiempo Real</span>
          <div className="pulsing-live-tag">
            <span className="live-dot"></span> EN VIVO
          </div>
        </div>
        
        <svg viewBox="0 0 1000 120" style={{ width: '100%', height: '80px' }}>
          <defs>
            <linearGradient id="heroNetG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0,90 C80,70 150,80 250,60 S380,100 480,70 S620,30 750,55 S880,40 1000,50 L1000,120 L0,120Z" fill="url(#heroNetG)" />
          <path d="M0,90 C80,70 150,80 250,60 S380,100 480,70 S620,30 750,55 S880,40 1000,50" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" className="graph-path-anim" />
        </svg>

        {/* Real-time Parameters Grid - 2x2 for more info */}
        <div className="mini-params-grid">
          <div className="mini-param">
            <div className="param-icon-row"><Droplets size={12} color="#3b82f6" /> <span>Cloro</span></div>
            <div className="param-val-row">0.65 <small>mg/L</small> <span className="param-status opt">Óptimo</span></div>
          </div>
          <div className="mini-param">
            <div className="param-icon-row"><Activity size={12} color="#10b981" /> <span>pH</span></div>
            <div className="param-val-row">7.42 <small>pH</small> <span className="param-status ok">Normal</span></div>
          </div>
          <div className="mini-param">
            <div className="param-icon-row"><Droplets size={12} color="#f59e0b" /> <span>Turbidez</span></div>
            <div className="param-val-row">2.1 <small>NTU</small> <span className="param-status ok">Baja</span></div>
          </div>
          <div className="mini-param">
            <div className="param-icon-row"><Activity size={12} color="#ef4444" /> <span>Temperatura</span></div>
            <div className="param-val-row">22.5 <small>°C</small> <span className="param-status opt">Estable</span></div>
          </div>
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        .live-monitor-preview {
          padding: 1.5rem;
          width: 100%;
          height: 100%;
          background: #f8fafc;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          user-select: none;
        }
        .mini-kpis {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
        }
        .mini-kpi-card {
          background: white;
          padding: 0.75rem;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          gap: 2px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        }
        .mini-label {
          font-size: 0.6rem;
          text-transform: uppercase;
          font-weight: 700;
          color: #94a3b8;
        }
        .mini-val {
          font-size: 1.2rem;
          font-weight: 900;
          line-height: 1.1;
        }
        .monitor-graph-wrap {
          background: white;
          padding: 1rem;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          flex: 1;
          display: flex;
          flex-direction: column;
          box-shadow: 0 4px 12px rgba(0,0,0,0.03);
        }
        .pulsing-live-tag {
          font-size: 0.6rem;
          font-weight: 800;
          color: #ef4444;
          display: flex;
          align-items: center;
          gap: 4px;
          background: #fef2f2;
          padding: 2px 6px;
          border-radius: 4px;
        }
        .live-dot {
          width: 6px;
          height: 6px;
          background: #ef4444;
          border-radius: 50%;
          animation: pulse-live 1.5s infinite;
        }
        .mini-params-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.65rem;
          margin-top: 1rem;
        }
        .mini-param {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 0.7rem;
          color: #334155;
          background: #f1f5f9;
          padding: 8px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
        }
        .param-icon-row {
          display: flex;
          align-items: center;
          gap: 4px;
          font-weight: 800;
          font-size: 0.58rem;
          color: #64748b;
          text-transform: uppercase;
        }
        .param-val-row {
          display: flex;
          align-items: baseline;
          gap: 3px;
          font-weight: 900;
          color: #0f172a;
          font-size: 0.9rem;
        }
        .param-val-row small { font-size: 0.6rem; color: #94a3b8; font-weight: 600; }
        .param-status {
          margin-left: auto;
          font-size: 0.5rem;
          font-weight: 900;
          padding: 2px 6px;
          border-radius: 4px;
          text-transform: uppercase;
        }
        .param-status.opt { background: #dcfce7; color: #166534; }
        .param-status.ok { background: #eff6ff; color: #1e40af; }
        @keyframes pulse-live {
          0% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.2); }
          100% { opacity: 1; transform: scale(1); }
        }
        .graph-path-anim {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: draw-graph 3s ease-out forwards;
        }
        @keyframes draw-graph {
          to { stroke-dashoffset: 0; }
        }
        .large-mode .mini-kpi-card { padding: 1.25rem; gap: 6px; border-radius: 14px; }
        .large-mode .mini-label { font-size: 0.75rem; letter-spacing: 0.05em; }
        .large-mode .mini-val { font-size: 1.6rem; }
        .large-mode .monitor-graph-wrap { padding: 1.5rem; border-radius: 14px; }
        .large-mode svg { height: 110px !important; margin: 0.5rem 0; }
        .large-mode .mini-params-grid { gap: 1rem; margin-top: 1.25rem; }
        .large-mode .mini-param { padding: 1rem 1.25rem; gap: 6px; border-radius: 12px; }
        .large-mode .param-icon-row { font-size: 0.75rem; gap: 6px; }
        .large-mode .param-icon-row svg { width: 14px; height: 14px; }
        .large-mode .param-val-row { font-size: 1.1rem; gap: 4px; }
        .large-mode .param-val-row small { font-size: 0.85rem; }
        .large-mode .param-status { font-size: 0.7rem; padding: 4px 10px; border-radius: 6px; }
        .large-mode .pulsing-live-tag { font-size: 0.7rem; padding: 4px 10px; }
      `}} />
    </div>
  );
}
