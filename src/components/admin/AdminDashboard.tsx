import React, { useState, useRef, useEffect } from 'react';
import { CMSConfig, Experience, OffRoadPricingConfig } from '../../types';
import { DEFAULT_OFF_ROAD_PRICING, EXPERIENCES, getBuggyPrice, getQuadBikePrice } from '../../data/safaris';
import { DEFAULT_HERO_IMAGE, DEFAULT_PAGE_MEDIA, mergePageMediaWithDefaults } from '../../data/pageMediaDefaults';
import { SeoAuditDashboard } from './SeoAuditDashboard';
import { AdminSession } from '../../utils/adminAuth';
import { PhoenixLogo } from '../icons/PhoenixLogo';
import { B2BIntegrationManager } from './B2BIntegrationManager';
import { KnowledgeBaseTab } from './KnowledgeBaseTab';
import { ToursAvailabilityTab } from './ToursAvailabilityTab';
import { ChatbotManagerTab } from './ChatbotManagerTab';
import { PageMediaManagerTab } from './PageMediaManagerTab';
import { TourEditorDrawer } from './TourEditorDrawer';
import { MaterialIcon } from '../icons/MaterialIcon';

export type { CMSConfig } from '../../types';

export interface AdminBooking {
  id: string;
  voucherCode: string;
  guestName: string;
  phone: string;
  experienceTitle: string;
  date: string;
  timeSlot: string;
  partySize: string;
  totalAED: number;
  hotel: string;
  room: string;
  marshal: string;
  convoyNumber: string;
  status: 'Confirmed' | 'Dispatched' | 'Completed' | 'Pending';
  paymentStatus: 'Paid Online' | 'Cash on Pickup';
}

export interface SiteBackupData {
  version: string;
  exportedAt: string;
  exportedBy: string;
  appletTitle: string;
  dtcmLicense: string;
  cmsConfig: CMSConfig;
  experiences: Experience[];
  offRoadPricing?: OffRoadPricingConfig;
  capacities?: Record<string, { booked: number; max: number }>;
  bookings?: AdminBooking[];
  metadata?: {
    platform: string;
    totalTours: number;
    headquarters: string;
  };
}

export interface BackupSnapshot {
  id: string;
  timestamp: string;
  label: string;
  exportedBy: string;
  toursCount: number;
  data: SiteBackupData;
  type: 'manual' | 'auto-pre-restore' | 'baseline';
}

export interface AdminDashboardProps {
  cmsConfig: CMSConfig;
  onUpdateCmsConfig: (updated: CMSConfig) => void;
  experiences: Experience[];
  onUpdateExperience: (updated: Experience) => void;
  onAddExperience: (newExp: Experience) => void;
  onDeleteExperience: (id: string) => void;
  onSwitchToStorefront: () => void;
  adminSession?: AdminSession | null;
  onSignOut?: () => void;
  onRestoreAll?: (newCmsConfig: CMSConfig, newExperiences: Experience[], newOffRoadPricing?: OffRoadPricingConfig) => void;
  offRoadPricing?: OffRoadPricingConfig;
  onUpdateOffRoadPricing?: (updated: OffRoadPricingConfig) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  cmsConfig,
  onUpdateCmsConfig,
  experiences,
  onUpdateExperience,
  onAddExperience,
  onDeleteExperience,
  onSwitchToStorefront,
  adminSession,
  onSignOut,
  onRestoreAll,
  offRoadPricing,
  onUpdateOffRoadPricing,
}) => {
  // Navigation tabs
  const [activeNav, setActiveNav] = useState<
    'overview-analytics' | 'homepage-cms' | 'page-media' | 'tour-catalog-pricing' | 'tours-availability' | 'b2b-integration' | 'offroad-pricing' | 'bookings-convoys' | 'customer-inquiries-whatsapp' | 'chatbot-settings' | 'chatbot-manager' | 'ai-knowledge-base' | 'seo-audit' | 'backup-restore' | 'settings'
  >('tour-catalog-pricing');

  // Off-Road Pricing local state
  const [localOffRoadPricing, setLocalOffRoadPricing] = useState<OffRoadPricingConfig>(() => {
    if (offRoadPricing) return offRoadPricing;
    const saved = localStorage.getItem('phoenix_offroad_pricing');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error reading saved off-road pricing', e);
      }
    }
    return DEFAULT_OFF_ROAD_PRICING;
  });

  useEffect(() => {
    if (offRoadPricing) {
      setLocalOffRoadPricing(offRoadPricing);
    }
  }, [offRoadPricing]);

  const handleUpdateQuadTier = (
    tierKey: 'quad220cc' | 'quad350cc',
    field: keyof OffRoadPricingConfig['quad220cc'],
    value: number
  ) => {
    const updated: OffRoadPricingConfig = {
      ...localOffRoadPricing,
      [tierKey]: {
        ...localOffRoadPricing[tierKey],
        [field]: value,
      },
    };
    setLocalOffRoadPricing(updated);
    if (onUpdateOffRoadPricing) {
      onUpdateOffRoadPricing(updated);
    }
    localStorage.setItem('phoenix_offroad_pricing', JSON.stringify(updated));
  };

  const handleUpdateBuggyTier = (
    modelKey: 'buggyPolaris' | 'buggyCanAm',
    field: keyof OffRoadPricingConfig['buggyPolaris'],
    value: number
  ) => {
    const updated: OffRoadPricingConfig = {
      ...localOffRoadPricing,
      [modelKey]: {
        ...localOffRoadPricing[modelKey],
        [field]: value,
      },
    };
    setLocalOffRoadPricing(updated);
    if (onUpdateOffRoadPricing) {
      onUpdateOffRoadPricing(updated);
    }
    localStorage.setItem('phoenix_offroad_pricing', JSON.stringify(updated));
  };

  const handleResetOffRoadDefaults = () => {
    setLocalOffRoadPricing(DEFAULT_OFF_ROAD_PRICING);
    if (onUpdateOffRoadPricing) {
      onUpdateOffRoadPricing(DEFAULT_OFF_ROAD_PRICING);
    }
    localStorage.setItem('phoenix_offroad_pricing', JSON.stringify(DEFAULT_OFF_ROAD_PRICING));
    showToast('Off-road machine rates reset to factory defaults.');
  };

  // Mobile navigation drawer state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Search & Filters for Tour Table
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'featured' | 'high'>('all');

  // Hero form local states
  const [heroH1, setHeroH1] = useState(cmsConfig.heroTitle);
  const [heroSub, setHeroSub] = useState(cmsConfig.heroSubtitle);
  const [announcementText, setAnnouncementText] = useState(cmsConfig.announcementTicker);
  const [announcementActive, setAnnouncementActive] = useState(cmsConfig.showAnnouncement);
  const [phoneText, setPhoneText] = useState(cmsConfig.directPhone);
  const [hqText, setHqText] = useState(cmsConfig.headquarters);
  const [editingHq, setEditingHq] = useState(false);

  // Synchronize local states if cmsConfig prop is restored or updated externally
  useEffect(() => {
    setHeroH1(cmsConfig.heroTitle);
    setHeroSub(cmsConfig.heroSubtitle);
    setAnnouncementText(cmsConfig.announcementTicker);
    setAnnouncementActive(cmsConfig.showAnnouncement);
    setPhoneText(cmsConfig.directPhone);
    setHqText(cmsConfig.headquarters);
  }, [cmsConfig]);

  // Drawer modal state for complete tour editing or creating
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'edit' | 'create'>('edit');
  const [selectedTour, setSelectedTour] = useState<Experience | null>(null);
  const [drawerFocusSection, setDrawerFocusSection] = useState<string | undefined>(undefined);

  // Capacity stats mapping
  const [capacities, setCapacities] = useState<Record<string, { booked: number; max: number }>>({
    'evening-desert-safari': { booked: 38, max: 45 },
    'morning-desert-safari': { booked: 12, max: 20 },
    'private-vip-safari': { booked: 4, max: 6 },
    'quad-bike-atv': { booked: 22, max: 25 },
    'can-am-buggy-safari': { booked: 7, max: 8 },
    'dubai-half-day-city-tour': { booked: 28, max: 35 },
    'abu-dhabi-tour-from-dubai': { booked: 18, max: 25 },
    'marina-dhow-cruise': { booked: 32, max: 40 },
  });

  // Mock Bookings Data for "Bookings & Convoys" Tab
  const [bookings, setBookings] = useState<AdminBooking[]>([
    {
      id: 'b1',
      voucherCode: 'PHX-884901',
      guestName: 'Maximilian Sterling',
      phone: '+44 7911 123456',
      experienceTitle: 'Evening Desert Safari',
      date: 'Today',
      timeSlot: '02:30 PM',
      partySize: '4 Adults',
      totalAED: 480,
      hotel: 'Atlantis The Royal, Palm Jumeirah',
      room: 'Ste 1402',
      marshal: 'Captain Rashid (Cruiser #04)',
      convoyNumber: 'Convoy Red Dune A',
      status: 'Confirmed',
      paymentStatus: 'Paid Online',
    },
    {
      id: 'b2',
      voucherCode: 'PHX-884902',
      guestName: 'Elena Rostova',
      phone: '+971 50 987 6543',
      experienceTitle: 'Private Desert Safari VIP',
      date: 'Today',
      timeSlot: '03:00 PM',
      partySize: '2 Adults, 1 Child',
      totalAED: 850,
      hotel: 'Bulgari Resort Dubai, Jumeirah Bay',
      room: 'Villa 09',
      marshal: 'Captain Tariq (VIP Cruiser #01)',
      convoyNumber: 'Royal Oasis Convoy',
      status: 'Dispatched',
      paymentStatus: 'Paid Online',
    },
    {
      id: 'b3',
      voucherCode: 'PHX-884903',
      guestName: 'Klaus & Greta Weber',
      phone: '+49 170 5551234',
      experienceTitle: 'Can-Am Dune Buggy Safari',
      date: 'Today',
      timeSlot: '04:30 PM',
      partySize: '2 Adults',
      totalAED: 1000,
      hotel: 'Address Downtown, Business Bay',
      room: 'Rm 812',
      marshal: 'Marshal Zaid (Lead ATV Buggy)',
      convoyNumber: 'Buggy Quad Squad',
      status: 'Confirmed',
      paymentStatus: 'Cash on Pickup',
    },
    {
      id: 'b4',
      voucherCode: 'PHX-884904',
      guestName: 'Fatima Al-Zahra',
      phone: '+966 55 432 1098',
      experienceTitle: 'Morning Desert Safari',
      date: 'Tomorrow',
      timeSlot: '06:00 AM',
      partySize: '3 Adults',
      totalAED: 1350,
      hotel: 'Jumeirah Al Naseem',
      room: 'Ocean Ste 324',
      marshal: 'Captain Omar (Cruiser #09)',
      convoyNumber: 'Sunrise Convoy',
      status: 'Confirmed',
      paymentStatus: 'Paid Online',
    },
    {
      id: 'b5',
      voucherCode: 'PHX-884905',
      guestName: 'Marcus Vance',
      phone: '+1 415 890 1200',
      experienceTitle: 'Marina Luxury Dhow Cruise',
      date: 'Tonight',
      timeSlot: '08:00 PM',
      partySize: '2 Adults',
      totalAED: 220,
      hotel: 'JW Marriott Marquis, Business Bay',
      room: 'Rm 2410',
      marshal: 'Hostess Layla (Pier 7 Marina)',
      convoyNumber: 'Dhow Ocean Convoy',
      status: 'Confirmed',
      paymentStatus: 'Cash on Pickup',
    },
  ]);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3800);
  };

  // Gmail SMTP Testing
  const [testingSmtp, setTestingSmtp] = useState(false);
  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    try {
      const res = await fetch('/api/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminSession?.email || 'awalgsm@gmail.com' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`✅ Test email dispatched successfully to ${adminSession?.email || 'awalgsm@gmail.com'}!`);
      } else {
        showToast(`❌ SMTP Error: ${data.details || data.error || 'Failed to dispatch'}`);
      }
    } catch (err: any) {
      showToast(`❌ Network Error: ${err.message}`);
    } finally {
      setTestingSmtp(false);
    }
  };

  // --- BACKUP & RESTORE RECOVERY ENGINE ---
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [localSnapshots, setLocalSnapshots] = useState<BackupSnapshot[]>(() => {
    try {
      const stored = localStorage.getItem('phoenix_backup_snapshots');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Error reading stored backup snapshots', e);
    }
    return [
      {
        id: 'baseline-gold-master',
        timestamp: '2026-09-24T12:00:00.000Z',
        label: 'DTCM Factory Gold Baseline Master',
        exportedBy: 'system@phoenixdesertsafari.com',
        toursCount: EXPERIENCES.length,
        type: 'baseline',
        data: {
          version: '1.0.0',
          exportedAt: '2026-09-24T12:00:00.000Z',
          exportedBy: 'system@phoenixdesertsafari.com',
          appletTitle: 'The Phoenix Desert Safari Dubai',
          dtcmLicense: 'EXP-2024-8849',
          cmsConfig: { ...cmsConfig },
          experiences: EXPERIENCES,
        },
      },
    ];
  });

  const [pendingRestore, setPendingRestore] = useState<SiteBackupData | null>(null);
  const [autoBackupBeforeRestore, setAutoBackupBeforeRestore] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [manualSnapshotName, setManualSnapshotName] = useState('');
  const [showManualSnapshotModal, setShowManualSnapshotModal] = useState(false);
  const [showFactoryResetModal, setShowFactoryResetModal] = useState(false);
  const [selectedSnapshotForDetails, setSelectedSnapshotForDetails] = useState<BackupSnapshot | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Construct current point-in-time backup object
  const createCurrentBackupPayload = (label?: string): SiteBackupData => {
    return {
      version: '1.2.0',
      exportedAt: new Date().toISOString(),
      exportedBy: adminSession?.email || 'awalgsm@gmail.com',
      appletTitle: 'The Phoenix Desert Safari Dubai',
      dtcmLicense: 'EXP-2024-8849',
      cmsConfig: {
        ...cmsConfig,
        heroTitle: heroH1,
        heroSubtitle: heroSub,
        announcementTicker: announcementText,
        showAnnouncement: announcementActive,
        directPhone: phoneText,
        headquarters: hqText,
      },
      experiences: experiences,
      capacities: capacities,
      bookings: bookings,
      metadata: {
        platform: 'Vite React AI Studio SPA',
        totalTours: experiences.length,
        headquarters: hqText,
      },
    };
  };

  // Save snapshot to browser local storage
  const saveLocalSnapshot = (
    backup: SiteBackupData,
    label: string,
    type: 'manual' | 'auto-pre-restore' | 'baseline' = 'manual'
  ) => {
    try {
      const snap: BackupSnapshot = {
        id: `snap-${Date.now()}`,
        timestamp: new Date().toISOString(),
        label,
        exportedBy: backup.exportedBy,
        toursCount: backup.experiences.length,
        data: backup,
        type,
      };
      const updated = [snap, ...localSnapshots.filter((s) => s.id !== snap.id)].slice(0, 15);
      setLocalSnapshots(updated);
      localStorage.setItem('phoenix_backup_snapshots', JSON.stringify(updated));
      return snap;
    } catch (e) {
      console.warn('Failed saving local snapshot', e);
      return null;
    }
  };

  // Remove a local rollback snapshot
  const deleteLocalSnapshot = (id: string) => {
    if (id === 'baseline-gold-master') {
      showToast('The DTCM Factory Baseline cannot be deleted.');
      return;
    }
    const updated = localSnapshots.filter((s) => s.id !== id);
    setLocalSnapshots(updated);
    try {
      localStorage.setItem('phoenix_backup_snapshots', JSON.stringify(updated));
    } catch {}
    showToast('Snapshot removed from local storage.');
  };

  // Export and download full JSON backup file
  const handleExportBackup = (label?: string) => {
    setIsExporting(true);
    try {
      const payload = createCurrentBackupPayload(label);
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const datePart = new Date().toISOString().slice(0, 10);
      const timePart = new Date().toTimeString().slice(0, 5).replace(':', '');
      a.href = url;
      a.download = `phoenix-safari-backup-${datePart}-${timePart}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      saveLocalSnapshot(payload, label || `Manual JSON Export (${datePart})`, 'manual');
      showToast('Backup file downloaded & saved to local recovery points.');
    } catch (err) {
      showToast('Failed to export backup. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  // Take a local manual snapshot point
  const handleCreateManualSnapshot = () => {
    const label =
      manualSnapshotName.trim() ||
      `Manual Snapshot (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
    const payload = createCurrentBackupPayload(label);
    saveLocalSnapshot(payload, label, 'manual');
    setShowManualSnapshotModal(false);
    setManualSnapshotName('');
    showToast(`Snapshot "${label}" created successfully.`);
  };

  // Parse and validate uploaded backup JSON file
  const processBackupFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
      showToast('Please upload a valid JSON backup file (.json).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const trimmed = text ? text.trim() : '';

        if (!trimmed) {
          throw new Error('The selected backup file is empty.');
        }

        if (trimmed.startsWith('<') || trimmed.toLowerCase().startsWith('<!doctype')) {
          throw new Error('The file contains HTML web markup instead of valid JSON backup data.');
        }

        let parsed: any;
        try {
          parsed = JSON.parse(trimmed);
        } catch (jsonErr: any) {
          throw new Error(`Syntax error in JSON format: ${jsonErr.message}`);
        }

        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Root JSON structure must be an object.');
        }

        if (!parsed.cmsConfig && !parsed.experiences) {
          throw new Error('Backup must contain either cmsConfig or experiences.');
        }

        if (parsed.experiences && !Array.isArray(parsed.experiences)) {
          throw new Error('experiences must be an array.');
        }

        const normalized: SiteBackupData = {
          version: parsed.version || '1.0.0',
          exportedAt: parsed.exportedAt || new Date().toISOString(),
          exportedBy: parsed.exportedBy || 'Unknown Administrator',
          appletTitle: parsed.appletTitle || 'The Phoenix Desert Safari Dubai',
          dtcmLicense: parsed.dtcmLicense || 'EXP-2024-8849',
          cmsConfig: parsed.cmsConfig || { ...cmsConfig },
          experiences: Array.isArray(parsed.experiences) ? parsed.experiences : experiences,
          capacities: parsed.capacities || capacities,
          bookings: Array.isArray(parsed.bookings) ? parsed.bookings : bookings,
          metadata: parsed.metadata,
        };

        setPendingRestore(normalized);
        showToast('Backup verified! Please review snapshot details to confirm restore.');
      } catch (err: any) {
        showToast(`Corrupted or invalid backup file: ${err.message || 'Check JSON format'}`);
      }
    };
    reader.readAsText(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processBackupFile(file);
    e.target.value = '';
  };

  // Execute confirmation of restore
  const handleConfirmRestore = () => {
    if (!pendingRestore) return;

    try {
      if (autoBackupBeforeRestore) {
        const currentPayload = createCurrentBackupPayload('Auto-Snapshot Before Restore');
        saveLocalSnapshot(currentPayload, 'Auto-Snapshot Before Restore', 'auto-pre-restore');
      }

      // Update CMS config
      if (pendingRestore.cmsConfig) {
        onUpdateCmsConfig(pendingRestore.cmsConfig);
        setHeroH1(pendingRestore.cmsConfig.heroTitle || heroH1);
        setHeroSub(pendingRestore.cmsConfig.heroSubtitle || heroSub);
        setAnnouncementText(pendingRestore.cmsConfig.announcementTicker || announcementText);
        setAnnouncementActive(pendingRestore.cmsConfig.showAnnouncement ?? announcementActive);
        setPhoneText(pendingRestore.cmsConfig.directPhone || phoneText);
        setHqText(pendingRestore.cmsConfig.headquarters || hqText);
      }

      // Update experiences catalog
      if (pendingRestore.experiences && Array.isArray(pendingRestore.experiences)) {
        if (onRestoreAll && pendingRestore.cmsConfig) {
          onRestoreAll(pendingRestore.cmsConfig, pendingRestore.experiences);
        } else {
          pendingRestore.experiences.forEach((exp) => onUpdateExperience(exp));
        }
      }

      if (pendingRestore.capacities) {
        setCapacities(pendingRestore.capacities);
      }

      if (pendingRestore.bookings && Array.isArray(pendingRestore.bookings)) {
        setBookings(pendingRestore.bookings);
      }

      const tourCount = pendingRestore.experiences?.length || experiences.length;
      showToast(`Website restored! ${tourCount} tours & CMS settings now active.`);
      setPendingRestore(null);
    } catch (e: any) {
      showToast(`Error restoring backup: ${e.message}`);
    }
  };

  // Factory reset back to standard baseline
  const handleFactoryReset = () => {
    const currentPayload = createCurrentBackupPayload('Auto-Snapshot Before Factory Reset');
    saveLocalSnapshot(currentPayload, 'Auto-Snapshot Before Factory Reset', 'auto-pre-restore');

    const defaultCms: CMSConfig = {
      heroTitle: 'The dunes by day. Dinner under the stars.',
      heroSubtitle:
        'Evening desert safari from AED 120 — Lahbab red dune bashing, sandboarding, camel ride and BBQ dinner at the camp. Pay on arrival.',
      heroImage: DEFAULT_HERO_IMAGE,
      announcementTicker:
        'Direct Tour Operator • Free Home & Hotel Pickup Across Dubai | Instant Confirmation',
      showAnnouncement: true,
      defaultBookingExperience: 'evening-desert-safari',
      directPhone: '+971 56 150 5270',
      headquarters: 'DAMAC XL Tower - Business Bay, Dubai',
      whatsappWebhook: 'UltraMsg v2.4 (Active Webhook)',
      pageMedia: DEFAULT_PAGE_MEDIA,
    };

    if (onRestoreAll) {
      onRestoreAll(defaultCms, EXPERIENCES, DEFAULT_OFF_ROAD_PRICING);
    } else {
      onUpdateCmsConfig(defaultCms);
      EXPERIENCES.forEach((e) => onUpdateExperience(e));
    }

    setHeroH1(defaultCms.heroTitle);
    setHeroSub(defaultCms.heroSubtitle);
    setAnnouncementText(defaultCms.announcementTicker);
    setAnnouncementActive(defaultCms.showAnnouncement);
    setPhoneText(defaultCms.directPhone);
    setHqText(defaultCms.headquarters);

    setShowFactoryResetModal(false);
    showToast(`Factory baseline restored. Original ${EXPERIENCES.length} tours, photos & settings active.`);
  };

  // Open Edit Drawer for an existing tour (supports 'photos', 'itinerary', or general edit)
  const handleOpenEdit = (tour: Experience, focusSection?: string) => {
    setSelectedTour(tour);
    setDrawerMode('edit');
    setDrawerFocusSection(focusSection);
    setIsDrawerOpen(true);
  };

  // Open Drawer to create a new tour
  const handleOpenCreate = () => {
    setSelectedTour(null);
    setDrawerMode('create');
    setDrawerFocusSection(undefined);
    setIsDrawerOpen(true);
  };

  // Save completed tour from TourEditorDrawer
  const handleSaveTourDrawer = (savedTour: Experience) => {
    if (drawerMode === 'edit') {
      onUpdateExperience(savedTour);
      showToast(`Updated "${savedTour.title}" (AED ${savedTour.priceAED}) across storefront & catalog!`);
    } else {
      onAddExperience(savedTour);
      setCapacities((prev) => ({
        ...prev,
        [savedTour.id]: { booked: 0, max: 30 },
      }));
      showToast(`Created new tour "${savedTour.title}"!`);
    }
    setIsDrawerOpen(false);
  };

  const handleAdjustSelectedTourCapacity = (delta: number) => {
    if (!selectedTour) return;
    setCapacities((prev) => {
      const current = prev[selectedTour.id] || { booked: 10, max: 30 };
      const nextMax = Math.max(5, Math.min(150, current.max + delta));
      return {
        ...prev,
        [selectedTour.id]: { ...current, max: nextMax },
      };
    });
  };

  // Duplicate Tour
  const handleDuplicateTour = (tour: Experience) => {
    const newId = tour.id + '-copy-' + Math.floor(Math.random() * 1000);
    const duplicated: Experience = {
      ...tour,
      id: newId,
      title: `${tour.title} (Duplicate)`,
      badge: 'Popular',
    };
    onAddExperience(duplicated);
    setCapacities((prev) => ({
      ...prev,
      [newId]: { booked: 5, max: 25 },
    }));
    showToast(`Duplicated "${tour.title}". Ready for editing.`);
  };

  // Toggle Featured status directly in table
  const handleToggleFeatured = (tour: Experience) => {
    const updated: Experience = {
      ...tour,
      featured: !tour.featured,
    };
    onUpdateExperience(updated);
    showToast(`"${tour.title}" featured status set to: ${!tour.featured ? 'ACTIVE' : 'OFF'}`);
  };

  // Save CMS Hero and Announcement changes
  const handlePublishCMS = () => {
    const mergedMedia = mergePageMediaWithDefaults(cmsConfig.pageMedia);
    onUpdateCmsConfig({
      ...cmsConfig,
      heroTitle: heroH1,
      heroSubtitle: heroSub,
      announcementTicker: announcementText,
      showAnnouncement: announcementActive,
      directPhone: phoneText,
      headquarters: hqText,
      pageMedia: {
        ...mergedMedia,
        routePages: {
          ...mergedMedia.routePages,
          '/': {
            ...mergedMedia.routePages['/'],
            heroTitle: heroH1,
            heroSubtitle: heroSub,
          },
        },
      },
    });
    showToast('Published CMS changes! Live Storefront now updated in real-time.');
  };

  // Filtered tours for table
  const filteredTours = experiences.filter((tour) => {
    const matchesCategory =
      selectedCategory === 'all' ||
      (selectedCategory === 'safaris' && tour.category === 'desert-safaris') ||
      (selectedCategory === 'buggies' && tour.category === 'buggies') ||
      (selectedCategory === 'city' && tour.category === 'city-tours') ||
      (selectedCategory === 'vip' && (tour.category === 'private-convoys' || tour.badge?.includes('VIP')));

    const query = searchQuery.toLowerCase();
    const matchesSearch =
      tour.title.toLowerCase().includes(query) ||
      tour.category.toLowerCase().includes(query) ||
      tour.badge?.toLowerCase().includes(query);

    let matchesStatus = true;
    if (statusFilter === 'featured') {
      matchesStatus = !!tour.featured;
    } else if (statusFilter === 'high') {
      const cap = capacities[tour.id];
      matchesStatus = !!cap && cap.booked / cap.max >= 0.8;
    }

    return matchesCategory && matchesSearch && matchesStatus;
  });

  return (
    <div className="bg-[#171410] text-[#EDE6DA] font-sans min-h-screen flex antialiased overflow-x-clip selection:bg-amber-100 selection:text-amber-900">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-[999] flex items-center justify-between sm:justify-start gap-3 px-4 sm:px-5 py-3.5 rounded-xl bg-[#100E0A] text-white shadow-2xl border border-amber-500/40 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center gap-2.5 min-w-0">
            <MaterialIcon name="check_circle" className="text-[22px] text-amber-400 shrink-0" />
            <span className="text-xs font-semibold break-words">{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-[#968A76] hover:text-white text-xs shrink-0 p-1">
            ✕
          </button>
        </div>
      )}

      {/* MOBILE SLIDE-OUT MENU DRAWER (Mobile & Tablet) */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>

          {/* Drawer Canvas */}
          <div className="relative w-80 max-w-[85vw] bg-[#171410] h-full shadow-2xl z-10 flex flex-col justify-between py-5 px-4 overflow-y-auto animate-in slide-in-from-left duration-300">
            <div className="flex flex-col gap-4">
              {/* Header with Brand & Close Button */}
              <div className="flex items-center justify-between pb-3 border-b border-[#3A3122]/40">
                <div
                  className="flex items-center gap-2.5 cursor-pointer"
                  onClick={() => {
                    onSwitchToStorefront();
                    setIsMobileMenuOpen(false);
                  }}
                  title="Switch to Storefront"
                >
                  <PhoenixLogo className="h-8 w-auto" />
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-8 h-8 rounded-lg bg-[#1B1712] flex items-center justify-center text-[#B8AB98] hover:text-[#EDE6DA]"
                  aria-label="Close menu drawer"
                >
                  <MaterialIcon name="close" className="text-[20px]" />
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="flex flex-col gap-1">
                {[
                  { id: 'chatbot-settings', label: 'Chatbot Settings', icon: 'smart_toy', badge: 'AI Config' },
                  { id: 'chatbot-manager', label: 'Chatbot Transcripts', icon: 'forum', badge: 'Live Logs' },
                  { id: 'ai-knowledge-base', label: 'AI Knowledge Base', icon: 'psychology', badge: 'Live' },
                  { id: 'homepage-cms', label: 'Homepage CMS & Showcase', icon: 'view_quilt', badge: 'Live' },
                  { id: 'page-media', label: 'Page Photos & Media', icon: 'photo_library', badge: 'All Pages' },
                  { id: 'tour-catalog-pricing', label: 'Tour Pricing & Slots', icon: 'explore', badge: `${experiences.length} Tours` },
                  { id: 'tours-availability', label: 'Tours Availability & Slots', icon: 'calendar_month', badge: 'Bulk' },
                  { id: 'b2b-integration', label: 'B2B Supplier & API Sync', icon: 'hub', badge: 'Agency #1650' },
                  { id: 'offroad-pricing', label: 'Off-Road Machine Rates', icon: 'sports_motorsports', badge: 'Per Vehicle' },
                  { id: 'bookings-convoys', label: 'Bookings & Convoys', icon: 'directions_car', badge: '18 Active' },
                  { id: 'customer-inquiries-whatsapp', label: 'WhatsApp Inquiries Desk', icon: 'chat', badge: 'Bot Active' },
                  { id: 'seo-audit', label: 'Technical SEO Audit', icon: 'travel_explore', badge: '98/100' },
                  { id: 'backup-restore', label: 'Backup & Restore Vault', icon: 'settings_backup_restore', badge: 'Safe' },
                  { id: 'overview-analytics', label: 'Overview & Analytics', icon: 'analytics', badge: null },
                  { id: 'settings', label: 'Settings & Security', icon: 'settings', badge: null },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveNav(item.id as any);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-lg text-xs font-semibold transition-all text-left cursor-pointer ${
                      activeNav === item.id
                        ? 'bg-[#8A6D2F] text-white shadow-sm'
                        : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <MaterialIcon name={item.icon} className="text-[19px]" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                          activeNav === item.id ? 'bg-white/20 text-white' : 'bg-[#1B1712] text-[#C9A24B]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            {/* Mobile Drawer Footer with Operator Session & Quick Actions */}
            <div className="flex flex-col gap-2.5 pt-3 border-t border-[#3A3122]/40">
              <div className="p-3 rounded-xl bg-[#100E0A] text-white flex flex-col gap-1 shadow-md border border-amber-500/30">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Operator Auth
                  </span>
                  <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-mono font-bold">DTCM-PRO</span>
                </div>
                <div className="text-xs font-semibold text-[#E3DACB] truncate" title={adminSession?.email || 'awalgsm@gmail.com'}>
                  {adminSession?.email || 'awalgsm@gmail.com'}
                </div>
                <div className="text-[10px] text-[#968A76] flex items-center justify-between">
                  <span>Super Administrator</span>
                  <span className="text-emerald-400 font-medium">Verified Active</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSwitchToStorefront();
                    setIsMobileMenuOpen(false);
                  }}
                  className="py-2.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-[#EDE6DA] text-xs font-bold text-center hover:bg-[#1B1712] transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-2xs"
                >
                  <MaterialIcon name="open_in_new" className="text-[16px] text-[#C9A24B]" />
                  <span>Storefront</span>
                </button>
                {onSignOut && (
                  <button
                    type="button"
                    onClick={() => {
                      onSignOut();
                      setIsMobileMenuOpen(false);
                    }}
                    className="py-2.5 rounded-lg bg-red-950/80 hover:bg-red-900 text-red-200 border border-red-800/40 text-xs font-bold text-center transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-2xs"
                  >
                    <MaterialIcon name="lock" className="text-[15px]" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FIXED SIDEBAR (W-72) - DESKTOP ONLY */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-72 bg-[#171410] border-r border-[#2E2820] z-50 flex-col justify-between py-5 px-3 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col gap-3 flex-1 min-h-0">
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-3 py-1 cursor-pointer shrink-0" onClick={onSwitchToStorefront} title="Click to view Storefront">
            <PhoenixLogo className="h-8 w-auto" />
          </div>

          <div className="px-3 shrink-0">
            <div className="h-px w-full bg-[#3A3122]/40"></div>
          </div>

          {/* Navigation Links - Fully Scrollable */}
          <nav className="flex flex-col gap-1 overflow-y-auto flex-1 pr-1">
            <button
              onClick={() => setActiveNav('overview-analytics')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'overview-analytics'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <MaterialIcon name="analytics" className="text-[20px]" />
              Overview &amp; Analytics
            </button>

            <button
              onClick={() => setActiveNav('homepage-cms')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'homepage-cms'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <MaterialIcon name="view_quilt" className="text-[20px]" />
              Homepage CMS
            </button>

            <button
              onClick={() => setActiveNav('page-media')}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'page-media'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <div className="flex items-center gap-3">
                <MaterialIcon name="photo_library" className="text-[20px]" />
                <span>Page Photos &amp; Media</span>
              </div>
              <span
                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                  activeNav === 'page-media' ? 'bg-white/20 text-white' : 'bg-[#2A2118] text-[#C9A24B]'
                }`}
              >
                All Pages
              </span>
            </button>

            <button
              onClick={() => setActiveNav('tour-catalog-pricing')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'tour-catalog-pricing'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <MaterialIcon name="explore" className="text-[20px]" />
              Tour Catalog &amp; Pricing
            </button>

            <button
              onClick={() => setActiveNav('tours-availability')}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'tours-availability'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <div className="flex items-center gap-3">
                <MaterialIcon name="calendar_month" className="text-[20px]" />
                <span>Tours Availability</span>
              </div>
              <span
                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                  activeNav === 'tours-availability' ? 'bg-white/20 text-white' : 'bg-[#1B2A20] text-emerald-300'
                }`}
              >
                Bulk
              </span>
            </button>

            <button
              onClick={() => setActiveNav('b2b-integration')}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'b2b-integration'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <div className="flex items-center gap-3">
                <MaterialIcon name="hub" className="text-[20px]" />
                <span>B2B Supplier &amp; API Sync</span>
              </div>
              <span
                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                  activeNav === 'b2b-integration' ? 'bg-white/20 text-white' : 'bg-[#241E16] text-blue-800'
                }`}
              >
                78+ Live
              </span>
            </button>

            <button
              onClick={() => setActiveNav('offroad-pricing')}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'offroad-pricing'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <div className="flex items-center gap-3">
                <MaterialIcon name="sports_motorsports" className="text-[20px]" />
                <span>Off-Road Machine Rates</span>
              </div>
              <span
                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                  activeNav === 'offroad-pricing' ? 'bg-white/20 text-white' : 'bg-[#2A2118] text-[#C9A24B]'
                }`}
              >
                Vehicles
              </span>
            </button>

            <button
              onClick={() => setActiveNav('bookings-convoys')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'bookings-convoys'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <MaterialIcon name="directions_car" className="text-[20px]" />
              Bookings &amp; Convoys
            </button>

            <button
              onClick={() => setActiveNav('customer-inquiries-whatsapp')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'customer-inquiries-whatsapp'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <MaterialIcon name="chat" className="text-[20px]" />
              Customer Inquiries &amp; WhatsApp
            </button>

            <button
              onClick={() => setActiveNav('chatbot-settings')}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'chatbot-settings'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <div className="flex items-center gap-3">
                <MaterialIcon name="smart_toy" className="text-[20px]" />
                <span>Chatbot Settings</span>
              </div>
              <span
                className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                  activeNav === 'chatbot-settings' ? 'bg-white/20 text-white' : 'bg-[#2A2118] text-[#C9A24B]'
                }`}
              >
                AI Setup
              </span>
            </button>

            <button
              onClick={() => setActiveNav('chatbot-manager')}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'chatbot-manager'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <div className="flex items-center gap-3">
                <MaterialIcon name="forum" className="text-[20px]" />
                <span>Chatbot Transcripts</span>
              </div>
              <span
                className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                  activeNav === 'chatbot-manager' ? 'bg-white/20 text-white' : 'bg-[#1B2A20] text-emerald-300'
                }`}
              >
                Live
              </span>
            </button>

            <button
              onClick={() => setActiveNav('ai-knowledge-base')}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'ai-knowledge-base'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <div className="flex items-center gap-3">
                <MaterialIcon name="psychology" className="text-[20px]" />
                <span>AI Knowledge Base</span>
              </div>
              <span
                className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                  activeNav === 'ai-knowledge-base' ? 'bg-white/20 text-white' : 'bg-[#2A2118] text-[#C9A24B]'
                }`}
              >
                Active
              </span>
            </button>

            <button
              onClick={() => setActiveNav('seo-audit')}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'seo-audit'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <div className="flex items-center gap-3">
                <MaterialIcon name="travel_explore" className="text-[20px]" />
                <span>SEO &amp; Search Audit</span>
              </div>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                activeNav === 'seo-audit' ? 'bg-white/20 text-white' : 'bg-[#1B2A20] text-emerald-300'
              }`}>
                98%
              </span>
            </button>

            <button
              onClick={() => setActiveNav('backup-restore')}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'backup-restore'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <div className="flex items-center gap-3">
                <MaterialIcon name="settings_backup_restore" className="text-[20px]" />
                <span>Backup &amp; Restore</span>
              </div>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  activeNav === 'backup-restore' ? 'bg-white/20 text-white' : 'bg-[#2A2118] text-[#C9A24B]'
                }`}
              >
                Safe
              </span>
            </button>

            <button
              onClick={() => setActiveNav('settings')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left cursor-pointer ${
                activeNav === 'settings'
                  ? 'bg-[#8A6D2F] text-white shadow-sm'
                  : 'text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA]'
              }`}
            >
              <MaterialIcon name="settings" className="text-[20px]" />
              Settings
            </button>
          </nav>
        </div>

        {/* Sidebar Footer: Fleet Operations & Operator Session */}
        <div className="flex flex-col gap-3 px-3">
          {/* Authenticated Admin Operator Card */}
          <div className="p-3 rounded-xl bg-[#100E0A] text-white flex flex-col gap-1.5 shadow-md border border-amber-500/30">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Operator Auth
              </span>
              <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-mono font-bold">DTCM-PRO</span>
            </div>
            <div className="text-xs font-semibold text-[#E3DACB] truncate" title={adminSession?.email || 'awalgsm@gmail.com'}>
              {adminSession?.email || 'awalgsm@gmail.com'}
            </div>
            <div className="text-[10px] text-[#968A76] flex items-center justify-between">
              <span>Super Administrator</span>
              <span className="text-emerald-400 font-medium">Verified Active</span>
            </div>
            <div className="pt-2 border-t border-[#2E2820] flex items-center gap-2 mt-1">
              <button
                type="button"
                onClick={onSwitchToStorefront}
                className="flex-1 py-1.5 rounded bg-[#171410] hover:bg-stone-700 text-[#E3DACB] text-[11px] font-semibold text-center transition-colors cursor-pointer"
                title="View customer storefront"
              >
                Storefront
              </button>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex-1 py-1.5 rounded bg-red-950/80 hover:bg-red-900 text-red-200 border border-red-800/40 text-[11px] font-semibold text-center transition-colors cursor-pointer flex items-center justify-center gap-1"
                  title="Lock and sign out of admin session"
                >
                  <MaterialIcon name="lock" className="text-[13px]" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#1B1712] border border-[#2E2820] flex flex-col gap-1.5 shadow-xs">
            <span className="text-[10px] font-bold text-[#B8AB98] uppercase tracking-wider">Fleet Operations</span>
            <div className="flex items-center justify-between text-[#EDE6DA] text-xs">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="h-2 w-2 rounded-full bg-[#8A6D2F] animate-pulse"></span>
                18 Convoys Active
              </span>
              <span className="font-bold text-[#C9A24B]">94%</span>
            </div>
            <div className="w-full bg-[#2E2820] h-1.5 rounded-full overflow-hidden mt-1">
              <div className="bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] h-full rounded-full" style={{ width: '94%' }}></div>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT CANVAS */}
      <div className="pl-0 lg:pl-72 flex-1 flex flex-col min-w-0">
        {/* FIXED TOP HEADER (Responsive for Mobile & Desktop) */}
        <header className="fixed top-0 left-0 lg:left-72 right-0 h-16 sm:h-20 bg-[#171410]/90 backdrop-blur-xl border-b border-[#2E2820] shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40">
          {/* Mobile Header Bar (< lg) */}
          <div className="flex lg:hidden items-center justify-between h-16 px-4 gap-2 w-full">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="w-10 h-10 flex items-center justify-center rounded-lg text-[#B8AB98] hover:text-[#C9A24B] hover:bg-[#1B1712] transition-colors cursor-pointer"
                aria-label="Open menu drawer"
              >
                <MaterialIcon name="menu" className="text-[24px]" />
              </button>
              <div className="flex items-center gap-2 min-w-0">
                <PhoenixLogo className="h-7 w-auto" />
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1B1712] text-[#C9A24B] shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#6E5626] animate-pulse"></span>
                <span className="text-[10px] font-bold tracking-wide uppercase">DTCM</span>
              </div>
              <button
                type="button"
                onClick={() => showToast('All 18 desert convoys operating safely on schedule.')}
                className="relative w-9 h-9 flex items-center justify-center rounded-lg text-[#B8AB98] hover:text-[#EDE6DA] transition-colors"
                title="Notifications"
              >
                <MaterialIcon name="notifications" className="text-[20px]" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#8A6D2F]"></span>
              </button>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="w-8 h-8 rounded-full bg-[#8A6D2F] text-white flex items-center justify-center font-bold text-xs ring-2 ring-[#2A2118] cursor-pointer shadow-xs"
                title={adminSession?.email || 'awalgsm@gmail.com'}
              >
                A
              </button>
            </div>
          </div>

          {/* Desktop Header Bar (>= lg) */}
          <div className="hidden lg:flex h-20 w-full px-8 items-center justify-between gap-6">
            {/* Search Input */}
            <div className="flex items-center gap-4 flex-1 max-w-lg">
              <div className="relative w-full">
                <MaterialIcon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B8AB98] text-[20px]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tours, guest vouchers, convoys..."
                  className="w-full pl-10 pr-4 py-2 bg-[#1B1712] rounded-lg text-sm text-[#EDE6DA] placeholder:text-[#B8AB98]/80 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#C9A24B] transition-all border border-transparent focus:border-[#C9A24B]"
                />
              </div>
            </div>

            {/* Header Right Cluster */}
            <div className="flex items-center gap-4 sm:gap-5">
              {/* DTCM Sync Badge */}
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1B1712] text-[#EDE6DA] text-xs font-semibold">
                <span className="h-2 w-2 rounded-full bg-[#8A6D2F]"></span>
                <span className="tracking-wide">DTCM Online Sync Active</span>
              </div>

              {/* Add New Tour CTA */}
              <button
                type="button"
                onClick={handleOpenCreate}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer active:scale-98"
              >
                <MaterialIcon name="add" className="text-[18px]" />
                <span>+ Add New Tour</span>
              </button>

              {/* Notification Bell */}
              <button
                type="button"
                onClick={() => showToast('All 18 desert convoys operating safely on schedule.')}
                className="relative p-2 rounded-lg text-[#B8AB98] hover:bg-[#1B1712] hover:text-[#EDE6DA] transition-all cursor-pointer"
                title="Notifications"
              >
                <MaterialIcon name="notifications" className="text-[22px]" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#8A6D2F]"></span>
              </button>

              {/* Profile Chip & Sign Out */}
              <div className="flex items-center gap-3 pl-2 border-l border-[#3A3122]/40">
                <div className="flex flex-col text-right hidden sm:flex">
                  <span className="text-xs font-bold text-[#EDE6DA]">
                    {adminSession?.name || 'Awal'}
                  </span>
                  <span className="text-[10px] text-[#C9A24B] font-semibold truncate max-w-[150px]" title={adminSession?.email || 'awalgsm@gmail.com'}>
                    {adminSession?.email || 'awalgsm@gmail.com'}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-full bg-[#8A6D2F] text-white flex items-center justify-center shadow-xs font-bold text-xs" title="Super Admin">
                  A
                </div>
                {onSignOut && (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#211B14] hover:bg-[#2A1714] text-[#CFC4B2] hover:text-red-300 border border-[#2E2820] text-xs font-semibold transition-colors cursor-pointer ml-1"
                    title="Sign Out of Admin Portal"
                  >
                    <MaterialIcon name="logout" className="text-[16px]" />
                    <span className="hidden lg:inline">Sign Out</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* INNER SCROLLABLE CONTENT */}
        <main className="pt-20 lg:pt-24 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-16 w-full max-w-[1400px]">
          {/* Sub-header Breadcrumb & Direct Action Ribbon */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 sm:pb-6">
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 text-[#B8AB98] text-[10px] sm:text-[11px] font-bold tracking-wider uppercase mb-1 flex-wrap">
                <span className="hover:text-[#C9A24B] cursor-pointer transition-colors" onClick={() => setActiveNav('homepage-cms')}>
                  Admin Portal
                </span>
                <MaterialIcon name="chevron_right" className="text-[14px]" />
                <span className="text-[#C9A24B]">
                  {activeNav === 'homepage-cms'
                    ? 'Homepage CMS & Tour Inventory'
                    : activeNav === 'page-media'
                    ? 'All Pages Photos & Media Library'
                    : activeNav === 'tour-catalog-pricing'
                    ? 'Tour Catalog & Pricing Matrix'
                    : activeNav === 'tours-availability'
                    ? 'Tours Availability & Bulk Slot Engine'
                    : activeNav === 'bookings-convoys'
                    ? 'Bookings & Convoy Dispatch'
                    : activeNav === 'customer-inquiries-whatsapp'
                    ? 'WhatsApp & Inquiries Desk'
                    : activeNav === 'overview-analytics'
                    ? 'Operations & Revenue Analytics'
                    : activeNav === 'seo-audit'
                    ? 'SEO Audit & Search Engine Dominance'
                    : activeNav === 'backup-restore'
                    ? 'System Backup & Disaster Recovery'
                    : activeNav === 'ai-knowledge-base'
                    ? 'AI Concierge Tour Knowledge Base'
                    : activeNav === 'chatbot-settings'
                    ? 'AI Chatbot Settings & Persona Directives'
                    : activeNav === 'chatbot-manager'
                    ? 'AI Chatbot & Live Transcripts'
                    : 'System & DTCM Settings'}
                </span>
              </div>
              <h1 className="font-serif font-bold text-xl sm:text-2xl lg:text-3xl text-[#EDE6DA] tracking-tight leading-tight">
                {activeNav === 'homepage-cms'
                  ? 'Expeditions & Showcase Manager'
                  : activeNav === 'page-media'
                  ? 'Page Photos & Visual Media Studio'
                  : activeNav === 'tour-catalog-pricing'
                  ? 'Tour Pricing & Capacity Matrix'
                  : activeNav === 'tours-availability'
                  ? 'Tours Availability & Bulk Slot Manager'
                  : activeNav === 'bookings-convoys'
                  ? 'Live Booking Vouchers & Convoys'
                  : activeNav === 'customer-inquiries-whatsapp'
                  ? 'Guest WhatsApp Concierge Desk'
                  : activeNav === 'overview-analytics'
                  ? 'Daily Revenue & Performance Metrics'
                  : activeNav === 'seo-audit'
                  ? 'Live Technical SEO Audit & Competitor Intelligence'
                  : activeNav === 'backup-restore'
                  ? 'System Backup & Disaster Recovery Vault'
                  : activeNav === 'ai-knowledge-base'
                  ? 'AI Knowledge Base File & Calculation Engine'
                  : activeNav === 'chatbot-settings'
                  ? 'Chatbot Settings, Welcome Message & Instructions'
                  : activeNav === 'chatbot-manager'
                  ? 'Chatbot Management & Visitor Conversations'
                  : 'Company Profile & Compliance Settings'}
              </h1>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1B1712] shadow-xs text-xs font-semibold text-[#EDE6DA]">
                <MaterialIcon name="verified_user" className="text-[16px] text-[#C9A24B]" />
                <span>DTCM Permit #EXP-2024-8849</span>
              </div>

              {/* Quick Backup Action */}
              <button
                type="button"
                onClick={() => handleExportBackup('Quick Header Export')}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B1712] border border-[#2E2820] text-[#EDE6DA] text-xs font-bold uppercase tracking-wider shadow-xs hover:bg-[#1B1712] transition-all cursor-pointer"
                title="Download full site JSON backup"
              >
                <MaterialIcon name="download" className="text-[16px] text-[#C9A24B]" />
                <span>Backup</span>
              </button>

              {/* Quick Restore Vault Action */}
              <button
                type="button"
                onClick={() => setActiveNav('backup-restore')}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider shadow-xs transition-all cursor-pointer ${
                  activeNav === 'backup-restore'
                    ? 'bg-[#8A6D2F] text-white'
                    : 'bg-[#1B1712] border border-[#2E2820] text-[#EDE6DA] hover:bg-[#1B1712]'
                }`}
                title="Open Backup & Restore Recovery Vault"
              >
                <MaterialIcon name="settings_backup_restore" className="text-[16px]" />
                <span>Restore Vault</span>
              </button>

              {/* Toggle to Live Storefront */}
              <button
                type="button"
                onClick={onSwitchToStorefront}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B1712] border border-[#2E2820] text-[#EDE6DA] text-xs font-bold uppercase tracking-wider shadow-xs hover:bg-[#1B1712] transition-all cursor-pointer"
                title="Switch to customer storefront view"
              >
                <MaterialIcon name="open_in_new" className="text-[16px] text-[#C9A24B]" />
                <span>Storefront</span>
              </button>

              {/* Publish CMS Button */}
              <button
                type="button"
                onClick={handlePublishCMS}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] text-white text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg hover:opacity-95 transition-all cursor-pointer"
              >
                <MaterialIcon name="publish" className="text-[16px]" />
                <span>Publish Updates</span>
              </button>
            </div>
          </div>

          {/* KPI BENTO GRID (4 Cards) */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-6 sm:mb-8">
            {/* Card 1: Active Inventory */}
            <div className="relative overflow-hidden rounded-xl bg-[#1B1712] border border-[#2E2820] p-5 shadow-xs hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#B8AB98] uppercase tracking-wider">Active Inventory</span>
                  <span className="font-serif font-bold text-3xl text-[#EDE6DA] mt-1">{experiences.length} Tours</span>
                </div>
                <div className="w-11 h-11 rounded-xl bg-[#2A2118] flex items-center justify-center text-[#C9A24B]">
                  <MaterialIcon name="travel_explore" className="text-[24px]" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1B1712] text-[#EDE6DA] text-[11px] font-semibold">
                  <span className="h-2 w-2 rounded-full bg-[#8A6D2F]"></span>
                  100% DTCM Compliant
                </span>
                <span className="text-[11px] text-[#B8AB98] font-medium">{experiences.length}/{experiences.length} Indexed</span>
              </div>
            </div>

            {/* Card 2: Today's Bookings */}
            <div className="relative overflow-hidden rounded-xl bg-[#1B1712] border border-[#2E2820] p-5 shadow-xs hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#B8AB98] uppercase tracking-wider">Today's Desert Bookings</span>
                  <span className="font-serif font-bold text-3xl text-[#EDE6DA] mt-1">
                    42 <span className="text-sm font-normal text-[#B8AB98]">Guests</span>
                  </span>
                </div>
                <div className="w-11 h-11 rounded-xl bg-[#2A2118] flex items-center justify-center text-[#A73A00]">
                  <MaterialIcon name="payments" className="text-[24px]" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-bold text-[#EDE6DA]">
                  AED 38,450 <span className="font-normal text-[#B8AB98] text-xs">GMV</span>
                </span>
                <span className="inline-flex items-center text-[#C9A24B] text-xs font-bold">
                  <MaterialIcon name="trending_up" className="text-[16px]" /> +18.4%
                </span>
              </div>
            </div>

            {/* Card 3: Conversion Rate */}
            <div className="relative overflow-hidden rounded-xl bg-[#1B1712] border border-[#2E2820] p-5 shadow-xs hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#B8AB98] uppercase tracking-wider">Homepage Conversion</span>
                  <span className="font-serif font-bold text-3xl text-[#EDE6DA] mt-1">4.82%</span>
                </div>
                <div className="w-11 h-11 rounded-xl bg-[#CCE5FF] flex items-center justify-center text-[#C9A24B]">
                  <MaterialIcon name="ads_click" className="text-[24px]" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-[#B8AB98] text-[11px]">
                <span className="text-[#C9A24B] font-bold">2,180 visits</span>
                <span>•</span>
                <span>105 WhatsApp chats</span>
              </div>
            </div>

            {/* Card 4: ATV / Buggy Fleet */}
            <div className="relative overflow-hidden rounded-xl bg-[#1B1712] border border-[#2E2820] p-5 shadow-xs hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold text-[#B8AB98] uppercase tracking-wider">ATV / Buggy Fleet</span>
                  <span className="font-serif font-bold text-3xl text-[#EDE6DA] mt-1">
                    14 / 16 <span className="text-sm font-normal text-[#B8AB98]">Active</span>
                  </span>
                </div>
                <div className="w-11 h-11 rounded-xl bg-[#1B1712] flex items-center justify-center text-[#EDE6DA]">
                  <MaterialIcon name="two_wheeler" className="text-[24px]" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#8A6D2F]"></span>
                  <span className="text-[11px] text-[#B8AB98]">2 in Scheduled Tune-up</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#1B1712] text-[#EDE6DA] font-bold">87.5% util.</span>
              </div>
            </div>
          </section>

          {/* VIEW TAB 1: HOMEPAGE CMS (Shown in Image 1.png) */}
          {activeNav === 'homepage-cms' && (
            <>
              {/* SECTION 2: HERO SHOWCASE & TRUST ARCHITECTURE (Split Panel) */}
              <section className="mb-10 flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-6 rounded-full bg-[#8A6D2F]"></div>
                    <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#EDE6DA]">
                      Hero Showcase &amp; Trust Architecture
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#B8AB98]">Live Experience Cache: Active</span>
                    <span className="h-2 w-2 rounded-full bg-[#8A6D2F] animate-pulse"></span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left 7 Cols: Hero Banner & Quick Booking Controller */}
                  <div className="lg:col-span-7 flex flex-col gap-5 bg-[#1B1712] rounded-xl p-6 border border-[#2E2820] shadow-xs">
                    <div className="flex items-center justify-between pb-3">
                      <div className="flex items-center gap-2">
                        <MaterialIcon name="panorama" className="text-[#C9A24B] text-[20px]" />
                        <span className="text-sm font-bold text-[#EDE6DA]">Primary Storefront Hero Banner</span>
                      </div>
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#1B1712] text-[#B8AB98]">
                        Desktop + Mobile Viewport
                      </span>
                    </div>

                    {/* Banner Media Preview */}
                    <div className="relative w-full h-56 rounded-lg overflow-hidden group shadow-inner border border-[#3A3122]/50">
                      <div
                        className="w-full h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                        style={{ backgroundImage: `url('${cmsConfig.heroImage}')` }}
                      ></div>
                      <div className="absolute inset-0 bg-gradient-to-t from-[#100E0A]/90 via-[#100E0A]/30 to-transparent flex flex-col justify-end p-5">
                        <div className="flex items-center justify-between w-full">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-[#FFDCC3] uppercase tracking-wider">Live Background Asset</span>
                            <span className="font-serif font-bold text-lg text-white">Dune Drift Golden Hour 4K</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setActiveNav('page-media')}
                              className="px-3 py-1.5 rounded-lg bg-[#171410]/95 backdrop-blur text-[#EDE6DA] text-xs font-bold hover:bg-[#211B14] shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <MaterialIcon name="photo_library" className="text-[16px]" /> Replace Visual
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const mergedMedia = mergePageMediaWithDefaults(cmsConfig.pageMedia);
                                const order: ('light' | 'medium' | 'dark')[] = ['light', 'medium', 'dark'];
                                const current = mergedMedia.heroScrimStrength || 'medium';
                                const nextStrength = order[(order.indexOf(current) + 1) % order.length];
                                onUpdateCmsConfig({
                                  ...cmsConfig,
                                  pageMedia: {
                                    ...mergedMedia,
                                    heroScrimStrength: nextStrength,
                                  },
                                });
                                showToast(`Hero contrast scrim updated to: ${nextStrength.toUpperCase()}`);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#8A6D2F] text-white text-xs font-bold hover:bg-[#8A6D2F] shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <MaterialIcon name="tune" className="text-[16px]" /> Scrim:{' '}
                              {(cmsConfig.pageMedia?.heroScrimStrength || 'medium').toUpperCase()}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Hero Headline & Copy Form */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#B8AB98]">Hero Main Title (H1)</label>
                        <input
                          type="text"
                          value={heroH1}
                          onChange={(e) => setHeroH1(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-[#EDE6DA] text-xs font-medium focus:bg-white focus:ring-2 focus:ring-[#C9A24B] focus:outline-none transition-all border border-[#2E2820]"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-[#B8AB98]">Hero Subtitle &amp; Booking CTA</label>
                        <input
                          type="text"
                          value={heroSub}
                          onChange={(e) => setHeroSub(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-[#EDE6DA] text-xs font-medium focus:bg-white focus:ring-2 focus:ring-[#C9A24B] focus:outline-none transition-all border border-[#2E2820]"
                        />
                      </div>
                    </div>

                    {/* Announcement Ribbon & Quick Search Bar Settings */}
                    <div className="pt-2 flex flex-col gap-4">
                      <div className="p-4 rounded-lg bg-[#1B1712] border border-[#2E2820] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <MaterialIcon name="campaign" className="text-[#C9A24B] text-[22px]" />
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-[#EDE6DA]">Announcement Ticker</span>
                            <input
                              type="text"
                              value={announcementText}
                              onChange={(e) => setAnnouncementText(e.target.value)}
                              className="text-xs text-[#B8AB98] bg-transparent border-b border-[#3A3122] focus:border-[#C9A24B] focus:outline-none py-0.5"
                            />
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer self-start sm:self-auto">
                          <input
                            type="checkbox"
                            checked={announcementActive}
                            onChange={(e) => setAnnouncementActive(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-[#2E2820] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#8A6D2F]"></div>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-3 rounded-lg bg-[#171410] border border-[#2E2820] flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-[#B8AB98] uppercase tracking-wider">Default Booking Widget Selector</span>
                            <span className="text-xs font-bold text-[#EDE6DA]">Evening Desert Safari</span>
                          </div>
                          <MaterialIcon name="tune" className="text-[#C9A24B] text-[20px]" />
                        </div>
                        <div className="p-3 rounded-lg bg-[#171410] border border-[#2E2820] flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-[#B8AB98] uppercase tracking-wider">Dynamic Multi-Currency Sync</span>
                            <span className="text-xs font-bold text-[#EDE6DA]">AED, USD, EUR, GBP (Active)</span>
                          </div>
                          <span className="h-2.5 w-2.5 rounded-full bg-[#8A6D2F]"></span>
                        </div>
                      </div>

                      {/* Direct Save & Publish Action Bar */}
                      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#2E2820]">
                        <div className="flex items-center gap-2 text-xs text-[#B8AB98]">
                          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span>Changes auto-saved locally. Click Publish to update live storefront.</span>
                        </div>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <button
                            type="button"
                            onClick={handlePublishCMS}
                            className="w-full sm:w-auto px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] text-white text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
                          >
                            <MaterialIcon name="publish" className="text-[16px]" />
                            <span>Save &amp; Publish Changes</span>
                          </button>
                          <button
                            type="button"
                            onClick={onSwitchToStorefront}
                            className="px-3 py-2.5 rounded-lg bg-[#1B1712] hover:bg-[#1B1712] text-[#EDE6DA] text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            title="View customer homepage"
                          >
                            <MaterialIcon name="open_in_new" className="text-[16px]" />
                            <span className="hidden sm:inline">View Site</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right 5 Cols: Social Proof & Business Information Matrix */}
                  <div className="lg:col-span-5 flex flex-col gap-5">
                    <div className="bg-[#1B1712] rounded-xl p-6 border border-[#2E2820] shadow-xs flex flex-col justify-between h-full">
                      <div>
                        <div className="flex items-center justify-between pb-4">
                          <div className="flex items-center gap-2">
                            <MaterialIcon name="verified" className="text-[#C9A24B] text-[22px]" />
                            <span className="text-sm font-bold text-[#EDE6DA]">Social Proof Engine</span>
                          </div>
                          <span className="text-[11px] text-[#C9A24B] font-semibold flex items-center gap-1">
                            <MaterialIcon name="autorenew" className="text-[14px]" /> Synced 12m ago
                          </span>
                        </div>

                        {/* Reputation Card Preview */}
                        <div className="p-4 rounded-xl bg-[#171410] border border-[#2E2820] flex items-center gap-4 mb-4">
                          <div className="w-14 h-14 rounded-xl bg-[#1B1712] shadow-xs border border-[#3A3122] flex flex-col items-center justify-center shrink-0">
                            <span className="font-serif font-bold text-xl text-[#EDE6DA] leading-none">5.0</span>
                            <div className="flex text-[#C9A24B] text-[12px] mt-1">
                              {[1, 2, 3, 4, 5].map((i) => (
                                <MaterialIcon name="star" key={i} className="text-[13px]" style={{ fontVariationSettings:"'FILL' 1" }} />
                              ))}
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-[#EDE6DA]">Google Verified Merchant</span>
                              <span className="px-2 py-0.5 rounded bg-[#1B1712] text-[10px] font-bold text-[#B8AB98]">Live</span>
                            </div>
                            <span className="text-xs text-[#B8AB98] mt-0.5">Rated Excellent across 1,840+ verified passenger feedbacks</span>
                          </div>
                        </div>

                        {/* Business Information Matrix */}
                        <div className="flex flex-col gap-3">
                          {/* Physical HQ */}
                          <div className="flex items-center justify-between p-3 rounded-lg bg-[#1B1712] border border-[#2E2820]">
                            <div className="flex items-center gap-3">
                              <MaterialIcon name="location_on" className="text-[#B8AB98] text-[20px]" />
                              <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-[#B8AB98] uppercase tracking-wider">Physical Headquarters</span>
                                {editingHq ? (
                                  <input
                                    type="text"
                                    value={hqText}
                                    onChange={(e) => setHqText(e.target.value)}
                                    onBlur={() => setEditingHq(false)}
                                    autoFocus
                                    className="text-xs font-bold text-[#EDE6DA] bg-[#1B1712] px-2 py-1 rounded border border-[#C9A24B]"
                                  />
                                ) : (
                                  <span className="text-xs font-bold text-[#EDE6DA]">{hqText}</span>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setEditingHq(!editingHq)}
                              className="text-[#C9A24B] hover:text-[#C9A24B] p-1 cursor-pointer"
                              title="Edit address"
                            >
                              <MaterialIcon name="edit" className="text-[18px]" />
                            </button>
                          </div>

                          {/* Direct Booking Line */}
                          <div className="flex items-center justify-between p-3 rounded-lg bg-[#1B1712] border border-[#2E2820]">
                            <div className="flex items-center gap-3">
                              <MaterialIcon name="call" className="text-[#B8AB98] text-[20px]" />
                              <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-[#B8AB98] uppercase tracking-wider">Direct Booking Line &amp; Concierge</span>
                                <input
                                  type="text"
                                  value={phoneText}
                                  onChange={(e) => setPhoneText(e.target.value)}
                                  className="text-xs font-bold text-[#EDE6DA] bg-transparent border-0 p-0 focus:outline-none focus:underline"
                                />
                              </div>
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-[#2A2118] text-[#2F1500] font-bold">24/7 Priority</span>
                          </div>

                          {/* Automated WhatsApp Bot API */}
                          <div className="flex items-center justify-between p-3 rounded-lg bg-[#1B1712] border border-[#2E2820]">
                            <div className="flex items-center gap-3">
                              <MaterialIcon name="chat" className="text-[#B8AB98] text-[20px]" />
                              <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-[#B8AB98] uppercase tracking-wider">Automated WhatsApp Bot API</span>
                                <span className="text-xs font-bold text-[#EDE6DA]">UltraMsg v2.4 (Active Webhook)</span>
                              </div>
                            </div>
                            <span className="h-2.5 w-2.5 rounded-full bg-[#8A6D2F]"></span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#2E2820] flex items-center justify-between">
                        <span className="text-xs text-[#B8AB98]">Instant Confirmation Engine:</span>
                        <span className="text-xs text-[#C9A24B] font-bold">Guaranteed within 45s</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* SECTION 3: TOUR CATALOG & SLOT INVENTORY (Full Interactive Data Table) */}
              <section className="flex flex-col gap-5 mb-8">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-6 rounded-full bg-[#8A6D2F]"></div>
                    <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#EDE6DA]">Tour Catalog &amp; Slot Inventory</h2>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#1B1712] text-[#B8AB98] font-bold">
                      {experiences.length} Curated Packages
                    </span>
                  </div>

                  {/* Search & Bulk Filter Ribbon */}
                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                    <div className="relative w-full sm:w-auto sm:min-w-[240px] flex-1">
                      <MaterialIcon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8AB98] text-[18px]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter tours, ATVs, packages..."
                        className="w-full pl-9 pr-4 py-2 min-h-[40px] rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs text-[#EDE6DA] placeholder:text-[#B8AB98]/80 focus:outline-none focus:ring-1 focus:ring-[#C9A24B] shadow-xs"
                      />
                    </div>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as 'all' | 'featured' | 'high')}
                      className="w-full sm:w-auto px-3 py-2 min-h-[40px] rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-semibold text-[#EDE6DA] focus:outline-none shadow-xs cursor-pointer"
                    >
                      <option value="all">All Operational Statuses</option>
                      <option value="featured">Featured On Homepage Only</option>
                      <option value="high">High Demand (&gt;80% booked)</option>
                    </select>

                    <button
                      type="button"
                      onClick={handleOpenCreate}
                      className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold shadow-xs transition-all cursor-pointer shrink-0"
                    >
                      <MaterialIcon name="add" className="text-[18px]" /> Create Experience
                    </button>
                  </div>
                </div>

                {/* Category Filter Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shadow-xs transition-all cursor-pointer ${
                      selectedCategory === 'all'
                        ? 'bg-[#8A6D2F] text-white'
                        : 'bg-[#1B1712] text-[#B8AB98] hover:text-[#EDE6DA] border border-[#2E2820]'
                    }`}
                  >
                    All Tours ({experiences.length})
                  </button>
                  <button
                    onClick={() => setSelectedCategory('safaris')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shadow-xs transition-all cursor-pointer ${
                      selectedCategory === 'safaris'
                        ? 'bg-[#8A6D2F] text-white'
                        : 'bg-[#1B1712] text-[#B8AB98] hover:text-[#EDE6DA] border border-[#2E2820]'
                    }`}
                  >
                    Desert Safaris ({experiences.filter((t) => t.category === 'desert-safaris').length})
                  </button>
                  <button
                    onClick={() => setSelectedCategory('buggies')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shadow-xs transition-all cursor-pointer ${
                      selectedCategory === 'buggies'
                        ? 'bg-[#8A6D2F] text-white'
                        : 'bg-[#1B1712] text-[#B8AB98] hover:text-[#EDE6DA] border border-[#2E2820]'
                    }`}
                  >
                    Buggies &amp; Quad ATVs ({experiences.filter((t) => t.category === 'buggies').length})
                  </button>
                  <button
                    onClick={() => setSelectedCategory('city')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shadow-xs transition-all cursor-pointer ${
                      selectedCategory === 'city'
                        ? 'bg-[#8A6D2F] text-white'
                        : 'bg-[#1B1712] text-[#B8AB98] hover:text-[#EDE6DA] border border-[#2E2820]'
                    }`}
                  >
                    City Excursions ({experiences.filter((t) => t.category === 'city-tours').length})
                  </button>
                  <button
                    onClick={() => setSelectedCategory('vip')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shadow-xs transition-all cursor-pointer ${
                      selectedCategory === 'vip'
                        ? 'bg-[#8A6D2F] text-white'
                        : 'bg-[#1B1712] text-[#B8AB98] hover:text-[#EDE6DA] border border-[#2E2820]'
                    }`}
                  >
                    VIP &amp; Private ({experiences.filter((t) => t.category === 'private-convoys' || t.badge?.includes('VIP')).length})
                  </button>
                </div>

                {/* Main Data Container: Mobile Cards (md:hidden) & Desktop Table (hidden md:block) */}

                {/* 1. Mobile Cards View (Optimized for touch screens) */}
                <div className="md:hidden flex flex-col gap-3.5">
                  {filteredTours.map((tour) => {
                    const cap = capacities[tour.id] || { booked: 15, max: 25 };
                    const percentage = Math.round((cap.booked / cap.max) * 100);
                    const isHighDemand = percentage >= 80;

                    return (
                      <div
                        key={tour.id}
                        className="bg-[#1B1712] p-3.5 rounded-xl border border-[#2E2820] shadow-xs flex flex-col gap-3"
                      >
                        <div className="flex gap-3">
                          <div className="relative w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-[#1B1712] border border-[#2E2820]">
                            <img src={tour.image} alt={tour.altText} className="w-full h-full object-cover" />
                            {tour.badge && (
                              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#2A2118] text-[#370E00] text-[9px] uppercase font-bold tracking-tight">
                                {tour.badge}
                              </span>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-1">
                              <h3 className="font-bold text-sm text-[#EDE6DA] leading-tight line-clamp-1">{tour.title}</h3>
                              <div className="text-right shrink-0">
                                <span className="font-serif font-bold text-sm text-[#C9A24B] block leading-tight">
                                  AED {tour.priceAED}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-[#B8AB98] line-clamp-1 mt-0.5">{tour.subtitle}</p>
                            <div className="flex items-center gap-2 mt-1.5 text-[#B8AB98] text-[11px]">
                              <span className="flex items-center gap-0.5">
                                <MaterialIcon name="schedule" className="text-[13px] text-[#C9A24B]" />
                                {tour.duration}
                              </span>
                              <span>•</span>
                              <span className="flex items-center gap-0.5">
<MaterialIcon name="departure_board" className="text-[13px] text-[#C9A24B]" />
                                {tour.departureTime || 'Daily Slot'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Capacity Bar & Touch Controls */}
                        <div className="pt-2 bg-[#171410] p-2.5 rounded-lg flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between text-[11px] mb-1">
                              <span className="text-[#EDE6DA] font-semibold">Booked {cap.booked}/{cap.max} Guests</span>
                              <span className={`font-bold ${isHighDemand ? 'text-[#C9A24B]' : 'text-[#C9A24B]'}`}>
                                {percentage}%
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-[#1B1712] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${isHighDemand ? 'bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F]' : 'bg-[#8A6D2F]'}`}
                                style={{ width: `${Math.min(percentage, 100)}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(tour, 'photos')}
                              className="px-2 py-1 rounded-lg bg-[#1B1712] border border-[#2E2820] flex items-center gap-1 text-[#EDE6DA] font-bold text-[10px] shadow-2xs hover:bg-[#2A2118] cursor-pointer"
                              title="Edit Primary Photo & Gallery"
                            >
                              <MaterialIcon name="photo_library" className="text-[14px] text-[#C9A24B]" />
                              <span>Photos ({1 + (tour.galleryImages?.length || 0)})</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(tour, 'itinerary')}
                              className="px-2 py-1 rounded-lg bg-[#2A2118] border border-[#C9A24B]/20 flex items-center gap-1 text-[#2F1500] font-bold text-[10px] shadow-2xs hover:bg-[#FFCBB0] cursor-pointer"
                              title="Edit & Add Itinerary Steps"
                            >
                              <MaterialIcon name="route" className="text-[14px]" />
                              <span>Itinerary ({tour.itinerary?.length || 0})</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(tour)}
                              className="w-8 h-8 rounded-lg bg-[#1B1712] border border-[#2E2820] flex items-center justify-center text-[#EDE6DA] hover:text-[#C9A24B] shadow-2xs cursor-pointer"
                              title="Complete Tour Editor"
                            >
                              <MaterialIcon name="edit" className="text-[16px]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(tour)}
                              className={`w-8 h-8 rounded-lg border flex items-center justify-center shadow-2xs ${
                                tour.featured ? 'bg-[#2A2118] border-[#C9A24B]/40 text-[#C9A24B]' : 'bg-[#1B1712] border-[#2E2820] text-[#968A76]'
                              }`}
                              title={tour.featured ? 'Featured on storefront' : 'Not featured'}
                            >
                              <MaterialIcon name="star" className="text-[16px]" style={{ fontVariationSettings: tour.featured ?"'FILL' 1" :"'FILL' 0" }} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicateTour(tour)}
                              className="w-8 h-8 rounded-lg bg-[#1B1712] border border-[#2E2820] flex items-center justify-center text-[#B8AB98] hover:text-[#EDE6DA] shadow-2xs"
                              title="Duplicate tour"
                            >
                              <MaterialIcon name="content_copy" className="text-[16px]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 2. Desktop Table View (Hidden on mobile) */}
                <div className="hidden md:block overflow-hidden rounded-xl bg-[#1B1712] border border-[#2E2820] shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-[#171410] text-[11px] font-bold text-[#B8AB98] uppercase tracking-wider border-b border-[#2E2820]">
                          <th className="py-3.5 px-5">Experience Title</th>
                          <th className="py-3.5 px-4">Category &amp; Duration</th>
                          <th className="py-3.5 px-4">Base Rate (AED)</th>
                          <th className="py-3.5 px-4">Departure &amp; Timing</th>
                          <th className="py-3.5 px-4">Today's Capacity</th>
                          <th className="py-3.5 px-4 text-center">CMS Featured</th>
                          <th className="py-3.5 px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2E2820] text-xs text-[#EDE6DA]">
                        {filteredTours.map((tour) => {
                          const cap = capacities[tour.id] || { booked: 15, max: 25 };
                          const percentage = Math.round((cap.booked / cap.max) * 100);
                          const isHighDemand = percentage >= 80;

                          return (
                            <tr key={tour.id} className="hover:bg-[#171410]/60 transition-colors">
                              {/* Experience Title & Thumbnail */}
                              <td className="py-4 px-5">
                                <div className="flex items-center gap-3">
                                  <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-[#1B1712] border border-[#2E2820]">
                                    <img src={tour.image} alt={tour.altText} className="w-full h-full object-cover" />
                                  </div>
                                  <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-sm text-[#EDE6DA]">{tour.title}</span>
                                      {tour.badge && (
                                        <span className="px-2 py-0.5 rounded-full bg-[#2A2118] text-[#370E00] text-[10px] font-bold">
                                          {tour.badge}
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[#B8AB98] text-xs line-clamp-1 max-w-xs">{tour.subtitle}</span>
                                  </div>
                                </div>
                              </td>

                              {/* Category & Duration */}
                              <td className="py-4 px-4">
                                <div className="flex flex-col">
                                  <span className="font-bold text-[#EDE6DA]">{tour.categoryLabel}</span>
                                  <span className="text-[#B8AB98] text-[11px]">{tour.duration}</span>
                                </div>
                              </td>

                              {/* Base Rate */}
                              <td className="py-4 px-4">
                                <div className="flex flex-col">
                                  <span className="font-serif font-bold text-base text-[#C9A24B]">AED {tour.priceAED}</span>
                                  <span className="text-[10px] text-[#B8AB98]">
                                    {tour.category === 'private-convoys' ? 'Per Vehicle' : 'Per Person'}
                                  </span>
                                </div>
                              </td>

                              {/* Departure & Timing */}
                              <td className="py-4 px-4">
                                <div className="flex flex-col">
                                  <span className="font-medium text-[#EDE6DA]">{tour.departureTime || 'Daily Slot'}</span>
                                  <span className="text-[11px] text-[#C9A24B] font-semibold">
                                    {tour.hotelPickup ? 'Pickup from Hotel/Residence' : 'Base Camp Meeting'}
                                  </span>
                                </div>
                              </td>

                              {/* Today's Capacity */}
                              <td className="py-4 px-4">
                                <div className="flex flex-col gap-1 w-36">
                                  <div className="flex justify-between text-[11px]">
                                    <span className="font-bold text-[#EDE6DA]">{cap.booked} / {cap.max} booked</span>
                                    <span className={`font-bold ${isHighDemand ? 'text-[#C9A24B]' : 'text-[#C9A24B]'}`}>
                                      {percentage}%
                                    </span>
                                  </div>
                                  <div className="h-2 w-full bg-[#1B1712] rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full ${isHighDemand ? 'bg-[#8A6D2F]' : 'bg-[#8A6D2F]'}`}
                                      style={{ width: `${Math.min(percentage, 100)}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </td>

                              {/* CMS Featured Toggle */}
                              <td className="py-4 px-4 text-center">
                                <input
                                  type="checkbox"
                                  checked={!!tour.featured}
                                  onChange={() => handleToggleFeatured(tour)}
                                  className="h-4 w-4 rounded text-[#C9A24B] focus:ring-[#C9A24B] cursor-pointer accent-[#C9A24B]"
                                />
                              </td>

                              {/* Action Buttons */}
                              <td className="py-4 px-5 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEdit(tour, 'photos')}
                                    className="px-2.5 py-1 rounded-lg bg-[#1B1712] hover:bg-[#2A2118] border border-[#2E2820] text-[#EDE6DA] font-bold text-[11px] transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                                    title="Edit Primary Photo & Gallery"
                                  >
                                    <MaterialIcon name="photo_library" className="text-[15px] text-[#C9A24B]" />
                                    <span>Photos ({1 + (tour.galleryImages?.length || 0)})</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEdit(tour, 'itinerary')}
                                    className="px-2.5 py-1 rounded-lg bg-[#2A2118] hover:bg-[#FFCBB0] border border-[#C9A24B]/20 text-[#2F1500] font-bold text-[11px] transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                                    title="Edit Highlights & Itinerary"
                                  >
                                    <MaterialIcon name="route" className="text-[15px]" />
                                    <span>Itinerary ({tour.itinerary?.length || 0})</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEdit(tour)}
                                    className="px-2.5 py-1 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white font-bold text-[11px] transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                                    title="Complete Tour Editor"
                                  >
                                    <MaterialIcon name="edit" className="text-[15px]" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDuplicateTour(tour)}
                                    className="p-1.5 rounded-lg bg-[#1B1712] hover:bg-[#1B1712] text-[#B8AB98] hover:text-[#EDE6DA] transition-colors cursor-pointer"
                                    title="Duplicate Package"
                                  >
                                    <MaterialIcon name="content_copy" className="text-[18px]" />
                                  </button>
                                  {experiences.length > 3 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (confirm(`Remove "${tour.title}" from catalog?`)) {
                                          onDeleteExperience(tour.id);
                                          showToast(`Deleted "${tour.title}".`);
                                        }
                                      }}
                                      className="p-1.5 rounded-lg bg-[#1B1712] hover:bg-[#2A1714] text-[#B8AB98] hover:text-red-400 transition-colors cursor-pointer"
                                      title="Delete Experience"
                                    >
                                      <MaterialIcon name="delete" className="text-[18px]" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination / Inventory Footer */}
                  <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-[#171410] border-t border-[#2E2820] gap-3">
                    <span className="text-xs text-[#B8AB98]">
                      Showing {filteredTours.length} of {experiences.length} Active Tours • All changes sync directly to the homepage &amp; WhatsApp Bot API
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled
                        className="px-3 py-1.5 rounded bg-[#1B1712] text-xs font-semibold text-[#B8AB98] disabled:opacity-50"
                      >
                        Previous
                      </button>
                      <span className="text-xs px-2 text-[#EDE6DA] font-bold">Page 1 of 1</span>
                      <button
                        type="button"
                        disabled
                        className="px-3 py-1.5 rounded bg-[#1B1712] text-xs font-semibold text-[#B8AB98] disabled:opacity-50"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* VIEW TAB: ALL PAGES PHOTOS & MEDIA STUDIO */}
          {activeNav === 'page-media' && (
            <PageMediaManagerTab
              cmsConfig={cmsConfig}
              onUpdateCmsConfig={onUpdateCmsConfig}
              onNotify={showToast}
              onSwitchToStorefront={onSwitchToStorefront}
            />
          )}

          {/* VIEW TAB 2: TOUR CATALOG & PRICING */}
          {activeNav === 'tour-catalog-pricing' && (
            <div className="space-y-6">
              <div className="bg-[#1B1712] p-6 rounded-xl border border-[#2E2820] shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-serif font-bold text-lg text-[#EDE6DA]">Complete Tour Catalog &amp; Pricing Matrix</h3>
                    <p className="text-xs text-[#B8AB98]">Edit every tour photo, multi-image gallery, price, pickup logistics, highlights, and timeline.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveNav('page-media')}
                      className="px-3.5 py-2 rounded-lg bg-[#1B1712] hover:bg-[#1B1712] border border-[#2E2820] text-[#EDE6DA] text-xs font-bold cursor-pointer flex items-center gap-1.5"
                    >
                      <MaterialIcon name="photo_library" className="text-[16px] text-[#C9A24B]" />
                      <span>Edit All Page Photos</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenCreate}
                      className="px-4 py-2 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
                    >
                      <MaterialIcon name="add" className="text-[16px]" />
                      <span>Add New Tour</span>
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="rounded-xl bg-[#171410] border border-[#2E2820] overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-md transition-shadow">
                      <div>
                        <div className="relative h-36 w-full bg-[#2A231A] overflow-hidden group cursor-pointer" onClick={() => handleOpenEdit(exp, 'photos')}>
                          <img src={exp.image} alt={exp.altText} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
                          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-bold bg-[#2A2118] text-[#2F1500]">{exp.badge || exp.categoryLabel}</span>
                          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-semibold flex items-center gap-1">
                            <MaterialIcon name="photo_camera" className="text-[13px]" />
                            {1 + (exp.galleryImages?.length || 0)} photo{exp.galleryImages?.length ? 's' : ''}
                          </span>
                        </div>
                        <div className="p-4">
                          <span className="text-[10px] font-bold text-[#C9A24B] uppercase">{exp.categoryLabel}</span>
                          <h4 className="font-bold text-sm text-[#EDE6DA] mt-0.5 line-clamp-1">{exp.title}</h4>
                          <div className="my-2 flex items-baseline gap-2">
                            <span className="font-serif font-bold text-2xl text-[#C9A24B]">AED {exp.priceAED}</span>
                            <span className="text-xs text-[#B8AB98]">{exp.priceUnit || 'From'}</span>
                          </div>
                          <p className="text-xs text-[#B8AB98] line-clamp-2">{exp.description}</p>
                        </div>
                      </div>
                      <div className="px-4 pb-4 pt-3 border-t border-[#2E2820] flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[11px] text-[#B8AB98] font-medium">{exp.duration}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(exp, 'photos')}
                            className="text-[11px] font-bold text-[#B8AB98] hover:text-[#C9A24B] cursor-pointer flex items-center gap-1 px-2 py-1 rounded bg-[#1B1712] border border-[#2E2820]"
                          >
                            <MaterialIcon name="image" className="text-[14px]" />
                            <span>Photos</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(exp, 'itinerary')}
                            className="text-[11px] font-bold text-[#B8AB98] hover:text-[#C9A24B] cursor-pointer flex items-center gap-1 px-2 py-1 rounded bg-[#1B1712] border border-[#2E2820]"
                          >
                            <MaterialIcon name="route" className="text-[14px]" />
                            <span>{exp.itinerary?.length || 0} Steps</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(exp)}
                            className="text-[11px] font-bold text-white bg-[#8A6D2F] hover:bg-[#8A6D2F] cursor-pointer px-2.5 py-1 rounded"
                          >
                            Complete Edit
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW TAB: OFF-ROAD MACHINE RATES (QUAD & DUNE BUGGY VEHICLE PRICING) */}
          {activeNav === 'offroad-pricing' && (
            <div className="space-y-6">
              {/* Header Banner */}
              <div className="bg-[#1B1712] p-6 rounded-2xl border border-[#2E2820] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2A2118] to-[#2A2118] text-[#C9A24B] flex items-center justify-center shrink-0 shadow-xs">
                    <MaterialIcon name="sports_motorsports" className="text-[28px]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-serif font-bold text-xl text-[#EDE6DA]">Off-Road Machine Rates (Per-Vehicle Pricing)</h3>
                      <span className="px-2 py-0.5 rounded-full bg-[#2A2118] text-[#C9A24B] text-[10px] font-bold uppercase tracking-wider">
                        Full Vehicle Rates
                      </span>
                    </div>
                    <p className="text-xs text-[#B8AB98] mt-1 max-w-2xl">
                      Prices are calculated <strong>per whole vehicle</strong> (not per person). Manage granular pricing for 30m vs 60m durations, single vs double rider quads, inside circle track vs open desert, and 2-seater vs 4-seater Polaris and Can-Am buggies.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleResetOffRoadDefaults}
                    className="px-3.5 py-2 rounded-lg bg-[#1B1712] hover:bg-[#1B1712] text-[#B8AB98] hover:text-[#EDE6DA] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <MaterialIcon name="restart_alt" className="text-[16px]" />
                    <span>Reset Defaults</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (onUpdateOffRoadPricing) {
                        onUpdateOffRoadPricing(localOffRoadPricing);
                      }
                      localStorage.setItem('phoenix_offroad_pricing', JSON.stringify(localOffRoadPricing));
                      showToast('All Quad Bike & Dune Buggy rates published and live on storefront!');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <MaterialIcon name="save" className="text-[16px]" />
                    <span>Save &amp; Publish Rates</span>
                  </button>
                </div>
              </div>

              {/* Section 1: Quad Bikes (220cc & 350cc) */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#2E2820] pb-2">
                  <MaterialIcon name="two_wheeler" className="text-[#C9A24B]" />
                  <h4 className="font-serif font-bold text-base text-[#EDE6DA]">Quad Bike ATV Rates (Per Vehicle)</h4>
                  <span className="text-xs text-[#B8AB98] font-medium">— Single &amp; Double Rider, Inside Circle &amp; Open Desert</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* 220cc Standard Raptor */}
                  <div className="bg-[#1B1712] rounded-xl border border-[#2E2820] p-5 shadow-xs flex flex-col gap-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#2E2820]">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#241E16] text-[#D9BC72] text-xs font-bold">250 CC</span>
                        <h5 className="font-bold text-sm text-[#EDE6DA]">250 CC Quad Bike Standard</h5>
                      </div>
                      <span className="text-[11px] text-[#B8AB98] font-medium">Automatic • Single &amp; Double</span>
                    </div>

                    {/* Inside Circle Track Rates */}
                    <div className="p-3.5 rounded-lg bg-[#171410] border border-[#2E2820]/70 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#C9A24B] flex items-center gap-1">
                          <MaterialIcon name="track_changes" className="text-[16px]" />
                          Inside Circle Track (Enclosed Circuit)
                        </span>
                        <span className="text-[10px] bg-[#1B1712] px-2 py-0.5 rounded text-[#B8AB98] font-medium">Safe &amp; Guided</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Single 30m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad220cc.singleInside30m}
                            onChange={(e) => handleUpdateQuadTier('quad220cc', 'singleInside30m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Single 60m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad220cc.singleInside60m}
                            onChange={(e) => handleUpdateQuadTier('quad220cc', 'singleInside60m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Double 30m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad220cc.doubleInside30m}
                            onChange={(e) => handleUpdateQuadTier('quad220cc', 'doubleInside30m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Double 60m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad220cc.doubleInside60m}
                            onChange={(e) => handleUpdateQuadTier('quad220cc', 'doubleInside60m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Open Desert Free Ride Rates */}
                    <div className="p-3.5 rounded-lg bg-[#2A2118]/30 border border-[#C9A24B]/20 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#C9A24B] flex items-center gap-1">
                          <MaterialIcon name="landscape" className="text-[16px]" />
                          Open Desert Dunes (Red Sand Dunes)
                        </span>
                        <span className="text-[10px] bg-[#1B1712] px-2 py-0.5 rounded text-[#C9A24B] font-bold">Marshal Escort</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Single 30m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad220cc.singleOpen30m}
                            onChange={(e) => handleUpdateQuadTier('quad220cc', 'singleOpen30m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Single 60m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad220cc.singleOpen60m}
                            onChange={(e) => handleUpdateQuadTier('quad220cc', 'singleOpen60m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Double 30m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad220cc.doubleOpen30m}
                            onChange={(e) => handleUpdateQuadTier('quad220cc', 'doubleOpen30m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Double 60m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad220cc.doubleOpen60m}
                            onChange={(e) => handleUpdateQuadTier('quad220cc', 'doubleOpen60m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 350cc High Dunes Beast */}
                  <div className="bg-[#1B1712] rounded-xl border border-[#2E2820] p-5 shadow-xs flex flex-col gap-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#2E2820]">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#2A2118] text-[#D9BC72] text-xs font-bold">350 CC</span>
                        <h5 className="font-bold text-sm text-[#EDE6DA]">350 CC Quad Bike High Dunes</h5>
                      </div>
                      <span className="text-[11px] text-[#C9A24B] font-bold">High-Power • Single &amp; Double</span>
                    </div>

                    {/* Inside Circle Track Rates */}
                    <div className="p-3.5 rounded-lg bg-[#171410] border border-[#2E2820]/70 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#C9A24B] flex items-center gap-1">
                          <MaterialIcon name="track_changes" className="text-[16px]" />
                          Inside Circle Track (Enclosed Circuit)
                        </span>
                        <span className="text-[10px] bg-[#1B1712] px-2 py-0.5 rounded text-[#B8AB98] font-medium">Safe &amp; Guided</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Single 30m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad350cc.singleInside30m}
                            onChange={(e) => handleUpdateQuadTier('quad350cc', 'singleInside30m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Single 60m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad350cc.singleInside60m}
                            onChange={(e) => handleUpdateQuadTier('quad350cc', 'singleInside60m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Double 30m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad350cc.doubleInside30m}
                            onChange={(e) => handleUpdateQuadTier('quad350cc', 'doubleInside30m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Double 60m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad350cc.doubleInside60m}
                            onChange={(e) => handleUpdateQuadTier('quad350cc', 'doubleInside60m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Open Desert Free Ride Rates */}
                    <div className="p-3.5 rounded-lg bg-[#2A2118]/30 border border-[#C9A24B]/20 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#C9A24B] flex items-center gap-1">
                          <MaterialIcon name="landscape" className="text-[16px]" />
                          Open Desert Dunes (Red Sand Dunes)
                        </span>
                        <span className="text-[10px] bg-[#1B1712] px-2 py-0.5 rounded text-[#C9A24B] font-bold">High Octane</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Single 30m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad350cc.singleOpen30m}
                            onChange={(e) => handleUpdateQuadTier('quad350cc', 'singleOpen30m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Single 60m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad350cc.singleOpen60m}
                            onChange={(e) => handleUpdateQuadTier('quad350cc', 'singleOpen60m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Double 30m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad350cc.doubleOpen30m}
                            onChange={(e) => handleUpdateQuadTier('quad350cc', 'doubleOpen30m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-[#B8AB98] block">Double 60m (AED)</label>
                          <input
                            type="number"
                            value={localOffRoadPricing.quad350cc.doubleOpen60m}
                            onChange={(e) => handleUpdateQuadTier('quad350cc', 'doubleOpen60m', Number(e.target.value) || 0)}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Dune Buggies (Polaris RZR & Can-Am Maverick) */}
              <div className="space-y-4 pt-4 border-t border-[#2E2820]">
                <div className="flex items-center gap-2 border-b border-[#2E2820] pb-2">
                  <MaterialIcon name="sports_motorsports" className="text-[#C9A24B]" />
                  <h4 className="font-serif font-bold text-base text-[#EDE6DA]">Dune Buggy Rates (Per Vehicle)</h4>
                  <span className="text-xs text-[#B8AB98] font-medium">— Polaris RZR vs Can-Am Maverick X3 (2-Seater &amp; 4-Seater)</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Polaris RZR Buggy */}
                  <div className="bg-[#1B1712] rounded-xl border border-[#2E2820] p-5 shadow-xs flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-[#2E2820]">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#211B14] text-[#EDE6DA] text-xs font-bold">1000cc</span>
                          <h5 className="font-bold text-sm text-[#EDE6DA]">Polaris RZR 1000cc Buggy</h5>
                        </div>
                        <span className="text-[11px] text-[#B8AB98] font-medium">Automatic • Roll Cage</span>
                      </div>

                      <div className="mt-4 space-y-4">
                        {/* 2-Seater Polaris */}
                        <div className="p-3.5 rounded-lg bg-[#171410] border border-[#2E2820]/70">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-[#EDE6DA] flex items-center gap-1.5">
                              <MaterialIcon name="person" className="text-[16px] text-[#C9A24B]" />
                              2-Seater Configuration (Couple / Duo)
                            </span>
                            <span className="text-[10px] text-[#B8AB98]">Entire Buggy</span>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] font-bold text-[#B8AB98] block">30 Minutes (AED)</label>
                              <input
                                type="number"
                                value={localOffRoadPricing.buggyPolaris.twoSeater30m}
                                onChange={(e) => handleUpdateBuggyTier('buggyPolaris', 'twoSeater30m', Number(e.target.value) || 0)}
                                className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-[#B8AB98] block">60 Minutes (AED)</label>
                              <input
                                type="number"
                                value={localOffRoadPricing.buggyPolaris.twoSeater60m}
                                onChange={(e) => handleUpdateBuggyTier('buggyPolaris', 'twoSeater60m', Number(e.target.value) || 0)}
                                className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 4-Seater Polaris */}
                        <div className="p-3.5 rounded-lg bg-[#171410] border border-[#2E2820]/70">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-[#EDE6DA] flex items-center gap-1.5">
                              <MaterialIcon name="group" className="text-[16px] text-[#C9A24B]" />
                              4-Seater Configuration (Family / Group)
                            </span>
                            <span className="text-[10px] text-[#B8AB98]">Entire Buggy</span>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] font-bold text-[#B8AB98] block">30 Minutes (AED)</label>
                              <input
                                type="number"
                                value={localOffRoadPricing.buggyPolaris.fourSeater30m}
                                onChange={(e) => handleUpdateBuggyTier('buggyPolaris', 'fourSeater30m', Number(e.target.value) || 0)}
                                className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-[#B8AB98] block">60 Minutes (AED)</label>
                              <input
                                type="number"
                                value={localOffRoadPricing.buggyPolaris.fourSeater60m}
                                onChange={(e) => handleUpdateBuggyTier('buggyPolaris', 'fourSeater60m', Number(e.target.value) || 0)}
                                className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Can-Am Maverick X3 Buggy */}
                  <div className="bg-[#1B1712] rounded-xl border border-[#2E2820] p-5 shadow-xs flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-[#2E2820]">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#331B16] text-red-900 text-xs font-bold">TURBO</span>
                          <h5 className="font-bold text-sm text-[#EDE6DA]">Can-Am Maverick X3 Turbo Buggy</h5>
                        </div>
                        <span className="text-[11px] text-[#C9A24B] font-bold">195HP • Premium Beast</span>
                      </div>

                      <div className="mt-4 space-y-4">
                        {/* 2-Seater Can-Am */}
                        <div className="p-3.5 rounded-lg bg-[#2A2118]/30 border border-[#C9A24B]/20">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-[#EDE6DA] flex items-center gap-1.5">
                              <MaterialIcon name="person" className="text-[16px] text-[#C9A24B]" />
                              2-Seater Maverick Turbo (Couple / Duo)
                            </span>
                            <span className="text-[10px] font-bold text-[#C9A24B]">Flagship Power</span>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] font-bold text-[#B8AB98] block">30 Minutes (AED)</label>
                              <input
                                type="number"
                                value={localOffRoadPricing.buggyCanAm.twoSeater30m}
                                onChange={(e) => handleUpdateBuggyTier('buggyCanAm', 'twoSeater30m', Number(e.target.value) || 0)}
                                className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-[#B8AB98] block">60 Minutes (AED)</label>
                              <input
                                type="number"
                                value={localOffRoadPricing.buggyCanAm.twoSeater60m}
                                onChange={(e) => handleUpdateBuggyTier('buggyCanAm', 'twoSeater60m', Number(e.target.value) || 0)}
                                className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 4-Seater Can-Am */}
                        <div className="p-3.5 rounded-lg bg-[#2A2118]/30 border border-[#C9A24B]/20">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-[#EDE6DA] flex items-center gap-1.5">
                              <MaterialIcon name="group" className="text-[16px] text-[#C9A24B]" />
                              4-Seater Maverick Turbo MAX (Family / VIP Group)
                            </span>
                            <span className="text-[10px] font-bold text-[#C9A24B]">Flagship Power</span>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[10px] font-bold text-[#B8AB98] block">30 Minutes (AED)</label>
                              <input
                                type="number"
                                value={localOffRoadPricing.buggyCanAm.fourSeater30m}
                                onChange={(e) => handleUpdateBuggyTier('buggyCanAm', 'fourSeater30m', Number(e.target.value) || 0)}
                                className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-[#B8AB98] block">60 Minutes (AED)</label>
                              <input
                                type="number"
                                value={localOffRoadPricing.buggyCanAm.fourSeater60m}
                                onChange={(e) => handleUpdateBuggyTier('buggyCanAm', 'fourSeater60m', Number(e.target.value) || 0)}
                                className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#EDE6DA]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW TAB 3: BOOKINGS & CONVOYS */}
          {activeNav === 'bookings-convoys' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-6 rounded-full bg-[#8A6D2F]"></div>
                  <h2 className="font-serif font-bold text-xl text-[#EDE6DA]">Today's Convoy Dispatch &amp; Passenger Vouchers</h2>
                </div>
                <button
                  onClick={() => showToast('Dispatch list exported to PDF & sent to Captain convoy leads.')}
                  className="px-4 py-2 rounded-lg bg-[#8A6D2F] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <MaterialIcon name="print" className="text-[16px]" /> Export Convoy Manifest
                </button>
              </div>

              {/* Main Bookings Container: Mobile Cards (md:hidden) & Desktop Table (hidden md:block) */}

              {/* 1. Mobile Cards View for Bookings */}
              <div className="md:hidden flex flex-col gap-3">
                {bookings.map((b) => (
                  <div key={b.id} className="p-4 rounded-xl bg-[#1B1712] border border-[#2E2820] shadow-xs flex flex-col gap-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-mono font-bold text-xs text-[#C9A24B]">{b.voucherCode}</span>
                        <h4 className="font-bold text-sm text-[#EDE6DA] mt-0.5">{b.guestName}</h4>
                        <span className="text-[11px] text-[#B8AB98]">{b.hotel} ({b.room})</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          b.status === 'Dispatched'
                            ? 'bg-[#2A2118] text-[#D9BC72]'
                            : b.status === 'Confirmed'
                            ? 'bg-[#1B2A20] text-emerald-200'
                            : 'bg-[#211B14] text-[#E3DACB]'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-[#171410] flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-[#EDE6DA] block">{b.experienceTitle}</span>
                        <span className="text-[11px] text-[#B8AB98]">{b.partySize} • AED {b.totalAED}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-[#EDE6DA] block">{b.timeSlot}</span>
                        <span className="text-[10px] text-[#C9A24B]">{b.marshal}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-[#B8AB98]">{b.convoyNumber}</span>
                      <a
                        href={`https://wa.me/971561505270?text=Hello%20${encodeURIComponent(
                          b.guestName
                        )},%20this%20is%20The%20Phoenix%20Dubai%20Desert%20Safari.%20Your%20marshal%20is%20${encodeURIComponent(
                          b.marshal
                        )}%20for%20today.`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#16211A] text-emerald-400 font-bold hover:bg-emerald-100 text-xs shadow-2xs"
                      >
                        <MaterialIcon name="chat" className="text-[15px]" /> WhatsApp Guest
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {/* 2. Desktop Table View for Bookings */}
              <div className="hidden md:block overflow-hidden rounded-xl bg-[#1B1712] border border-[#2E2820] shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-[#171410] text-[11px] font-bold text-[#B8AB98] uppercase tracking-wider border-b border-[#2E2820]">
                        <th className="py-3 px-4">Voucher</th>
                        <th className="py-3 px-4">Guest &amp; Hotel</th>
                        <th className="py-3 px-4">Experience</th>
                        <th className="py-3 px-4">Pickup Time</th>
                        <th className="py-3 px-4">Assigned Marshal</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2E2820] text-xs text-[#EDE6DA]">
                      {bookings.map((b) => (
                        <tr key={b.id} className="hover:bg-[#171410]/60">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#C9A24B]">{b.voucherCode}</td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-col">
                              <span className="font-bold text-[#EDE6DA]">{b.guestName}</span>
                              <span className="text-[11px] text-[#B8AB98]">{b.hotel} ({b.room})</span>
                              <span className="text-[10px] text-[#C9A24B] font-medium">{b.phone}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-col">
                              <span className="font-semibold text-[#EDE6DA]">{b.experienceTitle}</span>
                              <span className="text-[11px] text-[#B8AB98]">{b.partySize} • AED {b.totalAED}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#EDE6DA]">{b.timeSlot}</td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-col">
                              <span className="font-bold text-[#EDE6DA]">{b.marshal}</span>
                              <span className="text-[10px] text-[#B8AB98]">{b.convoyNumber}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                b.status === 'Dispatched'
                                  ? 'bg-[#2A2118] text-[#D9BC72]'
                                  : b.status === 'Confirmed'
                                  ? 'bg-[#1B2A20] text-emerald-200'
                                  : 'bg-[#211B14] text-[#E3DACB]'
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <a
                              href={`https://wa.me/971561505270?text=Hello%20${encodeURIComponent(
                                b.guestName
                              )},%20this%20is%20The%20Phoenix%20Dubai%20Desert%20Safari.%20Your%20marshal%20is%20${encodeURIComponent(
                                b.marshal
                              )}%20for%20today.`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#16211A] text-emerald-400 font-bold hover:bg-emerald-100 text-[11px]"
                            >
                              <MaterialIcon name="chat" className="text-[14px]" /> WhatsApp
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW TAB 4: CUSTOMER INQUIRIES & WHATSAPP */}
          {activeNav === 'customer-inquiries-whatsapp' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-[#3A3122]/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-[#C9A24B] shrink-0">
                    <MaterialIcon name="smart_toy" className="text-[22px]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#EDE6DA]">AI Concierge Chatbot &amp; Settings</h4>
                    <p className="text-xs text-[#B8AB98]">Looking to customize the website chatbot welcome message, system prompt, or view AI visitor transcripts?</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveNav('chatbot-settings')}
                    className="px-3.5 py-1.5 rounded-lg bg-[#8A6D2F] hover:bg-[#723B00] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                  >
                    <MaterialIcon name="tune" className="text-[15px]" />
                    <span>Chatbot Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveNav('chatbot-manager')}
                    className="px-3 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] hover:bg-[#1B1712] text-[#EDE6DA] text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                  >
                    <MaterialIcon name="forum" className="text-[15px]" />
                    <span>AI Transcripts</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1 bg-[#1B1712] p-5 rounded-xl border border-[#2E2820] shadow-xs flex flex-col gap-3">
                <h3 className="font-serif font-bold text-base text-[#EDE6DA]">Recent Live Chats (UltraMsg Bot)</h3>
                <div className="space-y-2">
                  {[
                    { name: 'Sarah Jenkins (UK)', time: '4m ago', msg: 'Can we book quad bike upgrade at the camp?' },
                    { name: 'Ahmed Mansoor (KSA)', time: '18m ago', msg: 'Is private Land Cruiser available for 5 guests today?' },
                    { name: 'David Lee (USA)', time: '35m ago', msg: 'What time is pickup at Marina Gate Tower 1?' },
                  ].map((chat, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-[#171410] hover:bg-[#1B1712] cursor-pointer transition-colors">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-xs text-[#EDE6DA]">{chat.name}</span>
                        <span className="text-[10px] text-[#B8AB98]">{chat.time}</span>
                      </div>
                      <p className="text-xs text-[#B8AB98] mt-1">{chat.msg}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-2 bg-[#1B1712] p-6 rounded-xl border border-[#2E2820] shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-[#2E2820]">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-emerald-500"></span>
                      <span className="font-bold text-sm text-[#EDE6DA]">Sarah Jenkins (+44 7700 900123)</span>
                    </div>
                    <span className="text-xs text-[#B8AB98]">Evening Desert Safari Query</span>
                  </div>

                  <div className="py-4 space-y-3">
                    <div className="bg-[#1B1712] p-3 rounded-lg max-w-md text-xs text-[#EDE6DA]">
                      Hi! We booked the Evening Safari voucher PHX-884901 for 4 adults. Can we also add 20 minutes of quad biking once we arrive at the desert camp?
                    </div>
                    <div className="bg-[#2A2118] p-3 rounded-lg max-w-md ml-auto text-xs text-[#2F1500] font-medium">
                      Marhaba Sarah! Yes absolutely. We have 250 CC Quad Bikes and Can-Am buggies ready at the base camp. You can either pay the marshal upon arrival or have us pre-reserve them for you right now.
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#2E2820] flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Type official reply or select quick response..."
                    className="flex-1 px-3 py-2 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] focus:outline-none focus:ring-1 focus:ring-[#C9A24B]"
                  />
                  <button
                    onClick={() => showToast('Response sent to guest via WhatsApp API.')}
                    className="px-4 py-2 rounded-lg bg-[#8A6D2F] text-white text-xs font-bold cursor-pointer"
                  >
                    Send Reply
                  </button>
                </div>
              </div>
            </div>
          </div>
          )}

          {/* VIEW TAB 5: OVERVIEW & ANALYTICS */}
          {activeNav === 'overview-analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#1B1712] p-6 rounded-xl border border-[#2E2820] shadow-xs">
                  <span className="text-xs font-bold text-[#B8AB98] uppercase">Monthly Revenue (March)</span>
                  <div className="font-serif font-bold text-3xl text-[#C9A24B] mt-1">AED 412,800</div>
                  <span className="text-xs text-emerald-600 font-bold mt-2 block">↑ 24% vs last month</span>
                </div>
                <div className="bg-[#1B1712] p-6 rounded-xl border border-[#2E2820] shadow-xs">
                  <span className="text-xs font-bold text-[#B8AB98] uppercase">Total Safaris Completed</span>
                  <div className="font-serif font-bold text-3xl text-[#EDE6DA] mt-1">1,420 Tours</div>
                  <span className="text-xs text-[#B8AB98] mt-2 block">99.2% on-time pickup rate</span>
                </div>
                <div className="bg-[#1B1712] p-6 rounded-xl border border-[#2E2820] shadow-xs">
                  <span className="text-xs font-bold text-[#B8AB98] uppercase">Customer Satisfaction</span>
                  <div className="font-serif font-bold text-3xl text-[#C9A24B] mt-1">4.98 / 5.0</div>
                  <span className="text-xs text-[#B8AB98] mt-2 block">Based on 1,840+ verified reviews</span>
                </div>
              </div>

              <div className="bg-[#1B1712] p-6 rounded-xl border border-[#2E2820] shadow-xs">
                <h3 className="font-serif font-bold text-lg text-[#EDE6DA] mb-4">Tour Booking Volume by Category</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Evening Desert Safari (Standard & VIP)', pct: 58, val: 'AED 240,000' },
                    { label: 'Can-Am Maverick & ATV Quad Rentals', pct: 24, val: 'AED 99,000' },
                    { label: 'Morning Desert Safaris & Sandboarding', pct: 10, val: 'AED 41,000' },
                    { label: 'Dubai & Abu Dhabi Guided City Tours', pct: 8, val: 'AED 32,800' },
                  ].map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-[#EDE6DA]">{item.label}</span>
                        <span className="text-[#C9A24B]">{item.val} ({item.pct}%)</span>
                      </div>
                      <div className="h-2 w-full bg-[#1B1712] rounded-full overflow-hidden">
                        <div className="h-full bg-[#8A6D2F] rounded-full" style={{ width: `${item.pct}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW TAB: AI CONCIERGE KNOWLEDGE BASE */}
          {activeNav === 'ai-knowledge-base' && <KnowledgeBaseTab />}

          {/* VIEW TAB: CHATBOT SETTINGS */}
          {activeNav === 'chatbot-settings' && <ChatbotManagerTab defaultSubTab="settings" />}

          {/* VIEW TAB: CHATBOT CONVERSATIONS & TRANSCRIPTS */}
          {activeNav === 'chatbot-manager' && <ChatbotManagerTab defaultSubTab="conversations" />}

          {/* VIEW TAB 6: SETTINGS */}
          {activeNav === 'settings' && (
            <div className="bg-[#1B1712] p-6 rounded-xl border border-[#2E2820] shadow-xs max-w-3xl space-y-6">
              <h3 className="font-serif font-bold text-xl text-[#EDE6DA]">Operator Credentials &amp; Regulatory Setup</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#B8AB98]">Company Commercial Name</label>
                  <input
                    type="text"
                    defaultValue="The Phoenix Desert Safari Dubai LLC"
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-[#1B1712] text-xs font-medium border border-[#2E2820]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#B8AB98]">DTCM Operator Permit Number</label>
                  <input
                    type="text"
                    defaultValue="EXP-2024-8849"
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-[#1B1712] text-xs font-medium border border-[#2E2820]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#B8AB98]">Dispatch Office Address</label>
                  <input
                    type="text"
                    value={hqText}
                    onChange={(e) => setHqText(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-[#1B1712] text-xs font-medium border border-[#2E2820]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#B8AB98]">Primary Emergency Hot-line</label>
                  <input
                    type="text"
                    value={phoneText}
                    onChange={(e) => setPhoneText(e.target.value)}
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-[#1B1712] text-xs font-medium border border-[#2E2820]"
                  />
                </div>
              </div>

              {/* Admin Security & Authentication Panel */}
              <div className="mt-8 pt-6 border-t border-[#2E2820]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <MaterialIcon name="security" className="text-[20px] text-[#C9A24B]" />
                    <h4 className="text-sm font-bold text-[#EDE6DA]">Administrator Security &amp; Credentials</h4>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1B2A20] text-emerald-300 text-[10px] font-bold">
                    SSL 256-Bit Encrypted
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#171410] p-4 rounded-xl border border-[#2E2820]">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#B8AB98]">Active Admin Account</span>
                    <div className="text-xs font-bold text-[#EDE6DA] mt-0.5">{adminSession?.email || 'awalgsm@gmail.com'}</div>
                    <div className="text-[11px] text-[#C9A24B] font-medium">Role: Super Administrator (Direct Operator)</div>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#B8AB98]">Authentication Security</span>
                    <div className="text-xs font-bold text-emerald-400 mt-0.5 flex items-center gap-1">
                      <MaterialIcon name="verified_user" className="text-[14px]" />
                      Protected by Brute-Force Rate Limiting (5 Attempts)
                    </div>
                    <div className="text-[11px] text-[#A79A86]">Session Token Active &bull; Remember Me Enabled</div>
                  </div>
                </div>

                {/* Gmail SMTP Notification Gateway Panel */}
                <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-[#171410] border border-emerald-200/80 shadow-2xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2A3A2E] pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                        <MaterialIcon name="mail" className="text-[20px]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-[#EDE6DA]">Gmail Automated Email Gateway</h4>
                          <span className="px-2 py-0.5 rounded-full bg-[#1B2A20] text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            Live &amp; Connected
                          </span>
                        </div>
                        <p className="text-[11px] text-[#B8AB98] mt-0.5">
                          Sender Address: <strong className="text-[#EDE6DA]">awalgsm@gmail.com</strong> (Google App Password Active)
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={testingSmtp}
                      onClick={handleTestSmtp}
                      className="px-3.5 py-2 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold transition-all shadow-xs disabled:opacity-50 flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {testingSmtp ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-[#3A3122] border-t-transparent rounded-full animate-spin"></span>
                          <span>Dispatching...</span>
                        </>
                      ) : (
                        <>
                          <MaterialIcon name="send" className="text-[16px]" />
                          <span>Send Test Email</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-[#B8AB98]">
                    <div className="p-2.5 rounded-lg bg-[#1B1712] border border-[#2E2820] space-y-0.5">
                      <span className="text-[10px] font-bold text-[#C9A24B] uppercase block">Guest Booking Vouchers</span>
                      <p className="text-[11px] text-[#EDE6DA] font-medium">Automatic branded HTML vouchers sent upon booking.</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#1B1712] border border-[#2E2820] space-y-0.5">
                      <span className="text-[10px] font-bold text-[#C9A24B] uppercase block">Operator Dispatch Alerts</span>
                      <p className="text-[11px] text-[#EDE6DA] font-medium">Instant alerts sent to awalgsm@gmail.com for new leads.</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#1B1712] border border-[#2E2820] space-y-0.5">
                      <span className="text-[10px] font-bold text-[#C9A24B] uppercase block">Resend &amp; PDF Delivery</span>
                      <p className="text-[11px] text-[#EDE6DA] font-medium">Guests and marshals can trigger instant resends anytime.</p>
                    </div>
                  </div>
                </div>

                {/* AI Chatbot & Concierge Settings Gateway */}
                <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-amber-50 to-[#171410] border border-[#3A3122]/80 shadow-2xs space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#3A3122]/80 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-[#C9A24B]">
                        <MaterialIcon name="smart_toy" className="text-[22px]" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[#EDE6DA]">AI Chatbot &amp; Concierge Settings</h4>
                        <p className="text-xs text-[#B8AB98]">Manage welcome greeting, tone, response directives, and sales rules.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveNav('chatbot-settings')}
                      className="px-3.5 py-2 rounded-lg bg-[#8A6D2F] hover:bg-[#723B00] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <MaterialIcon name="tune" className="text-[16px]" />
                      <span>Configure Chatbot Settings</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between text-xs text-[#B8AB98] gap-2">
                    <span className="flex items-center gap-1.5 font-medium text-emerald-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      AI Concierge Active &bull; Stored in Database
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveNav('chatbot-manager')}
                      className="text-[#C9A24B] hover:text-[#C9A24B] font-bold flex items-center gap-1 cursor-pointer text-[11px]"
                    >
                      <span>View Live Transcripts &rarr;</span>
                    </button>
                  </div>
                </div>

                {onSignOut && (
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-xs text-[#B8AB98]">
                      Need to terminate your administrative session on this workstation?
                    </p>
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="px-4 py-2 rounded-lg bg-[#331B16] hover:bg-red-200 text-red-300 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <MaterialIcon name="lock" className="text-[16px]" />
                      <span>Lock &amp; Sign Out</span>
                    </button>
                  </div>
                )}

                {/* System Backup & Data Recovery Card in Settings */}
                <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-[#2A2118]/40 to-[#1B1712] border border-[#C9A24B]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#8A6D2F] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <MaterialIcon name="settings_backup_restore" className="text-[22px]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#EDE6DA]">Disaster Recovery &amp; System Backup</h4>
                      <p className="text-xs text-[#B8AB98] mt-0.5">
                        Download full JSON snapshots, roll back to prior versions, or restore from external files.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNav('backup-restore')}
                    className="px-4 py-2 rounded-lg bg-[#8A6D2F] text-white text-xs font-bold whitespace-nowrap hover:bg-[#8A6D2F] transition-colors cursor-pointer self-start sm:self-auto flex items-center gap-1.5"
                  >
                    <span>Open Backup Hub</span>
                    <MaterialIcon name="arrow_forward" className="text-[16px]" />
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-[#2E2820] flex justify-end">
                <button
                  onClick={() => showToast('Settings saved and synchronized with DTCM gateway.')}
                  className="px-5 py-2.5 rounded-lg bg-[#8A6D2F] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </div>
          )}

          {/* VIEW TAB: TOURS AVAILABILITY & BULK SLOT ENGINE */}
          {activeNav === 'tours-availability' && (
            <ToursAvailabilityTab experiences={experiences} />
          )}

          {/* VIEW TAB: B2B.TICKETS / TRAVELDESK API INTEGRATION */}
          {activeNav === 'b2b-integration' && (
            <B2BIntegrationManager
              experiences={experiences}
              onAddExperience={onAddExperience}
              onUpdateExperience={onUpdateExperience}
              onDeleteExperience={onDeleteExperience}
              showToast={showToast}
            />
          )}

          {/* VIEW TAB 7: SEO & SEARCH DOMINANCE AUDIT */}
          {activeNav === 'seo-audit' && <SeoAuditDashboard />}

          {/* VIEW TAB 8: BACKUP & RESTORE RECOVERY VAULT */}
          {activeNav === 'backup-restore' && (
            <div className="space-y-6">
              {/* Vault Overview Card */}
              <div className="bg-[#1B1712] p-6 rounded-2xl border border-[#2E2820] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2A2118] to-[#2A2118] text-[#C9A24B] flex items-center justify-center shrink-0 shadow-xs">
                    <MaterialIcon name="settings_backup_restore" className="text-[28px]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-serif font-bold text-xl text-[#EDE6DA]">Disaster Recovery &amp; System Backup Vault</h3>
                      <span className="px-2 py-0.5 rounded-full bg-[#1B2A20] text-emerald-300 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                        DTCM Vault Active
                      </span>
                    </div>
                    <p className="text-xs text-[#B8AB98] mt-1 max-w-2xl">
                      Download full offline JSON backups of your website (all tours, pricing tiers, descriptions, CMS hero copy, quotas, and bookings), or roll back to historical recovery points with one click.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowManualSnapshotModal(true)}
                    className="px-3.5 py-2.5 rounded-lg bg-[#1B1712] hover:bg-[#1B1712] text-[#EDE6DA] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  >
                    <MaterialIcon name="add_circle" className="text-[16px] text-[#C9A24B]" />
                    <span>Create Snapshot</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportBackup('Full Vault Export')}
                    disabled={isExporting}
                    className="px-4 py-2.5 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer flex items-center gap-1.5 active:scale-98 disabled:opacity-50"
                  >
                    <MaterialIcon name="download" className="text-[16px]" />
                    <span>{isExporting ? 'Exporting...' : 'Export JSON Backup'}</span>
                  </button>
                </div>
              </div>

              {/* Two Primary Action Pillars: Download vs Restore File */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pillar 1: Download Full Backup */}
                <div className="p-6 rounded-2xl bg-[#1B1712] border border-[#2E2820] shadow-xs flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-[#241E16] text-[#C9A24B] border border-[#3A3122] flex items-center justify-center">
                          <MaterialIcon name="file_download" className="text-[22px]" />
                        </div>
                        <div>
                          <h4 className="font-bold text-base text-[#EDE6DA]">Download Complete Site Snapshot</h4>
                          <span className="text-[11px] text-[#B8AB98]">Encrypted Point-in-Time JSON Archive</span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-emerald-400 bg-[#16211A] px-2.5 py-1 rounded-full">
                        Ready
                      </span>
                    </div>

                    <p className="text-xs text-[#B8AB98] leading-relaxed">
                      Exports every single asset and parameter of your live environment into a standardized, portable JSON format. You can archive it on your local drive, email it to your operations team, or transfer it to another domain.
                    </p>

                    {/* What's Included Pills */}
                    <div className="p-3.5 rounded-xl bg-[#171410] border border-[#2E2820] space-y-2">
                      <span className="text-[10px] font-bold text-[#C9A24B] uppercase tracking-wider block">
                        Included in this snapshot:
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-xs text-[#EDE6DA]">
                        <div className="flex items-center gap-1.5">
                          <MaterialIcon name="check_circle" className="text-[15px] text-emerald-600" />
                          <span>{experiences.length} Tour Packages</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MaterialIcon name="check_circle" className="text-[15px] text-emerald-600" />
                          <span>All Pricing &amp; Durations</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MaterialIcon name="check_circle" className="text-[15px] text-emerald-600" />
                          <span>Hero H1 &amp; Subtitles</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MaterialIcon name="check_circle" className="text-[15px] text-emerald-600" />
                          <span>4K Images &amp; Badges</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MaterialIcon name="check_circle" className="text-[15px] text-emerald-600" />
                          <span>Slot Quotas ({Object.keys(capacities).length} tours)</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MaterialIcon name="check_circle" className="text-[15px] text-emerald-600" />
                          <span>DTCM #EXP-2024-8849</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 mt-4 border-t border-[#2E2820]">
                    <button
                      type="button"
                      onClick={() => handleExportBackup('Full Manual Backup')}
                      disabled={isExporting}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
                    >
                      <MaterialIcon name="download" className="text-[18px]" />
                      <span>Download JSON Backup File</span>
                    </button>
                  </div>
                </div>

                {/* Pillar 2: Restore from Backup File */}
                <div className="p-6 rounded-2xl bg-[#1B1712] border border-[#2E2820] shadow-xs flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-[#241E16] text-[#C9A24B] border border-blue-200 flex items-center justify-center">
                          <MaterialIcon name="upload_file" className="text-[22px]" />
                        </div>
                        <div>
                          <h4 className="font-bold text-base text-[#EDE6DA]">Restore from Backup File</h4>
                          <span className="text-[11px] text-[#B8AB98]">Upload &amp; Replace Site State</span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#C9A24B] bg-[#241E16] px-2.5 py-1 rounded-full">
                        JSON Format
                      </span>
                    </div>

                    <p className="text-xs text-[#B8AB98] leading-relaxed">
                      Select a previous `.json` backup file from your computer. Our integrity validator checks file syntax and tour configurations before applying, and automatically takes a safety rollback snapshot of your current state first.
                    </p>

                    {/* Interactive Dropzone */}
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingFile(true);
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingFile(false);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingFile(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) processBackupFile(file);
                      }}
                      className={`p-6 rounded-xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-2 group ${
                        isDraggingFile
                          ? 'border-[#C9A24B] bg-[#2A2118]/40 scale-[1.01]'
                          : 'border-[#3A3122] hover:border-[#C9A24B] bg-[#171410] hover:bg-[#1B1712]'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full bg-[#1B1712] shadow-2xs flex items-center justify-center text-[#C9A24B] group-hover:scale-110 transition-transform">
                        <MaterialIcon name={isDraggingFile ? 'file_download' : 'cloud_upload'} className="text-[24px]" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-[#EDE6DA] block">
                          {isDraggingFile ? 'Drop your JSON backup file here' : 'Click to browse backup file or drag & drop'}
                        </span>
                        <span className="text-[11px] text-[#B8AB98] mt-0.5 block">
                          Supports .json backup snapshots exported from The Phoenix Admin
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-5 mt-4 border-t border-[#2E2820] flex items-center justify-between gap-3">
                    <span className="text-[11px] text-[#B8AB98] flex items-center gap-1">
                      <MaterialIcon name="shield" className="text-[15px] text-emerald-600" />
                      Automatic pre-restore rollback enabled
                    </span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2.5 rounded-xl bg-[#1B1712] border border-[#2E2820] hover:bg-[#1B1712] text-[#EDE6DA] font-bold text-xs uppercase tracking-wider shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <MaterialIcon name="folder_open" className="text-[16px]" />
                      <span>Select File</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Local Point-in-Time Rollback Points (Time Machine) */}
              <div className="bg-[#1B1712] p-6 rounded-2xl border border-[#2E2820] shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#2E2820]">
                  <div>
                    <h4 className="font-bold text-base text-[#EDE6DA] flex items-center gap-2">
                      <MaterialIcon name="history" className="text-[20px] text-[#C9A24B]" />
                      <span>Local Point-in-Time Rollback Snapshots ({localSnapshots.length})</span>
                    </h4>
                    <p className="text-xs text-[#B8AB98] mt-0.5">
                      Fast 1-click browser recovery points. Revert to any prior snapshot without uploading an external file.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowManualSnapshotModal(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1 self-start sm:self-auto shadow-2xs"
                  >
                    <MaterialIcon name="add" className="text-[16px]" />
                    <span>Snapshot Current State</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {localSnapshots.map((snap) => (
                    <div
                      key={snap.id}
                      className="p-4 rounded-xl bg-[#171410] hover:bg-[#1B1712] border border-[#2E2820] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            snap.type === 'baseline'
                              ? 'bg-[#2A2118] text-[#D9BC72] border border-[#3A3122]'
                              : snap.type === 'auto-pre-restore'
                              ? 'bg-[#241E16] text-[#D9BC72]'
                              : 'bg-[#2A231A] text-[#E3DACB]'
                          }`}
                        >
                          <MaterialIcon name={snap.type === 'baseline' ? 'stars' : snap.type === 'auto-pre-restore' ? 'restore' : 'bookmark'} className="text-[18px]" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-xs text-[#EDE6DA] truncate">{snap.label}</span>
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                                snap.type === 'baseline'
                                  ? 'bg-[#2A2118] text-[#2F1500]'
                                  : snap.type === 'auto-pre-restore'
                                  ? 'bg-[#241E16] text-blue-800'
                                  : 'bg-[#2A231A] text-[#CFC4B2]'
                              }`}
                            >
                              {snap.type === 'baseline' ? 'Gold Master' : snap.type === 'auto-pre-restore' ? 'Auto Rollback' : 'Manual'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-[#B8AB98] mt-1 flex-wrap">
                            <span>{new Date(snap.timestamp).toLocaleString()}</span>
                            <span>&bull;</span>
                            <span className="font-semibold text-[#C9A24B]">{snap.toursCount} Tours</span>
                            <span>&bull;</span>
                            <span className="truncate max-w-xs">{snap.exportedBy}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedSnapshotForDetails(snap)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-semibold text-[#B8AB98] hover:text-[#EDE6DA] shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
                          title="Inspect snapshot content and tours"
                        >
                          <MaterialIcon name="visibility" className="text-[15px] text-[#C9A24B]" />
                          <span className="hidden sm:inline">Inspect</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const blob = new Blob([JSON.stringify(snap.data, null, 2)], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `phoenix-snapshot-${snap.id}.json`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#1B1712] border border-[#2E2820] text-xs font-semibold text-[#B8AB98] hover:text-[#EDE6DA] shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
                          title="Download this snapshot as JSON"
                        >
                          <MaterialIcon name="download" className="text-[15px]" />
                          <span className="hidden sm:inline">JSON</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingRestore(snap.data)}
                          className="px-3 py-1.5 rounded-lg bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
                        >
                          <MaterialIcon name="settings_backup_restore" className="text-[15px]" />
                          <span>Restore</span>
                        </button>
                        {snap.type !== 'baseline' && (
                          <button
                            type="button"
                            onClick={() => deleteLocalSnapshot(snap.id)}
                            className="p-1.5 rounded-lg text-[#968A76] hover:text-red-300 hover:bg-[#2A1714] transition-colors cursor-pointer"
                            title="Delete snapshot"
                          >
                            <MaterialIcon name="delete" className="text-[16px]" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Danger Zone: Factory Reset */}
              <div className="p-5 rounded-2xl bg-red-50/70 border border-[#40231E] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#331B16] text-red-300 flex items-center justify-center shrink-0">
                    <MaterialIcon name="warning" className="text-[22px]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-red-200">Factory Baseline Emergency Reset</h4>
                    <p className="text-xs text-red-800/80 mt-0.5">
                      Reverts all tours, pricing, and CMS texts to the original pristine DTCM baseline (8 verified Dubai tours). An automatic safety snapshot will be stored before resetting.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFactoryResetModal(true)}
                  className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-bold whitespace-nowrap transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
                >
                  Factory Reset
                </button>
              </div>
            </div>
          )}

          {/* Hidden file input for backup JSON upload */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".json,application/json"
            className="hidden"
          />
        </main>
      </div>

      {/* COMPLETE TOUR EDITOR SLIDE-OVER DRAWER */}
      <TourEditorDrawer
        isOpen={isDrawerOpen}
        mode={drawerMode}
        initialTour={selectedTour}
        initialFocusSection={drawerFocusSection}
        capacity={selectedTour ? capacities[selectedTour.id] || { booked: 10, max: 30 } : undefined}
        onAdjustCapacity={handleAdjustSelectedTourCapacity}
        onClose={() => setIsDrawerOpen(false)}
        onSave={handleSaveTourDrawer}
        onNotify={showToast}
      />

      {/* ======================================================== */}
      {/* BACKUP & RESTORE MODALS: RESTORE AUDIT, SNAPSHOT, RESET */}
      {/* ======================================================== */}

      {/* 1. RESTORE VERIFICATION & PREVIEW MODAL */}
      {pendingRestore && (
        <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#1B1712] rounded-t-2xl sm:rounded-2xl max-w-2xl w-full border border-[#2E2820] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 bg-gradient-to-r from-[#171410] to-[#171410] border-b border-[#2E2820] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#2A2118] text-[#C9A24B] border border-[#3A3122] flex items-center justify-center shrink-0">
                  <MaterialIcon name="settings_backup_restore" className="text-[24px]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-lg sm:text-xl text-[#EDE6DA]">
                      Confirm Site Restore
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1B2A20] text-emerald-300 uppercase tracking-wider">
                      Verified
                    </span>
                  </div>
                  <span className="text-xs text-[#B8AB98] mt-0.5 block">
                    Review backup contents before applying to live environment
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                className="w-8 h-8 rounded-lg bg-[#1B1712] hover:bg-[#2E2820] flex items-center justify-center text-[#B8AB98] hover:text-[#EDE6DA] transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>

            {/* Modal Body: Scrollable Snapshot Inspection */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              {/* Snapshot Metadata Pill Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-xl bg-[#171410] border border-[#2E2820]">
                  <span className="text-[10px] text-[#B8AB98] block font-semibold">Tours Count</span>
                  <span className="font-serif font-bold text-base text-[#C9A24B]">
                    {pendingRestore.experiences?.length || 0} Experiences
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#171410] border border-[#2E2820]">
                  <span className="text-[10px] text-[#B8AB98] block font-semibold">DTCM License</span>
                  <span className="font-bold text-xs text-[#EDE6DA]">
                    {pendingRestore.dtcmLicense || 'EXP-2024-8849'}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#171410] border border-[#2E2820]">
                  <span className="text-[10px] text-[#B8AB98] block font-semibold">Export Date</span>
                  <span className="font-bold text-xs text-[#EDE6DA] truncate block">
                    {new Date(pendingRestore.exportedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#171410] border border-[#2E2820]">
                  <span className="text-[10px] text-[#B8AB98] block font-semibold">Exported By</span>
                  <span className="font-bold text-xs text-[#EDE6DA] truncate block" title={pendingRestore.exportedBy}>
                    {pendingRestore.exportedBy?.split('@')[0] || 'Operator'}
                  </span>
                </div>
              </div>

              {/* CMS Hero Preview Card */}
              {pendingRestore.cmsConfig && (
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-[#3A3122] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[#C9A24B] uppercase tracking-wider flex items-center gap-1">
                      <MaterialIcon name="view_quilt" className="text-[14px]" />
                      CMS Hero Headlines Inside Backup
                    </span>
                    <span className="text-[10px] font-semibold text-[#A79A86]">Live text replacement</span>
                  </div>
                  <div className="font-serif font-bold text-sm text-[#EDE6DA]">
                    "{pendingRestore.cmsConfig.heroTitle}"
                  </div>
                  <p className="text-[11px] text-[#B8AB98] line-clamp-2">
                    {pendingRestore.cmsConfig.heroSubtitle}
                  </p>
                  {pendingRestore.cmsConfig.announcementTicker && (
                    <div className="text-[10px] font-mono text-[#C9A24B] bg-[#171410]/80 px-2 py-1 rounded border border-[#3A3122]/60 truncate">
                      Ticker: {pendingRestore.cmsConfig.announcementTicker}
                    </div>
                  )}
                </div>
              )}

              {/* Tours Catalog Inside Backup */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#EDE6DA] uppercase tracking-wider">
                    Tours Catalog to be Restored ({pendingRestore.experiences?.length || 0})
                  </span>
                  <span className="text-[10px] text-[#B8AB98]">Will update live pricing &amp; descriptions</span>
                </div>

                <div className="max-h-48 overflow-y-auto space-y-2 pr-1 border border-[#2E2820] rounded-xl p-2 bg-[#171410]/50">
                  {pendingRestore.experiences?.map((tour, idx) => (
                    <div
                      key={tour.id || idx}
                      className="p-2.5 rounded-lg bg-[#1B1712] border border-[#2E2820] flex items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {tour.image ? (
                          <img
                            src={tour.image}
                            alt=""
                            className="w-10 h-10 rounded-md object-cover shrink-0 border border-[#2E2820]"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                'https://lh3.googleusercontent.com/aida-public/AB6AXuD-WGzdpK8MS1oA3hauA_Ygx6gWG9_iDxkJhAkQyV5wuzUwmRq0ijeyHwq3h7p9z02MkR7BZE-vSYaLQwFsvp5MExNqXcROyPeCHHjDrUvM9bx70FlWEd_J2KOTqNcG-z7by7k8TKZvYm4gqz_sNTzbUj2XGT9NwvAOEI1l-7xTYTLJklG39UiXhzFbHysO08Qy-SRI5J9bPEztGnzm3Z-UC7hqAcsV6QYDodQ8Ykn4iQ3n7OPoPVohXg';
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-md bg-[#1B1712] flex items-center justify-center text-[#C9A24B] shrink-0">
                            <MaterialIcon name="explore" className="text-[18px]" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <span className="font-bold text-xs text-[#EDE6DA] truncate block">{tour.title}</span>
                          <div className="flex items-center gap-1.5 text-[10px] text-[#B8AB98] mt-0.5">
                            <span className="capitalize">{tour.category}</span>
                            <span>&bull;</span>
                            <span>{tour.duration}</span>
                            {tour.badge && (
                              <>
                                <span>&bull;</span>
                                <span className="text-[#C9A24B] font-semibold">{tour.badge}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="font-serif font-bold text-xs text-[#C9A24B] shrink-0 bg-[#241E16] px-2 py-1 rounded border border-[#3A3122]/60">
                        AED {tour.priceAED}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Automatic Rollback Checkbox */}
              <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 flex items-start gap-3">
                <input
                  type="checkbox"
                  id="autoRollbackCheck"
                  checked={autoBackupBeforeRestore}
                  onChange={(e) => setAutoBackupBeforeRestore(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded text-[#C9A24B] focus:ring-[#C9A24B] accent-[#C9A24B] cursor-pointer"
                />
                <label htmlFor="autoRollbackCheck" className="text-xs text-[#EDE6DA] cursor-pointer">
                  <span className="font-bold text-[#C9A24B] block">Safety Rollback Protection (Recommended)</span>
                  <span className="text-[11px] text-[#B8AB98]">
                    Automatically save a snapshot of the current live website before applying changes. You can revert back at any time.
                  </span>
                </label>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 sm:p-5 bg-[#171410] border-t border-[#2E2820] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                className="px-4 py-2.5 rounded-xl bg-[#1B1712] border border-[#2E2820] hover:bg-[#1B1712] text-xs font-bold uppercase tracking-wider text-[#EDE6DA] transition-colors cursor-pointer shadow-2xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRestore}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#8A6D2F] to-[#8A6D2F] hover:opacity-95 text-white text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-2 active:scale-98"
              >
                <MaterialIcon name="settings_backup_restore" className="text-[18px]" />
                <span>Confirm &amp; Execute Restore</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. CREATE MANUAL SNAPSHOT MODAL */}
      {showManualSnapshotModal && (
        <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#1B1712] rounded-t-2xl sm:rounded-2xl max-w-md w-full border border-[#2E2820] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
            {/* Header */}
            <div className="p-5 bg-gradient-to-r from-[#171410] to-[#171410] border-b border-[#2E2820] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#8A6D2F] text-white flex items-center justify-center shadow-xs">
                  <MaterialIcon name="bookmark" className="text-[20px]" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base sm:text-lg text-[#EDE6DA]">
                    Create Point-in-Time Snapshot
                  </h3>
                  <span className="text-[11px] text-[#B8AB98] block">Save local browser rollback checkpoint</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowManualSnapshotModal(false);
                  setManualSnapshotName('');
                }}
                className="w-8 h-8 rounded-lg bg-[#1B1712] hover:bg-[#2E2820] flex items-center justify-center text-[#B8AB98] hover:text-[#EDE6DA] transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <MaterialIcon name="close" className="text-[18px]" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#EDE6DA]">Snapshot Label / Description</label>
                <input
                  type="text"
                  autoFocus
                  value={manualSnapshotName}
                  onChange={(e) => setManualSnapshotName(e.target.value)}
                  placeholder="e.g. Pre-Weekend Update or Eid Campaign"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#1B1712] text-xs font-semibold text-[#EDE6DA] focus:outline-none focus:ring-2 focus:ring-[#C9A24B] border border-[#2E2820]"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateManualSnapshot();
                  }}
                />
              </div>

              {/* Quick Preset Buttons */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-[#B8AB98] uppercase tracking-wider block">
                  Quick Name Suggestions
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Pre-Weekend Rates Update',
                    'Seasonal Campaign Launch',
                    'Catalog Pricing Revision',
                    'Before Hero Content Change',
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setManualSnapshotName(preset)}
                      className="px-2.5 py-1 rounded-full bg-[#1B1712] hover:bg-[#1B1712] text-[#C9A24B] text-[10px] font-semibold transition-colors cursor-pointer border border-[#2E2820]"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Snapshot State Summary */}
              <div className="p-3.5 rounded-xl bg-[#171410] border border-[#2E2820] space-y-1 text-[#B8AB98]">
                <div className="text-[10px] font-bold text-[#C9A24B] uppercase tracking-wider">
                  Live Snapshot Contents
                </div>
                <div className="flex items-center justify-between text-xs text-[#EDE6DA]">
                  <span>Total Tour Experiences:</span>
                  <span className="font-bold text-[#C9A24B]">{experiences.length} Active Tours</span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#EDE6DA]">
                  <span>Hero Headline:</span>
                  <span className="font-bold truncate max-w-[200px]">{heroH1}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#EDE6DA]">
                  <span>Operator:</span>
                  <span className="font-mono text-[11px] truncate max-w-[180px]">
                    {adminSession?.email || 'awalgsm@gmail.com'}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-[#171410] border-t border-[#2E2820] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowManualSnapshotModal(false);
                  setManualSnapshotName('');
                }}
                className="px-4 py-2 rounded-xl bg-[#1B1712] border border-[#2E2820] text-xs font-bold uppercase tracking-wider text-[#EDE6DA] hover:bg-[#1B1712] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateManualSnapshot}
                className="px-4 py-2 rounded-xl bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
              >
                <MaterialIcon name="save" className="text-[16px]" />
                <span>Save Snapshot</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. FACTORY BASELINE RESET CONFIRMATION MODAL */}
      {showFactoryResetModal && (
        <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#1B1712] rounded-t-2xl sm:rounded-2xl max-w-md w-full border border-[#40231E] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
            <div className="p-5 bg-[#2A1714] border-b border-[#40231E] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#331B16] text-red-300 flex items-center justify-center shrink-0">
                  <MaterialIcon name="warning" className="text-[24px]" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-red-200">Factory Baseline Reset?</h3>
                  <span className="text-[11px] text-red-300 block">DTCM Official Baseline Reversion</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFactoryResetModal(false)}
                className="w-8 h-8 rounded-lg bg-red-100/70 hover:bg-red-200 flex items-center justify-center text-red-300 transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <MaterialIcon name="close" className="text-[18px]" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs text-[#B8AB98] leading-relaxed">
              <p>
                This action will restore the pristine factory catalog of <strong>8 official DTCM Dubai safari packages</strong> and default hero headlines.
              </p>

              <div className="p-3.5 rounded-xl bg-[#241E16] border border-[#3A3122] text-[#EDE6DA] space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-[#C9A24B] text-[11px]">
                  <MaterialIcon name="shield" className="text-[16px]" />
                  <span>Safety Auto-Snapshot Enabled</span>
                </div>
                <p className="text-[11px] text-[#B8AB98]">
                  A rollback snapshot of your current site will automatically be saved to your local recovery points before resetting, so no work is permanently lost.
                </p>
              </div>
            </div>

            <div className="p-4 bg-[#1B1712] border-t border-[#2E2820] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowFactoryResetModal(false)}
                className="px-4 py-2 rounded-xl bg-[#1B1712] border border-[#2E2820] text-xs font-bold uppercase tracking-wider text-[#EDE6DA] hover:bg-[#1B1712] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFactoryReset}
                className="px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
              >
                <MaterialIcon name="restart_alt" className="text-[16px]" />
                <span>Restore Baseline</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. SNAPSHOT DETAILS INSPECTION MODAL */}
      {selectedSnapshotForDetails && (
        <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#1B1712] rounded-t-2xl sm:rounded-2xl max-w-xl w-full border border-[#2E2820] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[85vh]">
            {/* Header */}
            <div className="p-5 bg-gradient-to-r from-[#171410] to-[#171410] border-b border-[#2E2820] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#8A6D2F] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <MaterialIcon name="history" className="text-[22px]" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base sm:text-lg text-[#EDE6DA]">
                    {selectedSnapshotForDetails.label}
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] text-[#B8AB98]">
                    <span>{new Date(selectedSnapshotForDetails.timestamp).toLocaleString()}</span>
                    <span>&bull;</span>
                    <span className="font-bold text-[#C9A24B] uppercase">
                      {selectedSnapshotForDetails.type}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSnapshotForDetails(null)}
                className="w-8 h-8 rounded-lg bg-[#1B1712] hover:bg-[#2E2820] flex items-center justify-center text-[#B8AB98] hover:text-[#EDE6DA] transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <MaterialIcon name="close" className="text-[18px]" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 overflow-y-auto space-y-3.5 text-xs">
              <div className="p-3 rounded-xl bg-[#171410] border border-[#2E2820] space-y-1">
                <span className="text-[10px] font-bold text-[#C9A24B] uppercase tracking-wider block">
                  Snapshot Hero Copy
                </span>
                <div className="font-serif font-bold text-xs text-[#EDE6DA]">
                  "{selectedSnapshotForDetails.data.cmsConfig?.heroTitle}"
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-[#B8AB98] uppercase tracking-wider block">
                  Tours in Snapshot ({selectedSnapshotForDetails.data.experiences?.length || 0})
                </span>
                <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 border border-[#2E2820] rounded-xl p-2 bg-[#171410]/50">
                  {selectedSnapshotForDetails.data.experiences?.map((tour, i) => (
                    <div
                      key={tour.id || i}
                      className="p-2 rounded-lg bg-[#1B1712] border border-[#2E2820] flex items-center justify-between text-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="font-bold text-[#EDE6DA] truncate block">{tour.title}</span>
                        <span className="text-[10px] text-[#B8AB98]">{tour.duration} &bull; {tour.category}</span>
                      </div>
                      <span className="font-serif font-bold text-xs text-[#C9A24B] shrink-0">
                        AED {tour.priceAED}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-[#171410] border-t border-[#2E2820] flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const blob = new Blob([JSON.stringify(selectedSnapshotForDetails.data, null, 2)], {
                    type: 'application/json',
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `phoenix-snapshot-${selectedSnapshotForDetails.id}.json`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                }}
                className="px-3 py-2 rounded-xl bg-[#1B1712] border border-[#2E2820] text-xs font-bold text-[#B8AB98] hover:text-[#EDE6DA] transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
              >
                <MaterialIcon name="download" className="text-[16px]" />
                <span>Download JSON</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSnapshotForDetails(null)}
                  className="px-3.5 py-2 rounded-xl bg-[#1B1712] border border-[#2E2820] text-xs font-bold uppercase tracking-wider text-[#EDE6DA] hover:bg-[#1B1712] transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const snapData = selectedSnapshotForDetails.data;
                    setSelectedSnapshotForDetails(null);
                    setPendingRestore(snapData);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#8A6D2F] hover:bg-[#8A6D2F] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <MaterialIcon name="settings_backup_restore" className="text-[16px]" />
                  <span>Restore This Snapshot</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE FIXED BOTTOM NAVIGATION BAR (< lg) */}
      <nav
        aria-label="Mobile Operator Admin Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#171410]/95 backdrop-blur-xl border-t border-[#2E2820] shadow-[0_-2px_16px_rgba(141,75,0,0.08)] pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1 w-full max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => setActiveNav('page-media')}
            className={`flex flex-col items-center justify-center min-w-0 h-12 px-0.5 transition-colors cursor-pointer ${
              activeNav === 'page-media' ? 'text-[#C9A24B] font-bold' : 'text-[#B8AB98] hover:text-[#EDE6DA]'
            }`}
          >
            <MaterialIcon name="photo_library" className="text-[22px]" />
            <span className="text-[10px] mt-0.5 font-medium truncate max-w-full">Photos</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveNav('tour-catalog-pricing')}
            className={`flex flex-col items-center justify-center min-w-0 h-12 px-0.5 transition-colors cursor-pointer relative ${
              activeNav === 'tour-catalog-pricing' ? 'text-[#C9A24B] font-bold' : 'text-[#B8AB98] hover:text-[#EDE6DA]'
            }`}
          >
            <MaterialIcon name="explore" className="text-[22px]" />
            <span className="text-[10px] mt-0.5 font-medium truncate max-w-full">Tours ({experiences.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveNav('bookings-convoys')}
            className={`flex flex-col items-center justify-center min-w-0 h-12 px-0.5 transition-colors cursor-pointer ${
              activeNav === 'bookings-convoys' ? 'text-[#C9A24B] font-bold' : 'text-[#B8AB98] hover:text-[#EDE6DA]'
            }`}
          >
            <MaterialIcon name="calendar_month" className="text-[22px]" />
            <span className="text-[10px] mt-0.5 font-medium truncate max-w-full">Bookings</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveNav('homepage-cms')}
            className={`flex flex-col items-center justify-center min-w-0 h-12 px-0.5 transition-colors cursor-pointer ${
              activeNav === 'homepage-cms' ? 'text-[#C9A24B] font-bold' : 'text-[#B8AB98] hover:text-[#EDE6DA]'
            }`}
          >
            <MaterialIcon name="view_quilt" className="text-[22px]" />
            <span className="text-[10px] mt-0.5 font-medium truncate max-w-full">CMS &amp; Hero</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center min-w-0 h-12 px-0.5 text-[#B8AB98] hover:text-[#C9A24B] transition-colors cursor-pointer"
          >
            <MaterialIcon name="menu" className="text-[22px]" />
            <span className="text-[10px] mt-0.5 font-medium truncate max-w-full">More</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
