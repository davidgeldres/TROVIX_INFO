import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Map as MapIcon, Droplet, ListFilter, 
  BarChart2, Settings, LogOut, Bell, Search, 
  Droplets, ChevronRight, Menu, X, Trash2
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Tooltip, Polyline, ZoomControl, useMap, useMapEvents } from 'react-leaflet';

const MapClickListener = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      if (onMapClick) onMapClick(e.latlng);
    }
  });
  return null;
};

import LiveMonitor from './LiveMonitor';

const MapUpdater = ({ jassData, selectedJass }) => {
  const map = useMap();
  useEffect(() => {
    // If a jass is selected, zoom directly to it
    if (selectedJass) {
      map.setView([selectedJass.lat, selectedJass.lng], 16, { animate: true });
    } 
    // Otherwise, fit bounds to show all nodes nicely
    else if (jassData && jassData.length > 0) {
      const bounds = L.latLngBounds(jassData.map(j => [j.lat, j.lng]));
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 16 });
    }

    const observer = new ResizeObserver(() => {
      window.requestAnimationFrame(() => {
        map.invalidateSize();
      });
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map, jassData, selectedJass]);
  return null;
};
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/* --- SUB-COMPONENTS --- */

/**
 * Sidebar Navigation Component
 */
const Sidebar = ({ activeTab, setActiveTab, onLogout }) => (
  <aside className="db-sidebar">
    <div className="db-sidebar-top">
      <div className="db-os-logo">
        <div className="os-logo-box">
          <Droplets size={22} color="white" fill="white" />
        </div>
        <div className="os-logo-text">
          <span className="os-brand">TROVIX OS</span>
          <span className="os-status">
            <span className="status-dot"></span> NÚCLEO AUTORIZADO
          </span>
        </div>
      </div>

      <div className="db-sidebar-group">
        <span className="group-label">OPERACIONES</span>
        <nav className="db-nav">
          <button 
            className={`db-nav-item ${activeTab === 'panel' ? 'active' : ''}`}
            onClick={() => setActiveTab('panel')}
          >
            <LayoutDashboard size={18} /> Panel Consolidado
          </button>
          <button 
            className={`db-nav-item ${activeTab === 'map' ? 'active' : ''}`}
            onClick={() => setActiveTab('map')}
          >
            <MapIcon size={18} /> Cartografía Base
          </button>
          <button 
            className={`db-nav-item ${activeTab === 'nodos' ? 'active' : ''}`}
            onClick={() => setActiveTab('nodos')}
          >
            <Droplet size={18} /> Nodos Hídricos
          </button>
          <button 
            className={`db-nav-item ${activeTab === 'log' ? 'active' : ''}`}
            onClick={() => setActiveTab('log')}
          >
            <ListFilter size={18} /> Log de Incidencias
            <span className="db-nav-badge">14</span>
          </button>
          <button 
            className={`db-nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <BarChart2 size={18} /> Data Analítica
          </button>
        </nav>
      </div>

      <div className="db-sidebar-group">
        <span className="group-label">SISTEMA</span>
        <nav className="db-nav">
          <button 
            className={`db-nav-item ${activeTab === 'config' ? 'active' : ''}`}
            onClick={() => setActiveTab('config')}
          >
            <Settings size={18} /> Configuración
          </button>
        </nav>
      </div>
    </div>

    <div className="db-sidebar-footer os-user-card">
      <div className="os-user-info">
        <div className="os-user-avatar">AK</div>
        <div className="os-user-details">
          <span className="os-username">Alex Krx</span>
          <span className="os-userid">ID: TRX-001</span>
        </div>
      </div>
      <button className="os-logout-small" onClick={onLogout} title="Cerrar sesión">
        <LogOut size={16} />
      </button>
    </div>
  </aside>
);

/**
 * Topbar Component with Breadcrumbs and Search
 */
const Topbar = ({ activeTab, isPublic, onExitPublic }) => (
  <header className="db-topbar os-topbar">
    <div className="topbar-left">
      {!isPublic && <button className="menu-toggle"><Menu size={20} /></button>}
      <div className="breadcrumb">
        <span className="bc-parent">{isPublic ? 'VISTA PÚBLICA' : 'TROVIX'}</span>
        <span className="bc-sep">/</span>
        <span className="bc-current">{
            isPublic ? 'MONITOREO JASS' : 
            { panel: 'PANEL', map: 'CARTOGRAFÍA', nodos: 'NODOS HÍDRICOS', log: 'LOG INCIDENCIAS', analytics: 'DATA ANALÍTICA', config: 'CONFIGURACIÓN' }[activeTab]
          }</span>
      </div>
    </div>
    
    <div className="topbar-right">
      <div className="db-search os-search">
        <Search size={16} color="#94a3b8" />
        <input type="text" placeholder="Búsqueda indexada global (/ para foco)" />
      </div>
      {isPublic ? (
        <button className="btn btn-highlight" style={{ fontSize: '0.75rem', padding: '0.5rem 1rem' }} onClick={onExitPublic}>
          Salir de Vista <X size={14} />
        </button>
      ) : (
        <button className="db-icon-btn os-notif">
          <Bell size={18} />
          <span className="os-notif-dot"></span>
        </button>
      )}
    </div>
  </header>
);

/**
 * Panel Consolidado - Command Center Overview
 * Shows: system health KPIs, alert summary, node status grid, activity timeline
 * NOT duplicates info from Nodos Hídricos / Data Analítica / Log sections
 */
const jassDataStatic = [
  { id: 1, name: 'Molinos - Sector 1', status: 'online', health: 98 },
  { id: 2, name: 'Centro Poblado', status: 'online', health: 94 },
  { id: 3, name: 'Norte Alto', status: 'maintenance', health: 45 },
  { id: 4, name: 'Los Aquijes', status: 'error', health: 20 },
  { id: 5, name: 'Santa Rosa', status: 'online', health: 99 },
  { id: 6, name: 'El Rosario', status: 'online', health: 91 },
  { id: 7, name: 'Las Dunas', status: 'online', health: 88 },
];

const recentActivity = [
  { time: '00:12', label: 'Los Aquijes', msg: 'Señal LoRaWAN perdida', type: 'error' },
  { time: '23:58', label: 'Norte Alto', msg: 'Batería al 15% — intervención programada', type: 'warn' },
  { time: '23:41', label: 'Santa Rosa', msg: 'Sincronización completa', type: 'ok' },
  { time: '22:30', label: 'El Rosario', msg: 'Lectura de sensores OK', type: 'ok' },
  { time: '21:15', label: 'Centro Poblado', msg: 'Firmware v2.0.4 actualizado', type: 'info' },
];

const MetricsView = ({ isPublic, jassData = [] }) => {
  const online = jassData.filter(j => j.status === 'online').length;
  const alerts = jassData.filter(j => j.status !== 'online').length;
  const totalClients = jassData.reduce((acc, curr) => acc + (curr.clients || 0), 0);
  const avgHealth = jassData.length > 0 ? Math.round(jassData.reduce((a, b) => a + (b.health || 0), 0) / jassData.length) : 0;
  const statusColor = { online: '#10b981', maintenance: '#f59e0b', error: '#ef4444' };
  const actColor = { error: '#ef4444', warn: '#f59e0b', ok: '#10b981', info: '#3b82f6' };
  const filteredActivity = recentActivity.filter(a => jassData.some(j => j.name === a.label || a.label === 'Sistema General'));

  return (
    <div className="metrics-container animate-fade-in">
      <div className="os-panel-header" style={{ marginBottom: '1.5rem' }}>
        <h1 className="os-section-title">{isPublic ? 'MONITOREO DE SISTEMAS JASS' : 'PANEL CONSOLIDADO'}</h1>
        <p className="os-section-subtitle">
          {isPublic ? 'VISTA GENERAL DE RED HÍDRICA EN TIEMPO REAL' : 'ESTADO GENERAL DEL SISTEMA — TROVIX OS v2.0.4'}
        </p>
      </div>

      {/* KPI ROW */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Nodos en Línea', val: online, total: `/ ${jassData.length}`, color: '#10b981', bg: '#dcfce7' },
          { label: 'Alertas Activas', val: alerts, total: 'incidencias', color: '#ef4444', bg: '#fee2e2' },
          { label: 'Total Clientes', val: totalClients.toLocaleString(), total: 'usuarios activos', color: '#3b82f6', bg: '#eff6ff' },
          { label: 'Salud Promedio', val: `${avgHealth}%`, total: 'de la red', color: '#a855f7', bg: '#f3e8ff' },
        ].map(k => (
          <div key={k.label} style={{ background: 'white', borderRadius: '18px', padding: '1.4rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: '800', textTransform: 'uppercase', marginBottom: '8px' }}>{k.label}</div>
            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: k.color, lineHeight: 1 }}>{k.val}</div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '6px' }}>{k.total}</div>
            <div style={{ marginTop: '10px', height: '4px', borderRadius: '4px', background: k.bg, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: '70%', borderRadius: '4px', background: k.color }} />
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        {/* NODE STATUS GRID */}
        <div style={{ background: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.05em' }}>Estado de Nodos</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {jassData.map(j => (
              <div key={j.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', borderRadius: '8px', background: '#f8fafc', border: '1px solid #f1f5f9' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: statusColor[j.status], flexShrink: 0 }} />
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#0f172a', flex: 1 }}>{j.name}</span>
                <div style={{ width: '100px', height: '6px', borderRadius: '4px', background: '#e2e8f0', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${j.health}%`, background: j.health > 60 ? 'linear-gradient(90deg,#3b82f6,#10b981)' : 'linear-gradient(90deg,#ef4444,#f59e0b)', borderRadius: '4px', transition: 'width 0.5s' }} />
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: '800', color: statusColor[j.status], minWidth: '34px', textAlign: 'right' }}>{j.health}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* ACTIVITY TIMELINE */}
        <div style={{ background: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.05em' }}>Actividad Reciente</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {filteredActivity.length === 0 ? (
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic', padding: '1rem 0' }}>No hay actividad reciente.</div>
            ) : filteredActivity.map((a, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: actColor[a.type], flexShrink: 0 }} />
                  {i < filteredActivity.length - 1 && <div style={{ width: '1px', height: '20px', background: '#e2e8f0' }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#0f172a' }}>{a.label}</span>
                    <span style={{ fontSize: '0.68rem', color: '#94a3b8', fontFamily: "'Courier New', monospace" }}>{a.time}</span>
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#64748b', marginTop: '2px' }}>{a.msg}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* COVERAGE MAP SVG */}
      <div style={{ background: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Transmisión de Red — Últimas 12 Horas</div>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.68rem', color: '#64748b', fontWeight: 700 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '10px', height: '3px', background: '#3b82f6', display: 'inline-block', borderRadius: '2px' }} />Paquetes</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '10px', height: '3px', background: '#10b981', display: 'inline-block', borderRadius: '2px' }} />Latencia</span>
          </div>
        </div>
        <svg viewBox="0 0 1000 120" style={{ width: '100%', height: '80px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
          <defs>
            <linearGradient id="netG1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3b82f6" stopOpacity="0.15" /><stop offset="100%" stopColor="#3b82f6" stopOpacity="0" /></linearGradient>
            <linearGradient id="netG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity="0.15" /><stop offset="100%" stopColor="#10b981" stopOpacity="0" /></linearGradient>
          </defs>
          <path d="M0,90 C80,70 150,80 250,60 S380,100 480,70 S620,30 750,55 S880,40 1000,50 L1000,120 L0,120Z" fill="url(#netG1)" />
          <path d="M0,90 C80,70 150,80 250,60 S380,100 480,70 S620,30 750,55 S880,40 1000,50" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M0,100 C100,85 200,95 300,80 S420,105 540,85 S680,60 800,72 S920,65 1000,70 L1000,120 L0,120Z" fill="url(#netG2)" />
          <path d="M0,100 C100,85 200,95 300,80 S420,105 540,85 S680,60 800,72 S920,65 1000,70" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="6 4" />
        </svg>
      </div>
    </div>
  );
};


const MetricCard = ({ label, val, unit, theme }) => (
  <div className={`os-metric-card ${theme}`}>
    <span className="os-card-label">{label}</span>
    <div className="os-card-value">
      <span className="val">{val}</span>
      <span className="unit">{unit}</span>
    </div>
  </div>
);

/**
 * Tactical Map View with Radar, Mesh and IoT Details
 */
const TacticalMap = ({ jassData, selectedJass, setSelectedJass, hoveredJass, setHoveredJass, setActiveTab, isAddingNode, setIsAddingNode, newNodeCoords, setNewNodeCoords, newNodeName, setNewNodeName, onAddNode, onDeleteNode }) => {
  const centralHubCoords = [-14.0667, -75.7333]; // Ica Center

  const createJassIcon = (jass) => L.divIcon({
    className: 'empty-leaflet-wrapper',
    html: `<div class="target-marker ${jass.color}" style="position:relative; transform:none; top:0; left:0;">
             <div class="marker-core"></div>
             <div class="marker-ring"></div>
           </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });

  const radarIcon = L.divIcon({
    className: 'empty-leaflet-wrapper',
    html: `<div class="map-radar-container" style="position:absolute; top:0; left:0; pointer-events:none; transform: translate(-50%, -50%);">
             <div class="radar-sweep"></div>
             <div class="radar-circles"><span></span><span></span><span></span></div>
           </div>`,
    iconSize: [0, 0]
  });

  return (
    <div className="os-map-view os-map-os animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%', flex: 1 }}>
      <div className="map-os-container" style={{ display: 'flex', flex: 1 }}>
        {/* Left Info Panel */}
        <div style={{ width: '340px', flexShrink: 0, position: 'relative', background: 'white', zIndex: 10, display: 'flex', flexDirection: 'column', borderRight: '1px solid #e2e8f0', boxShadow: '5px 0 25px rgba(0,0,0,0.05)' }}>
          
          {/* Header Title */}
          <div style={{ padding: '1.5rem 1.25rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <MapIcon size={20} className="map-icon-pulse" color="#3b82f6" />
              <h1 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', letterSpacing: '0.05em', margin: 0 }}>CARTOGRAFÍA BASE</h1>
            </div>
            {!isAddingNode && !selectedJass && (
              <button onClick={() => setIsAddingNode(true)} style={{ padding: '6px 12px', background: '#eff6ff', color: '#3b82f6', border: 'none', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s' }}>
                + NODO
              </button>
            )}
          </div>

          {/* Dynamic Content */}
          <div style={{ flex: 1, overflowY: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {isAddingNode ? (
              <div style={{ padding: '1.5rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', background: 'white', flex: 1 }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 900, color: '#0f172a', margin: '0 0 0.25rem 0' }}>NUEVO CENTINELA</h3>
                  <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>Escribe el nombre táctico / dirección y haz clic en el mapa para anclar las coordenadas exactas.</p>
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', fontWeight: 800, color: '#94a3b8', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>NOMBRE / DIRECCIÓN</label>
                  <input type="text" value={newNodeName} onChange={e => setNewNodeName(e.target.value)} placeholder="Ej. Pozo Reservorio Parcona..." style={{ width: '100%', padding: '0.8rem 1rem', fontSize: '0.85rem', border: '1px solid #e2e8f0', borderRadius: '8px', outline: 'none', color: '#0f172a', fontWeight: 600, background: 'white' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.65rem', fontWeight: 800, color: '#94a3b8', display: 'block', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>COORDENADAS EN EL MAPA</label>
                  <div style={{ background: newNodeCoords ? '#f0fdf4' : '#f8fafc', border: newNodeCoords ? '1px dashed #10b981' : '1px dashed #e2e8f0', borderRadius: '8px', padding: '1rem', fontSize: '0.75rem', color: newNodeCoords ? '#10b981' : '#64748b', fontFamily: 'monospace', textAlign: 'center', fontWeight: newNodeCoords ? 800 : 500, transition: 'all 0.2s' }}>
                    {newNodeCoords ? `${newNodeCoords.lat.toFixed(5)} , ${newNodeCoords.lng.toFixed(5)}` : 'Esperando clic en el satélite...'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto' }}>
                  <button onClick={() => { setIsAddingNode(false); setNewNodeCoords(null); setNewNodeName(''); }} style={{ flex: 1, padding: '0.8rem', background: '#f1f5f9', color: '#64748b', border: 'none', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer', transition: 'background 0.2s' }}>CANCELAR</button>
                  <button onClick={() => {
                    const newId = jassData.length ? Math.max(...jassData.map(j => j.id)) + 1 : 1;
                    onAddNode({
                      id: newId, name: newNodeName, clients: 0, installed: 'Hoy', status: 'online', color: 'blue', lat: newNodeCoords.lat, lng: newNodeCoords.lng, health: 100
                    });
                    setIsAddingNode(false);
                    setNewNodeCoords(null);
                    setNewNodeName('');
                    setTimeout(() => alert('¡Centinela agregado y anclado al satélite con éxito!'), 100);
                  }} disabled={!newNodeName || !newNodeCoords} style={{ flex: 1, padding: '0.8rem', background: (newNodeName && newNodeCoords) ? '#10b981' : '#94a3b8', color: 'white', border: 'none', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 800, cursor: (newNodeName && newNodeCoords) ? 'pointer' : 'not-allowed', transition: 'background 0.2s' }}>GUARDAR NODO</button>
                </div>
              </div>
            ) : selectedJass ? (
              <IoTDetailPanel jass={selectedJass} onClose={() => setSelectedJass(null)} onDelete={() => {
                if (window.confirm(`¿Estás seguro de que deseas eliminar el centinela "${selectedJass.name}"?`)) {
                  onDeleteNode(selectedJass.id);
                  setSelectedJass(null);
                }
              }} />
            ) : (
              <TacticalSidebar jassData={jassData} selectedJass={selectedJass} onSelect={setSelectedJass} onHover={setHoveredJass} isAddingNode={isAddingNode} setIsAddingNode={setIsAddingNode} />
            )}
          </div>

          {/* Footer Controls */}
          <div style={{ padding: '1.25rem', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px' }}>
              <span className="os-clock" style={{ margin: 0, color: '#64748b' }}>{new Date().toLocaleTimeString('en-US', { hour12: false })} UTC</span>
            </div>
            <button 
              onClick={() => setActiveTab('panel')} 
              style={{ width: '100%', padding: '0.8rem', fontSize: '0.75rem', letterSpacing: '0.05em', borderRadius: '8px', background: '#0f172a', border: 'none', color: 'white', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              onMouseOver={(e) => e.currentTarget.style.background = '#1e293b'}
              onMouseOut={(e) => e.currentTarget.style.background = '#0f172a'}
            >
              RETORNAR AL PANEL
            </button>
          </div>
        </div>

        {/* Real Map Engine */}
        <div className="map-mockup-bg" style={{ position: 'relative', flex: 1, padding: 0, background: '#0a0a0a', overflow: 'hidden' }}>
          <MapContainer center={centralHubCoords} zoom={13} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} zoomControl={false} attributionControl={false}>
            {isAddingNode && <MapClickListener onMapClick={(latlng) => {
              setNewNodeCoords(latlng);
              fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}`)
                .then(res => res.json())
                .then(data => {
                  if (data && data.address) {
                    const place = data.name || data.address.road || data.address.suburb || data.address.neighbourhood || 'Zona táctica';
                    const city = data.address.city || data.address.town || data.address.county || 'Ica';
                    setNewNodeName(`${place}, ${city}`);
                  }
                })
                .catch(err => console.error("Error reverse geocoding", err));
            }} />}
            {newNodeCoords && isAddingNode && (
              <Marker position={newNodeCoords} icon={createJassIcon({ color: 'blue' })} />
            )}
            <MapUpdater jassData={jassData} selectedJass={selectedJass} />
            <TileLayer
              url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
              maxZoom={20}
            />
            <ZoomControl position="topright" />

            {/* Target Markers */}
            {jassData.map(jass => (
              <Marker
                key={jass.id}
                position={[jass.lat, jass.lng]}
                icon={createJassIcon({ ...jass, color: jass.color + (selectedJass?.id === jass.id ? ' selected' : '') })}
                eventHandlers={{
                  click: () => setSelectedJass(jass),
                  mouseover: () => setHoveredJass(jass),
                  mouseout: () => setHoveredJass(null)
                }}
              >
                {(hoveredJass?.id === jass.id || selectedJass?.id === jass.id) && (
                  <Tooltip direction="top" offset={[0, -15]} opacity={1} permanent className="map-custom-tooltip">
                    <div className="marker-tooltip animate-fade-up" style={{ position: 'relative', top: 0, left: 0, transform: 'none' }}>
                      <span className="tt-name">{jass.name}</span>
                      <span className="tt-status">{jass.status.toUpperCase()}</span>
                    </div>
                  </Tooltip>
                )}
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

const PublicLiveView = ({ jassData }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedZone, setSelectedZone] = useState(jassData[0]);

  return (
    <div style={{ position: 'relative', height: '100%', width: '100%', background: '#f8fafc', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden' }}>
      
      {/* Title / Status */}
      <div style={{ maxWidth: '1100px', width: '100%', marginBottom: '2.5rem', marginTop: '2.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#0f172a', margin: 0, textTransform: 'uppercase', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
          JASS - {selectedZone.name}
        </h2>
        
        <p style={{ maxWidth: '700px', margin: '0 auto 1rem', fontSize: '1.05rem', color: '#64748b', lineHeight: '1.5' }}>
          {selectedZone.status === 'online' || selectedZone.health >= 85
            ? `El sistema de monitoreo indica que la calidad y distribución del agua en ${selectedZone.name} se encuentra en un estado óptimo y altamente seguro para la comunidad.`
            : selectedZone.status === 'error' || selectedZone.health < 50
            ? `Atención: Se han detectado anomalías críticas en el sistema hídrico de ${selectedZone.name}. Se ha notificado a las autoridades para intervención inmediata.`
            : `El sistema de agua en ${selectedZone.name} se encuentra actualmente bajo observación por mantenimiento preventivo o variaciones menores.`}
        </p>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', background: selectedZone.status === 'online' ? '#dcfce7' : selectedZone.status === 'maintenance' ? '#fef3c7' : '#fee2e2', color: selectedZone.status === 'online' ? '#166534' : selectedZone.status === 'maintenance' ? '#b45309' : '#991b1b', padding: '8px 18px', borderRadius: '100px', fontSize: '0.85rem', fontWeight: 800, marginTop: '8px', letterSpacing: '0.05em' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: selectedZone.status === 'online' ? '#10b981' : selectedZone.status === 'maintenance' ? '#f59e0b' : '#ef4444', boxShadow: `0 0 10px ${selectedZone.status === 'online' ? '#10b981' : selectedZone.status === 'maintenance' ? '#f59e0b' : '#ef4444'}` }} />
          ESTADO: {selectedZone.status === 'online' ? 'ÓPTIMO' : selectedZone.status === 'maintenance' ? 'EN OBSERVACIÓN' : 'CRÍTICO'}
        </div>
      </div>

      {/* Main Stats Render */}
      <div style={{ maxWidth: '1100px', width: '100%' }}>
        <LiveMonitor jassData={[selectedZone]} isHero={false} largeMode={true} />
      </div>

      {/* Left Drawer slider */}
      <div style={{
          position: 'absolute', top: 0, left: drawerOpen ? 0 : '-350px', width: '350px', height: '100%', 
          background: 'white', zIndex: 1000, transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: drawerOpen ? '10px 0 25px rgba(0,0,0,0.08)' : 'none', borderRight: '1px solid #e2e8f0',
          display: 'flex', flexDirection: 'column'
      }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase' }}>Zonas de Control</h3>
            <div style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '4px', fontWeight: 600 }}>SELECCIONE UN SECTOR</div>
          </div>
          <button onClick={() => setDrawerOpen(false)} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '6px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f1f5f9'} onMouseOut={e => e.currentTarget.style.background = 'white'}><X size={16} strokeWidth={2.5}/></button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {jassData.map(j => (
            <div key={j.id} 
                 onClick={() => { setSelectedZone(j); setDrawerOpen(false); }}
                 style={{ padding: '1rem', borderRadius: '12px', cursor: 'pointer', border: `2px solid ${selectedZone.id === j.id ? '#3b82f6' : '#f1f5f9'}`, background: selectedZone.id === j.id ? '#eff6ff' : 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', transition: 'all 0.2s', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                 onMouseOver={e => { if(selectedZone.id !== j.id) e.currentTarget.style.borderColor = '#e2e8f0'; }}
                 onMouseOut={e => { if(selectedZone.id !== j.id) e.currentTarget.style.borderColor = '#f1f5f9'; }}>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>{j.name}</div>
                <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '4px', fontWeight: 600 }}>Salud Central: {j.health}%</div>
              </div>
              <ChevronRight size={16} color={selectedZone.id === j.id ? '#3b82f6' : '#cbd5e1'} />
            </div>
          ))}
        </div>
      </div>

      {/* Hamburger open button positioned at top-left of the view */}
      {!drawerOpen && (
        <button onClick={() => setDrawerOpen(true)}
                title="Abrir Zonas de Control"
                style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', background: 'white', border: '1px solid #e2e8f0', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', transition: 'all 0.2s', zIndex: 100 }}
                onMouseOver={e => e.currentTarget.style.background = '#f8fafc'}
                onMouseOut={e => e.currentTarget.style.background = 'white'}>
          <Menu size={24} color="#0f172a" strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
};

/* --- SMALLER TACTICAL COMPONENTS --- */

const TacticalSidebar = ({ jassData, selectedJass, onSelect, onHover }) => (
  <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'white' }}>
    <div style={{ padding: '1.25rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '1rem', color: '#0f172a' }}>
      <Menu size={16} color="#64748b" />
      <span style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.05em' }}>ZONA TÁCTICA: LA TINGUIÑA</span>
    </div>
    
    <div style={{ padding: '1rem 1.25rem', display: 'flex', gap: '1.5rem', borderBottom: '1px solid #e2e8f0', flexShrink: 0 }}>
      <div><span style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '2px' }}>NODOS</span><span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>{jassData.length}</span></div>
      <div><span style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 700, display: 'block', marginBottom: '2px' }}>DENSIDAD</span><span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#475569' }}>BAJA</span></div>
    </div>
    
    <div style={{ flex: 1, overflowY: 'auto' }}>
      {jassData.map(jass => (
        <div 
          key={jass.id} 
          onClick={() => onSelect(jass)}
          onMouseEnter={(e) => {
            onHover(jass);
            if (selectedJass?.id !== jass.id) e.currentTarget.style.background = '#f1f5f9';
          }}
          onMouseLeave={(e) => {
            onHover(null);
            if (selectedJass?.id !== jass.id) e.currentTarget.style.background = 'white';
          }}
          style={{ 
            display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.1rem 1.25rem', 
            borderBottom: '1px solid #e2e8f0', cursor: 'pointer', transition: 'background 0.2s',
            background: selectedJass?.id === jass.id ? '#eff6ff' : 'white',
            borderLeft: selectedJass?.id === jass.id ? '3px solid #3b82f6' : '3px solid transparent'
          }}
        >
          <div className={`hexagon-dot ${jass.color}`}></div>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: selectedJass?.id === jass.id ? '#1e3a8a' : '#64748b' }}>{jass.name}</span>
          <ChevronRight size={14} color={selectedJass?.id === jass.id ? '#60a5fa' : '#cbd5e1'} style={{ marginLeft: 'auto' }} />
        </div>
      ))}
    </div>
  </div>
);

const TargetMarker = ({ jass, isSelected, isHovered, onClick }) => (
  <div 
    className={`target-marker ${jass.color} ${isSelected ? 'selected' : ''}`}
    style={{ top: jass.pos.t, left: jass.pos.l }}
    onClick={onClick}
  >
    <div className="marker-core"></div>
    <div className="marker-ring"></div>
    {(isHovered || isSelected) && (
      <div className="marker-tooltip animate-fade-up">
        <span className="tt-name">{jass.name}</span>
        <span className="tt-status">{jass.status.toUpperCase()}</span>
      </div>
    )}
  </div>
);

const MapLabels = () => (
  <div className="map-labels">
    <span className="label parcona">PARCONA</span>
    <span className="label ica">ICA</span>
    <span className="label cachiche">CACHICHE</span>
  </div>
);

const IoTDetailPanel = ({ jass, onClose, onDelete }) => (
  <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'white' }}>
    {/* TOP SECTION: Identity + Status */}
    <div style={{ padding: '1.25rem 1.25rem 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
        <div>
          <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>{jass.name}</h3>
          <div style={{ color: '#64748b', fontSize: '0.73rem', marginTop: '3px' }}>TRX-00{jass.id} · LoRaWAN v1.1</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <div style={{ padding: '0.35rem 0.6rem', background: jass.status === 'online' ? '#dcfce7' : jass.status === 'error' ? '#fee2e2' : '#fef3c7', color: jass.status === 'online' ? '#10b981' : jass.status === 'error' ? '#ef4444' : '#f59e0b', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 900, letterSpacing: '0.05em', border: `2px solid ${jass.status === 'online' ? '#a7f3d0' : jass.status === 'error' ? '#fca5a5' : '#fde68a'}` }}>
            {jass.status.toUpperCase()}
          </div>
          <button onClick={onClose} style={{ background: '#f8fafc', border: '2px solid #e2e8f0', color: '#64748b', borderRadius: '8px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s' }} title="Cerrar Panel" onMouseOver={(e) => { e.currentTarget.style.background = '#e2e8f0'; e.currentTarget.style.color = '#0f172a'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#64748b'; }}>
            <X size={18} strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>

    {/* DIVIDER */}
    <div style={{ height: '1px', background: '#e2e8f0', margin: '0 1.25rem' }} />

    {/* PART 1: Water Metrics Grid (2×2) */}
    <div style={{ padding: '1rem 1.25rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
      {[
        { label: 'CLORO', val: '0.63', unit: 'mg/L', status: 'Normal', color: '#10b981' },
        { label: 'pH AGUA', val: '7.86', unit: 'pH', status: 'Normal', color: '#10b981' },
        { label: 'TURBIDEZ', val: '2.95', unit: 'NTU', status: 'Normal', color: '#10b981' },
        { label: 'TEMPERATURA', val: '24.4', unit: '°C', status: 'Estable', color: '#3b82f6' },
      ].map(m => (
        <div key={m.label} style={{
          background: '#f8fafc',
          borderRadius: '12px',
          padding: '0.75rem',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>{m.label}</div>
          <div style={{ fontSize: '1.25rem', fontWeight: '900', color: m.color, lineHeight: 1 }}>
            {m.val} <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '600', textShadow: 'none' }}>{m.unit}</span>
          </div>
          <span style={{
            display: 'inline-block', marginTop: '6px',
            background: `${m.color}15`, color: m.color,
            border: `1px solid ${m.color}30`,
            borderRadius: '8px', fontSize: '0.6rem', fontWeight: '800',
            padding: '2px 8px', textTransform: 'uppercase'
          }}>{m.status}</span>
        </div>
      ))}
    </div>

    {/* DIVIDER */}
    <div style={{ height: '1px', background: '#e2e8f0', margin: '0 1.25rem' }} />

    {/* PART 2: System Monitor */}
    <div style={{ padding: '1rem 1.25rem' }}>
      <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: '800', textTransform: 'uppercase', marginBottom: '0.6rem' }}>SALUD DEL SISTEMA</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
        <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: '#e2e8f0', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${jass.health}%`, background: 'linear-gradient(90deg, #3b82f6, #10b981)', borderRadius: '4px' }}></div>
        </div>
        <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0f172a', minWidth: '35px', textAlign: 'right' }}>{jass.health}%</span>
      </div>

      <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.4rem' }}>TENDENCIA DE USO (5M)</div>
      <svg viewBox="0 0 200 40" style={{ width: '100%', height: '40px' }}>
        <defs>
          <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0,35 Q20,5 40,25 T80,15 T120,30 T160,10 T200,35" fill="url(#sg)" stroke="none" />
        <path d="M0,35 Q20,5 40,25 T80,15 T120,30 T160,10 T200,35" fill="none" stroke="#3b82f6" strokeWidth="2" />
      </svg>
    </div>
    
    {/* FOOTER ACTIONS */}
    <div style={{ marginTop: 'auto', padding: '1.25rem', borderTop: '1px solid #e2e8f0', display: 'flex', background: '#f8fafc' }}>
      {onDelete && (
        <button onClick={onDelete} style={{ flex: 1, padding: '0.8rem', background: '#fee2e2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }} onMouseOver={(e) => { e.currentTarget.style.background = '#fca5a5'; e.currentTarget.style.color = '#7f1d1d'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#ef4444'; }}>
          <Trash2 size={16} strokeWidth={2.5} />
          ELIMINAR NODO
        </button>
      )}
    </div>
  </div>
);

const DetailItem = ({ label, val, unit, status, color }) => (
  <div className="detail-item" style={{ marginBottom: '1rem' }}>
    <span className="label" style={{ display: 'block', fontSize: '0.7rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
      {label}
    </span>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span className="val" style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0f172a' }}>
        {val} {unit && <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600', marginLeft: '2px' }}>{unit}</span>}
      </span>
      {status && (
        <span style={{ 
          backgroundColor: color ? `${color}15` : '#f1f5f9', 
          color: color || '#64748b', 
          padding: '4px 10px', 
          borderRadius: '12px', 
          fontSize: '0.7rem', 
          fontWeight: '800',
          border: `1px solid ${color ? `${color}30` : '#e2e8f0'}`
        }}>
          {status.toUpperCase()}
        </span>
      )}
    </div>
  </div>
);

/* --- NODOS HÍDRICOS VIEW --- */
const NodosHidricosView = ({ jassData }) => {
  const [selected, setSelected] = useState(null);
  const statusColor = { online: '#10b981', maintenance: '#f59e0b', error: '#ef4444' };
  const statusLabel = { online: 'EN LÍNEA', maintenance: 'MANTENIMIENTO', error: 'ERROR' };

  return (
    <div className="metrics-container animate-fade-in">
      <div className="os-panel-header">
        <h1 className="os-section-title">NODOS HÍDRICOS</h1>
        <p className="os-section-subtitle">INVENTARIO COMPLETO DE SENSORES ACTIVOS</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
          <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '6px' }}>Total Nodos</div>
          <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#0f172a' }}>{jassData.length}</div>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
          <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '6px' }}>En Línea</div>
          <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#10b981' }}>{jassData.filter(j => j.status === 'online').length}</div>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
          <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '6px' }}>Con Alertas</div>
          <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#ef4444' }}>{jassData.filter(j => j.status !== 'online').length}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
        {jassData.map(jass => (
          <div key={jass.id}
            onClick={() => setSelected(selected?.id === jass.id ? null : jass)}
            style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: `1px solid ${selected?.id === jass.id ? '#3b82f6' : '#f1f5f9'}`, boxShadow: selected?.id === jass.id ? '0 0 0 2px rgba(59,130,246,0.1)' : '0 4px 15px rgba(0,0,0,0.04)', cursor: 'pointer', transition: 'all 0.2s' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: statusColor[jass.status] }} />
                <span style={{ fontWeight: '700', color: '#0f172a', fontSize: '0.95rem' }}>{jass.name}</span>
              </div>
              <span style={{ fontSize: '0.65rem', background: `${statusColor[jass.status]}15`, color: statusColor[jass.status], padding: '3px 10px', borderRadius: '8px', fontWeight: '800', border: `1px solid ${statusColor[jass.status]}30` }}>
                {statusLabel[jass.status]}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div><div style={{ fontSize: '0.62rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '800' }}>Clientes</div><div style={{ fontWeight: '800', color: '#0f172a' }}>{jass.clients}</div></div>
              <div><div style={{ fontSize: '0.62rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '800' }}>Salud</div><div style={{ fontWeight: '800', color: jass.health > 60 ? '#10b981' : '#ef4444' }}>{jass.health}%</div></div>
              <div><div style={{ fontSize: '0.62rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '800' }}>ID</div><div style={{ fontWeight: '800', color: '#e2e8f0', fontFamily: 'monospace' }}><span style={{ color: '#0f172a' }}>TRX-00{jass.id}</span></div></div>
              <div><div style={{ fontSize: '0.62rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '800' }}>Protocolo</div><div style={{ fontWeight: '800', color: '#64748b' }}>LoRaWAN</div></div>
            </div>
            {selected?.id === jass.id && (
              <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
                <div style={{ fontSize: '0.62rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700', marginBottom: '6px' }}>Barra de Salud</div>
                <div style={{ height: '6px', borderRadius: '4px', background: '#f1f5f9', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${jass.health}%`, background: 'linear-gradient(90deg, #3b82f6, #10b981)', borderRadius: '4px' }} />
                </div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.7rem', color: '#64748b' }}>Instalado: {jass.installed}</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

/* --- LOG DE INCIDENCIAS VIEW --- */
const incidencias = [
  { id: 1, jass: 'Los Aquijes', tipo: 'ERROR CRÍTICO', desc: 'Sensor de pH sin lectura por 4h', tiempo: 'Hace 12 min', prioridad: 'alta', status: 'abierto' },
  { id: 2, jass: 'Norte Alto', tipo: 'MANTENIMIENTO', desc: 'Batería de respaldo al 15%', tiempo: 'Hace 45 min', prioridad: 'media', status: 'abierto' },
  { id: 3, jass: 'Norte Alto', tipo: 'ADVERTENCIA', desc: 'Turbidez fuera de rango (4.12 NTU)', tiempo: 'Hace 1h', prioridad: 'media', status: 'revisando' },
  { id: 4, jass: 'Los Aquijes', tipo: 'ERROR CRÍTICO', desc: 'Pérdida de señal LoRaWAN', tiempo: 'Hace 2h', prioridad: 'alta', status: 'abierto' },
  { id: 5, jass: 'Molinos - Sector 1', tipo: 'ADVERTENCIA', desc: 'Cloro residual levemente elevado (0.91)', tiempo: 'Hace 3h', prioridad: 'baja', status: 'resuelto' },
  { id: 6, jass: 'Centro Poblado', tipo: 'MANTENIMIENTO', desc: 'Actualización firmware programada', tiempo: 'Hace 4h', prioridad: 'baja', status: 'resuelto' },
  { id: 7, jass: 'Santa Rosa', tipo: 'ADVERTENCIA', desc: 'Temperatura ambiente alta (28.3°C)', tiempo: 'Hace 5h', prioridad: 'baja', status: 'resuelto' },
];

const LogIncidenciasView = () => {
  const [filter, setFilter] = useState('todos');
  const prioColor = { alta: '#ef4444', media: '#f59e0b', baja: '#3b82f6' };
  const statusColor = { abierto: '#ef4444', revisando: '#f59e0b', resuelto: '#10b981' };
  const filtradas = filter === 'todos' ? incidencias : incidencias.filter(i => i.status === filter);

  return (
    <div className="metrics-container animate-fade-in">
      <div className="os-panel-header">
        <h1 className="os-section-title">LOG DE INCIDENCIAS</h1>
        <p className="os-section-subtitle">REGISTRO DE EVENTOS Y ALERTAS DEL SISTEMA</p>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['todos', 'abierto', 'revisando', 'resuelto'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: '6px 16px', borderRadius: '100px', border: '1px solid', fontSize: '0.75rem', fontWeight: '800', cursor: 'pointer', textTransform: 'uppercase', background: filter === f ? '#eff6ff' : 'white', color: filter === f ? '#3b82f6' : '#64748b', borderColor: filter === f ? '#bfdbfe' : '#e2e8f0', transition: 'all 0.2s', boxShadow: filter === f ? '0 2px 10px rgba(59,130,246,0.1)' : 'none' }}>
            {f}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: '#94a3b8', alignSelf: 'center' }}>{filtradas.length} incidencias</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {filtradas.map(inc => (
          <div key={inc.id} style={{ background: 'white', borderRadius: '14px', padding: '1rem 1.25rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: `4px solid ${prioColor[inc.prioridad]}` }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: '800', color: prioColor[inc.prioridad], textTransform: 'uppercase' }}>{inc.tipo}</span>
                <span style={{ fontSize: '0.65rem', color: '#94a3b8' }}>· {inc.jass}</span>
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: '600', color: '#0f172a', marginBottom: '4px' }}>{inc.desc}</div>
              <div style={{ fontSize: '0.7rem', color: '#64748b', fontFamily: "'Courier New', monospace" }}>{inc.tiempo}</div>
            </div>
            <span style={{ fontSize: '0.65rem', padding: '4px 12px', borderRadius: '10px', fontWeight: '800', textTransform: 'uppercase', background: `${statusColor[inc.status]}15`, color: statusColor[inc.status], border: `1px solid ${statusColor[inc.status]}30`, whiteSpace: 'nowrap' }}>
              {inc.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* --- DATA ANALÍTICA VIEW --- */
const DataAnaliticaView = ({ jassData }) => {
  const [selectedId, setSelectedId] = useState('global');
  const [tick, setTick] = useState(0);

  // Real-time ticking engine
  useEffect(() => {
    const timer = setInterval(() => setTick(t => t + 1), 3000);
    return () => clearInterval(timer);
  }, []);
  
  const generateMetrics = (jass) => {
    if (!jass || jass === 'global') {
      const gCloro = (0.63 + Math.sin(tick) * 0.03).toFixed(3);
      const gPh = (7.45 + Math.cos(tick) * 0.02).toFixed(2);
      const gTurb = (2.95 + Math.sin(tick * 1.5) * 0.1).toFixed(2);
      const gTemp = (24.4 + Math.cos(tick * 0.5) * 0.1).toFixed(1);

      return [
        { label: 'Cloro Promedio (Global)', val: gCloro, unit: 'mg/L', trend: '+2.1%', color: '#10b981' },
        { label: 'pH Promedio (Global)', val: gPh, unit: 'pH', trend: '-0.3%', color: '#3b82f6' },
        { label: 'Turbidez Media (Global)', val: gTurb, unit: 'NTU', trend: '+5.4%', color: '#f59e0b' },
        { label: 'Temperatura Global', val: gTemp, unit: '°C', trend: '+1.2%', color: '#8b5cf6' },
      ];
    }
    
    // Generación dinámica y realista basada en la salud del nodo
    const isOptimal = jass.health > 80;
    const isCritical = jass.health < 40;
    
    // El 'tick' añade perturbación natural (-0.03 a +0.03)
    const baseCloro = isOptimal ? 0.6 + (jass.id * 0.05) : isCritical ? 0.1 + (jass.id * 0.02) : 0.4 + (jass.id * 0.08);
    const basePh = isOptimal ? 7.1 + (jass.id * 0.05) : isCritical ? 8.2 + (jass.id * 0.1) : 7.5 + (jass.id * 0.08);
    const baseTurbidez = isOptimal ? 1.2 + (jass.id * 0.1) : isCritical ? 6.5 + (jass.id * 0.4) : 3.5 + (jass.id * 0.2);
    const baseTemp = 22.0 + ((jass.id % 4) * 0.8);

    const cloro = (baseCloro + Math.sin(tick + jass.id) * 0.04).toFixed(3);
    const ph = (basePh + Math.cos(tick + jass.id) * 0.02).toFixed(2);
    const turbidez = (baseTurbidez + Math.sin(tick * 1.2) * 0.15).toFixed(2);
    const temp = (baseTemp + Math.cos(tick * 0.5) * 0.1).toFixed(1);
    
    const cTrend = isOptimal ? '+0.5%' : '-15.4%';
    const pTrend = isOptimal ? '-0.1%' : '+5.2%';
    const tTrend = isOptimal ? '-1.2%' : '+25.8%';
    const teTrend = '+0.8%';

    return [
      { label: `Cloro - ${jass.name}`, val: cloro, unit: 'mg/L', trend: cTrend, color: isOptimal ? '#10b981' : '#ef4444' },
      { label: `pH - ${jass.name}`, val: ph, unit: 'pH', trend: pTrend, color: isOptimal ? '#3b82f6' : '#f59e0b' },
      { label: `Turbidez - ${jass.name}`, val: turbidez, unit: 'NTU', trend: tTrend, color: isOptimal ? '#10b981' : '#ef4444' },
      { label: `Temp - ${jass.name}`, val: temp, unit: '°C', trend: teTrend, color: '#8b5cf6' },
    ];
  };

  const selectedJass = jassData.find(j => j.id === selectedId) || 'global';
  const metrics = generateMetrics(selectedJass);

  // Time-Series Stream Data representativa de cada variable química/física (escala viewBox 0 0 200 45)
  const getMetricPath = (labelIndex, baseId) => {
    const shift = baseId === 'global' ? 0 : Number(baseId);
    
    // 0: CLORO (Volátil, micro caídas por consumo)
    if (labelIndex === 0) {
      const paths = [
        "M0,25 L15,18 L30,28 L45,22 L60,35 L80,20 L100,24 L120,15 L140,25 L160,10 L180,30 L200,20 L200,45 L0,45Z",
        "M0,20 L20,30 L40,15 L60,25 L80,10 L100,28 L120,22 L140,35 L160,15 L180,25 L200,10 L200,45 L0,45Z",
        "M0,30 L10,12 L30,25 L50,15 L70,30 L90,10 L110,22 L130,18 L150,35 L170,20 L190,25 L200,15 L200,45 L0,45Z"
      ];
      return paths[shift % 3];
    }
    // 1: pH (Altamente estable, micro rizos)
    if (labelIndex === 1) {
      const paths = [
        "M0,22 L20,23 L40,21 L60,24 L80,21 L100,23 L120,21 L140,22 L160,24 L180,21 L200,23 L200,45 L0,45Z",
        "M0,23 L25,21 L50,23 L75,22 L100,24 L125,21 L150,23 L175,21 L200,22 L200,45 L0,45Z",
        "M0,21 L30,24 L60,22 L90,23 L120,21 L150,24 L180,22 L200,23 L200,45 L0,45Z"
      ];
      return paths[shift % 3];
    }
    // 2: TURBIDEZ (Línea base baja con picos bruscos por sedimentos)
    if (labelIndex === 2) {
      const paths = [
        "M0,40 L30,38 L40,15 L50,39 L120,40 L130,20 L140,41 L180,39 L200,40 L200,45 L0,45Z",
        "M0,39 L50,41 L60,10 L70,38 L150,40 L160,25 L170,41 L200,39 L200,45 L0,45Z",
        "M0,41 L40,39 L80,41 L90,18 L100,40 L160,39 L170,12 L180,40 L200,41 L200,45 L0,45Z"
      ];
      return paths[shift % 3];
    }
    // 3: TEMPERATURA (Curva senoidal suave tipo Diurna)
    if (labelIndex === 3) {
      const paths = [
        "M0,35 Q50,35 100,10 T200,30 L200,45 L0,45Z",
        "M0,25 Q40,5 100,25 T200,20 L200,45 L0,45Z",
        "M0,15 Q60,40 120,15 T200,25 L200,45 L0,45Z"
      ];
      return paths[shift % 3];
    }
    return "M0,20 L200,20";
  };
  
  const activePathsProps = [
    getMetricPath(0, selectedId),
    getMetricPath(1, selectedId),
    getMetricPath(2, selectedId),
    getMetricPath(3, selectedId)
  ];
  
  const colors = metrics.map(m => m.color);

  return (
    <div className="metrics-container animate-fade-in">
      <div className="os-panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="os-section-title">DATA ANALÍTICA Y TENDENCIAS</h1>
          <p className="os-section-subtitle">ANÁLISIS ESTADÍSTICO POR SECTOR</p>
        </div>
        <select 
          value={selectedId} 
          onChange={(e) => setSelectedId(e.target.value === 'global' ? 'global' : Number(e.target.value))}
          style={{ padding: '0.6rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.85rem', fontWeight: 700, outline: 'none', cursor: 'pointer', background: 'white', color: '#0f172a', boxShadow: '0 2px 5px rgba(0,0,0,0.02)' }}
        >
          <option value="global">📍 Vista Global (Todos los Sectores)</option>
          {jassData.map(j => <option key={j.id} value={j.id}>⚗️ {j.name} ({j.health}% Salud)</option>)}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {metrics.map(m => (
          <div key={m.label} style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)', transition: 'all 0.3s' }}>
            <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: '800', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em' }}>{m.label}</div>
            <div style={{ fontSize: '2.2rem', fontWeight: '900', color: m.color, lineHeight: 1 }}>{m.val}<span style={{ fontSize: '0.9rem', color: '#94a3b8', fontWeight: '700', marginLeft: '6px' }}>{m.unit}</span></div>
            <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '0.75rem', background: `${m.color}15`, color: m.color, padding: '2px 8px', borderRadius: '6px', fontWeight: '800', border: `1px solid ${m.color}30` }}>
                {m.trend}
              </span>
              <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600 }}>vs mes anterior</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)', marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0f172a', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '0.05em' }}>
          Evolución 24H: <span style={{ color: '#3b82f6' }}>{selectedJass !== 'global' ? selectedJass.name : 'Promedio Histórico Global'}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {activePathsProps.map((p, i) => {
            const linePath = p.replace(' L200,45 L0,45Z', '');
            
            // Extraer dinámicamente el último valor Y para colocar el punto exacto
            const match = linePath.match(/,(\d+)(?:\s+)?$/);
            const lastY = match ? match[1] : 25;
            
            // Calcular proyecciones reales de los ejes para que el gráfico tenga sentido matemático
            const numVal = parseFloat(metrics[i].val);
            const maxVal = (numVal * 1.15).toFixed(2);
            const minVal = (numVal * 0.85).toFixed(2);

            return (
              <div key={i} style={{ display: 'flex', flexWrap: 'wrap', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                
                {/* Panel Izquierdo (Módulo de Control Láser/Laboratorio) */}
                <div style={{ width: '320px', padding: '1.5rem', borderRight: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: colors[i], boxShadow: `0 0 8px ${colors[i]}` }}></div>
                      <span style={{ fontSize: '0.8rem', color: '#0f172a', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{metrics[i].label}</span>
                    </div>
                    <span style={{ fontSize: '0.65rem', padding: '3px 8px', background: '#e2e8f0', color: '#64748b', borderRadius: '4px', fontWeight: 800, fontFamily: "'Courier New', monospace" }}>
                      SENSOR-{1030 + i}X
                    </span>
                  </div>
                  
                  {/* Digital Lab Display (Pantalla LCD Falsa) */}
                  <div style={{ background: 'white', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0', position: 'relative', overflow: 'hidden' }}>
                    <span style={{ fontSize: '0.6rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.1em', display: 'block', marginBottom: '0.5rem' }}>VALOR EN TIEMPO REAL</span>
                    
                    <div style={{ fontSize: '2.8rem', fontWeight: 600, color: colors[i], lineHeight: '1', fontFamily: "'Courier New', Courier, monospace", display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                      {metrics[i].val}
                      <span style={{ fontSize: '1rem', color: '#94a3b8', fontWeight: 700, fontFamily: 'sans-serif' }}>{metrics[i].unit}</span>
                    </div>
                  </div>
                  
                  <div style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                     <div>
                       <span style={{ display: 'block', fontSize: '0.6rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 800 }}>MÍNIMO (24H)</span>
                       <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Courier New', monospace" }}>{minVal}</span>
                     </div>
                     <div>
                       <span style={{ display: 'block', fontSize: '0.6rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 800 }}>MÁXIMO (24H)</span>
                       <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0f172a', fontFamily: "'Courier New', monospace" }}>{maxVal}</span>
                     </div>
                     <div>
                       <span style={{ display: 'block', fontSize: '0.6rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 800 }}>CALIBRACIÓN</span>
                       <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#10b981' }}>ESTABLE</span>
                     </div>
                     <div>
                       <span style={{ display: 'block', fontSize: '0.6rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 800 }}>DIFERENCIAL</span>
                       <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8' }}>±0.03%</span>
                     </div>
                  </div>
                </div>
                
                {/* Área Derecha */}
                <div style={{ flex: '1 1 300px', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: 'white', borderLeft: '1px solid #e2e8f0' }}>
                  
                  {/* Container Principal Gráfica + Eje Y */}
                  <div style={{ display: 'flex', alignItems: 'stretch', height: '110px' }}>
                    
                    {/* Eje Y Numérico Dedicado */}
                    <div style={{ width: '50px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingBottom: '2px', paddingRight: '12px', borderRight: '1px solid #e2e8f0' }}>
                       <span style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: 600, fontFamily: "'Courier New', monospace", textAlign: 'right' }}>{maxVal}</span>
                       <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                         <span style={{ fontSize: '0.5rem', color: colors[i], opacity: 0.8, textTransform: 'uppercase', fontWeight: 800 }}>LIVE</span>
                         <span style={{ fontSize: '0.7rem', color: colors[i], fontWeight: 800, fontFamily: "'Courier New', monospace", padding: '2px 4px', background: `${colors[i]}15`, border: `1px solid ${colors[i]}30`, borderRadius: '4px', textAlign: 'center' }}>{numVal.toFixed(2)}</span>
                       </div>
                       <span style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: 600, fontFamily: "'Courier New', monospace", textAlign: 'right' }}>{minVal}</span>
                    </div>

                    {/* SVG Osciloscopio con Grid Mejorado */}
                    <svg width="100%" height="100%" viewBox="0 0 200 50" preserveAspectRatio="none" style={{ flex: 1, display: 'block', overflow: 'visible', paddingLeft: '8px' }}>
                      <defs>
                        <linearGradient id={`ga${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={colors[i]} stopOpacity="0.4" /><stop offset="100%" stopColor={colors[i]} stopOpacity="0" /></linearGradient>
                      </defs>
                      
                      {/* Rejilla técnica HORIZONTAL */}
                      <line x1="0" y1="5" x2="200" y2="5" stroke="#f1f5f9" strokeDasharray="1 3" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                      <line x1="0" y1="25" x2="200" y2="25" stroke="#f1f5f9" strokeDasharray="1 3" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                      <line x1="0" y1="45" x2="200" y2="45" stroke="#f1f5f9" strokeDasharray="1 3" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                      
                      {/* Rejilla técnica VERTICAL */}
                      <line x1="0" y1="0" x2="0" y2="50" stroke="#f8fafc" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                      <line x1="50" y1="0" x2="50" y2="50" stroke="#f8fafc" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                      <line x1="100" y1="0" x2="100" y2="50" stroke="#f8fafc" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                      <line x1="150" y1="0" x2="150" y2="50" stroke="#f8fafc" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                      <line x1="200" y1="0" x2="200" y2="50" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
                      
                      {/* Área sombreada */}
                      <path d={p} fill={`url(#ga${i})`} stroke="none" />
                      
                      {/* Línea principal vectorizada */}
                      <path d={linePath} fill="none" stroke={colors[i]} strokeWidth="2" strokeLinejoin="miter" strokeLinecap="square" vectorEffect="non-scaling-stroke" />
                      
                      {/* Punto trazador en tiempo real */}
                      <rect x="198" y={lastY - 3} width="4" height="6" fill="white" stroke={colors[i]} strokeWidth="1" vectorEffect="non-scaling-stroke" />
                      <circle cx="200" cy={lastY} r="6" fill={colors[i]} opacity="0.4" vectorEffect="non-scaling-stroke">
                        <animate attributeName="opacity" values="0.8;0;0.8" dur="1s" repeatCount="indefinite" />
                      </circle>
                    </svg>
                  </div>
                  
                  {/* Eje X Numérico (Línea de Tiempo Inferior) */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginLeft: '50px', paddingLeft: '8px', marginTop: '6px', borderTop: '1px solid #e2e8f0', paddingTop: '6px' }}>
                    <span style={{ fontSize: '0.55rem', color: '#94a3b8', fontWeight: 800, fontFamily: "'Courier New', monospace", width: '30px' }}>-24H</span>
                    <span style={{ fontSize: '0.55rem', color: '#94a3b8', fontWeight: 800, fontFamily: "'Courier New', monospace" }}>-18H</span>
                    <span style={{ fontSize: '0.55rem', color: '#94a3b8', fontWeight: 800, fontFamily: "'Courier New', monospace" }}>-12H</span>
                    <span style={{ fontSize: '0.55rem', color: '#94a3b8', fontWeight: 800, fontFamily: "'Courier New', monospace" }}>-06H</span>
                    <span style={{ fontSize: '0.55rem', color: colors[i], fontWeight: 800, fontFamily: "'Courier New', monospace" }}>AHORA</span>
                  </div>
                  
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
        <div style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0f172a', textTransform: 'uppercase', marginBottom: '1.25rem', letterSpacing: '0.05em' }}>Desempeño Comparativo de Sectores</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {jassData.map(j => (
            <div key={j.id} onClick={() => setSelectedId(j.id)} style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', padding: '0.75rem 1rem', borderRadius: '12px', background: selectedId === j.id ? '#eff6ff' : 'transparent', border: `1px solid ${selectedId === j.id ? '#bfdbfe' : 'transparent'}`, transition: 'all 0.2s' }} onMouseOver={e => { if (selectedId !== j.id) e.currentTarget.style.background = '#f8fafc' }} onMouseOut={e => { if (selectedId !== j.id) e.currentTarget.style.background = 'transparent' }}>
              <div style={{ width: '140px', fontSize: '0.8rem', color: selectedId === j.id ? '#1d4ed8' : '#0f172a', fontWeight: '800', flexShrink: 0 }}>{j.name}</div>
              <div style={{ flex: 1, height: '10px', borderRadius: '5px', background: '#f1f5f9', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${j.health}%`, background: `linear-gradient(90deg, ${j.health > 60 ? '#3b82f6' : '#ef4444'}, ${j.health > 80 ? '#10b981' : j.health > 50 ? '#f59e0b' : '#ef4444'})`, borderRadius: '5px' }} />
              </div>
              <div style={{ width: '45px', fontSize: '0.85rem', fontWeight: '900', color: j.health > 80 ? '#10b981' : j.health > 50 ? '#f59e0b' : '#ef4444', textAlign: 'right' }}>{j.health}%</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* --- CONFIGURACIÓN VIEW --- */
const ConfiguracionView = () => {
  const [notif, setNotif] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [darkMap, setDarkMap] = useState(false);

  const Toggle = ({ val, onChange }) => (
    <div onClick={() => onChange(!val)} style={{ width: '44px', height: '24px', borderRadius: '100px', background: val ? '#3b82f6' : '#e2e8f0', cursor: 'pointer', transition: 'all 0.3s', position: 'relative', flexShrink: 0 }}>
      <div style={{ position: 'absolute', top: '3px', left: val ? '22px' : '3px', width: '18px', height: '18px', borderRadius: '50%', background: 'white', transition: 'all 0.3s', boxShadow: '0 1px 4px rgba(0,0,0,0.15)' }} />
    </div>
  );

  const Section = ({ title, children }) => (
    <div style={{ background: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)', marginBottom: '1rem' }}>
      <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.05em' }}>{title}</div>
      {children}
    </div>
  );

  const Row = ({ label, desc, control }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f8fafc' }}>
      <div>
        <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0f172a' }}>{label}</div>
        {desc && <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{desc}</div>}
      </div>
      {control}
    </div>
  );

  return (
    <div className="metrics-container animate-fade-in">
      <div className="os-panel-header">
        <h1 className="os-section-title">CONFIGURACIÓN</h1>
        <p className="os-section-subtitle">PARÁMETROS DEL SISTEMA TROVIX OS</p>
      </div>

      <Section title="Usuario del Sistema">
        <Row label="Alex Krx" desc="ID: TRX-001 · Administrador JASS" control={<span style={{ fontSize: '0.7rem', padding: '4px 12px', borderRadius: '8px', background: '#eff6ff', color: '#3b82f6', fontWeight: '800' }}>ADMIN</span>} />
        <Row label="Contraseña" desc="Última modificación hace 30 días" control={<button style={{ fontSize: '0.75rem', padding: '6px 14px', borderRadius: '10px', border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer', fontWeight: '700', color: '#0f172a' }}>Cambiar</button>} />
      </Section>

      <Section title="Notificaciones">
        <Row label="Alertas del sistema" desc="Recibir notificaciones de incidencias críticas" control={<Toggle val={notif} onChange={setNotif} />} />
        <Row label="Auto-refresco de datos" desc="Actualizar métricas automáticamente cada 30s" control={<Toggle val={autoRefresh} onChange={setAutoRefresh} />} />
        <Row label="Mapa modo oscuro" desc="Habilitar filtros cinematográficos en la cartografía" control={<Toggle val={darkMap} onChange={setDarkMap} />} />
      </Section>

      <Section title="Red de Sensores">
        <Row label="Protocolo activo" desc="LoRaWAN v1.1 — 915 MHz" control={<span style={{ fontSize: '0.7rem', padding: '4px 12px', borderRadius: '8px', background: '#dcfce7', color: '#10b981', fontWeight: '800' }}>ACTIVO</span>} />
        <Row label="Intervalo de ping" desc="Cada 60 segundos" control={<span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0f172a' }}>60s</span>} />
        <Row label="Zona Cobertura" desc="La Tinguiña, Ica — Perú" control={null} />
      </Section>

      <Section title="Sistema">
        <Row label="Versión TROVIX OS" desc="Firmware v2.0.4-stable" control={<span style={{ fontSize: '0.7rem', padding: '4px 12px', borderRadius: '8px', background: '#f1f5f9', color: '#64748b', fontWeight: '700' }}>v2.0.4</span>} />
        <Row label="Última sincronización" desc="Hoy, 00:14:55 UTC" control={null} />
        <Row label="Exportar datos" desc="Descargar CSV con historial de lecturas" control={<button style={{ fontSize: '0.75rem', padding: '6px 14px', borderRadius: '10px', border: '1px solid #bfdbfe', background: 'white', cursor: 'pointer', fontWeight: '700', color: '#3b82f6' }}>Exportar</button>} />
      </Section>
    </div>
  );
};

/* --- MAIN EXPORT --- */

// Real Mock Data Coords
const jassData = [
  { id: 1, name: 'Molinos - Sector 1', clients: 420, installed: '12 Oct 2023', status: 'online', color: 'orange', lat: -13.9213, lng: -75.6703, health: 98 },
  { id: 2, name: 'Centro Poblado', clients: 1250, installed: '05 Jan 2024', status: 'online', color: 'blue', lat: -13.9270, lng: -75.6750, health: 94 },
  { id: 3, name: 'Norte Alto', clients: 840, installed: '20 Feb 2024', status: 'maintenance', color: 'gray', lat: -14.0456, lng: -75.7269, health: 45 },
  { id: 4, name: 'Los Aquijes', clients: 630, installed: '15 Mar 2024', status: 'error', color: 'red', lat: -14.1031, lng: -75.7194, health: 20 },
  { id: 5, name: 'Santa Rosa', clients: 1100, installed: '10 Apr 2024', status: 'online', color: 'blue', lat: -14.0750, lng: -75.7400, health: 99 },
  { id: 6, name: 'El Rosario', clients: 950, installed: '25 May 2024', status: 'online', color: 'blue', lat: -14.0600, lng: -75.7350, health: 91 },
  { id: 7, name: 'Las Dunas', clients: 500, installed: '01 Jun 2024', status: 'online', color: 'orange', lat: -14.0530, lng: -75.7500, health: 88 }
];

export default function Dashboard({ user, onLogout, isPublic = false, onExitPublic }) {
  const [activeTab, setActiveTab] = useState('panel');
  const [selectedJass, setSelectedJass] = useState(null);
  const [hoveredJass, setHoveredJass] = useState(null);
  
  // Interactive Node Adding
  const [jassList, setJassList] = useState(jassData);
  const [isAddingNode, setIsAddingNode] = useState(false);
  const [newNodeCoords, setNewNodeCoords] = useState(null);
  const [newNodeName, setNewNodeName] = useState('');

  return (
    <div className={`db-layout os-theme ${isPublic ? 'is-public' : ''}`}>
      {!isPublic && <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={onLogout} />}
      <main className="db-main" style={{ marginLeft: isPublic ? 0 : 'var(--sidebar-width)' }}>
        <Topbar activeTab={activeTab} isPublic={isPublic} onExitPublic={onExitPublic} />
        <div className="db-content" style={(activeTab === 'map' || isPublic) ? { padding: 0, display: 'flex', flexDirection: 'column' } : {}}>
          {isPublic ? (
            <PublicLiveView jassData={jassList} />
          ) : (
            <>
              {activeTab === 'panel' && <MetricsView isPublic={isPublic} jassData={jassList} />}
              {activeTab === 'map' && (
                <TacticalMap 
                  jassData={jassList} 
                  selectedJass={selectedJass} 
                  setSelectedJass={setSelectedJass}
                  hoveredJass={hoveredJass}
                  setHoveredJass={setHoveredJass}
                  setActiveTab={setActiveTab}
                  isAddingNode={isAddingNode}
                  setIsAddingNode={setIsAddingNode}
                  newNodeCoords={newNodeCoords}
                  setNewNodeCoords={setNewNodeCoords}
                  newNodeName={newNodeName}
                  setNewNodeName={setNewNodeName}
                  onAddNode={(node) => setJassList([...jassList, node])}
                  onDeleteNode={(id) => setJassList(jassList.filter(j => j.id !== id))}
                />
              )}
              {activeTab === 'nodos' && <NodosHidricosView jassData={jassList} />}
              {activeTab === 'log' && <LogIncidenciasView />}
              {activeTab === 'analytics' && <DataAnaliticaView jassData={jassList} />}
              {activeTab === 'config' && <ConfiguracionView />}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
