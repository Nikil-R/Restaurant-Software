import React, { useState, useRef, useEffect } from 'react';
import '../styles/staff.css';
import { 
  Users, Clock, IndianRupee, AlertCircle, 
  Search, Filter, Plus, ChevronRight, UserPlus, 
  Shield, FileText, Bell, ChevronDown, X, User, LogOut, Camera
} from 'lucide-react';

const Staff: React.FC = () => {
  // State Management
  const [activeTab, setActiveTab] = useState('Directory'); 
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  
  // Roles & Access Specific State
  const [roleSearchQuery, setRoleSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);

  // Fixed Data Definitions
  const availableRoles = ['Senior Cashier', 'Store Manager', 'Cashier', 'Floor Staff'];
  const statusOptions = ['On Shift', 'Off Shift', 'On Leave'];
  const systemModules = ['Dashboard', 'POS / Billing', 'Orders', 'Inventory', 'Staff Management', 'Reports', 'Settings'];

  const staffData = [
    { name: 'Michael Chang', email: 'michael.c@omnipos.com', role: 'Senior Cashier', status: 'On Shift', shift: '09:00 AM - 05:00 PM', perf: '₹1,24,000 Sales', img: 'https://i.pravatar.cc/150?u=1' },
    { name: 'Emily Davis', email: 'emily.d@omnipos.com', role: 'Store Manager', status: 'On Shift', shift: '08:00 AM - 06:00 PM', perf: '--', img: 'https://i.pravatar.cc/150?u=2' },
    { name: 'David Smith', email: 'david.s@omnipos.com', role: 'Cashier', status: 'Off Shift', shift: '02:00 PM - 10:00 PM', perf: '₹0 Sales', img: 'https://i.pravatar.cc/150?u=3' },
    { name: 'Jessica Wong', email: 'jessica.w@omnipos.com', role: 'Floor Staff', status: 'On Leave', shift: 'Sick Leave', perf: '--', img: 'https://i.pravatar.cc/150?u=4' },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectRole = (role: string) => {
    setRoleSearchQuery(role);
    setSelectedRole(role);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const toggleDay = (day: string) => {
    setSelectedDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  return (
    <div className="staff-page-container">
      <div className="staff-content-wrapper">
        <header className="staff-header-top">
          <div className="header-title-area">
            <h1>Staff Management</h1>
            <span className="staff-active-count"><span className="dot">●</span> 12 Staff Active</span>
          </div>
          <div className="header-controls-area">
            <div className="notif-bell-container"><Bell size={20} /></div>
            <div className="user-profile-relative-wrapper" ref={userMenuRef}>
              <div className={`user-profile-widget ${isUserMenuOpen ? 'active' : ''}`} onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}>
                <img src="https://i.pravatar.cc/150?u=sarah" alt="Sarah" className="user-avatar-img" />
                <div className="user-meta-info">
                  <span className="u-display-name">Sarah Jenkins</span>
                  <span className="u-branch-name">Manager · Main Branch</span>
                </div>
                <ChevronDown size={14} className={`arrow-icon ${isUserMenuOpen ? 'rotate' : ''}`} />
              </div>
              {isUserMenuOpen && (
                <div className="user-dropdown-menu">
                  <button className="dropdown-item"><User size={16} /><span>Profile</span></button>
                  <div className="dropdown-divider"></div>
                  <button className="dropdown-item logout"><LogOut size={16} /><span>Logout</span></button>
                </div>
              )}
            </div>
          </div>
        </header>

        <nav className="staff-nav-tabs">
          {['Directory', 'Roles & Access'].map((tab) => (
            <button key={tab} className={`nav-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>{tab}</button>
          ))}
        </nav>

        {activeTab === 'Directory' ? (
          /* --- DIRECTORY TAB: REMAINS EXACTLY AS BEFORE --- */
          <>
            <div className="stats-cards-grid">
              <div className="stat-item-card">
                <div className="stat-item-label"><span>TOTAL EMPLOYEES</span> <Users size={16}/></div>
                <div className="stat-item-value">34</div>
                <div className="stat-item-trend">+ 2 new this month</div>
              </div>
              <div className="stat-item-card">
                <div className="stat-item-label"><span>CURRENTLY ON SHIFT</span> <Clock size={16}/></div>
                <div className="stat-item-value">12</div>
                <div className="stat-item-trend" style={{color: '#3b82f6'}}>4 cashiers, 8 floor staff</div>
              </div>
              <div className="stat-item-card">
                <div className="stat-item-label"><span>TODAY'S CASHIER SALES</span> <IndianRupee size={16}/></div>
                <div className="stat-item-value">₹8,450</div>
                <div className="stat-item-trend" style={{color: '#22c55e'}}>+12% vs yesterday</div>
              </div>
              <div className="stat-item-card approvals-box">
                <div className="stat-item-label"><span>PENDING APPROVALS</span> <Shield size={16} className="icon-red" /></div>
                <div className="stat-item-value" style={{color: '#ef4444'}}>3</div>
                <div className="stat-item-trend"><AlertCircle size={12} /> Leave requests</div>
              </div>
            </div>

            <div className="staff-main-layout">
              <div className="staff-left-pane">
                <div className="staff-table-wrapper">
                  <div className="table-header-flex">
                    <h2>Staff Directory</h2>
                    <div className="table-header-actions">
                      <div className="table-search-input">
                        <Search size={14} /><input type="text" placeholder="Search by name, ID or role" />
                      </div>
                      <div className="filter-wrapper">
                        <button className={`btn-filter ${isFilterOpen ? 'active' : ''}`} onClick={() => setIsFilterOpen(!isFilterOpen)}>
                          <Filter size={14}/> Filter
                        </button>
                        {isFilterOpen && (
                          <div className="filter-dropdown">
                            <button className="btn-close-filter" onClick={() => setIsFilterOpen(false)}><X size={16} /></button>
                            <div className="filter-group">
                              <h4>ROLES</h4>
                              <div className="filter-options-grid">
                                {availableRoles.map(role => <label key={role} className="filter-option-item"><input type="checkbox" /> <span>{role}</span></label>)}
                              </div>
                            </div>
                            <div className="filter-divider"></div>
                            <div className="filter-group">
                              <h4>STATUS</h4>
                              <div className="filter-options-grid">
                                {statusOptions.map(status => <label key={status} className="filter-option-item"><input type="checkbox" /> <span>{status}</span></label>)}
                              </div>
                            </div>
                            <div className="filter-divider"></div>
                            <div className="filter-actions"><button className="btn-apply" onClick={() => setIsFilterOpen(false)}>Apply Filters</button></div>
                          </div>
                        )}
                      </div>
                      <button className="btn-add-staff" onClick={() => setShowAddStaff(true)}><Plus size={14}/> Add Staff</button>
                    </div>
                  </div>
                  <table className="staff-data-table">
                    <thead>
                      <tr><th>Employee</th><th>Role</th><th>Status</th><th>Today's Shift</th><th style={{textAlign: 'right'}}>Performance</th><th></th></tr>
                    </thead>
                    <tbody>
                      {staffData.map((person, i) => (
                        <tr key={i}>
                          <td className="cell-employee">
                            <img src={person.img} alt="" />
                            <div><span className="cell-name">{person.name}</span><span className="cell-email">{person.email}</span></div>
                          </td>
                          <td className="cell-role"><strong>{person.role}</strong></td>
                          <td><span className={`status-tag ${person.status.toLowerCase().replace(' ', '-')}`}>{person.status}</span></td>
                          <td className="cell-shift"><strong>{person.shift}</strong></td>
                          <td className="cell-perf"><strong>{person.perf}</strong></td>
                          <td className="cell-more">⋮</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <aside className="staff-right-pane">
                <div className="sidebar-card quick-actions-box">
                  <h3><strong>Quick Actions</strong></h3>
                  <div className="actions-vertical-list">
                    <div className="action-button-item">
                      <div className="action-icon blue"><Clock size={16}/></div>
                      <span className="action-label"><strong>Assign Shifts</strong></span>
                      <ChevronRight size={14} />
                    </div>
                    <div className="action-button-item">
                      <div className="action-icon orange"><UserPlus size={16}/></div>
                      <span className="action-label"><strong>Manage Roles</strong></span>
                      <ChevronRight size={14} />
                    </div>
                    <div className="action-button-item">
                      <div className="action-icon green"><FileText size={16}/></div>
                      <span className="action-label"><strong>Generate Reports</strong></span>
                      <ChevronRight size={14} />
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </>
        ) : (
          /* --- ROLES & ACCESS TAB: FULL WIDTH, SEARCH-DRIVEN, 3 COLUMNS ONLY --- */
          <div className="roles-full-container">
            <div className="roles-access-container">
              <div className="roles-table-header">
                <div className="roles-title-group">
                  <h2>User Permissions</h2>
                  <p>Search for a role to configure specific module access levels.</p>
                </div>
              </div>

              <div className="role-search-section">
                <div className="role-search-bar">
                  <Search size={18} />
                  <input 
                    type="text" 
                    placeholder="Search for a role (e.g. Cashier, Manager)..." 
                    value={roleSearchQuery}
                    onChange={(e) => {
                      setRoleSearchQuery(e.target.value);
                      if (e.target.value === "") setSelectedRole(null);
                    }}
                  />
                  {roleSearchQuery && !selectedRole && (
                    <div className="role-search-results">
                      {availableRoles.filter(r => r.toLowerCase().includes(roleSearchQuery.toLowerCase())).map(role => (
                        <div key={role} className="role-result-item" onClick={() => handleSelectRole(role)}>
                          <User size={14} /> <span>{role}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {selectedRole && <button className="btn-save-permissions">Save Changes</button>}
              </div>

              {selectedRole ? (
                <div className="permissions-table-wrapper">
                  <table className="permissions-data-table">
                    <thead>
                      <tr>
                        <th>Module Name</th>
                        <th className="text-center">Create</th>
                        <th className="text-center">Update</th>
                        <th className="text-center">Fetch</th>
                      </tr>
                    </thead>
                    <tbody>
                      {systemModules.map((module) => (
                        <tr key={module}>
                          <td className="module-name-cell"><strong>{module}</strong></td>
                          {['create', 'update', 'fetch'].map((action) => (
                            <td key={action} className="text-center">
                              <label className="switch">
                                <input type="checkbox" defaultChecked={action === 'fetch'} />
                                <span className="slider round"></span>
                              </label>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="role-empty-state">
                  <Shield size={48} />
                  <p>Please search and select a role above to view and edit permissions.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Staff Modal */}
      {showAddStaff && (
        <div className="add-staff-overlay">
          <div className="add-staff-popover">
            <div className="popover-header">
              <h2>Add New Staff</h2>
              <button className="btn-close-popover" onClick={() => setShowAddStaff(false)}><X size={18} /></button>
            </div>
            <form className="popover-form-area" onSubmit={(e) => e.preventDefault()}>
              <div className="form-column">
                <h3>Personal Information</h3>
                <div className="image-upload-wrapper">
                    <div className="image-upload-container centered" onClick={() => fileInputRef.current?.click()}>
                        {imagePreview ? (
                            <img src={imagePreview} alt="Preview" className="staff-preview-img" />
                        ) : (
                            <div className="image-placeholder">
                                <Camera size={24} />
                                <span>Upload Photo</span>
                            </div>
                        )}
                    </div>
                    <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" style={{ display: 'none' }} />
                </div>
                <div className="form-input-group"><label><strong>Full Name</strong></label><input type="text" placeholder="Enter full name" /></div>
                <div className="form-input-group"><label><strong>Email Address</strong></label><input type="email" placeholder="Enter email address" /></div>
                <div className="form-input-group"><label><strong>Phone Number</strong></label><input type="tel" placeholder="Enter 10-digit number" /></div>
              </div>
              <div className="form-column">
                <h3>Professional Details</h3>
                <div className="form-input-group">
                  <label><strong>Role</strong></label>
                  <select>{availableRoles.map(role => <option key={role}>{role}</option>)}</select>
                </div>
                <div className="form-input-group availability-section">
                  <label><strong>Availability</strong></label>
                  <div className="availability-grid">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                      <div key={day} className="day-availability-row">
                        <label className="day-checkbox">
                          <input type="checkbox" checked={selectedDays.includes(day)} onChange={() => toggleDay(day)} />
                          <span><strong>{day}</strong></span>
                        </label>
                        {selectedDays.includes(day) && (
                          <div className="time-dropdown-railway">
                            <input type="time" className="time-select-24" defaultValue="09:00" />
                            <span>to</span>
                            <input type="time" className="time-select-24" defaultValue="17:00" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </form>
            <div className="popover-footer">
              <button className="btn-cancel-popover" onClick={() => setShowAddStaff(false)}>Cancel</button>
              <button className="btn-save-popover" onClick={() => setShowAddStaff(false)}>Add Staff</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Staff;