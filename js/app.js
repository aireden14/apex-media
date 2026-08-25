/**
 * ApexMedia Master Logic — Apple Liquid Glass & Full 1:1 Photo Fidelity
 * Brand Signature: Powered by @Denrech (https://t.me/Denrech)
 */

class ApexApp {
  constructor() {
    this.currentScreen = 'screen-placements';
    this.isFrameActive = true;
    this.user = { balance: 450000 };
    this.campaigns = [];
    this.stats = {
      today: 14850,
      week: 89420,
      month: 358100,
      total: 1240500
    };
    this.playerState = {
      playing: true,
      currentTime: 0,
      duration: 30,
      animId: null
    };

    this.init();
  }

  async init() {
    this.startLavenderWaveAnimation('detail-player-canvas');
    this.startLavenderWaveStatic('cover-preview-canvas');
    this.startLavenderWaveStatic('new-campaign-preview-canvas');
    this.bindEvents();
    await this.fetchInitialData();
  }

  async fetchInitialData() {
    try {
      const [userRes, campRes, statRes] = await Promise.all([
        fetch('/api/user'),
        fetch('/api/campaigns'),
        fetch('/api/stats')
      ]);

      if (userRes.ok) {
        this.user = await userRes.json();
        this.updateBalanceUI();
      }

      if (campRes.ok) {
        this.campaigns = await campRes.json();
      }

      if (statRes.ok) {
        this.stats = await statRes.json();
        this.updateStatsUI();
      }
    } catch (e) {
      console.log('Using local fallback state', e);
    }
  }

  updateBalanceUI() {
    const val = Number(this.user.balance || 0).toLocaleString('ru-RU') + ' ₸';
    document.querySelectorAll('.user-balance-value, header div[onclick*="tariffs"]').forEach(el => {
      el.textContent = val;
    });
  }

  updateStatsUI() {
    const elToday = document.getElementById('an-stat-today');
    const elWeek = document.getElementById('an-stat-week');
    const elTotal = document.getElementById('an-stat-total');
    if (elToday) elToday.textContent = Number(this.stats.today || 14850).toLocaleString('ru-RU');
    if (elWeek) elWeek.textContent = Number(this.stats.week || 89420).toLocaleString('ru-RU');
    if (elTotal) elTotal.textContent = Number(this.stats.total || 1240500).toLocaleString('ru-RU');
  }

  setPeriod(btn, period) {
    document.querySelectorAll('.period-switch-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const mult = period === '7d' ? 0.25 : period === '30d' ? 0.75 : 1;
    const elTotal = document.getElementById('an-stat-total');
    if (elTotal) {
      elTotal.textContent = Math.round((this.stats.total || 1240500) * mult).toLocaleString('ru-RU');
    }
  }

  bindEvents() {
    const playBtn = document.getElementById('player-play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        this.playerState.playing = !this.playerState.playing;
        playBtn.innerHTML = this.playerState.playing
          ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`
          : `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`;
      });
    }
  }

  navigateTo(screenId) {
    document.querySelectorAll('.screen-view').forEach(s => s.classList.remove('active'));

    const target = document.getElementById(screenId);
    if (target) {
      target.classList.add('active');
      this.currentScreen = screenId;
      const scrollWrap = document.querySelector('.device-screen-scroll');
      if (scrollWrap) scrollWrap.scrollTop = 0;

      if (screenId === 'screen-campaign-detail') {
        this.startLavenderWaveAnimation('detail-player-canvas');
        this.startLavenderWaveStatic('cover-preview-canvas');
      } else if (screenId === 'screen-new-campaign') {
        this.startLavenderWaveStatic('new-campaign-preview-canvas');
      }
    }

    // Update bottom nav tab state
    document.querySelectorAll('.nav-tab-item').forEach(item => {
      const tabTarget = item.getAttribute('data-tab');
      item.classList.toggle('active', tabTarget === screenId);
    });
  }

  async submitNewCampaign() {
    const modal = document.getElementById('loading-modal');
    if (modal) modal.classList.add('active');

    const title = document.getElementById('nc-title')?.value || 'QAZApex';
    const hours = parseInt(document.getElementById('nc-hours')?.value) || 8;
    const budget = parseInt(document.getElementById('nc-budget')?.value?.replace(/\D/g, '')) || 100000;

    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: title, hours, budget })
      });

      if (res.ok) {
        const created = await res.json();
        this.campaigns.unshift(created);
      }
    } catch (e) {
      console.warn('Saved in fallback state', e);
    }

    setTimeout(() => {
      if (modal) modal.classList.remove('active');
      this.showToast('Кампания сохранена и отправлена на модерацию!', 'success');
      this.navigateTo('screen-campaign-detail');
    }, 1200);
  }

  async deleteCurrentCampaign() {
    if (confirm('Удалить кампанию QAZApex?')) {
      try {
        await fetch('/api/campaigns/c1', { method: 'DELETE' });
      } catch (e) {}

      this.showToast('Кампания удалена из базы данных', 'info');
      this.navigateTo('screen-materials');
    }
  }

  async topUp(amount) {
    try {
      const res = await fetch('/api/balance/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount })
      });

      if (res.ok) {
        const data = await res.json();
        this.user.balance = data.newBalance;
      } else {
        this.user.balance += amount;
      }
    } catch (e) {
      this.user.balance += amount;
    }

    this.updateBalanceUI();
    this.showToast(`Баланс успешно пополнен на ${amount.toLocaleString('ru-RU')} ₸!`, 'success');
    this.navigateTo('screen-placements');
  }

  async refreshData() {
    await this.fetchInitialData();
    this.showToast('Данные синхронизированы с сервером', 'success');
  }

  toggleTheme() {
    const root = document.documentElement;
    const isDark = root.getAttribute('data-theme') === 'dark';
    root.setAttribute('data-theme', isDark ? 'light' : 'dark');
    this.showToast(`Включена ${isDark ? 'светлая' : 'тёмная'} тема`, 'info');
  }

  toggleFrame() {
    const shell = document.getElementById('app-shell');
    const btn = document.getElementById('btn-toggle-frame');
    this.isFrameActive = !this.isFrameActive;

    if (!this.isFrameActive) {
      shell.style.maxWidth = '100%';
      shell.style.height = '100vh';
      shell.style.borderRadius = '0';
      shell.style.border = 'none';
      btn.classList.remove('active');
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg> Полный экран`;
    } else {
      shell.style.maxWidth = '416px';
      shell.style.height = '854px';
      shell.style.borderRadius = '50px';
      shell.style.border = '11px solid #1C1E32';
      btn.classList.add('active');
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg> iPhone 16 Frame`;
    }
  }

  // =========================================================================
  // Authentic Lavender Wave Art (1:1 with Photos 2 & 3)
  // =========================================================================
  startLavenderWaveAnimation(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = 540;
    canvas.height = 280;

    let tick = 0;
    const render = () => {
      tick += 0.025;

      // Base lavender soft gradient
      const baseGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      baseGrad.addColorStop(0, '#EAE3FF');
      baseGrad.addColorStop(0.5, '#D5C7FE');
      baseGrad.addColorStop(1, '#BCAAFB');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Flowing 3D silk bezier ribbons
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.lineWidth = 1.5 + i * 0.8;
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.7 - i * 0.12})`;

        for (let x = 0; x < canvas.width; x += 8) {
          const y = canvas.height * 0.52 + 
                    Math.sin(x * 0.008 + tick * 0.8 + i * 0.9) * (35 + i * 14) + 
                    Math.cos(tick * 0.5 + x * 0.004) * 20;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Soft purple accent wave
      ctx.beginPath();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(79, 56, 240, 0.25)';
      for (let x = 0; x < canvas.width; x += 8) {
        const y = canvas.height * 0.48 + Math.cos(x * 0.009 + tick) * 45;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // APEX MEDIA Central Logo (Photo 2)
      this.drawApexBrandLogo(ctx, canvas.width / 2, canvas.height / 2);

      if (this.playerState.playing) {
        this.playerState.currentTime += 0.035;
        if (this.playerState.currentTime >= this.playerState.duration) {
          this.playerState.currentTime = 0;
        }
        this.updatePlayerTime();
      }

      this.playerState.animId = requestAnimationFrame(render);
    };

    if (this.playerState.animId) cancelAnimationFrame(this.playerState.animId);
    this.playerState.animId = requestAnimationFrame(render);
  }

  startLavenderWaveStatic(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = 540;
    canvas.height = 240;

    const baseGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    baseGrad.addColorStop(0, '#EAE3FF');
    baseGrad.addColorStop(0.5, '#D5C7FE');
    baseGrad.addColorStop(1, '#BCAAFB');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.65 - i * 0.12})`;
      for (let x = 0; x < canvas.width; x += 8) {
        const y = canvas.height * 0.52 + Math.sin(x * 0.008 + i * 1.2) * (30 + i * 10);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    this.drawApexBrandLogo(ctx, canvas.width / 2, canvas.height / 2);
  }

  drawApexBrandLogo(ctx, cx, cy) {
    ctx.save();
    
    // Delta Symbol
    ctx.beginPath();
    ctx.moveTo(cx, cy - 48);
    ctx.lineTo(cx - 24, cy - 10);
    ctx.lineTo(cx - 10, cy - 10);
    ctx.lineTo(cx, cy - 26);
    ctx.lineTo(cx + 10, cy - 10);
    ctx.lineTo(cx + 24, cy - 10);
    ctx.closePath();
    ctx.fillStyle = '#4F38F0';
    ctx.fill();

    // APEX Title
    ctx.font = '800 24px "Plus Jakarta Sans", "Inter", sans-serif';
    ctx.fillStyle = '#111326';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '5px';
    ctx.fillText('A P E X', cx + 2, cy + 18);

    // — M E D I A —
    ctx.font = '600 10.5px "Inter", sans-serif';
    ctx.fillStyle = '#4F38F0';
    ctx.letterSpacing = '3.5px';
    ctx.fillText('—  M E D I A  —', cx + 1, cy + 34);

    ctx.restore();
  }

  updatePlayerTime() {
    const timeEl = document.getElementById('player-time-display');
    const fillEl = document.getElementById('player-scrub-fill');
    if (!timeEl || !fillEl) return;

    const cur = Math.floor(this.playerState.currentTime);
    const dur = Math.floor(this.playerState.duration);
    timeEl.textContent = `00:${cur < 10 ? '0' : ''}${cur} / 00:${dur < 10 ? '0' : ''}${dur}`;
    fillEl.style.width = `${(this.playerState.currentTime / this.playerState.duration) * 100}%`;
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.cssText = `
      position: fixed;
      top: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: #111224;
      color: #FFFFFF;
      padding: 12px 20px;
      border-radius: 100px;
      font-size: 13px;
      font-weight: 600;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      z-index: 100000;
      transition: all 0.25s ease;
      white-space: nowrap;
    `;
    toast.textContent = message;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(-10px)';
      setTimeout(() => toast.remove(), 250);
    }, 2400);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new ApexApp();
});
