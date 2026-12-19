/* HimalayaTrek — Finished Pure HTML / CSS / JavaScript App Controller */

(() => {
  const {
    CITIES,
    I18N,
    DAYS_EN,
    DAYS_NP,
    toNepaliDigits,
    formatTemp,
    formatDisplayDate,
    weatherInfo,
    aqiCategory,
    evaluateTrek,
    buildSimulatedDataset,
  } = window.NTW_DATA;

  const PREFS_KEY = 'ntw_prefs_v2';
  const CACHE_PREFIX = 'ntw_cache_v2_';

  const savedPrefs = (() => {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; }
    catch { return {}; }
  })();

  const state = {
    lang: savedPrefs.lang || 'en',
    unit: savedPrefs.unit || 'C',
    calendar: savedPrefs.calendar || 'BS',
    theme: savedPrefs.theme || 'light',
    city: savedPrefs.city || CITIES[0],
    simMode: 'live', // 'live' | 'clear' | 'rain' | 'smog'
    data: null,
    loading: false,
    apiFailed: false,
    searchQuery: '',
    searchResults: [],
    searchOpen: false,
    selectedHourIdx: 0,
    checkedGear: {},
    speaking: false,
  };

  let searchTimer = null;
  let toastTimer = null;

  const rootEl = document.getElementById('app');
  const toastEl = document.getElementById('toast');

  const t = (key) => I18N[state.lang]?.[key] || I18N.en[key] || key;
  const n = (val) => toNepaliDigits(val, state.lang);
  const cityLabel = (city) => (state.lang === 'np' ? (city.nameNp || city.name) : city.name);

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        lang: state.lang,
        unit: state.unit,
        calendar: state.calendar,
        theme: state.theme,
        city: state.city,
      }));
    } catch { /* ignore */ }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    state.speaking = false;
  }

  function formatTime(iso) {
    const d = new Date(iso);
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${n(h)}:${n(m)} ${ampm}`;
  }

  function formatHourShort(iso) {
    const h = new Date(iso).getHours();
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hr12 = h % 12 || 12;
    return `${n(hr12)}${ampm}`;
  }

  function formatDaylightLeft(sunsetIso) {
    const diffMin = Math.floor((new Date(sunsetIso).getTime() - Date.now()) / 60000);
    if (diffMin <= 0) return t('afterDark');
    const hrs = Math.floor(diffMin / 60);
    const mins = diffMin % 60;
    return state.lang === 'np' ? `${n(hrs)} घ ${n(mins)} मि` : `${hrs}h ${mins}m`;
  }

  async function fetchForecast(city) {
    stopSpeaking();
    if (state.simMode !== 'live') {
      state.apiFailed = false;
      state.data = buildSimulatedDataset(state.simMode, city);
      state.selectedHourIdx = 0;
      render();
      return;
    }

    state.loading = true;
    state.apiFailed = false;
    render();

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}`
      + `&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,cloud_cover,wind_speed_10m`
      + `&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,cloud_cover,visibility,wind_speed_10m,uv_index`
      + `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max`
      + `&timezone=auto&forecast_days=7`;

    const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}`
      + `&current=us_aqi,pm2_5,pm10&hourly=us_aqi,pm2_5,pm10&timezone=auto&forecast_days=2`;

    try {
      const [wRes, aRes] = await Promise.all([fetch(weatherUrl), fetch(aqiUrl)]);
      if (!wRes.ok || !aRes.ok) throw new Error('API failed');
      const [w, a] = await Promise.all([wRes.json(), aRes.json()]);

      const nowMs = Date.now();
      let startIdx = w.hourly.time.findIndex((ts) => new Date(ts).getTime() >= nowMs - 3600000);
      if (startIdx < 0) startIdx = 0;

      const hourly = [];
      for (let i = 0; i < 24 && startIdx + i < w.hourly.time.length; i++) {
        const idx = startIdx + i;
        const ts = w.hourly.time[idx];
        const aIdx = a.hourly.time.indexOf(ts);
        hourly.push({
          time: ts,
          temp: Math.round(w.hourly.temperature_2m?.[idx] ?? w.current.temperature_2m ?? 18),
          rainProb: Math.round(w.hourly.precipitation_probability?.[idx] ?? 0),
          precip: Number((w.hourly.precipitation?.[idx] ?? 0).toFixed(1)),
          cloud: Math.round(w.hourly.cloud_cover?.[idx] ?? 0),
          visibility: Math.round(w.hourly.visibility?.[idx] ?? 12000),
          wind: Math.round(w.hourly.wind_speed_10m?.[idx] ?? 0),
          uv: Number((w.hourly.uv_index?.[idx] ?? 0).toFixed(1)),
          code: w.hourly.weather_code?.[idx] ?? 0,
          aqi: Math.round((aIdx >= 0 ? a.hourly.us_aqi?.[aIdx] : a.current.us_aqi) ?? 40),
        });
      }

      const curHour = hourly[0] || {};
      const dataset = {
        source: 'live',
        updatedAt: new Date().toISOString(),
        current: {
          temp: Math.round(w.current.temperature_2m ?? 18),
          feels: Math.round(w.current.apparent_temperature ?? w.current.temperature_2m ?? 18),
          humidity: Math.round(w.current.relative_humidity_2m ?? 50),
          wind: Math.round(w.current.wind_speed_10m ?? 6),
          cloud: Math.round(w.current.cloud_cover ?? 20),
          visibility: curHour.visibility ?? 12000,
          uv: Math.round(curHour.uv ?? w.daily.uv_index_max?.[0] ?? 4),
          code: w.current.weather_code ?? 0,
          precip: Number((w.current.precipitation ?? 0).toFixed(1)),
          rainProb: curHour.rainProb ?? 0,
          aqi: Math.round(a.current.us_aqi ?? 45),
          pm25: Math.round(a.current.pm2_5 ?? 12),
          pm10: Math.round(a.current.pm10 ?? 22),
        },
        hourly,
        daily: w.daily.time.map((dt, i) => ({
          date: dt,
          tempMax: Math.round(w.daily.temperature_2m_max?.[i] ?? 20),
          tempMin: Math.round(w.daily.temperature_2m_min?.[i] ?? 10),
          rainProbMax: Math.round(w.daily.precipitation_probability_max?.[i] ?? 0),
          code: w.daily.weather_code?.[i] ?? 0,
          sunrise: w.daily.sunrise?.[i] || dt + 'T06:45:00',
          sunset: w.daily.sunset?.[i] || dt + 'T17:15:00',
        })),
      };

      state.data = dataset;
      state.selectedHourIdx = 0;
      try { localStorage.setItem(CACHE_PREFIX + city.id, JSON.stringify(dataset)); } catch { /* ignore */ }
    } catch {
      state.apiFailed = true;
      let cached = null;
      try { cached = JSON.parse(localStorage.getItem(CACHE_PREFIX + city.id)); } catch { /* ignore */ }
      if (cached) {
        state.data = { ...cached, source: 'cached' };
      } else {
        state.data = { ...buildSimulatedDataset('clear', city), source: 'cached' };
      }
      state.selectedHourIdx = 0;
    } finally {
      state.loading = false;
      render();
    }
  }

  async function searchCities(query) {
    const q = query.trim();
    if (q.length < 2) {
      state.searchResults = [];
      state.searchOpen = false;
      renderSearchResults();
      return;
    }
    const localHits = CITIES.filter((c) =>
      c.name.toLowerCase().includes(q.toLowerCase()) || (c.nameNp && c.nameNp.includes(q))
    );
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`;
      const res = await fetch(url);
      if (!res.ok) throw new Error();
      const json = await res.json();
      const remoteHits = (json.results || []).map((r) => ({
        id: `geo_${r.id}`,
        name: r.name,
        nameNp: r.name,
        region: [r.admin1, r.country].filter(Boolean).join(', '),
        elevation: Math.round(r.elevation ?? 1200),
        lat: r.latitude,
        lon: r.longitude,
      }));
      const merged = [...localHits];
      remoteHits.forEach((rh) => {
        if (!merged.some((m) => m.name.toLowerCase() === rh.name.toLowerCase())) merged.push(rh);
      });
      state.searchResults = merged.slice(0, 6);
    } catch {
      state.searchResults = localHits;
    }
    state.searchOpen = true;
    renderSearchResults();
  }

  function renderSearchResults() {
    const box = document.getElementById('search-results');
    if (!box) return;
    if (!state.searchOpen || !state.searchQuery.trim()) {
      box.innerHTML = '';
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';
    if (!state.searchResults.length) {
      box.innerHTML = `<div class="search-empty">${escapeHtml(t('noResults'))}</div>`;
      return;
    }
    box.innerHTML = state.searchResults.map((c, idx) => `
      <button class="search-item" data-pick-idx="${idx}" type="button">
        <strong>${escapeHtml(cityLabel(c))}</strong>
        <span>${escapeHtml(c.region || '')} · ${n(c.elevation)}m</span>
      </button>
    `).join('');
  }

  function useGeolocation() {
    if (!navigator.geolocation) {
      showToast(t('locError'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.city = {
          id: 'my_location',
          name: 'My Location',
          nameNp: 'मेरो स्थान',
          region: `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`,
          elevation: 1350,
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        state.simMode = 'live';
        state.checkedGear = {};
        savePrefs();
        showToast(t('locFound'));
        fetchForecast(state.city);
      },
      () => showToast(t('locError')),
      { timeout: 7000 }
    );
  }

  function copyWithFallback(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => legacyCopy(text));
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  function buildShareText(evalRes) {
    const cur = state.data.current;
    const wInfo = weatherInfo(cur.code);
    const aqiCat = aqiCategory(cur.aqi);
    const dateStr = formatDisplayDate(new Date(), state.calendar, state.lang);
    const winStr = evalRes.bestWindow
      ? `${formatHourShort(evalRes.bestWindow.start)} – ${formatHourShort(evalRes.bestWindow.end)}`
      : t('bestWindowNone');

    return [
      `🏔️ ${t('brand')} — ${cityLabel(state.city)} (${n(state.city.elevation)}m)`,
      `📅 ${dateStr}`,
      `✅ ${t(evalRes.verdictKey)} (${n(evalRes.score)}/${n(100)})`,
      `🌡️ ${formatTemp(cur.temp, state.unit, state.lang)} · ${t(wInfo.key)}`,
      `💨 AQI: ${n(cur.aqi)} (${t(aqiCat.key)})`,
      `🌧️ ${t('rainChance')}: ${n(evalRes.rainRisk)}%`,
      `⛰️ ${t('mountainView')}: ${n(evalRes.viewProb)}%`,
      `⏰ ${t('bestWindowTitle')}: ${winStr}`,
    ].join('\n');
  }

  function speakVerdict(evalRes) {
    if (!('speechSynthesis' in window)) {
      showToast(t('speechUnsupported'));
      return;
    }
    if (state.speaking) {
      stopSpeaking();
      render();
      return;
    }
    const cur = state.data.current;
    const aqiCat = aqiCategory(cur.aqi);
    const text = state.lang === 'np'
      ? `${cityLabel(state.city)}। ट्रेक स्कोर १०० मा ${evalRes.score}। ${t(evalRes.verdictKey)}। वायु गुणस्तर ${cur.aqi}, ${t(aqiCat.key)}। वर्षाको सम्भावना ${evalRes.rainRisk} प्रतिशत।`
      : `${cityLabel(state.city)}. Trek score ${evalRes.score} out of 100. ${t(evalRes.verdictKey)}. Air quality is ${cur.aqi}, ${t(aqiCat.key)}. Rain chance is ${evalRes.rainRisk} percent.`;

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = state.lang === 'np' ? 'ne-NP' : 'en-US';
    utter.rate = 0.98;
    utter.onend = () => { state.speaking = false; render(); };
    utter.onerror = () => { state.speaking = false; render(); };
    state.speaking = true;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    render();
  }

  function buildChartSVG(hourly, bestWindow) {
    const W = 680;
    const H = 205;
    const padL = 36;
    const padR = 36;
    const padT = 18;
    const padB = 34;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const stepX = innerW / Math.max(1, hourly.length - 1);
    const barW = Math.max(8, stepX * 0.56);
    const maxAqi = Math.max(120, ...hourly.map((h) => h.aqi));

    const yRain = (p) => padT + innerH - (Math.min(100, Math.max(0, p)) / 100) * innerH;
    const yAqi = (a) => padT + innerH - (Math.min(maxAqi, Math.max(0, a)) / maxAqi) * innerH;

    let bestBand = '';
    if (bestWindow) {
      const bx = padL + bestWindow.startIdx * stepX - barW / 2 - 2;
      const bw = (bestWindow.endIdx - bestWindow.startIdx) * stepX + barW + 4;
      bestBand = `<rect x="${bx}" y="${padT}" width="${bw}" height="${innerH}" rx="8" fill="rgba(16,185,129,0.13)" stroke="rgba(16,185,129,0.45)" stroke-dasharray="4 3" />`;
    }

    const gridLines = [0, 50, 100].map((v) => {
      const y = yRain(v);
      return `<line x1="${padL}" x2="${W - padR}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity="0.09" />`
        + `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="currentColor" opacity="0.55">${n(v)}%</text>`;
    }).join('');

    const aqiTicks = [0, Math.round(maxAqi / 2), maxAqi].map((v) => {
      const y = yAqi(v);
      return `<text x="${W - padR + 6}" y="${y + 4}" text-anchor="start" font-size="10" fill="#f59e0b" opacity="0.85">${n(v)}</text>`;
    }).join('');

    const bars = hourly.map((h, i) => {
      const x = padL + i * stepX - barW / 2;
      const y = yRain(h.rainProb);
      const active = i === state.selectedHourIdx;
      return `<rect x="${x}" y="${y}" width="${barW}" height="${Math.max(2, padT + innerH - y)}" rx="4" fill="var(--rain)" fill-opacity="${active ? '0.9' : '0.35'}" />`;
    }).join('');

    const aqiPoints = hourly.map((h, i) => `${padL + i * stepX},${yAqi(h.aqi)}`).join(' ');
    const dotsAndHits = hourly.map((h, i) => {
      const cx = padL + i * stepX;
      const cy = yAqi(h.aqi);
      const active = i === state.selectedHourIdx;
      const label = i % 3 === 0
        ? `<text x="${cx}" y="${H - 12}" text-anchor="middle" font-size="10" font-weight="${active ? 800 : 600}" fill="currentColor" opacity="${active ? 1 : 0.6}">${formatHourShort(h.time)}</text>`
        : '';
      return `<circle cx="${cx}" cy="${cy}" r="${active ? 5.2 : 2.8}" fill="${aqiCategory(h.aqi).color}" stroke="var(--surface-solid)" stroke-width="${active ? 2 : 1}" />`
        + label
        + `<rect class="hour-hit" tabindex="0" role="button" aria-label="${formatHourShort(h.time)}: ${n(h.rainProb)}% rain, AQI ${n(h.aqi)}" x="${cx - stepX / 2}" y="${padT}" width="${stepX}" height="${innerH + padB}" fill="transparent" data-hour-idx="${i}" />`;
    }).join('');

    return `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" aria-label="${escapeHtml(t('chartTitle'))}">
        ${bestBand}
        ${gridLines}
        ${aqiTicks}
        ${bars}
        <polyline fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${aqiPoints}" />
        ${dotsAndHits}
      </svg>
    `;
  }

  function render() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.lang = state.lang === 'np' ? 'ne' : 'en';

    const data = state.data;
    if (!data) {
      rootEl.innerHTML = `<div class="card loading-banner">🏔️ ${t('loading')}</div>`;
      return;
    }

    const cur = data.current;
    const evalRes = evaluateTrek(data);
    const wInfo = weatherInfo(cur.code);
    const aqiCat = aqiCategory(cur.aqi);
    const dateStr = formatDisplayDate(new Date(), state.calendar, state.lang);
    const updatedStr = formatTime(data.updatedAt);

    const circumference = 2 * Math.PI * 52;
    const dashOffset = circumference * (1 - evalRes.score / 100);
    const gaugeColor = evalRes.level === 'good' ? 'var(--good)' : evalRes.level === 'moderate' ? 'var(--moderate)' : 'var(--bad)';

    const clearLabel = cur.cloud <= 25 ? t('clearYes') : cur.cloud <= 55 ? t('clearPartly') : cur.cloud <= 80 ? t('clearCloudy') : t('clearOvercast');
    const rainHeadline = evalRes.rainStatus === 'yes' ? t('rainYes') : evalRes.rainStatus === 'maybe' ? t('rainMaybe') : t('rainNo');
    const rainLevel = evalRes.rainStatus === 'yes' ? 'bad' : evalRes.rainStatus === 'maybe' ? 'moderate' : 'good';
    const visKm = (cur.visibility / 1000).toFixed(1);
    const selHour = data.hourly[state.selectedHourIdx] || data.hourly[0];
    const packedCount = evalRes.gear.filter((g) => state.checkedGear[g.id]).length;

    const sourceClass = data.source === 'live' ? 'source-live' : data.source === 'cached' ? 'source-cached' : 'source-simulation';
    const sourceText = data.source === 'live' ? t('live') : data.source === 'cached' ? t('cached') : t('simulation');
    const dayNamesShort = state.lang === 'np' ? DAYS_NP : DAYS_EN;

    const altitudeNote = state.city.elevation >= 2500
      ? `<div class="altitude-tip">⚠️ <span>${t('altitudeHigh')}</span></div>`
      : state.city.elevation >= 1800
        ? `<div class="altitude-tip">⛰️ <span>${t('altitudeMod')}</span></div>`
        : '';

    rootEl.innerHTML = `
      <header class="header">
        <div class="brand">
          <div class="brand-mark" aria-hidden="true">🏔️</div>
          <div>
            <h1>${t('brand')}</h1>
            <p>${t('subtitle')}</p>
          </div>
        </div>

        <div class="controls">
          <button class="date-pill" id="cal-toggle" type="button" title="Toggle AD / BS">
            <span class="cal-tag">${state.calendar}</span>
            <span>${dateStr}</span>
          </button>

          <div class="toggle-group" role="group" aria-label="Language">
            <button class="toggle-btn ${state.lang === 'en' ? 'active' : ''}" data-lang="en" type="button">EN</button>
            <button class="toggle-btn ${state.lang === 'np' ? 'active' : ''}" data-lang="np" type="button">नेपाली</button>
          </div>

          <div class="toggle-group" role="group" aria-label="Temperature Unit">
            <button class="toggle-btn ${state.unit === 'C' ? 'active' : ''}" data-unit="C" type="button">°C</button>
            <button class="toggle-btn ${state.unit === 'F' ? 'active' : ''}" data-unit="F" type="button">°F</button>
          </div>

          <button class="icon-btn" id="theme-toggle" type="button" aria-label="Toggle dark mode">
            ${state.theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      ${state.apiFailed && state.simMode === 'live' ? `
        <div class="offline-banner" role="alert">
          <span>📡 ${t('offlineNotice')}</span>
          <button class="sim-btn" id="retry-btn" type="button">↻ ${t('retry')}</button>
        </div>
      ` : ''}

      <section class="toolbar">
        <div class="toolbar-row">
          <div class="search-wrap" id="search-wrap">
            <span class="search-icon" aria-hidden="true">🔍</span>
            <input id="search-input" class="search-input" type="text" placeholder="${escapeHtml(t('searchPlaceholder'))}" value="${escapeHtml(state.searchQuery)}" autocomplete="off" aria-label="${escapeHtml(t('searchPlaceholder'))}" />
            <div id="search-results" class="search-results" style="display:none"></div>
          </div>

          <div class="presets">
            ${CITIES.map((c) => `
              <button class="preset-btn ${state.city.id === c.id ? 'active' : ''}" data-city-id="${c.id}" type="button">
                ${escapeHtml(cityLabel(c))}<small>${n(c.elevation)}m</small>
              </button>
            `).join('')}
            <button class="icon-btn" id="geo-btn" type="button">📍 ${t('useLocation')}</button>
          </div>
        </div>

        <div class="status-bar">
          <div class="status-left">
            <span class="source-badge ${sourceClass}"><span class="dot"></span>${sourceText}</span>
            <span class="meta-time">${t('updated')}: ${updatedStr}</span>
            <button class="sim-btn" id="refresh-btn" type="button">↻ ${t('refresh')}</button>
            ${state.loading ? `<span class="meta-time" style="color:var(--primary);font-weight:700">${t('loading')}</span>` : ''}
          </div>

          <div class="sim-group">
            <span class="sim-label">${t('simLabel')}</span>
            <button class="sim-btn ${state.simMode === 'live' ? 'active' : ''}" data-sim="live" type="button">${t('simLive')}</button>
            <button class="sim-btn ${state.simMode === 'clear' ? 'active' : ''}" data-sim="clear" type="button">☀️ ${t('simClear')}</button>
            <button class="sim-btn ${state.simMode === 'rain' ? 'active' : ''}" data-sim="rain" type="button">🌧️ ${t('simRain')}</button>
            <button class="sim-btn ${state.simMode === 'smog' ? 'active' : ''}" data-sim="smog" type="button">🌫️ ${t('simSmog')}</button>
          </div>
        </div>
      </section>

      <section class="card hero">
        <div class="hero-left">
          <div class="gauge" aria-label="${t('trekScore')} ${evalRes.score} out of 100">
            <svg viewBox="0 0 126 126">
              <circle class="gauge-bg" cx="63" cy="63" r="52"></circle>
              <circle class="gauge-fg" cx="63" cy="63" r="52" stroke="${gaugeColor}" stroke-dasharray="${circumference}" stroke-dashoffset="${dashOffset}"></circle>
            </svg>
            <div class="gauge-center">
              <div class="gauge-num">${n(evalRes.score)}</div>
              <div class="gauge-sub">${t('outOf')}</div>
            </div>
          </div>

          <div>
            <span class="verdict-chip lvl-${evalRes.level}">🥾 ${t('trekScore')}</span>
            <h2 class="hero-title">${t(evalRes.verdictKey)}</h2>
            <p class="hero-reason">${t(evalRes.reasonKey)}</p>
            <div class="window-pill">
              ⏰ <span>${t('bestWindowTitle')}: ${evalRes.bestWindow
                ? `${formatHourShort(evalRes.bestWindow.start)} – ${formatHourShort(evalRes.bestWindow.end)} (${n(evalRes.bestWindow.score)}/${n(100)})`
                : t('bestWindowNone')}</span>
            </div>
            ${altitudeNote}
          </div>
        </div>

        <div class="hero-right">
          <div class="temp-row">
            <div class="temp-main">
              <span class="temp-icon" aria-hidden="true">${wInfo.icon}</span>
              <div>
                <div class="temp-val">${formatTemp(cur.temp, state.unit, state.lang)}</div>
                <div style="font-size:0.82rem;color:var(--text-subtle);font-weight:600">${t(wInfo.key)}</div>
              </div>
            </div>
            <div class="temp-meta">
              <div><strong>${escapeHtml(cityLabel(state.city))}</strong></div>
              <div>${t('elevation')}: <strong>${n(state.city.elevation)}m</strong></div>
              <div>${t('feelsLike')}: <strong>${formatTemp(cur.feels, state.unit, state.lang)}</strong></div>
            </div>
          </div>

          <div class="breakdown">
            ${[
              [t('subAqi'), evalRes.breakdown.aqi, '#10b981'],
              [t('subRain'), evalRes.breakdown.rain, '#3b82f6'],
              [t('subClear'), evalRes.breakdown.clear, '#0ea5e9'],
              [t('subComfort'), evalRes.breakdown.comfort, '#f59e0b'],
            ].map(([label, val, col]) => `
              <div class="b-item">
                <label><span>${label}</span><strong>${n(val)}</strong></label>
                <div class="b-track"><div class="b-fill" style="width:${val}%;background:${col}"></div></div>
              </div>
            `).join('')}
          </div>

          <div class="action-row">
            <button class="share-btn" id="share-btn" type="button">📤 ${t('shareBrief')}</button>
            <button class="listen-btn ${state.speaking ? 'speaking' : ''}" id="listen-btn" type="button">
              ${state.speaking ? `⏹ ${t('stopListen')}` : `🔊 ${t('listenBrief')}`}
            </button>
          </div>
        </div>
      </section>

      <section class="grid-4">
        <article class="card stat-card">
          <div class="stat-head"><span>${t('cardAqi')}</span><span>💨</span></div>
          <div class="stat-value" style="color:${aqiCat.color}">${n(cur.aqi)} <small style="font-size:0.8rem;color:var(--text-subtle);font-weight:600">US AQI</small></div>
          <span class="badge lvl-${aqiCat.level}">${t(aqiCat.key)}</span>
          <div class="mini-bar"><div style="width:${Math.min(100, (cur.aqi / 250) * 100)}%;background:${aqiCat.color}"></div></div>
          <div class="stat-rows">
            <div class="stat-row"><span>PM2.5</span><strong>${n(cur.pm25)} µg/m³</strong></div>
            <div class="stat-row"><span>PM10</span><strong>${n(cur.pm10)} µg/m³</strong></div>
          </div>
        </article>

        <article class="card stat-card">
          <div class="stat-head"><span>${t('cardRain')}</span><span>🌧️</span></div>
          <div class="stat-value small-text">${rainHeadline}</div>
          <span class="badge lvl-${rainLevel}">${t('rainChance')}: ${n(evalRes.rainRisk)}%</span>
          <div class="mini-bar"><div style="width:${evalRes.rainRisk}%;background:var(--rain)"></div></div>
          <div class="stat-rows">
            <div class="stat-row"><span>${t('rainAmount')}</span><strong>${n(cur.precip)} mm</strong></div>
            <div class="stat-row"><span>${t('nextRain')}</span><strong>${evalRes.nextRainHour ? formatHourShort(evalRes.nextRainHour.time) : t('noRain24')}</strong></div>
          </div>
        </article>

        <article class="card stat-card">
          <div class="stat-head"><span>${t('cardClear')}</span><span>⛰️</span></div>
          <div class="stat-value small-text">${clearLabel}</div>
          <span class="badge ${evalRes.viewProb >= 65 ? 'lvl-good' : evalRes.viewProb >= 40 ? 'lvl-moderate' : 'lvl-bad'}">${t('mountainView')}: ${n(evalRes.viewProb)}%</span>
          <div class="mini-bar"><div style="width:${evalRes.viewProb}%;background:var(--primary)"></div></div>
          <div class="stat-rows">
            <div class="stat-row"><span>${t('cloudCover')}</span><strong>${n(cur.cloud)}%</strong></div>
            <div class="stat-row"><span>${t('visibility')}</span><strong>${n(visKm)} km</strong></div>
          </div>
        </article>

        <article class="card stat-card">
          <div class="stat-head"><span>${t('cardSun')}</span><span>🌅</span></div>
          <div class="stat-value small-text">${formatDaylightLeft(data.daily[0].sunset)}</div>
          <span class="badge lvl-good">${t('daylightLeft')}</span>
          <div class="stat-rows">
            <div class="stat-row"><span>${t('sunrise')} / ${t('sunset')}</span><strong>${formatTime(data.daily[0].sunrise)} · ${formatTime(data.daily[0].sunset)}</strong></div>
            <div class="stat-row"><span>${t('wind')} · ${t('humidity')}</span><strong>${n(cur.wind)} km/h · ${n(cur.humidity)}%</strong></div>
            <div class="stat-row"><span>${t('uv')}</span><strong>${n(cur.uv)}</strong></div>
          </div>
        </article>
      </section>

      <section class="grid-mid">
        <article class="card">
          <div class="section-head">
            <div>
              <h2>${t('chartTitle')}</h2>
              <div class="section-sub">${t('chartHint')}</div>
            </div>
            <div class="legend">
              <span><i class="swatch" style="background:var(--rain);opacity:0.65"></i>${t('chartRain')}</span>
              <span><i class="swatch" style="background:#f59e0b"></i>${t('chartAqi')}</span>
              <span><i class="swatch" style="background:rgba(16,185,129,0.45)"></i>${t('chartBest')}</span>
            </div>
          </div>
          <div class="chart-box">${buildChartSVG(data.hourly, evalRes.bestWindow)}</div>
          ${selHour ? `
            <div class="hour-readout">
              <span><strong>${formatHourShort(selHour.time)}</strong> · ${weatherInfo(selHour.code).icon} ${t(weatherInfo(selHour.code).key)}</span>
              <span>🌡️ <strong>${formatTemp(selHour.temp, state.unit, state.lang)}</strong></span>
              <span>🌧️ <strong>${n(selHour.rainProb)}%</strong></span>
              <span>💨 AQI <strong>${n(selHour.aqi)}</strong></span>
              <span>☁️ <strong>${n(selHour.cloud)}%</strong></span>
            </div>
          ` : ''}
        </article>

        <article class="card">
          <div class="section-head">
            <div>
              <h2>${t('gearTitle')}</h2>
              <div class="section-sub">${t('gearSubtitle')}</div>
            </div>
            <div class="gear-head-actions">
              <span class="badge lvl-good">${n(packedCount)}/${n(evalRes.gear.length)} ${t('packed')}</span>
              ${packedCount > 0 ? `<button class="reset-btn" id="reset-gear-btn" type="button">${t('resetChecklist')}</button>` : ''}
            </div>
          </div>
          <div class="gear-list">
            ${evalRes.gear.map((g) => {
              const checked = !!state.checkedGear[g.id];
              return `
                <button class="gear-item ${checked ? 'checked' : ''}" data-gear-id="${g.id}" type="button" aria-pressed="${checked}">
                  <span class="gear-check">${checked ? '✓' : ''}</span>
                  <span>${g.icon} ${t(g.key)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </article>
      </section>

      <section class="card">
        <div class="section-head">
          <h2>${t('outlookTitle')}</h2>
        </div>
        <div class="outlook-grid">
          ${data.daily.map((d, i) => {
            const dw = new Date(d.date + 'T12:00:00');
            const dInfo = weatherInfo(d.code);
            const lvl = d.rainProbMax >= 55 ? 'bad' : d.rainProbMax >= 30 ? 'moderate' : 'good';
            const badgeText = lvl === 'good' ? t('badgeGo') : lvl === 'moderate' ? t('badgeCaution') : t('badgeAvoid');
            return `
              <div class="day-card">
                <div class="day-name">${i === 0 ? t('today') : dayNamesShort[dw.getDay()]}</div>
                <div class="day-icon">${dInfo.icon}</div>
                <div class="day-temp">${formatTemp(d.tempMax, state.unit, state.lang)}<span>${formatTemp(d.tempMin, state.unit, state.lang)}</span></div>
                <div class="day-rain">💧 ${n(d.rainProbMax)}%</div>
                <span class="badge lvl-${lvl}">${badgeText}</span>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <footer class="footer">${t('footerNote')}</footer>
    `;

    bindEvents(evalRes);
    renderSearchResults();
  }

  function bindEvents(evalRes) {
    document.getElementById('cal-toggle')?.addEventListener('click', () => {
      state.calendar = state.calendar === 'BS' ? 'AD' : 'BS';
      savePrefs();
      render();
    });

    document.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopSpeaking();
        state.lang = btn.dataset.lang;
        savePrefs();
        render();
      });
    });

    document.querySelectorAll('[data-unit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.unit = btn.dataset.unit;
        savePrefs();
        render();
      });
    });

    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      savePrefs();
      render();
    });

    document.querySelectorAll('[data-city-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = CITIES.find((x) => x.id === btn.dataset.cityId);
        if (c) {
          state.city = c;
          state.checkedGear = {};
          savePrefs();
          fetchForecast(c);
        }
      });
    });

    document.getElementById('geo-btn')?.addEventListener('click', useGeolocation);
    document.getElementById('refresh-btn')?.addEventListener('click', () => fetchForecast(state.city));
    document.getElementById('retry-btn')?.addEventListener('click', () => {
      state.simMode = 'live';
      fetchForecast(state.city);
    });

    document.querySelectorAll('[data-sim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.simMode = btn.dataset.sim;
        state.checkedGear = {};
        fetchForecast(state.city);
      });
    });

    document.querySelectorAll('[data-gear-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.gearId;
        state.checkedGear[id] = !state.checkedGear[id];
        render();
      });
    });

    document.getElementById('reset-gear-btn')?.addEventListener('click', () => {
      state.checkedGear = {};
      render();
    });

    document.querySelectorAll('[data-hour-idx]').forEach((el) => {
      const idx = Number(el.dataset.hourIdx);
      el.addEventListener('click', () => {
        state.selectedHourIdx = idx;
        render();
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          state.selectedHourIdx = idx;
          render();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          state.selectedHourIdx = Math.min(state.data.hourly.length - 1, idx + 1);
          render();
          document.querySelector(`[data-hour-idx="${state.selectedHourIdx}"]`)?.focus();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          state.selectedHourIdx = Math.max(0, idx - 1);
          render();
          document.querySelector(`[data-hour-idx="${state.selectedHourIdx}"]`)?.focus();
        }
      });
    });

    document.getElementById('share-btn')?.addEventListener('click', async () => {
      const ok = await copyWithFallback(buildShareText(evalRes));
      showToast(ok ? t('copied') : t('copyFail'));
    });

    document.getElementById('listen-btn')?.addEventListener('click', () => speakVerdict(evalRes));

    const input = document.getElementById('search-input');
    input?.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => searchCities(state.searchQuery), 260);
    });
    input?.addEventListener('focus', () => {
      if (state.searchResults.length > 0 && state.searchQuery.trim()) {
        state.searchOpen = true;
        renderSearchResults();
      }
    });

    document.getElementById('search-results')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pick-idx]');
      if (!btn) return;
      const picked = state.searchResults[Number(btn.dataset.pickIdx)];
      if (picked) {
        state.city = picked;
        state.searchQuery = '';
        state.searchResults = [];
        state.searchOpen = false;
        state.simMode = 'live';
        state.checkedGear = {};
        savePrefs();
        fetchForecast(picked);
      }
    });
  }

  // Global UX: close search dropdown on outside click or Escape
  document.addEventListener('click', (e) => {
    if (state.searchOpen && !e.target.closest('#search-wrap')) {
      state.searchOpen = false;
      renderSearchResults();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.searchOpen) {
      state.searchOpen = false;
      renderSearchResults();
    }
  });

  // Boot
  fetchForecast(state.city);
})();
