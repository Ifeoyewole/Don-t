import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { RealtimeHealthState } from '../hooks/useRealtimeHealth'

export type NavKey =
  | 'dashboard'
  | 'projects'
  | 'inspections'
  | 'calibration'
  | 'models'
  | 'reports'
  | 'settings'

function WorkspaceDialog({ children, onDismiss }: { children: ReactNode; onDismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const opener = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true })
      }
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className="modal-dialog"
      aria-labelledby="workspace-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onDismiss()
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return
        const rect = event.currentTarget.getBoundingClientRect()
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) onDismiss()
      }}
    >
      {children}
    </dialog>
  )
}

interface InspectorProfile {
  name: string
  role: string
}

const DEFAULT_PROFILE: InspectorProfile = {
  name: 'Guest',
  role: 'Field Inspector',
}

const PROFILE_STORAGE_KEY = 'jointinspect:inspector-session'

type Props = {
  children: ReactNode
  online: boolean
  health?: RealtimeHealthState
  onRefreshHealth?: () => void
  navKey: NavKey
  onNavigateHome: () => void
  onNavigateProjects: () => void
  onNavigateInspections?: () => void
  onNavigateReports?: () => void
  globalSearchQuery?: string
  onGlobalSearchChange?: (query: string) => void
}

const CloudIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" width="16" height="16" aria-hidden="true">
    <path
      d="M8 18H17.2C19.85 18 22 15.93 22 13.38C22 11.01 20.12 9.06 17.72 8.78C17.1 5.75 14.39 3.5 11.14 3.5C7.41 3.5 4.39 6.49 4.39 10.18C4.39 10.35 4.4 10.53 4.41 10.7C2.42 11.24 1 13.03 1 15.12C1 17.66 3.15 19.73 5.8 19.73H8"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const DashboardIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18" aria-hidden="true">
    <rect x="3" y="3" width="7" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    <rect x="14" y="3" width="7" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    <rect x="14" y="12" width="7" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    <rect x="3" y="16" width="7" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
  </svg>
)

const ProjectsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18" aria-hidden="true">
    <path
      d="M3 7.5A2.5 2.5 0 015.5 5h3.6c.7 0 1.35.3 1.8.85l1.2 1.5c.45.55 1.1.85 1.8.85H18.5A2.5 2.5 0 0121 10.7v7.8a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 18.5v-11z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
)

const InspectionsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18" aria-hidden="true">
    <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const CalibrationIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18" aria-hidden="true">
    <path
      d="M4 20l4.5-4.5m0 0l2 2m-2-2l7-7a2.12 2.12 0 013 3l-7 7m-2-2l2 2M15 5l4 4"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ModelsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18" aria-hidden="true">
    <rect x="5" y="5" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <path d="M9 9h6v6H9z" stroke="currentColor" strokeWidth="1.8" />
    <path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const ReportsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18" aria-hidden="true">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" width="18" height="18" aria-hidden="true">
    <path
      d="M12 15a3 3 0 100-6 3 3 0 000 6z"
      stroke="currentColor"
      strokeWidth="1.8"
    />
    <path
      d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"
      stroke="currentColor"
      strokeWidth="1.8"
    />
  </svg>
)

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" width="16" height="16" aria-hidden="true">
    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
    <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

export const AppShell = ({
  children,
  online,
  health,
  onRefreshHealth,
  navKey,
  onNavigateHome,
  onNavigateProjects,
  onNavigateInspections,
  onNavigateReports,
  globalSearchQuery = '',
  onGlobalSearchChange,
}: Props) => {
  const [activeModal, setActiveModal] = useState<'calibration' | 'models' | 'settings' | null>(null)

  // Dynamic Inspector Profile Session
  const [profile, setProfile] = useState<InspectorProfile>(() => {
    try {
      const stored = window.localStorage.getItem(PROFILE_STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed?.name) return parsed
      }
    } catch {
      // Ignore localStorage parsing errors and fallback to default profile
    }
    return DEFAULT_PROFILE
  })
  const [profileModalOpen, setProfileModalOpen] = useState(false)
  const [editName, setEditName] = useState(profile.name)
  const [editRole, setEditRole] = useState(profile.role)

  const handleSaveProfile = () => {
    const next = {
      name: editName.trim() || 'Guest',
      role: editRole.trim() || 'Field Inspector',
    }
    setProfile(next)
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next))
    setProfileModalOpen(false)
  }

  const handleResetProfile = () => {
    setProfile(DEFAULT_PROFILE)
    setEditName(DEFAULT_PROFILE.name)
    setEditRole(DEFAULT_PROFILE.role)
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(DEFAULT_PROFILE))
    setProfileModalOpen(false)
  }

  // Real-time status derivations
  const isCloudOnline = health?.cloudConnected ?? false
  const isModelReady = health ? health.modelReady : false

  const cloudPillClass = isCloudOnline
    ? 'is-cloud-online'
    : health?.online
      ? 'is-cloud-local'
      : 'is-cloud-offline'

  const cloudLabel = isCloudOnline ? 'API online'
    : !(health?.online ?? online) ? 'Offline'
    : health?.isChecking ? 'Checking…' : 'API unavailable'

  const cloudTooltip = isCloudOnline
    ? `Authoritative cloud API reachable (${health?.latencyMs ?? 0}ms round-trip). Click to recheck.`
    : health?.online
      ? 'Cloud API is unavailable. Local preview may still run, but it is non-authoritative.'
      : 'Network offline. Local project data remains on this device.'

  const handleSidebarClick = (key: NavKey) => {
    if (key === 'dashboard') {
      onNavigateHome()
      return
    }
    if (key === 'projects') {
      onNavigateProjects()
      return
    }
    if (key === 'inspections') {
      if (onNavigateInspections) {
        onNavigateInspections()
      } else {
        onNavigateProjects()
      }
      return
    }
    if (key === 'reports') {
      if (onNavigateReports) {
        onNavigateReports()
      } else {
        onNavigateProjects()
      }
      return
    }
    if (key === 'calibration' || key === 'models' || key === 'settings') {
      setActiveModal(key)
    }
  }

  return (
    <div className="app-shell">
      {/* Upgraded Industrial Header */}
      <a href="#workspace" className="skip-projects">Skip navigation</a>
      <header className="topbar">
        <div className="topbar-left">
          <button className="brand" type="button" onClick={onNavigateHome}>
            <img className="brand-logo" src="/logo-jointinspect.svg" alt="JointInspect" />
            <span className="brand-tag">AI/CV</span>
          </button>
        </div>

        <div className="topbar-center">
          <div className="topbar-search-box">
            <span className="topbar-search-icon">
              <SearchIcon />
            </span>
            <input
              type="search"
              className="topbar-search-input"
              aria-label="Search projects" placeholder="Search projects by name, site or ID"
              value={globalSearchQuery}
              onChange={(e) => onGlobalSearchChange?.(e.target.value)}
            />
          </div>
        </div>

        <div className="topbar-actions">
          {/* Cloud Connection Badge (Click to ping) */}
          <button
            type="button"
            className={`status-pill ${cloudPillClass} status-pill-clickable`}
            onClick={() => onRefreshHealth?.()}
            title={cloudTooltip}
            aria-label={`${cloudLabel}. Check connection`}
          >
            <span className={`status-dot-pulse ${health?.isChecking ? 'is-checking' : ''}`} aria-hidden="true" />
            <span className="status-pill-text">{cloudLabel}</span>
          </button>

          {/* AI Model Status Badge (Click to view model specs) */}
          <button
            type="button"
            className="status-pill status-pill-clickable"
            onClick={() => setActiveModal('models')}
            title="Actual model availability is recorded with each inspection. Click for model and connection details."
          >
            <span className="status-dot-ready" aria-hidden="true">
              <SearchIcon />
            </span>
            <span className="status-pill-text">Models · see report</span>
          </button>

          {/* Dynamic Inspector Session Profile */}
          <button
            type="button"
            className="user-profile user-profile-btn"
            aria-haspopup="dialog"
            aria-label="Edit inspector profile"
            onClick={() => {
              setEditName(profile.name)
              setEditRole(profile.role)
              setProfileModalOpen(true)
            }}
            title="Active Inspector Session • Click to customize identity"
          >
            <div className="user-avatar" aria-hidden="true">
              {profile.name.charAt(0).toUpperCase() || 'G'}
            </div>
            <div className="user-details">
              <span className="user-name">{profile.name}</span>
              <span className="user-role">{profile.role}</span>
            </div>
          </button>
        </div>
      </header>

      {/* Offline Alert Strip */}
      <div className={`offline-banner ${isCloudOnline || (health?.online ?? online) ? 'is-hidden' : ''}`}>
        <CloudIcon />
        <span>Offline. Your saved projects are on this device. Recheck the connection before cloud processing.</span>
      </div>

      {/* Body: Slim Desktop Sidebar + Main Content */}
      <div className="app-layout">
        <aside className="desktop-sidebar" aria-label="Main Navigation">
          <div className="sidebar-top-section">
            <div className="sidebar-section-title">Operations</div>
            <nav className="sidebar-nav">
              <button
                className={navKey === 'dashboard' ? 'sidebar-item is-active' : 'sidebar-item'}
                type="button"
                onClick={() => handleSidebarClick('dashboard')}
              >
                <DashboardIcon />
                <span>Dashboard</span>
              </button>
              <button
                className={navKey === 'projects' ? 'sidebar-item is-active' : 'sidebar-item'}
                type="button"
                onClick={() => handleSidebarClick('projects')}
              >
                <ProjectsIcon />
                <span>Projects</span>
              </button>
              <button
                className={navKey === 'inspections' ? 'sidebar-item is-active' : 'sidebar-item'}
                type="button"
                onClick={() => handleSidebarClick('inspections')}
              >
                <InspectionsIcon />
                <span>Inspections</span>
              </button>
            </nav>

            <div className="sidebar-section-title">Engine & Specs</div>
            <nav className="sidebar-nav">
              <button
                className={navKey === 'calibration' ? 'sidebar-item is-active' : 'sidebar-item'}
                type="button"
                onClick={() => handleSidebarClick('calibration')}
              >
                <CalibrationIcon />
                <span>Calibration</span>
              </button>
              <button
                className={navKey === 'models' ? 'sidebar-item is-active' : 'sidebar-item'}
                type="button"
                onClick={() => handleSidebarClick('models')}
              >
                <ModelsIcon />
                <span>Models</span>
              </button>
              <button
                className={navKey === 'reports' ? 'sidebar-item is-active' : 'sidebar-item'}
                type="button"
                onClick={() => handleSidebarClick('reports')}
              >
                <ReportsIcon />
                <span>Reports</span>
              </button>
              <button
                className={navKey === 'settings' ? 'sidebar-item is-active' : 'sidebar-item'}
                type="button"
                onClick={() => handleSidebarClick('settings')}
              >
                <SettingsIcon />
                <span>Settings</span>
              </button>
            </nav>
          </div>

          <div className="sidebar-footer">
            <div className="sidebar-system-badge">
              <div className="badge-row">
                <span className={`live-dot ${isCloudOnline ? 'is-live' : ''}`} />
                <strong>Inspection workspace</strong>
              </div>
              <span className="badge-sub">{isCloudOnline ? `Cloud CV reachable (${health?.latencyMs ?? 0}ms)` : 'API unavailable'} • Evidence-gated QA</span>
            </div>
          </div>
        </aside>

        <main id="workspace" className="content-surface" tabIndex={-1}>{children}</main>
      </div>

      {/* Mobile & Tablet Floating Bottom Navigation Bar */}
      <nav className="bottom-nav" aria-label="Mobile Navigation">
        <button
          className={navKey === 'dashboard' ? 'nav-item is-active' : 'nav-item'}
          type="button"
          onClick={() => handleSidebarClick('dashboard')}
        >
          <DashboardIcon />
          <span>Dashboard</span>
        </button>
        <button
          className={navKey === 'projects' ? 'nav-item is-active' : 'nav-item'}
          type="button"
          onClick={() => handleSidebarClick('projects')}
        >
          <ProjectsIcon />
          <span>Projects</span>
        </button>
        <button
          className={navKey === 'inspections' ? 'nav-item is-active' : 'nav-item'}
          type="button"
          onClick={() => handleSidebarClick('inspections')}
        >
          <InspectionsIcon />
          <span>Inspections</span>
        </button>
        <button
          className={navKey === 'reports' ? 'nav-item is-active' : 'nav-item'}
          type="button"
          onClick={() => handleSidebarClick('reports')}
        >
          <ReportsIcon />
          <span>Reports</span>
        </button>
        <button
          className={activeModal === 'models' ? 'nav-item is-active' : 'nav-item'}
          type="button"
          onClick={() => setActiveModal('models')}
        >
          <ModelsIcon />
          <span>Engine</span>
        </button>
      </nav>

      {/* Inspector Profile Customization Modal */}
      {profileModalOpen && (
        <WorkspaceDialog onDismiss={() => setProfileModalOpen(false)}>
          <div className="modal-header">
            <div className="modal-title-group">
              <h3 id="workspace-dialog-title">Inspector Session Identity</h3>
            </div>
            <button className="modal-close-btn" type="button" aria-label="Close dialog" onClick={() => setProfileModalOpen(false)}>
              ✕
            </button>
          </div>
          <div className="modal-body">
            <p className="modal-lead">Configure the inspector identity attached to quality assessments and reports.</p>
            <div className="stitch-two-up" style={{ marginTop: '16px' }}>
              <label className="field">
                <span>Inspector Name</span>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Guest"
                />
              </label>
              <label className="field">
                <span>Role / Title</span>
                <input
                  type="text"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  placeholder="Field Inspector"
                />
              </label>
            </div>
          </div>
          <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button className="button button-ghost" type="button" onClick={handleResetProfile}>
              Reset to Guest
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="button button-secondary" type="button" onClick={() => setProfileModalOpen(false)}>
                Cancel
              </button>
              <button className="button button-primary" type="button" onClick={handleSaveProfile}>
                Save Profile
              </button>
            </div>
          </div>
        </WorkspaceDialog>
      )}

      {/* Modals for Engine, Calibration, Models, Settings */}
      {activeModal === 'calibration' && (
        <WorkspaceDialog onDismiss={() => setActiveModal(null)}>
          <div className="modal-header">
            <div className="modal-title-group">
              <CalibrationIcon />
              <h3 id="workspace-dialog-title">Engineering Calibration</h3>
            </div>
            <button className="modal-close-btn" type="button" aria-label="Close dialog" onClick={() => setActiveModal(null)}>
              ✕
            </button>
          </div>
          <div className="modal-body">
            <p className="modal-lead">
              Calibration references are checked by the server before physical millimetres can be treated as authoritative.
            </p>
            <div className="spec-grid">
              <div className="spec-card">
                <span className="spec-label">Circular Sampling</span>
                <strong>72 rays by default</strong>
                <span className="spec-note">Independent radial evidence across the visible joint</span>
              </div>
              <div className="spec-card">
                <span className="spec-label">Seam Sampling</span>
                <strong>40 scanlines by default</strong>
                <span className="spec-note">Horizontal or vertical seam geometry</span>
              </div>
              <div className="spec-card">
                <span className="spec-label">Physical Scale</span>
                <strong>Server-verified reference</strong>
                <span className="spec-note">Unverified references remain pixel-space evidence</span>
              </div>
              <div className="spec-card">
                <span className="spec-label">Authority Gate</span>
                <strong>Accepted measurements only</strong>
                <span className="spec-note">Review/rejected results do not expose authoritative mm</span>
              </div>
            </div>
            <div className="modal-callout">
              <strong>Evidence-Gated Geometry</strong>
              <p>Joint geometry is measured from independently resolved edge evidence; tolerance status does not determine measurement confidence.</p>
            </div>
          </div>
          <div className="modal-footer">
            <button className="button button-primary" type="button" onClick={() => setActiveModal(null)}>
              Done
            </button>
          </div>
        </WorkspaceDialog>
      )}

      {activeModal === 'models' && (
        <WorkspaceDialog onDismiss={() => setActiveModal(null)}>
          <div className="modal-header">
            <div className="modal-title-group">
              <ModelsIcon />
              <h3 id="workspace-dialog-title">AI Inspection Engine & Models</h3>
            </div>
            <button className="modal-close-btn" type="button" aria-label="Close dialog" onClick={() => setActiveModal(null)}>
              ✕
            </button>
          </div>
          <div className="modal-body">
            <p className="modal-lead">
              Evidence-gated geometry plus the currently loaded production classifier. Research candidates are not presented as live models.
            </p>
            <div className="spec-grid">
              <div className="spec-card">
                <span className="spec-label">Geometry Engine</span>
                <strong>Evidence-Gated OpenCV</strong>
                <span className="spec-note">Circular and seam measurement with review tiers</span>
              </div>
              <div className="spec-card">
                <span className="spec-label">Cloud API classifier health</span>
                <strong>{isModelReady ? 'Connection reports classifier loaded' : 'Connection does not report a loaded classifier'}</strong>
                <span className="spec-note">This connection check is separate from Inspect View, specialist, SAM2 and Gemini availability in Unified results.</span>
              </div>
              <div className="spec-card">
                <span className="spec-label">Research Candidate</span>
                <strong>SewerML / fusion evaluation</strong>
                <span className="spec-note">Not promoted until locked-test evidence and approval are complete</span>
              </div>
              <div className="spec-card">
                <span className="spec-label">Processing Pipeline</span>
                <strong>{isCloudOnline ? 'Cloud CV available' : 'API unavailable'}</strong>
                <span className="spec-note">{isCloudOnline ? `API latency: ${health?.latencyMs ?? 0}ms` : 'Local preview is non-authoritative'}</span>
              </div>
            </div>
            <div className="modal-callout">
              <strong>Standard Inspection Defect Codes</strong>
              <p>FS (Displaced joint), RO (Roots), AF/BE (Deposits), FO (Obstacle), RB (Fracture/Crack), IS (Intruding seal).</p>
            </div>
          </div>
          <div className="modal-footer">
            <button className="button button-primary" type="button" onClick={() => setActiveModal(null)}>
              Done
            </button>
          </div>
        </WorkspaceDialog>
      )}

      {activeModal === 'settings' && (
        <WorkspaceDialog onDismiss={() => setActiveModal(null)}>
          <div className="modal-header">
            <div className="modal-title-group">
              <SettingsIcon />
              <h3 id="workspace-dialog-title">Inspection Quality & Cache Settings</h3>
            </div>
            <button className="modal-close-btn" type="button" aria-label="Close dialog" onClick={() => setActiveModal(null)}>
              ✕
            </button>
          </div>
          <div className="modal-body">
            <div className="spec-grid">
              <div className="spec-card">
                <span className="spec-label">Min Blur Threshold</span>
                <strong>100.0</strong>
                <span className="spec-note">Laplacian variance threshold</span>
              </div>
              <div className="spec-card">
                <span className="spec-label">Brightness Bounds</span>
                <strong>45 – 215</strong>
                <span className="spec-note">Standardized 8-bit dynamic range</span>
              </div>
              <div className="spec-card">
                <span className="spec-label">Max Glare Percentage</span>
                <strong>4.0%</strong>
                <span className="spec-note">Specular reflection rejection</span>
              </div>
              <div className="spec-card">
                <span className="spec-label">Local Storage</span>
                <strong>IndexedDB (Dexie)</strong>
                <span className="spec-note">Offline persistent storage active</span>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="button button-primary" type="button" onClick={() => setActiveModal(null)}>
              Close
            </button>
          </div>
        </WorkspaceDialog>
      )}
    </div>
  )
}
