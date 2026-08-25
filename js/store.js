/**
 * ApexMedia Reactive Data Store
 * Manages campaigns, store locations, carts, balance, and statistics with localStorage persistence.
 */

const STORAGE_KEY = 'apex_media_state_v1';

const initialData = {
  user: {
    name: 'ТОО "Apex Commerce"',
    email: 'media@qazapex.kz',
    phone: '+7 (777) 123-45-67',
    balance: 450000, // ₸
    avatar: 'A'
  },
  theme: 'light',
  displayMode: 'desktop', // 'desktop' or 'simulator'
  
  stats: {
    today: 14850,
    week: 89420,
    month: 358100,
    total: 1240500,
    carts: {
      total: 48,
      online: 42,
      offline: 6
    },
    daily: [
      { day: '18', count: 8200, height: '45%' },
      { day: '19', count: 9400, height: '52%' },
      { day: '20', count: 11200, height: '62%' },
      { day: '21', count: 10500, height: '58%' },
      { day: '22', count: 13400, height: '74%' },
      { day: '23', count: 16800, height: '92%' },
      { day: '24', count: 15200, height: '84%' },
      { day: '25', count: 18150, height: '100%' }
    ],
    topZones: [
      { id: 'z1', name: 'Кассы', shows: 5240, share: 88, icon: 'cash' },
      { id: 'z2', name: 'Молочка', shows: 4120, share: 72, icon: 'milk' },
      { id: 'z3', name: 'Напитки', shows: 3680, share: 64, icon: 'drinks' },
      { id: 'z4', name: 'Снеки и сладости', shows: 2950, share: 50, icon: 'snack' },
      { id: 'z5', name: 'Мясной ряд', shows: 2160, share: 38, icon: 'meat' }
    ]
  },

  stores: [
    {
      id: 'magnum_afm',
      name: 'Magnum (АФМ)',
      address: 'г. Алматы, мкр. Самал-2, д. 111',
      cartsCount: 48,
      zonesCount: 5
    },
    {
      id: 'magnum_megapark',
      name: 'Magnum Mega Park',
      address: 'г. Алматы, ул. Макатаева, 127/1',
      cartsCount: 65,
      zonesCount: 6
    },
    {
      id: 'magnum_almatymall',
      name: 'Magnum Almaty Mall',
      address: 'г. Алматы, ул. Жандосова, 86',
      cartsCount: 54,
      zonesCount: 5
    }
  ],

  zones: [
    {
      id: 'cash_desk',
      name: 'Кассы',
      description: 'Экран над кассовыми терминалами — максимальная фиксация взгляда при оплате',
      traffic: 'от 75 чел/час',
      pricePerHour: 2500,
      icon: 'cash'
    },
    {
      id: 'dairy',
      name: 'Молочный отдел',
      description: 'Экран над холодильниками свежей молочной продукции',
      traffic: 'от 60 чел/час',
      pricePerHour: 3000,
      icon: 'milk'
    },
    {
      id: 'beverages',
      name: 'Напитки и вода',
      description: 'Экран в ряду прохладительных напитков и соков',
      traffic: 'от 55 чел/час',
      pricePerHour: 2800,
      icon: 'drinks'
    },
    {
      id: 'meat_poultry',
      name: 'Мясной ряд',
      description: 'Экран над витринами охлажденного мяса и полуфабрикатов',
      traffic: 'от 40 чел/час',
      pricePerHour: 2200,
      icon: 'meat'
    },
    {
      id: 'snacks',
      name: 'Снеки и сладости',
      description: 'Экран в центральном проходе снеков, чая и кондитерских изделий',
      traffic: 'от 65 чел/час',
      pricePerHour: 3200,
      icon: 'snack'
    }
  ],

  campaigns: [
    {
      id: 'c1',
      display_id: '214',
      name: 'QAZApex',
      status: 'pending', // pending, active, paused, draft, rejected, hours_ended, budget_ended, completed, archived, deleted
      status_label_ru: 'На модерации',
      used_hours: 0,
      total_hours: 200,
      hours_progress_pct: 0,
      planned_hours_daily: 8,
      budget_used: 100000,
      budget_total: 100000,
      description: 'Рекламный ролик флагманского сервиса QAZApex для тележек',
      video_filename: 'promo_qazapex.mp4',
      video_size: '42.7 МБ',
      cover_filename: 'cover_qazapex.png',
      cover_size: '8.4 МБ',
      store_id: 'magnum_afm',
      store_name: 'Magnum (АФМ)',
      zone_id: 'dairy',
      zone_name: 'Молочный отдел',
      created_at: '2026-08-22 12:14:08'
    },
    {
      id: 'c2',
      display_id: '198',
      name: 'Coca-Cola Summer Vibes',
      status: 'active',
      status_label_ru: 'Активна',
      used_hours: 120,
      total_hours: 200,
      hours_progress_pct: 60,
      planned_hours_daily: 12,
      budget_used: 280000,
      budget_total: 350000,
      description: 'Летняя акция с призами при покупке Coca-Cola 1.5L',
      video_filename: 'coke_summer_hd.mp4',
      video_size: '38.1 МБ',
      cover_filename: 'coke_thumb.png',
      cover_size: '5.2 МБ',
      store_id: 'magnum_megapark',
      store_name: 'Magnum Mega Park',
      zone_id: 'beverages',
      zone_name: 'Напитки и вода',
      created_at: '2026-08-10 10:30:15'
    },
    {
      id: 'c3',
      display_id: '185',
      name: 'Danone Activia Pro',
      status: 'paused',
      status_label_ru: 'На паузе',
      used_hours: 45,
      total_hours: 150,
      hours_progress_pct: 30,
      planned_hours_daily: 6,
      budget_used: 95000,
      budget_total: 250000,
      description: 'Позиционирование здорового питания и новинок био-йогуртов',
      video_filename: 'activia_promo.mp4',
      video_size: '29.4 МБ',
      cover_filename: 'activia_thumb.png',
      cover_size: '4.8 МБ',
      store_id: 'magnum_afm',
      store_name: 'Magnum (АФМ)',
      zone_id: 'dairy',
      zone_name: 'Молочный отдел',
      created_at: '2026-08-04 16:45:00'
    },
    {
      id: 'c4',
      display_id: '162',
      name: 'Lays Stax Promotion',
      status: 'completed',
      status_label_ru: 'Завершена',
      used_hours: 100,
      total_hours: 100,
      hours_progress_pct: 100,
      planned_hours_daily: 10,
      budget_used: 200000,
      budget_total: 200000,
      description: 'Специальная промо-цена на чипсы в тубусе',
      video_filename: 'lays_stax.mp4',
      video_size: '31.0 МБ',
      cover_filename: 'lays_cover.png',
      cover_size: '6.1 МБ',
      store_id: 'magnum_almatymall',
      store_name: 'Magnum Almaty Mall',
      zone_id: 'snacks',
      zone_name: 'Снеки и сладости',
      created_at: '2026-07-20 11:15:30'
    }
  ],

  tariffs: [
    {
      id: 'tariff_start',
      name: 'Старт',
      price: 100000,
      priceLabel: '100 000 ₸',
      hours: 50,
      features: [
        '50 часов эфирного времени',
        'Показ в 1 выбранной зоне',
        'Базовая аналитика показов',
        'Поддержка в Telegram'
      ],
      isPopular: false
    },
    {
      id: 'tariff_business',
      name: 'Бизнес',
      price: 350000,
      priceLabel: '350 000 ₸',
      hours: 200,
      bonus: '+15% бонусных часов',
      features: [
        '200 + 30 бонусных часов',
        'До 3 зон показа одновременно',
        'Приоритетная модерация (до 2 часов)',
        'Расширенная почасовая аналитика',
        'A/B тестирование видеороликов'
      ],
      isPopular: true
    },
    {
      id: 'tariff_max',
      name: 'Максимум',
      price: 100000, // 1 000 000
      priceReal: 1000000,
      priceLabel: '1 000 000 ₸',
      hours: 650,
      bonus: 'VIP пакет',
      features: [
        '650 часов эфирного времени',
        'Все зоны во всех магазинах сети',
        'Молниеносная модерация за 15 минут',
        'Персональный аккаунт-менеджер',
        'Экспорт сырых данных и API интеграция'
      ],
      isPopular: false
    }
  ],

  documents: [
    {
      id: 'doc_1',
      title: 'Договор-оферта на рекламные услуги №1042-АМ',
      date: '15.08.2026',
      size: '1.4 МБ',
      type: 'PDF'
    },
    {
      id: 'doc_2',
      title: 'Акт выполненных работ за Июль 2026 (№07-26)',
      date: '01.08.2026',
      size: '840 КБ',
      type: 'PDF'
    },
    {
      id: 'doc_3',
      title: 'Счет на оплату №882 (Пакет "Бизнес")',
      date: '28.07.2026',
      size: '420 КБ',
      type: 'PDF'
    }
  ]
};

class ApexStore {
  constructor() {
    this.listeners = [];
    this.state = this.load();
  }

  load() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return { ...initialData, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.warn('Could not parse stored state', e);
    }
    return JSON.parse(JSON.stringify(initialData));
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error('Failed to save state', e);
    }
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(fn => fn(this.state));
  }

  getState() {
    return this.state;
  }

  // Currency Formatter Utility
  static formatCurrency(amount) {
    return Number(amount || 0).toLocaleString('ru-RU') + ' ₸';
  }

  // --- Campaign Actions ---
  getCampaigns(filter = 'all') {
    if (filter === 'active') return this.state.campaigns.filter(c => c.status === 'active');
    if (filter === 'pending') return this.state.campaigns.filter(c => c.status === 'pending');
    if (filter === 'completed') return this.state.campaigns.filter(c => ['completed', 'hours_ended', 'budget_ended'].includes(c.status));
    return this.state.campaigns;
  }

  getCampaignById(id) {
    return this.state.campaigns.find(c => c.id === id || c.display_id === id);
  }

  addCampaign(campaignData) {
    const nextDisplayId = Math.floor(200 + Math.random() * 800).toString();
    const newCamp = {
      id: 'c_' + Date.now(),
      display_id: nextDisplayId,
      name: campaignData.name || 'Новая кампания',
      status: 'pending',
      status_label_ru: 'На модерации',
      used_hours: 0,
      total_hours: Number(campaignData.hours) || 200,
      hours_progress_pct: 0,
      planned_hours_daily: Number(campaignData.dailyHours) || 8,
      budget_used: 0,
      budget_total: Number(campaignData.budget) || 100000,
      description: campaignData.description || '',
      video_filename: campaignData.videoName || 'video_clip.mp4',
      video_size: campaignData.videoSize || '42.7 МБ',
      cover_filename: campaignData.coverName || 'cover.png',
      cover_size: campaignData.coverSize || '6.2 МБ',
      store_id: campaignData.storeId || 'magnum_afm',
      store_name: campaignData.storeName || 'Magnum (АФМ)',
      zone_id: campaignData.zoneId || 'dairy',
      zone_name: campaignData.zoneName || 'Молочный отдел',
      created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };

    this.state.campaigns.unshift(newCamp);
    this.save();
    return newCamp;
  }

  updateCampaign(id, updates) {
    const index = this.state.campaigns.findIndex(c => c.id === id || c.display_id === id);
    if (index !== -1) {
      this.state.campaigns[index] = { ...this.state.campaigns[index], ...updates };
      this.save();
      return this.state.campaigns[index];
    }
    return null;
  }

  deleteCampaign(id) {
    this.state.campaigns = this.state.campaigns.filter(c => c.id !== id && c.display_id !== id);
    this.save();
  }

  toggleCampaignPause(id) {
    const camp = this.getCampaignById(id);
    if (!camp || camp.status === 'pending') return camp;
    
    if (camp.status === 'active') {
      camp.status = 'paused';
      camp.status_label_ru = 'На паузе';
    } else if (camp.status === 'paused') {
      camp.status = 'active';
      camp.status_label_ru = 'Активна';
    }
    this.save();
    return camp;
  }

  // --- Balance & Payment Actions ---
  topUpBalance(amount) {
    this.state.user.balance += Number(amount);
    this.save();
  }

  spendBalance(amount) {
    if (this.state.user.balance >= amount) {
      this.state.user.balance -= Number(amount);
      this.save();
      return true;
    }
    return false;
  }

  // --- Theme & View Actions ---
  setTheme(theme) {
    this.state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    this.save();
  }

  toggleTheme() {
    const newTheme = this.state.theme === 'dark' ? 'light' : 'dark';
    this.setTheme(newTheme);
    return newTheme;
  }

  setDisplayMode(mode) {
    this.state.displayMode = mode;
    this.save();
  }
}

// Global singleton instance
window.store = new ApexStore();
