import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Map as MapIcon, Droplet, ListFilter, 
  BarChart2, Settings, LogOut, Bell, Search, 
  Droplets, ChevronRight, Menu, X 
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Tooltip, Polyline, ZoomControl } from 'react-leaflet';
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

const MetricsView = ({ isPublic }) => {
  const online = jassDataStatic.filter(j => j.status === 'online').length;
  const alerts = jassDataStatic.filter(j => j.status !== 'online').length;
  const totalClients = 4650;
  const avgHealth = Math.round(jassDataStatic.reduce((a, b) => a + b.health, 0) / jassDataStatic.length);
  const statusColor = { online: '#10b981', maintenance: '#f59e0b', error: '#ef4444' };
  const actColor = { error: '#ef4444', warn: '#f59e0b', ok: '#10b981', info: '#3b82f6' };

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
          { label: 'Nodos en Línea', val: online, total: `/ ${jassDataStatic.length}`, color: '#10b981', bg: '#f0fdf4' },
          { label: 'Alertas Activas', val: alerts, total: 'incidencias', color: '#ef4444', bg: '#fef2f2' },
          { label: 'Total Clientes', val: totalClients.toLocaleString(), total: 'usuarios activos', color: '#3b82f6', bg: '#eff6ff' },
          { label: 'Salud Promedio', val: `${avgHealth}%`, total: 'de la red', color: '#8b5cf6', bg: '#f5f3ff' },
        ].map(k => (
          <div key={k.label} style={{ background: 'white', borderRadius: '18px', padding: '1.4rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: '0.68rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px' }}>{k.label}</div>
            <div style={{ fontSize: '2.2rem', fontWeight: '900', color: k.color, lineHeight: 1 }}>{k.val}</div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '6px' }}>{k.total}</div>
            <div style={{ marginTop: '10px', height: '4px', borderRadius: '4px', background: k.bg }}>
              <div style={{ height: '100%', width: '70%', borderRadius: '4px', background: `${k.color}40` }} />
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        {/* NODE STATUS GRID */}
        <div style={{ background: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: '800', color: '#0f172a', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.05em' }}>Estado de Nodos</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {jassDataStatic.map(j => (
              <div key={j.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: statusColor[j.status], flexShrink: 0 }} />
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#0f172a', flex: 1 }}>{j.name}</span>
                <div style={{ width: '100px', height: '6px', borderRadius: '4px', background: '#f1f5f9', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${j.health}%`, background: j.health > 60 ? 'linear-gradient(90deg,#3b82f6,#10b981)' : 'linear-gradient(90deg,#ef4444,#f59e0b)', borderRadius: '4px', transition: 'width 0.5s' }} />
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: '800', color: statusColor[j.status], minWidth: '34px', textAlign: 'right' }}>{j.health}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* ACTIVITY TIMELINE */}
        <div style={{ background: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: '800', color: '#0f172a', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.05em' }}>Actividad Reciente</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {recentActivity.map((a, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: actColor[a.type], flexShrink: 0 }} />
                  {i < recentActivity.length - 1 && <div style={{ width: '1px', height: '20px', background: '#f1f5f9' }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#0f172a' }}>{a.label}</span>
                    <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>{a.time}</span>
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
          <div style={{ fontSize: '0.72rem', fontWeight: '800', color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Transmisión de Red — Últimas 12 Horas</div>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.68rem', color: '#94a3b8' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '10px', height: '3px', background: '#3b82f6', display: 'inline-block', borderRadius: '2px' }} />Paquetes</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '10px', height: '3px', background: '#10b981', display: 'inline-block', borderRadius: '2px' }} />Latencia</span>
          </div>
        </div>
        <svg viewBox="0 0 1000 120" style={{ width: '100%', height: '80px' }}>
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
const TacticalMap = ({ jassData, selectedJass, setSelectedJass, hoveredJass, setHoveredJass, setActiveTab }) => {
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
    <div className="os-map-view os-map-os animate-fade-in">
      <header className="map-os-header">
        <div className="map-header-pill">
          <MapIcon size={20} className="map-icon-pulse" />
          <h1>CARTOGRAFÍA BASE TROVIX</h1>
        </div>
        <div className="map-os-controls map-header-pill">
          <span className="os-clock">{new Date().toLocaleTimeString('en-US', { hour12: false })} UTC</span>
          <button className="btn-return-ghost" onClick={() => setActiveTab('panel')}>RETORNAR</button>
        </div>
      </header>

      <div className="map-os-container">
        {/* Visual Layers */}
        {/* Floating Components */}
        {selectedJass && <IoTDetailPanel jass={selectedJass} onClose={() => setSelectedJass(null)} />}
        <TacticalSidebar jassData={jassData} selectedJass={selectedJass} onSelect={setSelectedJass} onHover={setHoveredJass} />

        {/* Real Map Engine */}
        <div className="map-mockup-bg" style={{ padding: 0, background: '#0a0a0a' }}>
          <MapContainer center={centralHubCoords} zoom={13} style={{ width: '100%', height: '100%' }} zoomControl={false} attributionControl={false}>
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              maxZoom={19}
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
        
        <div className="map-os-attribution">Leaflet | Esri World Imagery | © CARTO | SYSTEM V2.0_TACTICAL</div>
      </div>
    </div>
  );
};

/* --- SMALLER TACTICAL COMPONENTS --- */

const TacticalSidebar = ({ jassData, selectedJass, onSelect, onHover }) => (
  <div className="map-overlay-card">
    <div className="overlay-header-dark">
      <Menu size={16} />
      <span className="title">ZONA TÁCTICA: LA TINGUIÑA</span>
    </div>
    <div className="overlay-body">
      <div className="stats-row">
        <div className="stat"><span className="label">NODOS</span><span className="val">{jassData.length}</span></div>
        <div className="stat"><span className="label">DENSIDAD</span><span className="badge-low">BAJA</span></div>
      </div>
      <div className="jass-list">
        {jassData.map(jass => (
          <div 
            key={jass.id} 
            className={`jass-item ${selectedJass?.id === jass.id ? 'active' : ''}`}
            onClick={() => onSelect(jass)}
            onMouseEnter={() => onHover(jass)}
            onMouseLeave={() => onHover(null)}
          >
            <div className={`hexagon-dot ${jass.color}`}></div>
            <span className="name">{jass.name}</span>
            <ChevronRight size={14} className="ml-auto opacity-20" />
          </div>
        ))}
      </div>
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

const IoTDetailPanel = ({ jass, onClose }) => (
  <div className="map-detail-panel animate-slide-in" style={{ width: '320px' }}>
    {/* TOP SECTION: Identity + Status */}
    <div style={{ padding: '1.25rem 1.25rem 0' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
        <div>
          <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>{jass.name}</h3>
          <div style={{ color: '#94a3b8', fontSize: '0.73rem', marginTop: '3px' }}>TRX-00{jass.id} · LoRaWAN v1.1</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className={`status-pill ${jass.status}`}>{jass.status.toUpperCase()}</div>
          <button className="close-btn" onClick={onClose} style={{ marginLeft: 0 }}>×</button>
        </div>
      </div>
    </div>

    {/* DIVIDER */}
    <div style={{ height: '1px', background: 'linear-gradient(90deg, #3b82f6, #10b981)', margin: '0 1.25rem', opacity: 0.3 }} />

    {/* PART 1: Water Metrics Grid (2×2) */}
    <div style={{ padding: '1rem 1.25rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
      {[
        { label: 'CLORO', val: '0.63', unit: 'mg/L', status: 'Normal', color: '#10b981' },
        { label: 'pH AGUA', val: '7.86', unit: 'pH', status: 'Normal', color: '#10b981' },
        { label: 'TURBIDEZ', val: '2.95', unit: 'NTU', status: 'Normal', color: '#10b981' },
        { label: 'TEMPERATURA', val: '24.4', unit: '°C', status: 'Estable', color: '#3b82f6' },
      ].map(m => (
        <div key={m.label} style={{
          background: 'rgba(248, 250, 252, 0.8)',
          borderRadius: '12px',
          padding: '0.75rem',
          border: '1px solid rgba(0,0,0,0.05)'
        }}>
          <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '4px' }}>{m.label}</div>
          <div style={{ fontSize: '1.25rem', fontWeight: '900', color: '#0f172a', lineHeight: 1 }}>
            {m.val} <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>{m.unit}</span>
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
    <div style={{ height: '1px', background: '#f1f5f9', margin: '0 1.25rem' }} />

    {/* PART 2: System Monitor */}
    <div style={{ padding: '1rem 1.25rem' }}>
      <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '0.6rem' }}>SALUD DEL SISTEMA</div>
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
            style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: `1px solid ${selected?.id === jass.id ? '#3b82f6' : '#f1f5f9'}`, boxShadow: '0 4px 15px rgba(0,0,0,0.04)', cursor: 'pointer', transition: 'all 0.2s' }}>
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
              <div><div style={{ fontSize: '0.62rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700' }}>Clientes</div><div style={{ fontWeight: '800', color: '#0f172a' }}>{jass.clients}</div></div>
              <div><div style={{ fontSize: '0.62rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700' }}>Salud</div><div style={{ fontWeight: '800', color: jass.health > 60 ? '#10b981' : '#ef4444' }}>{jass.health}%</div></div>
              <div><div style={{ fontSize: '0.62rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700' }}>ID</div><div style={{ fontWeight: '800', color: '#0f172a' }}>TRX-00{jass.id}</div></div>
              <div><div style={{ fontSize: '0.62rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700' }}>Protocolo</div><div style={{ fontWeight: '800', color: '#0f172a' }}>LoRaWAN</div></div>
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
          <button key={f} onClick={() => setFilter(f)} style={{ padding: '6px 16px', borderRadius: '100px', border: '1px solid', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer', textTransform: 'uppercase', background: filter === f ? '#0f172a' : 'white', color: filter === f ? 'white' : '#64748b', borderColor: filter === f ? '#0f172a' : '#e2e8f0', transition: 'all 0.2s' }}>
            {f}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: '#94a3b8', alignSelf: 'center' }}>{filtradas.length} incidencias</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {filtradas.map(inc => (
          <div key={inc.id} style={{ background: 'white', borderRadius: '14px', padding: '1rem 1.25rem', border: '1px solid #f1f5f9', boxShadow: '0 2px 10px rgba(0,0,0,0.03)', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: `4px solid ${prioColor[inc.prioridad]}` }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: '800', color: prioColor[inc.prioridad], textTransform: 'uppercase' }}>{inc.tipo}</span>
                <span style={{ fontSize: '0.65rem', color: '#94a3b8' }}>· {inc.jass}</span>
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: '600', color: '#0f172a', marginBottom: '4px' }}>{inc.desc}</div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{inc.tiempo}</div>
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
  const metrics = [
    { label: 'Cloro Promedio', val: '0.63', unit: 'mg/L', trend: '+2.1%', color: '#10b981' },
    { label: 'pH Promedio', val: '7.86', unit: 'pH', trend: '-0.3%', color: '#3b82f6' },
    { label: 'Turbidez Media', val: '2.95', unit: 'NTU', trend: '+5.4%', color: '#f59e0b' },
    { label: 'Temperatura', val: '24.4', unit: '°C', trend: '+1.2%', color: '#8b5cf6' },
  ];

  const paths = [
    "M0,35 Q20,5 40,25 T80,15 T120,30 T160,10 T200,30",
    "M0,20 Q30,30 60,10 T110,25 T160,18 T200,22",
    "M0,38 Q25,20 50,30 T90,15 T140,28 T200,18",
    "M0,15 Q20,28 40,20 T80,30 T130,12 T170,25 T200,18",
  ];
  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];

  return (
    <div className="metrics-container animate-fade-in">
      <div className="os-panel-header">
        <h1 className="os-section-title">DATA ANALÍTICA</h1>
        <p className="os-section-subtitle">ANÁLISIS ESTADÍSTICO Y TENDENCIAS TEMPORALES</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        {metrics.map(m => (
          <div key={m.label} style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '6px' }}>{m.label}</div>
            <div style={{ fontSize: '2rem', fontWeight: '900', color: '#0f172a', lineHeight: 1 }}>{m.val}<span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: '600', marginLeft: '4px' }}>{m.unit}</span></div>
            <span style={{ fontSize: '0.7rem', color: m.trend.startsWith('+') ? '#10b981' : '#ef4444', fontWeight: '800' }}>{m.trend} este mes</span>
          </div>
        ))}
      </div>

      <div style={{ background: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)', marginBottom: '1rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#0f172a', textTransform: 'uppercase', marginBottom: '1rem' }}>Tendencias Comparativas (24h)</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {paths.map((p, i) => (
            <div key={i}>
              <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '700', marginBottom: '4px', textTransform: 'uppercase' }}>{metrics[i].label}</div>
              <svg viewBox="0 0 200 45" style={{ width: '100%', height: '45px' }}>
                <defs><linearGradient id={`g${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={colors[i]} stopOpacity="0.15" /><stop offset="100%" stopColor={colors[i]} stopOpacity="0" /></linearGradient></defs>
                <path d={p} fill={`url(#g${i})`} stroke="none" />
                <path d={p} fill="none" stroke={colors[i]} strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '20px', padding: '1.5rem', border: '1px solid #f1f5f9', boxShadow: '0 4px 15px rgba(0,0,0,0.04)' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#0f172a', textTransform: 'uppercase', marginBottom: '1rem' }}>Salud de la Red por Nodo</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {jassData.map(j => (
            <div key={j.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '130px', fontSize: '0.78rem', color: '#0f172a', fontWeight: '700', flexShrink: 0 }}>{j.name}</div>
              <div style={{ flex: 1, height: '8px', borderRadius: '4px', background: '#f1f5f9', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${j.health}%`, background: `linear-gradient(90deg, ${j.health > 60 ? '#3b82f6' : '#ef4444'}, ${j.health > 60 ? '#10b981' : '#f59e0b'})`, borderRadius: '4px' }} />
              </div>
              <div style={{ width: '36px', fontSize: '0.78rem', fontWeight: '900', color: j.health > 60 ? '#10b981' : '#ef4444', textAlign: 'right' }}>{j.health}%</div>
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
      <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.05em' }}>{title}</div>
      {children}
    </div>
  );

  const Row = ({ label, desc, control }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f8fafc' }}>
      <div>
        <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0f172a' }}>{label}</div>
        {desc && <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>{desc}</div>}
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
        <Row label="Protocolo activo" desc="LoRaWAN v1.1 — 915 MHz" control={<span style={{ fontSize: '0.7rem', padding: '4px 12px', borderRadius: '8px', background: '#f0fdf4', color: '#10b981', fontWeight: '800' }}>ACTIVO</span>} />
        <Row label="Intervalo de ping" desc="Cada 60 segundos" control={<span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0f172a' }}>60s</span>} />
        <Row label="Zona Cobertura" desc="La Tinguiña, Ica — Perú" control={null} />
      </Section>

      <Section title="Sistema">
        <Row label="Versión TROVIX OS" desc="Firmware v2.0.4-stable" control={<span style={{ fontSize: '0.7rem', padding: '4px 12px', borderRadius: '8px', background: '#f8fafc', color: '#64748b', fontWeight: '700' }}>v2.0.4</span>} />
        <Row label="Última sincronización" desc="Hoy, 00:14:55 UTC" control={null} />
        <Row label="Exportar datos" desc="Descargar CSV con historial de lecturas" control={<button style={{ fontSize: '0.75rem', padding: '6px 14px', borderRadius: '10px', border: '1px solid #3b82f6', background: 'white', cursor: 'pointer', fontWeight: '700', color: '#3b82f6' }}>Exportar</button>} />
      </Section>
    </div>
  );
};

/* --- MAIN EXPORT --- */

export default function Dashboard({ user, onLogout, isPublic = false, onExitPublic }) {
  const [activeTab, setActiveTab] = useState('panel');
  const [selectedJass, setSelectedJass] = useState(null);
  const [hoveredJass, setHoveredJass] = useState(null);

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

  return (
    <div className={`db-layout os-theme ${isPublic ? 'is-public' : ''}`}>
      {!isPublic && <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={onLogout} />}
      <main className="db-main" style={{ marginLeft: isPublic ? 0 : 'var(--sidebar-width)' }}>
        <Topbar activeTab={activeTab} isPublic={isPublic} onExitPublic={onExitPublic} />
        <div className="db-content">
          {activeTab === 'panel' && <MetricsView isPublic={isPublic} />}
          {activeTab === 'map' && !isPublic && (
            <TacticalMap 
              jassData={jassData} 
              selectedJass={selectedJass} 
              setSelectedJass={setSelectedJass}
              hoveredJass={hoveredJass}
              setHoveredJass={setHoveredJass}
              setActiveTab={setActiveTab}
            />
          )}
          {activeTab === 'nodos' && !isPublic && <NodosHidricosView jassData={jassData} />}
          {activeTab === 'log' && !isPublic && <LogIncidenciasView />}
          {activeTab === 'analytics' && !isPublic && <DataAnaliticaView jassData={jassData} />}
          {activeTab === 'config' && !isPublic && <ConfiguracionView />}
        </div>
      </main>
    </div>
  );
}
