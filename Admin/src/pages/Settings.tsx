import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { 
  Settings as SettingsIcon, Save, X, Bell, User, ChevronDown, 
  Moon, Mail, Volume2, Lock, Trash2, RefreshCcw, Globe, 
  CreditCard, Shield, Printer, Cpu, Building2, Percent, Check, Upload, ImageIcon, AlertCircle
} from 'lucide-react';
import '../styles/settings.css';

/* ── 1. SETTINGS CONTEXT (THE BRAIN) ───────────────────────────────────────── */

export interface AppSettings {
  storeName: string;
  contactEmail: string;
  phoneNumber: string;
  baseCurrency: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  financialYearStart: string;
  emailReports: boolean;
  notifications: boolean;
  autoLock: string;
  legalName: string;
  taxNumber: string;
  licenseNumber: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  contactPerson: string;
  jobTitle: string;
  contactMobile: string;
  logoUrl?: string;
}

const DEFAULT_SETTINGS: AppSettings = {
  storeName: 'OmniPOS Downtown Branch',
  contactEmail: 'admin@omnipos.com',
  phoneNumber: '+91 98765 43210',
  baseCurrency: 'INR',
  timezone: 'IST',
  dateFormat: 'DD/MM/YYYY',
  timeFormat: '12H',
  financialYearStart: 'April 1st',
  emailReports: true,
  notifications: true,
  autoLock: '15m',
  legalName: 'OmniPOS Downtown',
  taxNumber: '29AAQFB1312C1ZU',
  licenseNumber: '21223227000326',
  address: 'No. 12, 80 Feet Road, Koramangala 4th Block',
  city: 'Bengaluru',
  state: 'Karnataka',
  postalCode: '560034',
  country: 'India',
  contactPerson: 'Sarah Jenkins',
  jobTitle: 'General Manager',
  contactMobile: '+91 98888 77777',
  logoUrl: '',
};

interface SettingsContextType {
  settings: AppSettings;
  updateSettings: (newSettings: AppSettings) => void;
  resetToDefaults: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const SETTINGS_VERSION = 'v3'; // bump this to reset stale localStorage

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const savedVersion = localStorage.getItem('omni_pos_version');
    const saved = localStorage.getItem('omni_pos_settings');
    // If version mismatch or no data → use fresh defaults
    if (!saved || savedVersion !== SETTINGS_VERSION) {
      return DEFAULT_SETTINGS;
    }
    return JSON.parse(saved);
  });

  useEffect(() => {
    localStorage.setItem('omni_pos_version', SETTINGS_VERSION);
    localStorage.setItem('omni_pos_settings', JSON.stringify(settings));
  }, [settings]);

  const updateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
  };

  const resetToDefaults = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetToDefaults }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within a SettingsProvider');
  return context;
};


/* ── 2. SETTINGS PAGE COMPONENT (THE UI) ───────────────────────────────────── */

const Settings: React.FC = () => {
  const { settings, updateSettings, resetToDefaults } = useSettings();
  
  const [activeTab, setActiveTab] = useState('General');
  const [darkMode, setDarkMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState<{show: boolean, msg: string, type: 'success' | 'error'}>({
    show: false,
    msg: '',
    type: 'success'
  });

  const [formData, setFormData] = useState<AppSettings>(settings);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const tabs = [
    'General',
    'Business Info'
  ];

  const GSTIN_REGEX = /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_REGEX = /^\+?[\d\s\-]{10,15}$/;
  const PIN_REGEX = /^\d{6}$/;
  const FSSAI_REGEX = /^\d{14}$/;

  const validateAll = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.storeName.trim()) newErrors.storeName = 'Store name is required';
    if (!EMAIL_REGEX.test(formData.contactEmail)) newErrors.contactEmail = 'Enter a valid email address';
    if (formData.phoneNumber && !PHONE_REGEX.test(formData.phoneNumber)) newErrors.phoneNumber = 'Enter a valid phone number';
    if (!formData.legalName.trim()) newErrors.legalName = 'Legal business name is required';
    if (!GSTIN_REGEX.test(formData.taxNumber)) newErrors.taxNumber = 'Must be a valid 15-char GSTIN';
    if (!FSSAI_REGEX.test(formData.licenseNumber)) newErrors.licenseNumber = 'Must be a 14-digit FSSAI number';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (formData.postalCode && !PIN_REGEX.test(formData.postalCode)) newErrors.postalCode = 'Must be a 6-digit PIN code';
    if (!formData.contactPerson.trim()) newErrors.contactPerson = 'Contact person name is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleToggleChange = (name: string) => {
    const key = name as keyof AppSettings;
    setFormData(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        triggerToast('Image size must be less than 2MB', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, logoUrl: reader.result as string }));
        triggerToast('Logo preview updated', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!validateAll()) {
      triggerToast('Please fix all required fields', 'error');
      return;
    }

    setIsSaving(true);
    setTimeout(() => {
      updateSettings(formData);
      setIsSaving(false);
      triggerToast('Settings updated successfully', 'success');
    }, 1000);
  };

  const handleDiscard = () => {
    if (window.confirm('Are you sure you want to discard all changes?')) {
      setFormData(settings);
      setErrors({});
      triggerToast('Changes discarded', 'success');
    }
  };

  const triggerToast = (msg: string, type: 'success' | 'error') => {
    setShowToast({ show: true, msg, type });
    setTimeout(() => setShowToast({ show: false, msg: '', type: 'success' }), 3000);
  };

  const handleClearCache = () => {
    if (window.confirm('This will clear the local terminal cache but keep your settings. Continue?')) {
      triggerToast('Cache cleared successfully', 'success');
    }
  };

  const handleFactoryReset = () => {
    const confirmed = window.prompt('WARNING: This will erase all local settings. Type "RESET" to confirm.');
    if (confirmed === 'RESET') {
      resetToDefaults();
      triggerToast('Terminal reset to factory defaults', 'success');
      setTimeout(() => window.location.reload(), 1500);
    }
  };

  return (
    <div className="db-page" style={{ height: '100vh', overflow: 'hidden', padding: '24px 32px', display: 'flex', flexDirection: 'column' }}>
      
      {showToast.show && (
        <div className="toast-container">
          <div className={`toast toast-${showToast.type}`}>
            {showToast.type === 'success' ? <Check size={18} /> : <X size={18} />}
            <span>{showToast.msg}</span>
            <button className="toast-close" onClick={() => setShowToast({...showToast, show: false})}>
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      <div className="pos-header" style={{ flexShrink: 0 }}>
        <div className="pos-header-left">
          <h1 className="pos-title">Settings</h1>
          <div className="pos-online-badge">
            <span className="pos-online-dot" />
            ONLINE & SYNCED
          </div>
        </div>
        <div className="pos-header-right">
          <button className="btn-discard" onClick={handleDiscard}>Discard Changes</button>
          <button className={`btn-save ${isSaving ? 'loading' : ''}`} onClick={handleSave} disabled={isSaving}>
            {isSaving ? <RefreshCcw size={18} className="spin-icon" /> : <Save size={18} />}
            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
          </button>
          <button className="pos-bell-btn" type="button" aria-label="Notifications">
            <Bell size={18} />
          </button>
          <div className="pos-user-pill">
            <div className="pos-user-avatar">{settings.contactPerson.substring(0, 2).toUpperCase()}</div>
            <div className="pos-user-info">
              <div className="pos-user-name">{settings.contactPerson}</div>
              <div className="pos-user-role">{settings.jobTitle} · {settings.city}</div>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </div>

      <div className="inv-content-scroll" style={{ flex: 1, overflowY: 'auto' }}>
        <div className="inv-tab-container">
          {tabs.map((tab) => (
            <div
              key={tab}
              className={`inv-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </div>
          ))}
        </div>

        <div className="inv-dashboard-content" style={{ padding: '0 32px 32px' }}>
          {activeTab === 'General' ? (
            <div className="content-grid">
              <div className="column-left">
                <section className="settings-card">
                  <h2 className="card-title">Store Configuration</h2>
                  <div className={`form-group full ${errors.storeName ? 'has-error' : ''}`}>
                    <label>Store Name [Required]</label>
                    <input type="text" name="storeName" value={formData.storeName} onChange={handleInputChange} />
                  </div>
                  <div className="form-row">
                    <div className={`form-group ${errors.contactEmail ? 'has-error' : ''}`}>
                      <label>Contact Email</label>
                      <input type="email" name="contactEmail" value={formData.contactEmail} onChange={handleInputChange} />
                    </div>
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input type="text" name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Base Currency</label>
                      <div className="select-wrapper">
                        <select name="baseCurrency" value={formData.baseCurrency} onChange={handleInputChange}>
                          <option value="INR">INR (₹) Indian Rupee</option>
                          <option value="USD">USD ($) US Dollar</option>
                        </select>
                        <ChevronDown size={14} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Timezone</label>
                      <div className="select-wrapper">
                        <select name="timezone" value={formData.timezone} onChange={handleInputChange}>
                          <option value="IST">(GMT+05:30) India Standard Time</option>
                          <option value="UTC">(GMT+00:00) UTC</option>
                        </select>
                        <ChevronDown size={14} />
                      </div>
                    </div>
                  </div>
                </section>

                <section className="settings-card">
                  <h2 className="card-title">Regional Settings</h2>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Date Format</label>
                      <div className="select-wrapper">
                        <select name="dateFormat" value={formData.dateFormat} onChange={handleInputChange}>
                          <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                          <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                        </select>
                        <ChevronDown size={14} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Time Format</label>
                      <div className="select-wrapper">
                        <select name="timeFormat" value={formData.timeFormat} onChange={handleInputChange}>
                          <option value="12H">12 Hour (AM/PM)</option>
                          <option value="24H">24 Hour</option>
                        </select>
                        <ChevronDown size={14} />
                      </div>
                    </div>
                  </div>
                  <div className="form-group full">
                    <label>Start of Financial Year</label>
                    <div className="select-wrapper">
                      <select name="financialYearStart" value={formData.financialYearStart} onChange={handleInputChange}>
                        <option value="April 1st">April 1st</option>
                        <option value="January 1st">January 1st</option>
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                </section>
              </div>

              <div className="column-right">
                <section className="settings-card">
                  <h2 className="card-title">System Preferences</h2>
                  <div className="preference-item">
                    <div className="preference-info">
                      <h3>Enable Dark Mode</h3>
                      <p>Switch application theme</p>
                    </div>
                    <label className="switch">
                      <input type="checkbox" checked={darkMode} onChange={() => setDarkMode(!darkMode)} />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="preference-item">
                    <div className="preference-info">
                      <h3>Email Daily Reports</h3>
                      <p>Receive end-of-day sales summary</p>
                    </div>
                    <label className="switch">
                      <input type="checkbox" checked={formData.emailReports} onChange={() => handleToggleChange('emailReports')} />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="preference-item">
                    <div className="preference-info">
                      <h3>Sound Notifications</h3>
                      <p>Play sound on new orders</p>
                    </div>
                    <label className="switch">
                      <input type="checkbox" checked={formData.notifications} onChange={() => handleToggleChange('notifications')} />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="form-group full preference-lock">
                    <label>Auto-lock Terminal</label>
                    <span className="sub-label">Require PIN after inactivity</span>
                    <div className="select-wrapper" style={{ marginTop: '12px' }}>
                      <select name="autoLock" value={formData.autoLock} onChange={handleInputChange}>
                        <option value="15m">After 15 minutes</option>
                        <option value="30m">After 30 minutes</option>
                      </select>
                      <ChevronDown size={14} />
                    </div>
                  </div>
                </section>

                <section className="settings-card maintenance-card">
                  <h2 className="card-title danger-header">Data & Maintenance</h2>
                  <p className="maintenance-info">Actions can affect functionality and local cache.</p>
                  <div className="maintenance-actions">
                    <button className="btn-maintenance" onClick={handleClearCache}>
                      <RefreshCcw size={16} />
                      <span>Clear Cache</span>
                    </button>
                    <button className="btn-maintenance btn-danger" onClick={handleFactoryReset}>
                      <Trash2 size={16} />
                      <span>Factory Reset</span>
                    </button>
                  </div>
                </section>
              </div>
            </div>
          ) : (
            <div className="content-grid">
              <div className="column-left">
                <section className="settings-card">
                  <h2 className="card-title">Corporate Legal Identity</h2>
                  <div className={`form-group full ${errors.legalName ? 'has-error' : ''}`}>
                    <label>Registered Business Name <span style={{color:'#ef4444'}}>*</span></label>
                    <input type="text" name="legalName" value={formData.legalName} onChange={handleInputChange} />
                    {errors.legalName && <span className="field-error">{errors.legalName}</span>}
                  </div>
                  <div className="form-row">
                    <div className={`form-group ${errors.taxNumber ? 'has-error' : ''}`}>
                      <label>GSTIN <span style={{color:'#ef4444'}}>*</span></label>
                      <input type="text" name="taxNumber" value={formData.taxNumber} onChange={handleInputChange} placeholder="29AAQFB1312C1ZU" />
                      {errors.taxNumber && <span className="field-error">{errors.taxNumber}</span>}
                    </div>
                    <div className={`form-group ${errors.licenseNumber ? 'has-error' : ''}`}>
                      <label>FSSAI License No. <span style={{color:'#ef4444'}}>*</span></label>
                      <input type="text" name="licenseNumber" value={formData.licenseNumber} onChange={handleInputChange} placeholder="21223227000326" />
                      {errors.licenseNumber && <span className="field-error">{errors.licenseNumber}</span>}
                    </div>
                  </div>
                </section>

                <section className="settings-card">
                  <h2 className="card-title">Registered Office Address</h2>
                  <div className={`form-group full ${errors.address ? 'has-error' : ''}`}>
                    <label>Street Address <span style={{color:'#ef4444'}}>*</span></label>
                    <input type="text" name="address" value={formData.address} onChange={handleInputChange} placeholder="No. 12, 80 Feet Road, Koramangala" />
                    {errors.address && <span className="field-error">{errors.address}</span>}
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>City / District</label>
                      <input type="text" name="city" value={formData.city} onChange={handleInputChange} />
                    </div>
                    <div className="form-group">
                      <label>State</label>
                      <input type="text" name="state" value={formData.state} onChange={handleInputChange} />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className={`form-group ${errors.postalCode ? 'has-error' : ''}`}>
                      <label>Postal PIN Code</label>
                      <input type="text" name="postalCode" value={formData.postalCode} onChange={handleInputChange} placeholder="560034" maxLength={6} />
                      {errors.postalCode && <span className="field-error">{errors.postalCode}</span>}
                    </div>
                    <div className="form-group">
                      <label>Country</label>
                      <input type="text" name="country" value={formData.country} onChange={handleInputChange} />
                    </div>
                  </div>
                </section>
              </div>

              <div className="column-right">
                <section className="settings-card">
                  <h2 className="card-title">Brand Identity</h2>
                  <div style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px',
                    padding: '28px 20px', border: '2px dashed #cbd5e1', borderRadius: '16px',
                    backgroundColor: '#f8fafc', marginTop: '8px'
                  }}>
                    {/* Logo Preview */}
                    <div style={{
                      width: '110px', height: '110px', borderRadius: '20px', backgroundColor: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgb(0 0 0 / 0.08)',
                      overflow: 'hidden', flexShrink: 0
                    }}>
                      {formData.logoUrl ? (
                        <img src={formData.logoUrl} alt="Store Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#94a3b8' }}>
                          <ImageIcon size={40} strokeWidth={1} />
                          <span style={{ fontSize: '10px', fontWeight: '800', marginTop: '8px', letterSpacing: '0.08em' }}>NO LOGO</span>
                        </div>
                      )}
                    </div>
                    {/* Upload / Remove Buttons */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', width: '100%' }}>
                      <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept="image/png, image/jpeg, image/webp" onChange={handleLogoUpload} />
                      <button
                        className="btn-maintenance"
                        onClick={() => fileInputRef.current?.click()}
                        style={{ width: '100%', justifyContent: 'center', padding: '11px 0', fontSize: '14px', fontWeight: '700', gap: '8px' }}
                      >
                        <Upload size={16} />
                        <span>Upload Logo</span>
                      </button>
                      {formData.logoUrl && (
                        <button
                          className="btn-maintenance btn-danger"
                          onClick={() => setFormData(prev => ({ ...prev, logoUrl: '' }))}
                          style={{ width: '100%', justifyContent: 'center', padding: '9px 0', fontSize: '13px', gap: '6px' }}
                        >
                          <Trash2 size={15} />
                          <span>Remove Logo</span>
                        </button>
                      )}
                    </div>
                    <p style={{ fontSize: '11px', color: '#94a3b8', textAlign: 'center', fontWeight: '600', lineHeight: '1.6', margin: 0 }}>
                      PNG, JPG or WEBP · Square format · Max 2 MB
                    </p>
                  </div>
                </section>

                <section className="settings-card">
                  <h2 className="card-title">Contact Information</h2>
                  <div className={`form-group full ${errors.contactPerson ? 'has-error' : ''}`}>
                    <label>Branch Manager Name <span style={{color:'#ef4444'}}>*</span></label>
                    <input type="text" name="contactPerson" value={formData.contactPerson} onChange={handleInputChange} />
                    {errors.contactPerson && <span className="field-error">{errors.contactPerson}</span>}
                  </div>
                  <div className="form-group full">
                    <label>Official Job Title</label>
                    <input type="text" name="jobTitle" value={formData.jobTitle} onChange={handleInputChange} />
                  </div>
                  <div className="form-group full">
                    <label>Contact Mobile</label>
                    <input type="text" name="contactMobile" value={formData.contactMobile} onChange={handleInputChange} placeholder="+91 98888 77777" />
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
