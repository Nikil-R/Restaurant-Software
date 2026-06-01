import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/staff.css';
import { 
  Users, Clock, IndianRupee, AlertCircle, 
  Search, Filter, Plus, ChevronRight, UserPlus, 
  Shield, FileText, Bell, ChevronDown, X, User, LogOut, Camera,
  ArrowLeft, Calendar, Phone, Paperclip, ArrowDown, Send, CheckCircle2, UserCheck, Stethoscope, Briefcase, Circle,
  Trash2, Settings, Activity, Key, Database, ClipboardList, ShieldCheck, AlertTriangle, Check, Info, Layers,
  MessageCircle, Quote
} from 'lucide-react';
import { staffService, StaffItem } from '../services/staffService'

const Staff: React.FC = () => {
  const navigate = useNavigate();
  // State Management
  const [userRole] = useState((localStorage.getItem('userRole') || 'Admin').toUpperCase());
  const isAdmin = userRole === 'ADMIN' || userRole === 'ADMINISTRATOR' || userRole === 'SUPER_ADMIN' || userRole === 'RESTAURANT_ADMIN';
  const [activeTab, setActiveTab] = useState(isAdmin ? 'Directory' : 'Leave Request'); 
  const [filterOnShift, setFilterOnShift] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [staffName, setStaffName] = useState('')
  const [staffEmail, setStaffEmail] = useState('')
  const [staffPhone, setStaffPhone] = useState('')
  const [staffPassword, setStaffPassword] = useState('')
  const [staffRole, setStaffRole] = useState('Cashier')
  const [staffFile, setStaffFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  
  // Roles & Access Specific State
  const [roleSearchQuery, setRoleSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const attachInputRef = useRef<HTMLInputElement>(null);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [addShiftDetails, setAddShiftDetails] = useState<Record<string, { startTime: string; endTime: string }>>({})

  // Leave Request State
  const [leaveType, setLeaveType] = useState('Casual leave');
  const [startDate, setStartDate] = useState('2025-03-18');
  const [endDate, setEndDate] = useState('2025-03-20');
  const [leaveReason, setLeaveReason] = useState('Family event out of town. Shift handover shared with Rohan Patel for 18-19 Mar, and inventory closeout tasks have been reassigned to Anjali.');
  const [coverageOwner, setCoverageOwner] = useState('Rohan Patel - Senior Cashier');
  const [emergencyContact, setEmergencyContact] = useState('98765 44321');

  // Attachment State
  interface AttachmentFile {
    id: string;
    name: string;
    size: string;
    type: string;
  }
  const [attachments, setAttachments] = useState<AttachmentFile[]>([]);
  const [totalStaffCount, setTotalStaffCount] = useState(0);
  const [activeShiftCount, setActiveShiftCount] = useState(0);
  const [activeRolesSummary, setActiveRolesSummary] = useState('');

  // Toast / Feedback State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'warning' | 'info' | 'error' } | null>(null);

  // Policy Check State
  const [policyChecked, setPolicyChecked] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [policyStep, setPolicyStep] = useState(0);

  // Modal States
  const [isAssignShiftModalOpen, setIsAssignShiftModalOpen] = useState(false);
  const [isReportsModalOpen, setIsReportsModalOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState('Morning');
  const [selectedReportType, setSelectedReportType] = useState('Attendance');

  // Submit State  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmCancel, setShowConfirmCancel] = useState(false);
  const [leaveSubmitted, setLeaveSubmitted] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  // History Modal State
  const [historyFilter, setHistoryFilter] = useState('All Status');
  const [isExporting, setIsExporting] = useState(false);
  const [selectedHistoryDetail, setSelectedHistoryDetail] = useState<any>(null);
  
  // Admin Tab State
  const [adminSection, setAdminSection] = useState<'general' | 'policies' | 'audit' | 'requests'>('general');
  const [pendingRequests, setPendingRequests] = useState([
    { 
        id: 'LR-2025-0045', 
        staff: 'David Smith', 
        role: 'Cashier', 
        type: 'Casual Leave', 
        dates: 'Apr 12 - Apr 15', 
        duration: '4 days', 
        reason: 'Family wedding out of state. Coverage arranged with Anjali.', 
        avatar: 'https://i.pravatar.cc/150?u=3',
        balance: '8 days',
        recentLeave: '2 months ago'
    },
    { 
        id: 'LR-2025-0046', 
        staff: 'Arjun Mehta', 
        role: 'Floor Staff', 
        type: 'Sick Leave', 
        dates: 'Apr 10 - Apr 11', 
        duration: '2 days', 
        reason: 'High fever and viral infection.', 
        avatar: 'https://i.pravatar.cc/150?u=10',
        balance: '12 days',
        recentLeave: '3 weeks ago'
    },
    { 
        id: 'LR-2025-0047', 
        staff: 'Michael Chang', 
        role: 'Senior Cashier', 
        type: 'Comp-off', 
        dates: 'Apr 18 - Apr 18', 
        duration: '1 day', 
        reason: 'Comp-off for extra shift on Holi festival.', 
        avatar: 'https://i.pravatar.cc/150?u=1',
        balance: '2 days',
        recentLeave: '1 month ago'
    },
  ]);
  const [auditLogs] = useState([
    { id: 1, action: 'Role updated', user: 'Sarah Jenkins', target: 'Michael Chang → Senior Cashier', time: '2 hours ago', icon: 'role' },
    { id: 2, action: 'New staff added', user: 'Emily Davis', target: 'Arjun Mehta - Floor Staff', time: '5 hours ago', icon: 'add' },
    { id: 3, action: 'Leave approved', user: 'Sarah Jenkins', target: 'Jessica Wong - Sick Leave (3 days)', time: 'Yesterday', icon: 'leave' },
    { id: 4, action: 'Permission changed', user: 'Admin', target: 'Cashier role - POS access added', time: '2 days ago', icon: 'perm' },
    { id: 5, action: 'Shift reassigned', user: 'Emily Davis', target: 'David Smith → Evening shift', time: '3 days ago', icon: 'shift' },
  ]);

  // Dynamic Timeline State
  const [timelineSteps, setTimelineSteps] = useState([
    { id: 'draft', title: 'Draft created by Priya', sub: 'Today · 10:12 AM', status: 'active', icon: 'blue' },
    { id: 'coverage', title: 'Coverage assigned', sub: 'Pending acknowledgement', status: 'pending', icon: 'gray' },
    { id: 'policy', title: 'Policy pre-check', sub: 'Not yet verified', status: 'pending', icon: 'gray' },
    { id: 'submission', title: 'Submitted for approval', sub: 'Awaiting submission', status: 'pending', icon: 'gray' }
  ]);

  // Submitted Leaves History (For Cashier View)
  const [submittedLeaves, setSubmittedLeaves] = useState([
    { id: 'LR-2025-0045', type: 'Casual Leave', dates: 'Apr 12 - Apr 15', status: 'Pending', location: 'Branch Manager Review', color: 'orange' },
    { id: 'LR-2025-0046', type: 'Sick Leave', dates: 'Apr 10 - Apr 11', status: 'Pending', location: 'Branch Manager Review', color: 'orange' },
    { id: 'LR-2025-0047', type: 'Comp-off', dates: 'Apr 18 - Apr 18', status: 'Pending', location: 'Branch Manager Review', color: 'orange' },
    { id: 'LR-2025-0038', type: 'Casual Leave', dates: 'Mar 12 - Mar 14', status: 'Approved', location: 'Completed', color: 'green' },
    { id: 'LR-2025-0040', type: 'Sick Leave', dates: 'Feb 05 - Feb 06', status: 'Approved', location: 'Completed', color: 'green' },
    { id: 'LR-2025-0041', type: 'Casual Leave', dates: 'Jan 15 - Jan 15', status: 'Rejected', location: 'HR Operations', color: 'red' }
  ]);

  const updateTimeline = (stepId: string, status: 'active' | 'pass' | 'pending', subtext?: string) => {
    setTimelineSteps(prev => prev.map(step => 
      step.id === stepId 
        ? { ...step, status, sub: subtext || step.sub, icon: status === 'active' ? 'blue' : status === 'pass' ? 'green' : 'gray' } 
        : step
    ));
  };

  const resetTimeline = () => {
    setTimelineSteps([
      { id: 'draft', title: 'Draft created by Priya', sub: 'Today · 10:12 AM', status: 'active', icon: 'blue' },
      { id: 'coverage', title: 'Coverage assigned', sub: 'Pending acknowledgement', status: 'pending', icon: 'gray' },
      { id: 'policy', title: 'Policy pre-check', sub: 'Not yet verified', status: 'pending', icon: 'gray' },
      { id: 'submission', title: 'Submitted for approval', sub: 'Awaiting submission', status: 'pending', icon: 'gray' }
    ]);
  };

  const systemModules = ['Dashboard', 'POS / Billing', 'Orders', 'Inventory', 'Staff Management', 'Reports', 'Settings'];
  const availableRoles = ['Cashier', 'Chef', 'Manager', 'Admin', 'Senior Cashier', 'Store Manager', 'Employee'];
  const roleToBackend: Record<string, string> = { 
    'Cashier': 'CASHIER', 
    'Chef': 'CHEF', 
    'Manager': 'MANAGER', 
    'Admin': 'ADMIN', 
    'Senior Cashier': 'CASHIER', 
    'Store Manager': 'STORE_MANAGER', 
    'Employee': 'EMPLOYEE' 
  };

  // Permissions state
  const [rolePermissions, setRolePermissions] = useState(() => {
    const initial: Record<string, any> = {};
    availableRoles.forEach(role => {
      initial[role] = {};
      systemModules.forEach(module => {
        initial[role][module] = {
          create: role === 'Store Manager' || role === 'Senior Cashier',
          update: role === 'Store Manager' || role === 'Senior Cashier',
          fetch: true
        };
      });
    });
    return initial;
  });

  const handlePermissionToggle = (role: string, module: string, action: 'create' | 'update' | 'fetch') => {
    setRolePermissions(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [module]: {
          ...prev[role][module],
          [action]: !prev[role][module][action]
        }
      }
    }));
  };

  const calculateDuration = (start: string, end: string) => {
    if (!start || !end) return "0 days";
    const s = new Date(start);
    const e = new Date(end);
    if (e < s) return "0 days";
    const diffTime = e.getTime() - s.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return `${diffDays} day${diffDays !== 1 ? 's' : ''}`;
  };

  const handleAdminTab = () => {
    setActiveTab('Admin');
    setIsUserMenuOpen(false);
  };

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
      setStaffFile(file);
    }
  };

  const toggleDay = (day: string) => {
    setSelectedDays(prev => {
      const isSelected = prev.includes(day)
      if (isSelected) {
        const newDetails = { ...addShiftDetails }
        delete newDetails[day]
        setAddShiftDetails(newDetails)
        return prev.filter(d => d !== day)
      } else {
        setAddShiftDetails(prevDetails => ({
          ...prevDetails,
          [day]: { startTime: '09:00', endTime: '17:00' }
        }))
        return [...prev, day]
      }
    })
  }

  // Attachment Handlers
  const handleAttachFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newFiles: AttachmentFile[] = Array.from(files).map(file => ({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: file.name,
      size: file.size < 1024 * 1024 
        ? `${(file.size / 1024).toFixed(1)} KB` 
        : `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      type: file.type || 'application/octet-stream',
    }));
    setAttachments(prev => [...prev, ...newFiles]);
    if (attachInputRef.current) attachInputRef.current.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(f => f.id !== id));
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return '🖼️';
    if (type.includes('pdf')) return '📄';
    if (type.includes('word') || type.includes('document')) return '📝';
    if (type.includes('sheet') || type.includes('excel')) return '📊';
    return '📎';
  };

  // Toast helper
  const showToast = (message: string, type: 'success' | 'warning' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Cancel Handler
  const handleCancel = () => {
    if (leaveReason || attachments.length > 0) {
      setShowConfirmCancel(true);
    } else {
      setActiveTab('Directory');
    }
  };

  const confirmCancel = () => {
    setLeaveType('Casual leave');
    setStartDate('2025-03-18');
    setEndDate('2025-03-20');
    setLeaveReason('');
    setCoverageOwner('Rohan Patel - Senior Cashier');
    setEmergencyContact('98765 44321');
    setAttachments([]);
    setPolicyChecked(false);
    setShowConfirmCancel(false);
    setLeaveSubmitted(false);
    resetTimeline();
    setActiveTab('Directory');
    showToast('Leave request cancelled', 'info');
  };

  // Preview Policy Check Handler
  const handlePolicyCheck = () => {
    setShowPolicyModal(true);
    setPolicyChecked(false);
    setPolicyStep(0);
    updateTimeline('policy', 'active', 'Verification in progress...');
    
    // Sequential verification simulation
    const steps = [
      { id: 'balance', label: 'Checking leave balance...' },
      { id: 'conflict', label: 'Analyzing scheduling conflicts...' },
      { id: 'coverage', label: 'Verifying coverage availability...' },
      { id: 'blackout', label: 'Scanning for blackout dates...' }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      setPolicyStep(currentStep);
      
      if (currentStep === 4) {
        clearInterval(interval);
        setTimeout(() => {
          setPolicyChecked(true);
          updateTimeline('policy', 'pass', 'All rules verified ✓');
          updateTimeline('coverage', 'pass', 'Rohan Patel acknowledged ✓');
        }, 400);
      }
    }, 800);
  };

  // Submit Handler
  const handleSubmit = () => {
    if (!leaveReason.trim()) {
      showToast('Please provide a reason for leave', 'warning');
      return;
    }
    if (!startDate || !endDate) {
      showToast('Please select start and end dates', 'warning');
      return;
    }
    
    setIsSubmitting(true);
    setTimeout(() => {
      const uniqueId = `LR-2025-${Math.floor(Math.random() * 900) + 100}`;
      const formattedDates = `${new Date(startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      const formattedType = leaveType.charAt(0).toUpperCase() + leaveType.slice(1).toLowerCase();
      
      // 1. Add to User History (Cashier View)
      const newLeave = {
        id: uniqueId,
        type: formattedType,
        dates: formattedDates,
        status: 'Pending',
        location: 'Branch Manager Review',
        color: 'orange'
      };
      setSubmittedLeaves(prev => [newLeave, ...prev]);

      // 2. Add to Admin Queue (Admin View)
      const adminRequest = {
        id: uniqueId,
        staff: 'Priya Sharma', // Simulating current user from context
        role: 'Cashier',
        type: formattedType,
        dates: formattedDates,
        duration: calculateDuration(startDate, endDate),
        reason: leaveReason,
        avatar: 'https://i.pravatar.cc/150?u=priya',
        balance: '14 days',
        recentLeave: 'None'
      };
      setPendingRequests(prev => [adminRequest, ...prev]);
      
      setIsSubmitting(false);
      setLeaveSubmitted(true);
      updateTimeline('submission', 'pass', 'Submitted Successfully ✓');
      showToast('Leave request submitted for approval! 🎉', 'success');
    }, 2000);
  };

  const handleApproveRequest = (id: string) => {
    if (userRole !== 'Admin') {
      showToast('Unauthorized: Only admins can approve requests', 'error');
      return;
    }
    setPendingRequests(prev => prev.filter(p => p.id !== id));
    setSubmittedLeaves(prev => prev.map(leave => 
      leave.id === id 
        ? { ...leave, status: 'Approved', location: 'Completed', color: 'green' } 
        : leave
    ));
    showToast(`Request ${id} approved successfully!`, 'success');
  };

  const handleDeclineRequest = (id: string) => {
    if (userRole !== 'Admin') {
      showToast('Unauthorized: Only admins can decline requests', 'error');
      return;
    }
    setPendingRequests(prev => prev.filter(p => p.id !== id));
    setSubmittedLeaves(prev => prev.map(leave => 
      leave.id === id 
        ? { ...leave, status: 'Rejected', location: 'Manager Refused', color: 'red' } 
        : leave
    ));
    showToast(`Request ${id} rejected`, 'error');
  };

  const handleLogout = () => {
    showToast('Logging out...', 'info');
    setTimeout(() => {
      localStorage.removeItem('isAdminLoggedIn');
      navigate('/');
    }, 800);
  };

  const handleProfile = () => {
    showToast('Profile management coming soon!', 'info');
    setIsUserMenuOpen(false);
  };

  const handleAddStaff = async () => {
    if (!staffName.trim()) {
      showToast('Please enter staff name', 'error')
      return
    }
    if (!staffEmail.trim()) {
      showToast('Please enter email address', 'error')
      return
    }
    if (!staffPhone.trim()) {
      showToast('Please enter phone number', 'error')
      return
    }

    const formData = new FormData()
    formData.append('name', staffName.trim())
    formData.append('email', staffEmail.trim())
    formData.append('role', roleToBackend[staffRole] || staffRole)
    formData.append('phoneNumber', staffPhone.trim())
    formData.append('password', staffPassword)
    if (staffFile) {
      formData.append('file', staffFile)
    }

    const shifts = selectedDays.map(day => ({
      shiftDay: day,
      startTime: addShiftDetails[day]?.startTime + ':00',
      endTime: addShiftDetails[day]?.endTime + ':00',
    }))
    formData.append('shifts', JSON.stringify(shifts))

    try {
      const response = await staffService.createStaff(formData)
      if (response.success) {
        showToast('New staff member added successfully!', 'success')
        setShowAddStaff(false)
        setStaffName('')
        setStaffEmail('')
        setStaffPhone('')
        setStaffPassword('')
        setStaffRole('Cashier')
        setStaffFile(null)
        setImagePreview(null)
        setSelectedDays([])
        setAddShiftDetails({})

        // Re-fetch staff list
        const refreshResponse = await staffService.getAllStaff()
        if (refreshResponse.success) {
          const staffList = refreshResponse.data?.staffList || refreshResponse.data?.details || refreshResponse.data?.data || refreshResponse.data || []
          const mapped = (Array.isArray(staffList) ? staffList : []).map((s: any) => ({
            staffId: s.staffId ?? s.id ?? 0,
            name: s.name || '',
            email: s.email || '',
            role: s.role || '',
            status: (s.status || 'off_shift').toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
            shift: '--',
            perf: '--',
            img: s.avatarUrl || '',
          }))
          setStaffData(mapped)
        }
      } else {
        showToast(response.error || 'Failed to add staff', 'error')
      }
    } catch (error) {
      console.error('Error adding staff:', error)
      showToast('Error adding staff member', 'error')
    }
  }

  // Fixed Data Definitions
  const statusOptions = ['On Shift', 'Off Shift', 'On Leave'];

  const [staffData, setStaffData] = useState<Array<{ staffId: number; name: string; email: string; role: string; status: string; shift: string; perf: string; img: string }>>([])
  const [shiftsData, setShiftsData] = useState<any[]>([])
  const [staffLoading, setStaffLoading] = useState(true)

  // 3-dot dropdown state
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // Update Staff Modal State
  const [showUpdateStaff, setShowUpdateStaff] = useState(false)
  const [updateStaffId, setUpdateStaffId] = useState<number | null>(null)
  const [updateStaffName, setUpdateStaffName] = useState('')
  const [updateStaffEmail, setUpdateStaffEmail] = useState('')
  const [updateStaffPhone, setUpdateStaffPhone] = useState('')
  const [updateStaffRole, setUpdateStaffRole] = useState('Cashier')
  const [updateStaffFile, setUpdateStaffFile] = useState<File | null>(null)
  const [updateImagePreview, setUpdateImagePreview] = useState<string | null>(null)
  const [updateSelectedDays, setUpdateSelectedDays] = useState<string[]>([])
  const [updateShiftDetails, setUpdateShiftDetails] = useState<Record<string, { startTime: string; endTime: string }>>({})
  const updateFileInputRef = useRef<HTMLInputElement>(null)

  const toggleUpdateDay = (day: string) => {
    setUpdateSelectedDays(prev => {
      if (prev.includes(day)) {
        return prev.filter(d => d !== day)
      } else {
        setUpdateShiftDetails(details => ({
          ...details,
          [day]: details[day] || { startTime: '09:00', endTime: '17:00' }
        }))
        return [...prev, day]
      }
    })
  }

  // Delete Confirm Modal State
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteStaffId, setDeleteStaffId] = useState<number | null>(null)
  const [deleteStaffName, setDeleteStaffName] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [selectedStaffForView, setSelectedStaffForView] = useState<any>(null)
  const [viewStaffDetails, setViewStaffDetails] = useState<any>(null)
  const [isViewLoading, setIsViewLoading] = useState(false)

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([])
  const [appliedRoles, setAppliedRoles] = useState<string[]>([])
  const [appliedStatuses, setAppliedStatuses] = useState<string[]>([])

  const toggleFilterRole = (role: string) => {
    setSelectedRoles(prev => prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role])
  }
  const toggleFilterStatus = (status: string) => {
    setSelectedStatuses(prev => prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status])
  }
  const handleApplyFilters = () => {
    setAppliedRoles(selectedRoles)
    setAppliedStatuses(selectedStatuses)
    setIsFilterOpen(false)
  }

  const clearAllApplied = () => {
    setSearchQuery('')
    setSelectedRoles([])
    setSelectedStatuses([])
    setAppliedRoles([])
    setAppliedStatuses([])
    setFilterOnShift(false)
  }

  const filteredStaff = staffData.filter(person => {
    const matchesSearch = 
      person.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.staffId.toString().includes(searchQuery)

    // Role filtering (Backend might use mapped names, so we check both)
    const matchesRole = appliedRoles.length === 0 || 
                       appliedRoles.includes(person.role) || 
                       appliedRoles.some(ar => roleToBackend[ar] === person.role)

    const matchesStatus = appliedStatuses.length === 0 || appliedStatuses.includes(person.status)
    
    const matchesOnShift = !filterOnShift || person.status === 'On Shift';

    return matchesSearch && matchesRole && matchesStatus && matchesOnShift
  })

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuIndex(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Password Auto-generation Logic (Matches Backend)
  useEffect(() => {
    const trimmedName = staffName.trim();
    const trimmedPhone = staffPhone.trim();
    const namePart = trimmedName.length >= 5 ? trimmedName.substring(0, 5) : trimmedName;
    const phonePart = trimmedPhone.length >= 4 ? trimmedPhone.substring(trimmedPhone.length - 4) : trimmedPhone;
    setStaffPassword(namePart + phonePart);
  }, [staffName, staffPhone]);

  const openUpdateModal = async (person: typeof staffData[0]) => {
    setUpdateStaffId(person.staffId)
    setUpdateStaffName(person.name)
    setUpdateStaffEmail(person.email)
    setUpdateStaffRole(person.role)
    setUpdateImagePreview(person.img || null)
    setUpdateSelectedDays([]) // Reset
    setUpdateStaffPhone('') // Reset

    setOpenMenuIndex(null)
    setShowUpdateStaff(true)

    // Parallel fetch for full details (phone, shifts)
    try {
      const response = await staffService.getStaffById(person.staffId)
      if (response.success) {
        const fullData = response.data?.details || response.data?.data || response.data
        if (fullData) {
          setUpdateStaffPhone(fullData.phoneNumber || '')
          // Map shifts to selected days and restore timings
          if (Array.isArray(fullData.shifts)) {
            const details: Record<string, { startTime: string; endTime: string }> = {}
            fullData.shifts.forEach((sh: any) => {
              if (sh.shiftDay) {
                const formatTime = (t: any) => {
                  if (Array.isArray(t)) return `${String(t[0]).padStart(2,'0')}:${String(t[1]).padStart(2,'0')}`
                  if (typeof t === 'string') return t.substring(0, 5)
                  return '09:00'
                }
                details[sh.shiftDay] = {
                  startTime: formatTime(sh.startTime),
                  endTime: formatTime(sh.endTime)
                }
              }
            })
            setUpdateSelectedDays(Object.keys(details))
            setUpdateShiftDetails(details)
          }
        }
      }
    } catch (err) {
      console.error('Error fetching full staff details:', err)
    }
  }

  const openViewModal = async (person: typeof staffData[0]) => {
    setSelectedStaffForView(person)
    setIsViewLoading(true)
    try {
      const response = await staffService.getStaffById(person.staffId)
      if (response.success) {
        setViewStaffDetails(response.data?.details || response.data?.data || response.data)
      }
    } catch (err) {
      console.error('Error fetching staff view details:', err)
    } finally {
      setIsViewLoading(false)
    }
  }

  const openDeleteModal = (person: typeof staffData[0]) => {
    setDeleteStaffId(person.staffId)
    setDeleteStaffName(person.name)
    setOpenMenuIndex(null)
    setShowDeleteConfirm(true)
  }

  const getAvatarBg = (name: string) => {
    if (!name) return 'bg-default';
    const firstLetter = name.trim().charAt(0).toLowerCase();
    if (firstLetter >= 'a' && firstLetter <= 'z') return `bg-${firstLetter}`;
    return 'bg-default';
  };

  const handleUpdateStaff = async () => {
    if (!updateStaffId) return
    if (!updateStaffName.trim()) { showToast('Please enter staff name', 'error'); return }
    if (!updateStaffEmail.trim()) { showToast('Please enter email address', 'error'); return }

    setIsUpdating(true)
    try {
      // Step 1: PUT JSON data to /staff/:id
      const updateResponse = await staffService.updateStaff(updateStaffId, {
        name: updateStaffName.trim(),
        email: updateStaffEmail.trim(),
        role: roleToBackend[updateStaffRole] || updateStaffRole,
        phoneNumber: updateStaffPhone.trim() || undefined,
        shifts: JSON.stringify(updateSelectedDays.map(day => ({
          shiftDay: day,
          startTime: (updateShiftDetails[day]?.startTime || '09:00') + ':00',
          endTime: (updateShiftDetails[day]?.endTime || '17:00') + ':00',
        }))),
      })

      if (!updateResponse.success) {
        showToast(updateResponse.error || 'Failed to update staff', 'error')
        return
      }

      // Step 2: If a new image was selected, PATCH avatar separately
      if (updateStaffFile) {
        const avatarResponse = await staffService.updateStaffAvatar(updateStaffId, updateStaffFile)
        if (!avatarResponse.success) {
          // Data updated but avatar failed — warn, don't block
          showToast('Staff updated but avatar upload failed', 'warning')
        }
      }

      showToast('Staff member updated successfully!', 'success')
      setShowUpdateStaff(false)

      // Step 3: Refresh the staff list
      refreshStaffData()
    } catch (error) {
      console.error('Error updating staff:', error)
      showToast('Error updating staff member', 'error')
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDeleteStaff = async () => {
    if (!deleteStaffId) return
    setIsDeleting(true)
    try {
      const response = await staffService.deleteStaff(deleteStaffId)
      if (response.success) {
        showToast(`${deleteStaffName} has been removed.`, 'success')
        setShowDeleteConfirm(false)
        setStaffData(prev => prev.filter(s => s.staffId !== deleteStaffId))
      } else {
        showToast(response.error || 'Failed to delete staff', 'error')
      }
    } catch (error) {
      console.error('Error deleting staff:', error)
      showToast('Error deleting staff member', 'error')
    } finally {
      setIsDeleting(false)
    }
  }

  const refreshStaffData = async () => {
    setStaffLoading(true)
    try {
      const shiftMap: Record<string, string> = {}
      const activeStatusMap: Record<string, boolean> = {}

      // 1. Fetch Shifts (Independent)
      try {
        const shiftsResponse = await staffService.getAllShifts()
        if (shiftsResponse.success) {
          const shiftList = shiftsResponse.data?.shiftList || 
                           shiftsResponse.data?.data || 
                           (Array.isArray(shiftsResponse.data) ? shiftsResponse.data : [])
          
          setShiftsData(Array.isArray(shiftList) ? shiftList : [])
          
          const now = new Date()
          const todayName = now.toLocaleDateString('en-US', { weekday: 'long' })
          const currentMinutes = now.getHours() * 60 + now.getMinutes()

          const fmt = (t: any) => {
            if (!t) return ''
            let h = 0, m = '00'
            if (Array.isArray(t)) { h = t[0]; m = String(t[1] || 0).padStart(2, '0') }
            else if (typeof t === 'string') { const p = t.split(':'); h = parseInt(p[0]); m = p[1] || '00' }
            const ampm = h >= 12 ? 'PM' : 'AM'
            const h12 = h % 12 || 12
            return `${h12}:${m} ${ampm}`
          }

          const getMin = (t: any) => {
            if (Array.isArray(t)) return t[0] * 60 + (t[1] || 0)
            if (typeof t === 'string') { const p = t.split(':').map(Number); return p[0] * 60 + (p[1] || 0) }
            return 0
          }

          (Array.isArray(shiftList) ? shiftList : []).forEach((sh: any) => {
            const shId = String(sh.staffId || '')
            const dayMatch = (sh.shiftDay || '').trim().toLowerCase() === todayName.trim().toLowerCase()
            
            if (shId && dayMatch) {
              const startMin = getMin(sh.startTime)
              const endMin = getMin(sh.endTime)
              shiftMap[shId] = `${fmt(sh.startTime)} – ${fmt(sh.endTime)}`
              
              if (currentMinutes >= startMin && currentMinutes <= endMin) {
                activeStatusMap[shId] = true
              }
            }
          })
        }
      } catch (e) {
        console.error('[Staff] Shift fetch error:', e)
      }

      // 2. Fetch Staff (Independent)
      const staffResponse = await staffService.getAllStaff()
      
      if (staffResponse.success) {
        const rawData = staffResponse.data;
        const staffList = rawData?.staffList || 
                          rawData?.data?.staffList || 
                          rawData?.data?.data || 
                          rawData?.data || 
                          (Array.isArray(rawData) ? rawData : []);
        
        console.log('[Staff] Data:', staffList);

        const onShiftRoles: Record<string, number> = {}
        const mapped = (Array.isArray(staffList) ? staffList : []).map((s: any) => {
          const staffId = String(s.staffId ?? s.id ?? 0)
          const localIsActive = !!activeStatusMap[staffId]
          
          // Prefer backend status if available, format it to "On Shift" style
          let displayStatus = ''
          if (s.status) {
            displayStatus = s.status.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())
          } else {
            displayStatus = localIsActive ? 'On Shift' : 'Off Shift'
          }

          if (displayStatus === 'On Shift') {
            const roleKey = s.role || 'Staff'
            onShiftRoles[roleKey] = (onShiftRoles[roleKey] || 0) + 1
          }

          return {
            staffId: Number(staffId),
            name: s.name || 'Unnamed',
            email: s.email || 'No Email',
            role: s.role || 'Staff',
            status: displayStatus,
            shift: shiftMap[staffId] || '—',
            perf: '--',
            img: s.avatarUrl || '',
          }
        })
        
        setStaffData(mapped)
        setTotalStaffCount(mapped.length)
        setActiveShiftCount(mapped.filter(s => s.status === 'On Shift').length)
        
        const summary = Object.entries(onShiftRoles)
          .map(([role, count]) => `${count} ${role.toLowerCase()}${count !== 1 ? 's' : ''}`)
          .join(', ')
        setActiveRolesSummary(summary || 'No staff on shift today')
      } else {
        console.warn('[Staff] Fetch failed:', staffResponse)
      }
    } catch (error) {
      console.error('[Staff] Critical Refresh Error:', error)
    } finally {
      setStaffLoading(false)
    }
  }

  useEffect(() => {
    refreshStaffData()
  }, [])

  return (
    <div className="db-page">
      <div className="db-header">
        <div className="db-header-left">
          <h1 className="db-title">Staff Management</h1>
          <div className="db-online-badge">
            <span className="db-online-dot"></span>
            ONLINE & SYNCED
          </div>
        </div>
        <div className="db-header-right" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div className="db-dropdown-container">
            <button
              className="db-bell-btn"
              type="button"
              aria-label="Settings"
              onClick={() => navigate('/dashboard/settings')}
            >
              <Settings size={18} />
            </button>
          </div>

          <div className="db-dropdown-container" ref={userMenuRef}>
            <div 
              className="db-user-pill" 
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            >
              {(() => {
                const storedUser = JSON.parse(localStorage.getItem('userData') || '{}')
                const rawName = storedUser?.name || storedUser?.username || storedUser?.email || 'Admin'
                const displayName = rawName.toLowerCase() === 'admin2026@gmail.com' ? 'Admin' : rawName
                const displayRole = (storedUser?.role || 'ADMIN').toUpperCase()
                return (
                  <>
                    <div className="db-user-avatar" style={{ backgroundColor: '#2563EB', color: '#fff' }}>
                      {displayName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="db-user-info">
                      <div className="db-user-name">
                        {displayName}
                      </div>
                      <div className="db-user-role">
                        {displayRole}
                      </div>
                    </div>
                  </>
                )
              })()}
              <ChevronDown size={14} />
            </div>

            {isUserMenuOpen && (
              <div className="db-dropdown-menu">
                <button
                  className="db-dropdown-item"
                  onClick={() => {
                    setIsUserMenuOpen(false)
                    navigate('/dashboard/change-password')
                  }}
                >
                  Change Password
                </button>
                <button
                  className="db-dropdown-item db-dropdown-item--danger"
                  onClick={() => {
                    setIsUserMenuOpen(false)
                    localStorage.removeItem('isAdminLoggedIn')
                    navigate('/', { replace: true })
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="db-main-content">
        <nav className="staff-nav-tabs">
          {['Directory', 'Shift Schedule', 'Roles & Access', 'Leave Request']
            .filter(tab => isAdmin || tab === 'Leave Request')
            .map((tab) => (
              <button key={tab} className={`nav-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => {
                setActiveTab(tab);
                if (tab === 'Leave Request') {
                  setLeaveSubmitted(false);
                  resetTimeline();
                  setPolicyChecked(false);
                }
              }}>{tab}</button>
            ))}
        </nav>

        {activeTab === 'Directory' && isAdmin ? (
          <>
            <div className="stats-cards-grid">
              <div className="stat-item-card">
                <div className="stat-item-label"><span>TOTAL EMPLOYEES</span> <Users size={16}/></div>
                <div className="stat-item-value">{totalStaffCount}</div>
                <div className="stat-item-trend">Across all roles</div>
              </div>
              <div 
                className={`stat-item-card ${filterOnShift ? 'filter-active' : ''}`}
                onClick={() => setFilterOnShift(!filterOnShift)}
                style={{ 
                  cursor: 'pointer', 
                  transition: 'all 0.2s ease',
                  border: filterOnShift ? '2px solid #3b82f6' : '1px solid #e2e8f0',
                  backgroundColor: filterOnShift ? '#eff6ff' : '#fff',
                  boxShadow: filterOnShift ? '0 4px 6px -1px rgba(59, 130, 246, 0.1)' : 'none'
                }}
              >
                <div className="stat-item-label"><span>CURRENTLY ON SHIFT</span> <Clock size={16}/></div>
                <div className="stat-item-value">{activeShiftCount}</div>
                <div className="stat-item-trend" style={{color: '#3b82f6'}}>{filterOnShift ? 'Filtering active' : activeRolesSummary}</div>
              </div>
              <div className="stat-item-card">
                <div className="stat-item-label"><span>TODAY'S CASHIER SALES</span> <IndianRupee size={16}/></div>
                <div className="stat-item-value">₹8,450</div>
                <div className="stat-item-trend" style={{color: '#22c55e'}}>+12% vs yesterday</div>
              </div>
              <div 
                className={`stat-item-card approvals-box clickable`}
                onClick={() => {
                  setActiveTab('Admin');
                  setAdminSection('requests');
                }}
              >
                <div className="stat-item-label"><span>PENDING APPROVALS</span> <Shield size={16} className="icon-red" /></div>
                <div className="stat-item-value" style={{color: '#ef4444'}}>{pendingRequests.length}</div>
                <div className="stat-item-trend"><AlertCircle size={12} /> {pendingRequests.length} leave requests</div>
              </div>
            </div>

            <div className="staff-main-layout">
              <div className="staff-left-pane">
                <div className="staff-table-wrapper">
                  <div className="table-header-flex">
                    <h2>Staff Directory</h2>
                    <div className="table-header-actions">
                      <div className="table-search-input">
                        <Search size={14} />
                        <input 
                          type="text" 
                          placeholder="Search by name, ID or role" 
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                      </div>

                      {(appliedRoles.length > 0 || appliedStatuses.length > 0 || searchQuery) && (
                        <button className="global-clear-filters" onClick={clearAllApplied}>
                          <X size={12} /> Clear Filters
                        </button>
                      )}

                      <div className="filter-wrapper">
                        <button className={`btn-filter ${isFilterOpen || appliedRoles.length > 0 || appliedStatuses.length > 0 ? 'active' : ''}`} onClick={() => setIsFilterOpen(!isFilterOpen)}>
                          <Filter size={14}/> 
                          <span>Filter</span>
                          {(appliedRoles.length > 0 || appliedStatuses.length > 0) && (
                            <span className="filter-item-active-count">{appliedRoles.length + appliedStatuses.length}</span>
                          )}
                        </button>
                        {isFilterOpen && (
                          <div className="filter-dropdown">
                            <button className="btn-close-filter" onClick={() => setIsFilterOpen(false)}><X size={16} /></button>
                            <div className="filter-group">
                              <h4>ROLES</h4>
                              <div className="filter-options-grid">
                                {availableRoles.map(role => (
                                  <label key={role} className="filter-option-item">
                                    <input 
                                      type="checkbox" 
                                      checked={selectedRoles.includes(role)}
                                      onChange={() => toggleFilterRole(role)}
                                    /> 
                                    <span>{role}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                            <div className="filter-divider"></div>
                            <div className="filter-group">
                              <h4>STATUS</h4>
                              <div className="filter-options-grid">
                                {statusOptions.map(status => (
                                  <label key={status} className="filter-option-item">
                                    <input 
                                      type="checkbox" 
                                      checked={selectedStatuses.includes(status)}
                                      onChange={() => toggleFilterStatus(status)}
                                    /> 
                                    <span>{status}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                            <div className="filter-divider"></div>
                            <div className="filter-actions">
                              <button className="btn-clear-filters" onClick={() => { setSelectedRoles([]); setSelectedStatuses([]); setAppliedRoles([]); setAppliedStatuses([]); setIsFilterOpen(false); }}>Clear All</button>
                              <button className="btn-apply" onClick={handleApplyFilters}>Apply Filters</button>
                            </div>
                          </div>
                        )}
                      </div>
                      <button className="btn-add-staff" onClick={() => setShowAddStaff(true)}><Plus size={14}/> Add Staff</button>
                    </div>
                  </div>
                  <table className="staff-data-table">
                    <thead>
                      <tr><th>Employee</th><th>Role</th><th>Status</th><th>Today's Shift</th><th></th></tr>
                    </thead>
                    <tbody>
                      {filteredStaff.map((person, i) => (
                        <tr 
                          key={i} 
                          onClick={() => openViewModal(person)}
                          style={{ cursor: 'pointer' }}
                          className="staff-row-hover"
                        >
                          <td className="cell-employee">
                            {person.img ? (
                              <img src={person.img} alt={person.name} />
                            ) : (
                              <div className={`avatar-letter-fallback ${getAvatarBg(person.name)}`}>
                                {person.name ? person.name.charAt(0).toUpperCase() : '?'}
                              </div>
                            )}
                            <div><span className="cell-name">{person.name}</span><span className="cell-email">{person.email}</span></div>
                          </td>
                          <td className="cell-role"><strong>{person.role}</strong></td>
                          <td><span className={`status-tag ${person.status.toLowerCase().replace(' ', '-')}`}>{person.status}</span></td>
                          <td className="cell-shift"><strong>{person.status === 'On Shift' ? person.shift : '—'}</strong></td>
                          <td className="cell-more" style={{position:'relative'}} onClick={(e) => e.stopPropagation()}>
                            <button
                              className="btn-row-menu"
                              onClick={(e) => { e.stopPropagation(); setOpenMenuIndex(openMenuIndex === i ? null : i); }}
                              title="More actions"
                            >⋮</button>
                            {openMenuIndex === i && (
                              <div className="row-action-dropdown" ref={menuRef}>
                                <button
                                  className="row-action-item update"
                                  onClick={(e) => { e.stopPropagation(); openUpdateModal(person); }}
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                                  Update
                                </button>
                                <button
                                  className="row-action-item delete"
                                  onClick={(e) => { e.stopPropagation(); openDeleteModal(person); }}
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                                  Delete
                                </button>
                              </div>
                            )}
                          </td>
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
                    <div className="action-button-item" onClick={() => setIsAssignShiftModalOpen(true)}>
                      <div className="action-icon blue"><Clock size={16}/></div>
                      <span className="action-label"><strong>Assign Shifts</strong></span>
                      <ChevronRight size={14} />
                    </div>
                    <div className="action-button-item" onClick={() => setActiveTab('Roles & Access')}>
                      <div className="action-icon orange"><UserPlus size={16}/></div>
                      <span className="action-label"><strong>Manage Roles</strong></span>
                      <ChevronRight size={14} />
                    </div>
                    <div className="action-button-item" onClick={() => setIsReportsModalOpen(true)}>
                      <div className="action-icon purple" style={{backgroundColor: '#f3e8ff', color: '#a855f7'}}><FileText size={16}/></div>
                      <span className="action-label"><strong>Generate Reports</strong></span>
                      <ChevronRight size={14} />
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </>
        ) : activeTab === 'Shift Schedule' && isAdmin ? (
          <div className="staff-main-layout">
            <div className="staff-left-pane">
              <div className="staff-table-wrapper">
                <div className="table-header-flex">
                  <h2>Shift Schedule</h2>
                  <div className="table-header-actions">
                    <button className="btn-filter" onClick={() => refreshStaffData()}>
                      <Activity size={14}/> <span>Refresh Status</span>
                    </button>
                    <button className="btn-add-staff" onClick={() => setIsAssignShiftModalOpen(true)}><Plus size={14}/> Assign Shift</button>
                  </div>
                </div>
                <table className="staff-data-table">
                  <thead>
                    <tr>
                      <th>Shift ID</th>
                      <th>Staff Name</th>
                      <th>Day</th>
                      <th>Timings</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shiftsData.map((sh, i) => {
                      const staff = staffData.find(s => s.staffId === sh.staffId)
                      const fmt = (t: any) => {
                        if (!t) return ''
                        let h = 0, m = '00'
                        if (Array.isArray(t)) { h = t[0]; m = String(t[1] || 0).padStart(2, '0') }
                        else if (typeof t === 'string') { const p = t.split(':'); h = parseInt(p[0]); m = p[1] || '00' }
                        const ampm = h >= 12 ? 'PM' : 'AM'
                        const h12 = h % 12 || 12
                        return `${h12}:${m} ${ampm}`
                      }

                      const now = new Date()
                      const todayName = now.toLocaleDateString('en-US', { weekday: 'long' })
                      const currentMinutes = now.getHours() * 60 + now.getMinutes()
                      const getMin = (t: any) => {
                        if (Array.isArray(t)) return t[0] * 60 + (t[1] || 0)
                        if (typeof t === 'string') { const p = t.split(':').map(Number); return p[0] * 60 + (p[1] || 0) }
                        return 0
                      }

                      const isToday = (sh.shiftDay || '').toLowerCase() === todayName.toLowerCase()
                      const isActive = isToday && currentMinutes >= getMin(sh.startTime) && currentMinutes <= getMin(sh.endTime)

                      return (
                        <tr key={i}>
                          <td><strong>#{sh.shiftId}</strong></td>
                          <td>
                            <div className="cell-employee">
                              <strong>{staff?.name || 'Unknown Staff'}</strong>
                              <span className="cell-email">{staff?.role}</span>
                            </div>
                          </td>
                          <td>{sh.shiftDay}</td>
                          <td><strong>{fmt(sh.startTime)} – {fmt(sh.endTime)}</strong></td>
                          <td>
                            <span className={`status-tag ${isActive ? 'on-shift' : 'off-shift'}`}>
                              {isActive ? 'Active Now' : isToday ? 'Scheduled Today' : 'Upcoming'}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : activeTab === 'Roles & Access' && isAdmin ? (
          <div className="roles-full-container">
            <div className="roles-access-container">
              <div className="roles-table-header">
                <div className="roles-title-group">
                  <h2>User Permissions</h2>
                  <p>Search for a role to configure specific module access levels.</p>
                </div>
              </div>

              <div className="role-search-section">
                <div className="role-selection-grid-luxury">
                   {availableRoles.map(role => (
                      <div 
                        key={role} 
                        className={`role-select-card-v2 ${selectedRole === role ? 'active' : ''}`}
                        onClick={() => handleSelectRole(role)}
                      >
                         <div className="role-icon-box">
                            {role === 'Store Manager' ? <ShieldCheck size={20} /> : <User size={20} />}
                         </div>
                         <div className="role-name-stack">
                            <strong>{role}</strong>
                            <span>{role === 'Store Manager' ? 'Full Control' : 'Standard Access'}</span>
                         </div>
                         <div className="selection-ring"></div>
                      </div>
                   ))}
                </div>

                <div className="role-search-bar">
                  <Search size={18} />
                  <input 
                    type="text" 
                    placeholder="Quick search role..." 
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
                {selectedRole && <button className="btn-save-permissions" onClick={() => showToast(`Permissions updated for ${selectedRole}`, 'success')}>Save Changes</button>}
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
                          {(['create', 'update', 'fetch'] as const).map((action) => (
                            <td key={action} className="text-center">
                              <label className="switch">
                                <input 
                                  type="checkbox" 
                                  checked={rolePermissions[selectedRole][module][action]} 
                                  onChange={() => handlePermissionToggle(selectedRole, module, action)}
                                />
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
        ) : activeTab === 'Leave Request' ? (
          <div className="leave-request-container">
            {leaveSubmitted ? (
              <>
                <div className="leave-header-back">
                  <button className="btn-back" onClick={() => { setLeaveSubmitted(false); resetTimeline(); setPolicyChecked(false); }}><ArrowLeft size={16} /></button>
                  <h2>New leave Request</h2>
                </div>
                <div className="leave-content-grid">
                  <div className="leave-main-form">
                    <div className="approval-status-card">
                      <div className="status-header">
                        <div className="status-badge pending"><Clock size={16} /> <span>Approval Pending</span></div>
                        <span className="request-id">REF# LR-2025-0042</span>
                      </div>
                      <div className="status-main">
                        <div className="status-art"><div className="animated-ring"></div><ClipboardList size={48} className="art-icon" /></div>
                        <h2>Leave application submitted!</h2>
                        <p>Your request has been forwarded to <strong>Sarah Jenkins (Branch Manager)</strong> for initial review. You'll be notified once it's processed.</p>
                      </div>
                      <div className="request-summary-sm">
                        <div className="sm-item"><Calendar size={14} /> <span>{new Date(startDate).toLocaleDateString('en-US', {month:'short', day:'numeric'})} – {new Date(endDate).toLocaleDateString('en-US', {month:'short', day:'numeric'})} ({calculateDuration(startDate, endDate)})</span></div>
                        <div className="sm-item"><UserCheck size={14} /> <span>{coverageOwner.split(' - ')[0]} (Coverage)</span></div>
                      </div>
                      <div className="status-footer" style={{flexDirection:'row', gap:'12px'}}>
                        <button className="btn-secondary-action" onClick={() => { setLeaveSubmitted(false); resetTimeline(); setPolicyChecked(false); }}>New Request</button>
                        <button className="btn-primary-action" onClick={() => { setLeaveSubmitted(false); resetTimeline(); setPolicyChecked(false); setActiveTab('Directory'); }}>Go to Directory</button>
                      </div>
                    </div>
                  </div>
                  <div className="leave-sidebar">
                    <div className="leave-sidebar-card">
                      <h3>Request Timeline</h3>
                      <div className="timeline-container">
                        {timelineSteps.map(step => (
                          <div key={step.id} className={`timeline-item ${step.status}`}>
                            <div className="tl-icon">{step.status === 'pass' ? <CheckCircle2 size={10} /> : step.status === 'active' ? <Circle size={10} fill="#2563eb" color="#2563eb" /> : <Circle size={10} />}</div>
                            <div className="tl-content"><h4>{step.title}</h4><p>{step.sub}</p></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="leave-header-back">
                  <button className="btn-back" onClick={() => setActiveTab('Directory')}><ArrowLeft size={16} /></button>
                  <h2>New leave Request</h2>
                </div>
                <div className="leave-content-grid">
                  <div className="leave-main-form">
                    <div className="leave-form-box">
                      <h3>Leave Details</h3>
                      <div className="leave-section">
                        <label className="section-label">Leave type</label>
                        <div className="leave-types-grid">
                          {['Casual leave', 'Sick leave', 'Parental leave', 'Comp-off'].map(type => (
                            <div key={type} className={`leave-type-card ${leaveType === type ? 'active' : ''}`} onClick={() => setLeaveType(type)}>
                              <div className={`lt-icon ${type === 'Sick leave' ? 'alt-sick' : type === 'Parental leave' ? 'alt-parent' : type === 'Comp-off' ? 'alt-comp' : ''}`}>
                                {type === 'Casual leave' && <UserCheck size={16} />}
                                {type === 'Sick leave' && <Stethoscope size={16} />}
                                {type === 'Parental leave' && <Clock size={16} />}
                                {type === 'Comp-off' && <Briefcase size={16} />}
                              </div>
                              <h4>{type}</h4>
                              <p>{type === 'Casual leave' ? 'Planned time off' : 'Emergency & policy'}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="leave-dates-row">
                        <div className="date-input-group">
                          <label className="section-label">Start date</label>
                          <div className="date-input-wrapper">
                            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                            <Calendar size={14} className="cal-icon" />
                          </div>
                        </div>
                        <div className="date-input-group">
                          <label className="section-label">End date</label>
                          <div className="date-input-wrapper">
                            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                            <Calendar size={14} className="cal-icon" />
                          </div>
                        </div>
                        <div className="date-input-group">
                          <label className="section-label">Duration</label>
                          <div className="date-input-wrapper">
                            <input type="text" value={calculateDuration(startDate, endDate)} readOnly />
                            <Clock size={14} className="cal-icon" />
                          </div>
                        </div>
                      </div>
                      <div className="leave-section">
                        <label className="section-label">Reason for leave</label>
                        <textarea className="leave-textarea" value={leaveReason} onChange={e => setLeaveReason(e.target.value)} placeholder="Provide a brief reason..."></textarea>
                      </div>
                    </div>
                    <div className="leave-form-box">
                      <h3>Coverage & Documents</h3>
                      <div className="coverage-row">
                        <div className="coverage-input-group">
                          <label className="section-label">Coverage owner</label>
                          <div className="select-wrapper">
                            <select value={coverageOwner} onChange={e => { setCoverageOwner(e.target.value); updateTimeline('coverage', 'pass', 'Assigned ✓'); }}>
                              <option>Rohan Patel - Senior Cashier</option>
                              <option>Anjali Sharma - Cashier</option>
                            </select>
                            <ChevronDown size={14} className="sel-icon" />
                          </div>
                        </div>
                        <div className="coverage-input-group">
                          <label className="section-label">Emergency contact</label>
                          <div className="input-with-icon"><span className="left-p">+91</span><input type="text" value={emergencyContact} onChange={e => setEmergencyContact(e.target.value)} /><Phone size={14} className="input-icon-right" /></div>
                        </div>
                      </div>
                      <div className="leave-section">
                        <label className="section-label" style={{marginTop: '20px'}}>Attachments</label>
                        <div className="attachment-dropzone" style={{cursor:'pointer'}} onClick={() => attachInputRef.current?.click()}>
                          <Paperclip size={18} className="attach-icon" />
                          <p>Add medical note, travel ticket, or supporting file</p>
                          <span className="dropzone-hint" style={{fontSize:'12px', color:'#94a3b8'}}>Click to browse files</span>
                        </div>
                        <input type="file" ref={attachInputRef} onChange={handleAttachFile} multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xlsx,.txt" style={{display:'none'}} />
                        {attachments.length > 0 && (
                          <div className="attachments-list">
                            {attachments.map(file => (
                              <div key={file.id} className="attachment-item">
                                <div className="attachment-info">
                                  <span className="attachment-icon">{getFileIcon(file.type)}</span>
                                  <div className="attachment-meta">
                                    <span className="attachment-name">{file.name}</span>
                                    <span className="attachment-size">{file.size}</span>
                                  </div>
                                </div>
                                <button className="btn-remove-attachment" onClick={() => removeAttachment(file.id)} title="Remove"><X size={13} /></button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="leave-sidebar">
                    <div className="leave-sidebar-card">
                      <div className="sidebar-card-header-v">
                        <h3>My Submitted Requests</h3>
                        <span className="count-badge">{submittedLeaves.length}</span>
                      </div>
                      <div className="submitted-leaves-list">
                        {submittedLeaves.slice(0, 4).map(leave => (
                          <div key={leave.id} className="submitted-leave-item">
                            <div className="leave-item-top">
                              <span className="leave-id">{leave.id}</span>
                              <span className={`status-pill ${leave.color}`}>{leave.status}</span>
                            </div>
                            <div className="leave-item-meta">
                              <strong>{leave.type}</strong>
                              <span>{leave.dates}</span>
                            </div>
                            <div className="leave-item-location">
                              <div className="location-dot"></div>
                              <span>Current: <strong>{leave.location}</strong></span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <button className="btn-view-all-history" onClick={() => setIsHistoryModalOpen(true)}>View Full History <ChevronRight size={14}/></button>
                    </div>

                  </div>
                </div>
                <div className="leave-footer-actions">
                  <div className="auto-save-status"><CheckCircle2 size={14} className="icon-green" /> <span style={{color: '#64748b', fontSize: '13px'}}>Last auto-saved 2 minutes ago by Priya Sharma</span></div>
                  <div className="action-buttons">
                    <button className="btn-cancel" style={{background: 'none', border: 'none', color: '#64748b', fontWeight: 500, marginRight: '16px', cursor: 'pointer'}} onClick={() => setActiveTab('Directory')}>Cancel</button>
                    <button className="btn-preview" onClick={handlePolicyCheck}>Preview policy check</button>
                    <button className="btn-submit" onClick={handleSubmit} disabled={isSubmitting}>{isSubmitting ? <span className="spinner"></span> : <Send size={14} />} Submit for approval</button>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : activeTab === 'Admin' && (userRole === 'ADMIN' || userRole === 'ADMINISTRATOR') ? (
          /* ---- ADMIN TAB - MINIMALIST VIEW ---- */
          <div className="admin-tab-container-minimal">
            <div className="admin-requests-container-minimal">
              <div className="requests-header-minimal">
                 <button className="btn-back-to-dir-minimal" onClick={() => setActiveTab('Directory')} title="Back to Directory">
                    <ArrowLeft size={18} />
                 </button>
                 <h2>Pending Approval</h2>
              </div>
              <div className="requests-grid">
                {pendingRequests.map((req, index) => (
                  <div key={req.id} className="request-full-card premium-clean">
                    {index === 0 && <span className="new-badge-dot">New Request</span>}
                    <div className="req-card-top-v2">
                      <div className="req-staff-main">
                        <div className="avatar-with-ring">
                          <img src={req.avatar} alt="" />
                          <div className="ring-status"></div>
                        </div>
                        <div className="staff-meta-clean">
                           <span className="req-name">{req.staff}</span>
                           <span className="req-role-id">{req.role} • {req.id}</span>
                        </div>
                      </div>
                      <div className="req-quick-actions">
                         <button className="btn-icon-sm" title="Message Staff"><MessageCircle size={14} /></button>
                         <button className="btn-icon-sm" title="View Profile"><User size={14} /></button>
                      </div>
                    </div>

                    <div className="req-card-body-clean">
                       
                       <div className="req-info-divider"></div>

                       <div className="req-context-row">
                          <div className="context-item">
                             <span className="context-label">Type</span>
                             <span className="context-value-chip">{req.type}</span>
                          </div>
                          <div className="context-item">
                             <span className="context-label">Duration</span>
                             <span className="context-value"><strong>{req.duration}</strong></span>
                          </div>
                          <div className="context-item">
                             <span className="context-label">Period</span>
                             <span className="context-value"><strong>{req.dates}</strong></span>
                          </div>
                       </div>

                       <div className="req-reason-box-clean">
                          <Quote size={12} className="quote-icon" />
                          <p>{req.reason}</p>
                       </div>
                    </div>

                    <div className="req-card-footer-luxury">
                       <button className="btn-reject-luxury" onClick={() => handleDeclineRequest(req.id)}>Decline</button>
                       <button className="btn-approve-luxury" onClick={() => handleApproveRequest(req.id)}>Approve Request</button>
                    </div>
                  </div>
                ))}
                {pendingRequests.length === 0 && (
                  <div className="no-requests-state">
                     <CheckCircle2 size={40} color="#10b981" />
                     <h4>All caught up!</h4>
                     <p>No pending leave requests to review.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Assign Shifts Modal */}
      {isAssignShiftModalOpen && (
        <div className="add-staff-overlay">
          <div className="premium-modal-sm assignment-modal">
            <div className="modal-header-v">
              <div>
                <h2>Assign Shifts</h2>
                <p>Quick schedule management</p>
              </div>
              <button className="btn-close-popover" onClick={() => setIsAssignShiftModalOpen(false)}><X size={18} /></button>
            </div>
            <div className="modal-body-v">
              <div className="shift-type-grid">
                {[
                  { id: 'Morning', time: '09:00 - 15:00', icon: <Clock size={14} /> },
                  { id: 'Afternoon', time: '15:00 - 21:00', icon: <Clock size={14} /> },
                  { id: 'Evening', time: '21:00 - 03:00', icon: <Clock size={14} /> }
                ].map(shift => (
                  <div 
                    key={shift.id} 
                    className={`shift-card ${selectedShift === shift.id ? 'active' : ''}`}
                    onClick={() => setSelectedShift(shift.id)}
                  >
                    <div className="shift-card-header">{shift.icon} <span>{shift.id}</span></div>
                    <span className="shift-time">{shift.time}</span>
                  </div>
                ))}
              </div>
              <div className="staff-assign-section">
                <h4>Select Staff to Assign</h4>
                <div className="staff-assign-list">
                  {staffData.slice(0, 5).map((person, i) => (
                    <div key={i} className="staff-assign-item">
                      <div className="staff-mini-info">
                        <img src={person.img} alt="" />
                        <div><strong>{person.name}</strong><span>{person.role}</span></div>
                      </div>
                      <input type="checkbox" defaultChecked={i < 2} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer-v">
              <button className="btn-secondary-v" onClick={() => setIsAssignShiftModalOpen(false)}>Cancel</button>
              <button className="btn-primary-v" onClick={() => { setIsAssignShiftModalOpen(false); showToast('Shifts assigned successfully!', 'success'); }}>Assign 2 Staff</button>
            </div>
          </div>
        </div>
      )}

      {/* Reports Modal */}
      {isReportsModalOpen && (
        <div className="add-staff-overlay">
          <div className="premium-modal-sm reports-modal">
            <div className="modal-header-v">
              <div>
                <h2>Generate Reports</h2>
                <p>Advanced staff analytics</p>
              </div>
              <button className="btn-close-popover" onClick={() => setIsReportsModalOpen(false)}><X size={18} /></button>
            </div>
            <div className="modal-body-v">
              <div className="report-card-grid">
                {[
                  { id: 'Attendance', desc: 'Clock-in/out patterns', icon: <ClipboardList size={22} />, color: '#3b82f6' },
                  { id: 'Performance', desc: 'Ratings & Efficiency', icon: <Activity size={22} />, color: '#f59e0b' },
                  { id: 'Payroll', desc: 'Estimated earnings', icon: <IndianRupee size={22} />, color: '#10b981' }
                ].map(report => (
                  <div 
                    key={report.id} 
                    className={`report-type-card ${selectedReportType === report.id ? 'active' : ''}`}
                    onClick={() => setSelectedReportType(report.id)}
                  >
                    <div className="report-icon-v" style={{ color: report.color, background: `${report.color}15` }}>{report.icon}</div>
                    <div className="report-info-v">
                      <strong>{report.id}</strong>
                      <span>{report.desc}</span>
                    </div>
                    <div className="check-indicator"><Check size={12} /></div>
                  </div>
                ))}
              </div>
              <div className="report-date-section">
                <h4>Date Range</h4>
                <div className="date-pill-selector">
                  {['Today', 'This Week', 'This Month'].map(range => (
                    <button key={range} className={range === 'This Week' ? 'active' : ''}>{range}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer-v">
              <div className="format-selector">
                 <span>Format:</span>
                 <select><option>PDF Document</option><option>Excel Sheet</option></select>
              </div>
              <button className="btn-primary-v" onClick={() => { setIsReportsModalOpen(false); showToast('Report generation started...', 'info'); setTimeout(() => showToast('Report downloaded!', 'success'), 1500); }}>Download {selectedReportType}</button>
            </div>
          </div>
        </div>
      )}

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
                <div className="form-input-group"><label><strong>Full Name</strong></label><input type="text" placeholder="Enter full name" value={staffName} onChange={(e) => setStaffName(e.target.value)} /></div>
                <div className="form-input-group"><label><strong>Email Address</strong></label><input type="email" placeholder="Enter email address" value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} /></div>
                <div className="form-input-group"><label><strong>Phone Number</strong></label><input type="tel" placeholder="Enter 10-digit number" value={staffPhone} onChange={(e) => setStaffPhone(e.target.value)} /></div>

              </div>
              <div className="form-column">
                <h3>Professional Details</h3>
                <div className="form-input-group">
                  <label><strong>Role</strong></label>
                  <select value={staffRole} onChange={(e) => setStaffRole(e.target.value)}>{availableRoles.map(role => <option key={role} value={role}>{role}</option>)}</select>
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
                            <input 
                              type="time" 
                              className="time-select-24" 
                              value={addShiftDetails[day]?.startTime || '09:00'} 
                              onChange={(e) => setAddShiftDetails(prev => ({
                                ...prev,
                                [day]: { ...(prev[day] || {startTime:'09:00', endTime:'17:00'}), startTime: e.target.value }
                              }))}
                            />
                            <span>to</span>
                            <input 
                              type="time" 
                              className="time-select-24" 
                              value={addShiftDetails[day]?.endTime || '17:00'} 
                              onChange={(e) => setAddShiftDetails(prev => ({
                                ...prev,
                                [day]: { ...(prev[day] || {startTime:'09:00', endTime:'17:00'}), endTime: e.target.value }
                              }))}
                            />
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
              <button className="btn-save-popover" onClick={handleAddStaff}>Add Staff</button>
            </div>
          </div>
        </div>
      )}

      {/* Update Staff Modal */}
      {showUpdateStaff && (
        <div className="add-staff-overlay">
          <div className="add-staff-popover">
            <div className="popover-header">
              <h2>Update Staff</h2>
              <button className="btn-close-popover" onClick={() => setShowUpdateStaff(false)}><X size={18} /></button>
            </div>
            <form className="popover-form-area" onSubmit={(e) => e.preventDefault()}>
              <div className="form-column">
                <h3>Personal Information</h3>
                <div className="image-upload-wrapper">
                  <div className="image-upload-container centered" onClick={() => updateFileInputRef.current?.click()}>
                    {updateImagePreview ? (
                      <img src={updateImagePreview} alt="Preview" className="staff-preview-img" />
                    ) : (
                      <div className="image-placeholder">
                        <Camera size={24} />
                        <span>Change Photo</span>
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    ref={updateFileInputRef}
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        const reader = new FileReader()
                        reader.onloadend = () => setUpdateImagePreview(reader.result as string)
                        reader.readAsDataURL(file)
                        setUpdateStaffFile(file)
                      }
                    }}
                  />
                </div>
                <div className="form-input-group"><label><strong>Full Name</strong></label><input type="text" placeholder="Enter full name" value={updateStaffName} onChange={(e) => setUpdateStaffName(e.target.value)} /></div>
                <div className="form-input-group"><label><strong>Email Address</strong></label><input type="email" placeholder="Enter email address" value={updateStaffEmail} onChange={(e) => setUpdateStaffEmail(e.target.value)} /></div>
                <div className="form-input-group"><label><strong>Phone Number</strong></label><input type="tel" placeholder="Enter 10-digit number" value={updateStaffPhone} onChange={(e) => setUpdateStaffPhone(e.target.value)} /></div>
              </div>
              <div className="form-column">
                <h3>Professional Details</h3>
                <div className="form-input-group">
                  <label><strong>Role</strong></label>
                  <select value={updateStaffRole} onChange={(e) => setUpdateStaffRole(e.target.value)}>{availableRoles.map(role => <option key={role} value={role}>{role}</option>)}</select>
                </div>
                <div className="form-input-group availability-section">
                  <label><strong>Availability</strong></label>
                  <div className="availability-grid">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                      <div key={day} className="day-availability-row">
                        <label className="day-checkbox">
                           <input type="checkbox" checked={updateSelectedDays.includes(day)} onChange={() => toggleUpdateDay(day)} />
                           <span><strong>{day}</strong></span>
                        </label>
                        {updateSelectedDays.includes(day) && (
                          <div className="time-dropdown-railway">
                            <input 
                              type="time" 
                              className="time-select-24" 
                              value={updateShiftDetails[day]?.startTime || '09:00'} 
                              onChange={(e) => setUpdateShiftDetails(prev => ({
                                ...prev,
                                [day]: { ...(prev[day] || {startTime:'09:00', endTime:'17:00'}), startTime: e.target.value }
                              }))}
                            />
                            <span>to</span>
                            <input 
                              type="time" 
                              className="time-select-24" 
                              value={updateShiftDetails[day]?.endTime || '17:00'} 
                              onChange={(e) => setUpdateShiftDetails(prev => ({
                                ...prev,
                                [day]: { ...(prev[day] || {startTime:'09:00', endTime:'17:00'}), endTime: e.target.value }
                              }))}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </form>
            <div className="popover-footer">
              <button className="btn-cancel-popover" onClick={() => setShowUpdateStaff(false)}>Cancel</button>
              <button className="btn-save-popover" onClick={handleUpdateStaff} disabled={isUpdating}>
                {isUpdating ? <span className="spinner" style={{display:'inline-block',width:'14px',height:'14px',border:'2px solid #fff',borderTopColor:'transparent',borderRadius:'50%',animation:'spin 0.6s linear infinite'}}></span> : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteConfirm && (
        <div className="add-staff-overlay">
          <div className="confirm-cancel-modal">
            <div className="confirm-icon-wrapper">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </div>
            <h3>Remove Staff Member?</h3>
            <p>Are you sure you want to delete <strong>{deleteStaffName}</strong>? This action cannot be undone.</p>
            <div className="confirm-actions">
              <button className="btn-cancel-popover" onClick={() => setShowDeleteConfirm(false)} disabled={isDeleting}>Keep</button>
              <button className="btn-confirm-discard" onClick={handleDeleteStaff} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {showConfirmCancel && (
        <div className="add-staff-overlay">
          <div className="confirm-cancel-modal">
            <div className="confirm-icon-wrapper">
              <AlertTriangle size={28} />
            </div>
            <h3>Discard leave request?</h3>
            <p>You have unsaved changes. This action cannot be undone.</p>
            <div className="confirm-actions">
              <button className="btn-cancel-popover" onClick={() => setShowConfirmCancel(false)}>Keep editing</button>
              <button className="btn-confirm-discard" onClick={confirmCancel}>Discard</button>
            </div>
          </div>
        </div>
      )}

      {/* Policy Check Modal */}
      {showPolicyModal && (
        <div className="add-staff-overlay">
          <div className="policy-modal">
            <div className="policy-modal-header">
              <div className="policy-title">
                <ShieldCheck size={22} color="#2563eb" />
                <div>
                   <h3>Policy Pre-Check</h3>
                   <p>Automated verification system</p>
                </div>
              </div>
              <button className="btn-close-popover" onClick={() => setShowPolicyModal(false)}><X size={16} /></button>
            </div>
            
            <div className="policy-progress-container">
              <div className="policy-progress-bar">
                <div className="policy-progress-fill" style={{ width: `${(policyStep / 4) * 100}%` }}></div>
              </div>
              <span className="policy-progress-text">{policyChecked ? '100% Verified' : `Checking... ${policyStep}/4`}</span>
            </div>

            <div className="policy-check-body">
              {[
                { label: 'Leave balance sufficient', id: 1 },
                { label: 'No scheduling conflicts', id: 2 },
                { label: 'Coverage owner available', id: 3 },
                { label: 'No blackout date overlap', id: 4 }
              ].map((item) => (
                <div key={item.id} className={`policy-check-item ${policyStep >= item.id ? 'pass' : policyStep === item.id - 1 ? 'checking' : 'pending'}`}>
                  <div className="check-status">
                    {policyStep >= item.id ? (
                      <Check size={14} />
                    ) : policyStep === item.id - 1 ? (
                      <span className="spinner-sm"></span>
                    ) : (
                      <div className="status-dot"></div>
                    )}
                  </div>
                  <div className="check-info">
                    <span className="check-label">{item.label}</span>
                    <span className="check-sub">{policyStep >= item.id ? 'Verified' : policyStep === item.id - 1 ? 'Running scan...' : 'Awaiting check'}</span>
                  </div>
                </div>
              ))}
            </div>
            
            {policyChecked && (
              <div className="policy-result-box animation-slide-up">
                <div className="result-icon-v"><Check size={24} /></div>
                <div className="result-text-v">
                  <strong>Verification Successful</strong>
                  <p>All organizational policies and shift rules met. This request is now eligible for approval submission.</p>
                </div>
              </div>
            )}
            
            <div className="policy-modal-footer">
              <button 
                className={`btn-policy-continue ${policyChecked ? 'active' : ''}`}
                onClick={() => policyChecked && setShowPolicyModal(false)}
                disabled={!policyChecked}
              >
                {policyChecked ? 'Continue to Submission' : 'Verification in Progress...'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Modal */}
      {isHistoryModalOpen && (
        <div className="add-staff-overlay">
          <div className="history-modal-container">
            <div className="modal-header-v luxury">
               <div className="header-meta">
                  <Activity size={20} color="#2563eb" />
                  <div>
                    <h2>Full Leave History</h2>
                    <p>Track all your submitted applications and their current status</p>
                  </div>
               </div>
               <button className="btn-close-popover" onClick={() => setIsHistoryModalOpen(false)}><X size={18} /></button>
            </div>
            <div className="history-modal-body">
               {(() => {
                  const staticHistory = [
                    { id: 'LR-2025-0038', type: 'Casual Leave', dates: 'Mar 12 - Mar 14', status: 'Approved', location: 'System Processed', color: 'green' },
                    { id: 'LR-2025-0040', type: 'Sick Leave', dates: 'Feb 05 - Feb 06', status: 'Approved', location: 'Auto-Approved', color: 'green' },
                    { id: 'LR-2025-0041', type: 'Casual Leave', dates: 'Jan 15 - Jan 15', status: 'Rejected', location: 'Manager Refused', color: 'red' },
                    { id: 'LR-2025-0042', type: 'Casual Leave', dates: 'Apr 12 - Apr 15', status: 'Pending', location: 'Branch Manager Review', color: 'orange' },
                    { id: 'LR-2025-0043', type: 'Casual Leave', dates: 'Mar 20 - Mar 22', status: 'Approved', location: 'System Processed', color: 'green' },
                    { id: 'LR-2025-0044', type: 'Sick Leave', dates: 'Feb 15 - Feb 16', status: 'Approved', location: 'Auto-Approved', color: 'green' }
                  ];
                  const allLeaves = [...submittedLeaves, ...staticHistory];
                  const counts = {
                    Total: allLeaves.length,
                    Approved: allLeaves.filter(l => l.status === 'Approved').length,
                    Pending: allLeaves.filter(l => l.status === 'Pending').length,
                    Rejected: allLeaves.filter(l => l.status === 'Rejected').length
                  };
                  const filtered = allLeaves.filter(l => 
                    historyFilter === 'All Status' || l.status.toLowerCase() === historyFilter.toLowerCase()
                  );

                  return (
                    <>
                      <div className="history-stats-bar">
                        <div className="hist-stat-card">
                           <span className="h-stat-label">Total Requests</span>
                           <span className="h-stat-value">{counts.Total}</span>
                        </div>
                        <div className="hist-stat-card green">
                           <span className="h-stat-label">Approved</span>
                           <span className="h-stat-value">{counts.Approved}</span>
                        </div>
                        <div className="hist-stat-card orange">
                           <span className="h-stat-label">Pending</span>
                           <span className="h-stat-value">{counts.Pending}</span>
                        </div>
                        <div className="hist-stat-card red">
                           <span className="h-stat-label">Rejected</span>
                           <span className="h-stat-value">{counts.Rejected}</span>
                        </div>
                      </div>

                      <div className="history-filters-row">
                        {['All Status', 'Approved', 'Pending', 'Rejected'].map(status => (
                          <div 
                            key={status} 
                            className={`hist-filter-pill ${historyFilter === status ? 'active' : ''}`}
                            onClick={() => setHistoryFilter(status)}
                          >
                            {status}
                          </div>
                        ))}
                      </div>

                      <div className="history-scroll-area">
                        <table className="history-data-table">
                          <thead>
                             <tr>
                                <th>Reference ID</th>
                                <th>Leave Type</th>
                                <th>Period & Duration</th>
                                <th>Current Status</th>
                                <th>Actions</th>
                             </tr>
                          </thead>
                          <tbody>
                            {filtered.length > 0 ? (
                              filtered.map((leave, idx) => (
                                <React.Fragment key={`${leave.id}-${idx}`}>
                                  <tr>
                                     <td><span className="hist-id">{leave.id}</span></td>
                                     <td><strong>{leave.type}</strong></td>
                                     <td>
                                        <div className="hist-dates">{leave.dates}</div>
                                        <div className="hist-sub">3 days</div>
                                     </td>
                                     <td><span className={`status-pill ${leave.color}`}>{leave.status}</span></td>
                                     <td><button className="btn-view-details" onClick={() => setSelectedHistoryDetail(leave)}>Details</button></td>
                                  </tr>
                                </React.Fragment>
                              ))
                            ) : (
                              <tr className="empty-history-row">
                                <td colSpan={5}>
                                  <div className="empty-history-state">
                                    <AlertCircle size={32} />
                                    <p>No records found matching "{historyFilter}"</p>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  );
               })()}
            </div>
            <div className="modal-footer-v">
               <button className="btn-secondary-v" onClick={() => { setIsHistoryModalOpen(false); }}>Close History</button>
               <button 
                  className={`btn-primary-v ${isExporting ? 'exporting' : ''}`} 
                  onClick={() => { 
                    setIsExporting(true);
                    setTimeout(() => {
                       setIsExporting(false);
                       showToast('History PDF generated! Check your downloads.', 'success'); 
                    }, 2000);
                  }}
                  disabled={isExporting}
                >
                  {isExporting ? (
                    <div className="loader-flex">
                      <div className="spinner-sm"></div>
                      <span>Exporting...</span>
                    </div>
                  ) : 'Export to PDF'}
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Leave Detail Modal */}
      {selectedHistoryDetail && (
        <div className="add-staff-overlay">
          <div className="history-modal-container detail-modal-premium">
            <div className="modal-header-v luxury">
               <div className="header-meta">
                  <ClipboardList size={20} color="#2563eb" />
                  <div>
                    <h2>Request Details</h2>
                    <p>Reference: {selectedHistoryDetail.id}</p>
                  </div>
               </div>
               <button className="btn-close-popover" onClick={() => setSelectedHistoryDetail(null)}><X size={18} /></button>
            </div>
            <div className="history-modal-body">
                <div className="detail-content-luxury no-border">
                  <div className="detail-main-layout">
                    <div className="detail-info-pane">
                      <h4>Application Context: {selectedHistoryDetail.id}</h4>
                      <div className="detail-meta-grid-v2">
                        <div className="dm-item-v2"><span>Leave Type</span><strong>{selectedHistoryDetail.type}</strong></div>
                        <div className="dm-item-v2"><span>Period</span><strong>{selectedHistoryDetail.dates}</strong></div>
                        <div className="dm-item-v2"><span>Submission</span><strong>Apr 08, 2025</strong></div>
                        <div className="dm-item-v2"><span>Current Status</span><strong style={{color: selectedHistoryDetail.status === 'Approved' ? '#166534' : selectedHistoryDetail.status === 'Rejected' ? '#991b1b' : '#9a3412'}}>{selectedHistoryDetail.status}</strong></div>
                      </div>
                      <div className="detail-reason-v2">
                        <span>Staff Comment:</span>
                        <p>Detailed request for {selectedHistoryDetail.type.toLowerCase()} from {selectedHistoryDetail.dates}. All current responsibilities and handovers have been documented for review.</p>
                      </div>
                    </div>
                    <div className="detail-timeline-pane">
                      <h4>Approval Flow</h4>
                      <div className="mini-timeline-v2">
                         <div className={`mt-step ${selectedHistoryDetail.status === 'Approved' ? 'pass' : selectedHistoryDetail.status === 'Rejected' ? 'fail' : 'active'}`}>
                            <div className="mt-dot"></div>
                            <div className="mt-data">
                               <span>{selectedHistoryDetail.status === 'Approved' ? 'Final Approval' : selectedHistoryDetail.status === 'Rejected' ? 'Application Rejected' : 'Under Review'}</span>
                               <p>{selectedHistoryDetail.location}</p>
                            </div>
                         </div>
                         <div className="mt-step pass">
                            <div className="mt-dot"></div>
                            <div className="mt-data">
                               <span>Policy verification</span>
                               <p>System automated check passed</p>
                            </div>
                         </div>
                         <div className="mt-step pass">
                            <div className="mt-dot"></div>
                            <div className="mt-data">
                               <span>Request Submitted</span>
                               <p>By Priya Sharma</p>
                            </div>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
            </div>
            <div className="modal-footer-v">
               <button className="btn-secondary-v" onClick={() => setSelectedHistoryDetail(null)}>Close Details</button>
            </div>
          </div>
        </div>
      )}

      {/* View Staff Modal */}
      {selectedStaffForView && (
        <div className="add-staff-overlay" onClick={() => setSelectedStaffForView(null)}>
          <div className="view-staff-modal" onClick={(e) => e.stopPropagation()}>
            <div className="view-modal-header">
              <div className="view-modal-banner"></div>
              <button className="btn-close-view" onClick={() => setSelectedStaffForView(null)}><X size={20} /></button>
              <div className="view-profile-header">
                <div className="view-avatar-wrapper">
                  {selectedStaffForView.img ? (
                    <img src={selectedStaffForView.img} alt="" className="view-avatar" />
                  ) : (
                    <div className={`view-avatar-fallback ${getAvatarBg(selectedStaffForView.name)}`}>
                      {selectedStaffForView.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className={`status-indicator ${selectedStaffForView.status.toLowerCase().replace(' ', '-')}`}></span>
                </div>
                <div className="view-identity">
                  <h2>{selectedStaffForView.name}</h2>
                  <p>{selectedStaffForView.role} • Employee ID: #{selectedStaffForView.staffId}</p>
                </div>
              </div>
            </div>

            <div className="view-modal-body">
              {isViewLoading ? (
                <div className="view-loading">
                  <div className="spinner"></div>
                  <p>Fetching detailed profile...</p>
                </div>
              ) : (
                <div className="view-details-grid">
                  <div className="view-info-section">
                    <h3><User size={16} /> Personal Information</h3>
                    <div className="info-cards-container">
                      <div className="info-mini-card">
                        <label>Email Address</label>
                        <strong>{selectedStaffForView.email}</strong>
                      </div>
                      <div className="info-mini-card">
                        <label>Phone Number</label>
                        <strong>{viewStaffDetails?.phoneNumber || 'Not provided'}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="view-info-section">
                    <h3><Briefcase size={16} /> Employment Details</h3>
                    <div className="info-cards-container">
                      <div className="info-mini-card">
                        <label>Current Status</label>
                        <span className={`status-tag ${selectedStaffForView.status.toLowerCase().replace(' ', '-')}`}>
                          {selectedStaffForView.status}
                        </span>
                      </div>
                      <div className="info-mini-card">
                        <label>Performance</label>
                        <strong>{selectedStaffForView.perf || '98.5% Excellent'}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="view-info-section full-width">
                    <h3><Clock size={16} /> Weekly Schedule</h3>
                    <div className="view-schedule-grid">
                      {viewStaffDetails?.shifts && viewStaffDetails.shifts.length > 0 ? (
                        viewStaffDetails.shifts.map((sh: any, idx: number) => (
                          <div key={idx} className="view-shift-item">
                            <span className="shift-day">{sh.shiftDay}</span>
                            <span className="shift-time">
                              {(() => {
                                const fmt = (t: any) => {
                                  if (!t) return ''
                                  let h = 0, m = '00'
                                  if (Array.isArray(t)) { h = t[0]; m = String(t[1] || 0).padStart(2, '0') }
                                  else if (typeof t === 'string') { const p = t.split(':'); h = parseInt(p[0]); m = p[1] || '00' }
                                  const ampm = h >= 12 ? 'PM' : 'AM'
                                  const h12 = h % 12 || 12
                                  return `${h12}:${m} ${ampm}`
                                }
                                return `${fmt(sh.startTime)} - ${fmt(sh.endTime)}`
                              })()}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="no-shifts">No shifts assigned for this employee.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="view-modal-footer">
              <button className="btn-edit-direct" onClick={() => { 
                const staff = selectedStaffForView;
                setSelectedStaffForView(null);
                openUpdateModal(staff);
              }}>
                Update Profile
              </button>
              <button className="btn-close-modal" onClick={() => setSelectedStaffForView(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`toast-notification toast-${toast.type}`}>
          <div className="toast-icon">
            {toast.type === 'success' && <CheckCircle2 size={18} />}
            {toast.type === 'warning' && <AlertTriangle size={18} />}
            {toast.type === 'info' && <Info size={18} />}
            {toast.type === 'error' && <AlertCircle size={18} />}
          </div>
          <span>{toast.message}</span>
          <button className="toast-close" onClick={() => setToast(null)}><X size={14} /></button>
        </div>
      )}
      </div>
  );
};

export default Staff;