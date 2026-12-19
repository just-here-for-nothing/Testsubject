/* HimalayaTrek — Data, i18n, BS Calendar, Scoring, Gear & Simulation Engine */

window.NTW_DATA = (() => {
  const CITIES = [
    { id: 'kathmandu', name: 'Kathmandu', nameNp: 'काठमाडौं', region: 'Bagmati',   elevation: 1400, lat: 27.7172, lon: 85.3240 },
    { id: 'pokhara',   name: 'Pokhara',   nameNp: 'पोखरा',     region: 'Gandaki',   elevation: 822,  lat: 28.2096, lon: 83.9856 },
    { id: 'nagarkot',  name: 'Nagarkot',  nameNp: 'नगरकोट',    region: 'Bhaktapur', elevation: 2175, lat: 27.7174, lon: 85.5200 },
    { id: 'lukla',     name: 'Lukla',     nameNp: 'लुक्ला',     region: 'Khumbu',    elevation: 2860, lat: 27.6869, lon: 86.7314 },
    { id: 'chitwan',   name: 'Chitwan',   nameNp: 'चितवन',     region: 'Terai',     elevation: 150,  lat: 27.5291, lon: 84.3542 },
  ];

  // Verified Bikram Sambat month lengths (Baisakh → Chaitra)
  const BS_YEARS = {
    2082: { start: '2025-04-14', months: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
    2083: { start: '2026-04-14', months: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30] },
    2084: { start: '2027-04-14', months: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30] },
  };

  const BS_MONTHS_EN = ['Baisakh', 'Jestha', 'Asar', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];
  const BS_MONTHS_NP = ['वैशाख', 'जेठ', 'असार', 'श्रावण', 'भदौ', 'असोज', 'कार्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत'];
  const AD_MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const AD_MONTHS_NP = ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर'];
  const DAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const DAYS_NP = ['आइत', 'सोम', 'मंगल', 'बुध', 'बिही', 'शुक्र', 'शनि'];
  const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

  const I18N = {
    en: {
      brand: 'HimalayaTrek',
      subtitle: 'Air, Rain & Trek Forecast',
      searchPlaceholder: 'Search any city or trail...',
      noResults: 'No matching locations found',
      useLocation: 'My Location',
      refresh: 'Refresh',
      retry: 'Retry Live',
      live: 'Live',
      cached: 'Cached (Offline)',
      simulation: 'Demo Mode',
      offlineNotice: 'Could not reach live API — showing saved or sample forecast.',
      updated: 'Updated',
      simLabel: 'Demo:',
      simLive: 'Live',
      simClear: 'Clear Morning',
      simRain: 'Monsoon Rain',
      simSmog: 'Heavy Smog',
      trekScore: 'Trek Suitability Score',
      outOf: '/ 100',
      feelsLike: 'Feels like',
      elevation: 'Elevation',
      altitudeHigh: 'High altitude trail — pace yourself, layer up, and hydrate early.',
      altitudeMod: 'Mid-hill elevation — temperatures drop quickly after sunset.',
      bestWindowTitle: 'Best 3-Hour Trek Window',
      bestWindowNone: 'No ideal window today — keep trips short and indoor-safe.',
      shareBrief: 'Share Trek Brief',
      listenBrief: 'Listen',
      stopListen: 'Stop',
      speechUnsupported: 'Voice readout is not supported in this browser.',
      copied: 'Trek brief copied! Ready for WhatsApp or Viber.',
      copyFail: 'Could not copy automatically. Please copy manually.',
      subAqi: 'Air Quality (30%)',
      subRain: 'Rain Safety (30%)',
      subClear: 'Clear Sky (20%)',
      subComfort: 'Comfort (20%)',
      verdictGreat: 'Great for a Trek / Walk',
      verdictGood: 'Good — Minor Precautions',
      verdictCaution: 'Caution — Short Walk Only',
      verdictAvoid: 'Not Recommended for Trekking',
      cardAqi: 'AQI Level',
      cardRain: 'Will It Rain?',
      cardClear: 'Clear Day & Views',
      cardSun: 'Daylight & Conditions',
      rainYes: 'YES — Rain Likely',
      rainMaybe: 'MAYBE — Possible Showers',
      rainNo: 'NO — Dry Weather',
      rainChance: 'Rain chance',
      rainAmount: 'Expected',
      nextRain: 'Next rain',
      noRain24: 'None expected in 24h',
      clearYes: 'Clear Sky',
      clearPartly: 'Partly Cloudy',
      clearCloudy: 'Mostly Cloudy',
      clearOvercast: 'Overcast / Hazy',
      cloudCover: 'Cloud cover',
      visibility: 'Visibility',
      mountainView: 'Mountain View',
      sunrise: 'Sunrise',
      sunset: 'Sunset',
      daylightLeft: 'Daylight left',
      afterDark: 'After sunset',
      wind: 'Wind',
      humidity: 'Humidity',
      uv: 'UV Index',
      aqiGood: 'Good',
      aqiModerate: 'Moderate',
      aqiSensitive: 'Sensitive Groups',
      aqiUnhealthy: 'Unhealthy',
      aqiVeryUnhealthy: 'Very Unhealthy',
      aqiHazardous: 'Hazardous',
      chartTitle: '24-Hour Rain & AQI Outlook',
      chartRain: 'Rain %',
      chartAqi: 'US AQI',
      chartBest: 'Best Window',
      chartHint: 'Click or use arrow keys on any hour to inspect details',
      gearTitle: 'Smart Gear & Safety Checklist',
      gearSubtitle: 'Auto-tailored from live air, rain, UV, and wind',
      packed: 'packed',
      resetChecklist: 'Reset',
      outlookTitle: '7-Day Trek Outlook',
      today: 'Today',
      badgeGo: 'Go',
      badgeCaution: 'Caution',
      badgeAvoid: 'Avoid',
      locError: 'Location permission denied or unavailable.',
      locFound: 'Using your current location',
      loading: 'Fetching live forecast...',
      footerNote: 'Powered by Open-Meteo Weather & Air Quality API (free, no key required). Pure HTML, CSS & JavaScript.',
      reasonGood: 'Clean air, dry skies, and strong visibility make this ideal for outdoor walks or day hikes.',
      reasonRain: 'Significant rain risk means slippery trails and low visibility. Pack waterproof gear or reschedule.',
      reasonSmog: 'Elevated air pollution makes heavy breathing risky on climbs. Wear an N95 mask or stay indoors.',
      reasonBoth: 'Both rain risk and poor air quality are high today. Best to postpone outdoor trekking.',
      reasonMixed: 'Manageable conditions overall, though wind, clouds, or light haze may affect views and comfort.',
      gMask: 'N95 / KN95 mask (high PM2.5 / AQI)',
      gPoncho: 'Rain poncho & waterproof pack cover',
      gShoes: 'Grip hiking shoes (slippery trail risk)',
      gSunscreen: 'SPF 50 sunscreen & sunglasses (strong UV)',
      gThermal: 'Warm thermal layer & beanie (chilly air)',
      gWind: 'Windbreaker jacket (gusty trail)',
      gWater: 'Extra water bottle & electrolytes',
      gLight: 'Headlamp / torch (close to or after sunset)',
      gCamera: 'Camera ready — crisp Himalayan view window!',
      gCap: 'Light cap & breathable shirt',
      wClear: 'Clear sky',
      wMainlyClear: 'Mainly clear',
      wPartlyCloudy: 'Partly cloudy',
      wOvercast: 'Overcast',
      wFog: 'Fog / haze',
      wDrizzle: 'Light drizzle',
      wRain: 'Rain',
      wHeavyRain: 'Heavy rain',
      wSnow: 'Snow',
      wStorm: 'Thunderstorm',
    },
    np: {
      brand: 'हिमालय ट्रेक',
      subtitle: 'हावा, वर्षा र ट्रेक पूर्वानुमान',
      searchPlaceholder: 'सहर वा ट्रेक मार्ग खोज्नुहोस्...',
      noResults: 'कुनै मिल्दो स्थान भेटिएन',
      useLocation: 'मेरो स्थान',
      refresh: 'रिफ्रेस',
      retry: 'लाइभ पुन: प्रयास',
      live: 'लाइभ',
      cached: 'क्यास (अफलाइन)',
      simulation: 'डेमो मोड',
      offlineNotice: 'लाइभ API जडान हुन सकेन — सेभ गरिएको वा नमुना पूर्वानुमान देखाइएको छ।',
      updated: 'अपडेट',
      simLabel: 'डेमो:',
      simLive: 'लाइभ',
      simClear: 'सफा बिहान',
      simRain: 'मनसुन वर्षा',
      simSmog: 'बाक्लो धुलो/धुवाँ',
      trekScore: 'ट्रेक उपयुक्तता स्कोर',
      outOf: '/ १००',
      feelsLike: 'अनुभव हुने तापक्रम',
      elevation: 'उचाइ',
      altitudeHigh: 'उच्च उचाइको मार्ग — बिस्तारै हिँड्नुहोस्, न्यानो कपडा र पर्याप्त पानी बोक्नुहोस्।',
      altitudeMod: 'मध्यम पहाडी उचाइ — सूर्यास्तपछि तापक्रम छिट्टै घट्छ।',
      bestWindowTitle: 'आजको उत्कृष्ट ३-घण्टा ट्रेक समय',
      bestWindowNone: 'आज उपयुक्त समय छैन — बाहिरी यात्रा छोटो राख्नुहोस्।',
      shareBrief: 'जानकारी सेयर गर्नुहोस्',
      listenBrief: 'सुन्नुहोस्',
      stopListen: 'रोक्नुहोस्',
      speechUnsupported: 'यो ब्राउजरमा आवाज पढ्ने सुविधा उपलब्ध छैन।',
      copied: 'ट्रेक जानकारी कपी भयो! WhatsApp / Viber मा पठाउन तयार छ।',
      copyFail: 'कपी हुन सकेन। कृपया म्यानुअली कपी गर्नुहोस्।',
      subAqi: 'वायु गुणस्तर (३०%)',
      subRain: 'वर्षा सुरक्षा (३०%)',
      subClear: 'सफा आकाश (२०%)',
      subComfort: 'आरामदायक मौसम (२०%)',
      verdictGreat: 'ट्रेक / पैदल यात्राको लागि उत्कृष्ट',
      verdictGood: 'राम्रो — सामान्य सावधानी अपनाउनुहोस्',
      verdictCaution: 'सावधानी — छोटो हिँडाइ मात्र',
      verdictAvoid: 'आज ट्रेकको लागि उपयुक्त छैन',
      cardAqi: 'AQI स्तर',
      cardRain: 'पानी पर्छ कि?',
      cardClear: 'सफा दिन र दृश्यता',
      cardSun: 'उज्यालो र अवस्था',
      rainYes: 'हो — पानी पर्ने सम्भावना उच्च',
      rainMaybe: 'हुन सक्छ — हल्का वर्षा सम्भव',
      rainNo: 'पर्दैन — सुक्खा मौसम',
      rainChance: 'वर्षा सम्भावना',
      rainAmount: 'अपेक्षित वर्षा',
      nextRain: 'अर्को वर्षा',
      noRain24: '२४ घण्टामा वर्षा छैन',
      clearYes: 'सफा आकाश',
      clearPartly: 'आंशिक बदली',
      clearCloudy: 'बढी बदली',
      clearOvercast: 'पूर्ण बदली / हुस्सु',
      cloudCover: 'बादलको मात्रा',
      visibility: 'दृश्यता',
      mountainView: 'हिमाल देखिने सम्भावना',
      sunrise: 'सूर्योदय',
      sunset: 'सूर्यास्त',
      daylightLeft: 'बाँकी उज्यालो',
      afterDark: 'सूर्यास्त भइसकेको',
      wind: 'हावा',
      humidity: 'आर्द्रता',
      uv: 'UV सूचकांक',
      aqiGood: 'राम्रो',
      aqiModerate: 'मध्यम',
      aqiSensitive: 'संवेदनशील समूहको लागि कमजोर',
      aqiUnhealthy: 'अस्वस्थ',
      aqiVeryUnhealthy: 'अत्यधिक अस्वस्थ',
      aqiHazardous: 'खतरनाक',
      chartTitle: '२४-घण्टा वर्षा र AQI पूर्वानुमान',
      chartRain: 'वर्षा %',
      chartAqi: 'US AQI',
      chartBest: 'उत्कृष्ट समय',
      chartHint: 'विवरण हेर्न कुनै घण्टामा क्लिक गर्नुहोस्',
      gearTitle: 'स्मार्ट सामग्री र सुरक्षा सूची',
      gearSubtitle: 'आजको हावा, वर्षा, घाम र AQI अनुसार स्वचालित तयार पारिएको',
      packed: 'तयार',
      resetChecklist: 'रिसेट',
      outlookTitle: '७-दिने ट्रेक पूर्वानुमान',
      today: 'आज',
      badgeGo: 'राम्रो',
      badgeCaution: 'सावधानी',
      badgeAvoid: 'वर्षा',
      locError: 'स्थान अनुमति अस्वीकृत वा उपलब्ध छैन।',
      locFound: 'तपाईंको हालको स्थान प्रयोग गरियो',
      loading: 'लाइभ पूर्वानुमान लोड हुँदैछ...',
      footerNote: 'डेटा स्रोत: Open-Meteo API (नि:शुल्क, बिना API Key)। शुद्ध HTML, CSS र JavaScript मा निर्मित।',
      reasonGood: 'सफा हावा, सुक्खा आकाश र राम्रो दृश्यताले आजको हिँडाइ वा ट्रेक उत्कृष्ट बनाउँछ।',
      reasonRain: 'वर्षाको उच्च सम्भावनाले बाटो चिप्लो र दृश्यता कम हुन सक्छ। वाटरप्रुफ सामग्री बोक्नुहोस्।',
      reasonSmog: 'उच्च वायु प्रदूषणले उकालो चढ्दा सास फेर्न गाह्रो हुन सक्छ। N95 मास्क प्रयोग गर्नुहोस्।',
      reasonBoth: 'आज वर्षा र खराब हावा दुवै जोखिम उच्च छ। ट्रेक अर्को दिन सार्नु उपयुक्त हुन्छ।',
      reasonMixed: 'समग्रमा ठीकै अवस्था छ, तर हावा, बादल वा हल्का हुस्सुले दृश्यमा असर पर्न सक्छ।',
      gMask: 'N95 / KN95 मास्क (उच्च PM2.5 / AQI)',
      gPoncho: 'रेनकोट र वाटरप्रुफ झोला कभर',
      gShoes: 'राम्रो ग्रिप भएको ट्रेकिङ जुत्ता',
      gSunscreen: 'SPF 50 सनस्क्रिन र घाम चस्मा (उच्च UV)',
      gThermal: 'न्यानो थर्मल कपडा र टोपी',
      gWind: 'विन्डब्रेकर ज्याकेट (तेज हावा)',
      gWater: 'थप पानी बोतल र इलेक्ट्रोलाइट्स',
      gLight: 'हेडल्याम्प / टर्च (सूर्यास्त नजिक वा पछि)',
      gCamera: 'क्यामेरा तयार राख्नुहोस् — हिमाल सफा देखिने सम्भावना!',
      gCap: 'हलुका टोपी र सजिलो कपडा',
      wClear: 'सफा आकाश',
      wMainlyClear: 'मुख्यतया सफा',
      wPartlyCloudy: 'आंशिक बदली',
      wOvercast: 'पूर्ण बदली',
      wFog: 'हुस्सु / कुहिरो',
      wDrizzle: 'सिमसिमे पानी',
      wRain: 'वर्षा',
      wHeavyRain: 'भारी वर्षा',
      wSnow: 'हिमपात',
      wStorm: 'मेघगर्जन सहित वर्षा',
    },
  };

  function toNepaliDigits(val, lang) {
    const str = String(val);
    return lang === 'np' ? str.replace(/\d/g, (d) => NEPALI_DIGITS[Number(d)]) : str;
  }

  function convertTemp(c, unit) {
    return unit === 'F' ? Math.round((c * 9) / 5 + 32) : Math.round(c);
  }

  function formatTemp(c, unit, lang) {
    return `${toNepaliDigits(convertTemp(c, unit), lang)}°${unit}`;
  }

  function parseYMD(ymd) {
    const [y, m, d] = ymd.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  }

  function adToBs(date) {
    const targetUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const years = Object.keys(BS_YEARS).map(Number).sort((a, b) => a - b);
    for (const bsYear of years) {
      const info = BS_YEARS[bsYear];
      let diffDays = Math.floor((targetUtc - parseYMD(info.start)) / 86400000);
      const totalDays = info.months.reduce((a, b) => a + b, 0);
      if (diffDays >= 0 && diffDays < totalDays) {
        for (let m = 0; m < 12; m++) {
          if (diffDays < info.months[m]) {
            return { year: bsYear, month: m, day: diffDays + 1, exact: true };
          }
          diffDays -= info.months[m];
        }
      }
    }
    const approxYear = date.getMonth() > 3 || (date.getMonth() === 3 && date.getDate() >= 14)
      ? date.getFullYear() + 57
      : date.getFullYear() + 56;
    return { year: approxYear, month: (date.getMonth() + 8) % 12, day: date.getDate(), exact: false };
  }

  function formatDisplayDate(date, calendar, lang) {
    const dow = lang === 'np' ? DAYS_NP[date.getDay()] : DAYS_EN[date.getDay()];
    if (calendar === 'BS') {
      const bs = adToBs(date);
      const mName = lang === 'np' ? BS_MONTHS_NP[bs.month] : BS_MONTHS_EN[bs.month];
      return lang === 'np'
        ? `${dow}, ${mName} ${toNepaliDigits(bs.day, lang)}, ${toNepaliDigits(bs.year, lang)} वि.सं.`
        : `${dow}, ${mName} ${bs.day}, ${bs.year} BS`;
    }
    const mName = lang === 'np' ? AD_MONTHS_NP[date.getMonth()] : AD_MONTHS_EN[date.getMonth()];
    return lang === 'np'
      ? `${dow}, ${toNepaliDigits(date.getDate(), lang)} ${mName} ${toNepaliDigits(date.getFullYear(), lang)} ई.सं.`
      : `${dow}, ${mName} ${date.getDate()}, ${date.getFullYear()} AD`;
  }

  function weatherInfo(code) {
    if (code === 0) return { key: 'wClear', icon: '☀️' };
    if (code === 1) return { key: 'wMainlyClear', icon: '🌤️' };
    if (code === 2) return { key: 'wPartlyCloudy', icon: '⛅' };
    if (code === 3) return { key: 'wOvercast', icon: '☁️' };
    if (code >= 45 && code <= 48) return { key: 'wFog', icon: '🌫️' };
    if (code >= 51 && code <= 57) return { key: 'wDrizzle', icon: '🌦️' };
    if (code >= 61 && code <= 65) return { key: 'wRain', icon: code === 65 ? '🌧️' : '🌦️' };
    if (code >= 66 && code <= 77) return { key: 'wSnow', icon: '❄️' };
    if (code >= 80 && code <= 82) return { key: 'wHeavyRain', icon: '🌧️' };
    if (code >= 95) return { key: 'wStorm', icon: '⛈️' };
    return { key: 'wPartlyCloudy', icon: '⛅' };
  }

  function aqiCategory(aqi) {
    if (aqi <= 50)  return { key: 'aqiGood', level: 'good', color: '#10b981' };
    if (aqi <= 100) return { key: 'aqiModerate', level: 'moderate', color: '#f59e0b' };
    if (aqi <= 150) return { key: 'aqiSensitive', level: 'caution', color: '#f97316' };
    if (aqi <= 200) return { key: 'aqiUnhealthy', level: 'bad', color: '#ef4444' };
    if (aqi <= 300) return { key: 'aqiVeryUnhealthy', level: 'bad', color: '#a855f7' };
    return { key: 'aqiHazardous', level: 'bad', color: '#9f1239' };
  }

  function scoreHour(h) {
    const aqiPts = h.aqi <= 50 ? 100 : h.aqi <= 100 ? 80 : h.aqi <= 150 ? 55 : h.aqi <= 200 ? 30 : 10;
    const rainPts = h.rainProb <= 10 ? 100 : h.rainProb <= 25 ? 82 : h.rainProb <= 45 ? 55 : h.rainProb <= 70 ? 25 : 8;
    const cloudPts = Math.max(10, 100 - h.cloud * 0.75);
    const windPenalty = h.wind > 30 ? 35 : h.wind > 20 ? 18 : 0;
    const tempPenalty = h.temp < 2 || h.temp > 34 ? 30 : h.temp < 8 || h.temp > 30 ? 12 : 0;
    const comfortPts = Math.max(10, 100 - windPenalty - tempPenalty);
    return Math.round(aqiPts * 0.30 + rainPts * 0.30 + cloudPts * 0.20 + comfortPts * 0.20);
  }

  function evaluateTrek(data) {
    const cur = data.current;
    const aqiPts = cur.aqi <= 50 ? 100 : cur.aqi <= 100 ? 80 : cur.aqi <= 150 ? 52 : cur.aqi <= 200 ? 28 : 10;
    const rainRisk = Math.max(cur.rainProb, data.hourly.slice(0, 6).reduce((m, h) => Math.max(m, h.rainProb), 0));
    const rainPts = rainRisk <= 10 ? 100 : rainRisk <= 25 ? 82 : rainRisk <= 45 ? 52 : rainRisk <= 70 ? 24 : 8;
    const visKm = cur.visibility / 1000;
    const clearPts = Math.round(Math.max(5, Math.min(100, (100 - cur.cloud * 0.7) * 0.65 + Math.min(100, visKm * 5) * 0.35)));
    const windPen = cur.wind > 32 ? 40 : cur.wind > 22 ? 20 : cur.wind > 15 ? 8 : 0;
    const tempPen = cur.temp < 0 || cur.temp > 35 ? 38 : cur.temp < 6 || cur.temp > 31 ? 18 : 0;
    const comfortPts = Math.max(10, 100 - windPen - tempPen);

    const score = Math.round(aqiPts * 0.30 + rainPts * 0.30 + clearPts * 0.20 + comfortPts * 0.20);

    let level = 'bad';
    let verdictKey = 'verdictAvoid';
    if (score >= 78) { level = 'good'; verdictKey = 'verdictGreat'; }
    else if (score >= 60) { level = 'good'; verdictKey = 'verdictGood'; }
    else if (score >= 42) { level = 'moderate'; verdictKey = 'verdictCaution'; }

    let reasonKey = 'reasonMixed';
    if (cur.aqi > 120 && rainRisk >= 50) reasonKey = 'reasonBoth';
    else if (cur.aqi > 120) reasonKey = 'reasonSmog';
    else if (rainRisk >= 50) reasonKey = 'reasonRain';
    else if (score >= 72) reasonKey = 'reasonGood';

    const pmPenalty = Math.min(50, cur.pm25 * 0.7);
    const viewProb = Math.round(Math.max(5, Math.min(98, 100 - cur.cloud * 0.62 - pmPenalty + (visKm > 15 ? 8 : -10))));

    let bestWindow = null;
    let bestAvg = -1;
    const hourly = data.hourly;
    for (let i = 0; i <= hourly.length - 3; i++) {
      const slice = hourly.slice(i, i + 3);
      const hr = new Date(slice[0].time).getHours();
      const daylightBonus = hr >= 5 && hr <= 16 ? 8 : 0;
      const avg = slice.reduce((s, h) => s + scoreHour(h), 0) / 3 + daylightBonus;
      if (avg > bestAvg) {
        bestAvg = avg;
        bestWindow = { startIdx: i, endIdx: i + 2, start: slice[0].time, end: slice[2].time, score: Math.round(avg - daylightBonus) };
      }
    }

    const rainStatus = rainRisk >= 55 || cur.precip > 0.3 ? 'yes' : rainRisk >= 30 ? 'maybe' : 'no';
    const nextRainHour = hourly.find((h) => h.rainProb >= 45 || h.precip >= 0.4);

    const gear = [];
    if (cur.aqi > 100 || cur.pm25 > 35) gear.push({ id: 'mask', icon: '😷', key: 'gMask' });
    if (rainStatus !== 'no') {
      gear.push({ id: 'poncho', icon: '🧥', key: 'gPoncho' });
      gear.push({ id: 'shoes', icon: '🥾', key: 'gShoes' });
    }
    if (cur.uv >= 5) gear.push({ id: 'sun', icon: '🕶️', key: 'gSunscreen' });
    if (cur.temp <= 12) gear.push({ id: 'thermal', icon: '🧣', key: 'gThermal' });
    if (cur.wind >= 18) gear.push({ id: 'wind', icon: '🌬️', key: 'gWind' });
    gear.push({ id: 'water', icon: '💧', key: 'gWater' });
    if (viewProb >= 70 && score >= 60) gear.push({ id: 'cam', icon: '📷', key: 'gCamera' });
    else if (cur.temp > 22 && rainStatus === 'no') gear.push({ id: 'cap', icon: '🧢', key: 'gCap' });

    const sunsetMs = new Date(data.daily[0].sunset).getTime();
    if (sunsetMs - Date.now() < 2.5 * 3600 * 1000) {
      gear.push({ id: 'light', icon: '🔦', key: 'gLight' });
    }

    return {
      score,
      level,
      verdictKey,
      reasonKey,
      breakdown: { aqi: Math.round(aqiPts), rain: Math.round(rainPts), clear: Math.round(clearPts), comfort: Math.round(comfortPts) },
      viewProb,
      bestWindow,
      rainStatus,
      rainRisk: Math.round(rainRisk),
      nextRainHour,
      gear,
    };
  }

  function buildSimulatedDataset(preset, city) {
    const now = new Date();
    now.setMinutes(0, 0, 0);
    const profiles = {
      clear: { temp: city.elevation > 2000 ? 11 : 19, feels: city.elevation > 2000 ? 10 : 19, humidity: 44, wind: 8, cloud: 10, visibility: 22000, uv: 6, code: 0, precip: 0, rainProb: 5, aqi: 34, pm25: 8, pm10: 15 },
      rain:  { temp: city.elevation > 2000 ? 9 : 21,  feels: city.elevation > 2000 ? 7 : 22,  humidity: 92, wind: 24, cloud: 95, visibility: 3800, uv: 2, code: 63, precip: 4.8, rainProb: 88, aqi: 26, pm25: 6, pm10: 11 },
      smog:  { temp: city.elevation > 2000 ? 14 : 23, feels: city.elevation > 2000 ? 14 : 25, humidity: 60, wind: 5, cloud: 40, visibility: 2400, uv: 4, code: 45, precip: 0, rainProb: 12, aqi: 178, pm25: 98, pm10: 154 },
    };
    const p = profiles[preset] || profiles.clear;

    const hourly = Array.from({ length: 24 }, (_, i) => {
      const t = new Date(now.getTime() + i * 3600000);
      const hr = t.getHours();
      const rainProb = preset === 'rain'
        ? Math.min(98, Math.max(45, p.rainProb + (i < 6 ? 6 : -14) + Math.round(Math.sin(i) * 10)))
        : preset === 'clear'
          ? Math.max(0, Math.min(20, p.rainProb + (hr >= 14 && hr <= 17 ? 10 : 0)))
          : Math.max(5, Math.min(28, p.rainProb + Math.round(Math.cos(i * 0.7) * 8)));
      const aqi = preset === 'smog'
        ? Math.max(125, Math.min(220, p.aqi + Math.round(Math.cos(hr * 0.4) * 28)))
        : Math.max(15, Math.min(85, p.aqi + Math.round(Math.sin(hr * 0.5) * 12)));
      const cloud = preset === 'rain'
        ? Math.min(100, Math.max(70, p.cloud - Math.round(i * 0.6)))
        : preset === 'clear'
          ? Math.max(5, Math.min(35, p.cloud + (hr >= 13 && hr <= 17 ? 18 : 2)))
          : Math.max(25, Math.min(65, p.cloud + Math.round(Math.sin(i * 0.5) * 12)));
      return {
        time: t.toISOString(),
        temp: Math.round(p.temp + Math.sin(((hr - 6) * Math.PI) / 12) * 4),
        rainProb,
        precip: rainProb > 55 ? Number((rainProb / 22).toFixed(1)) : 0,
        aqi,
        cloud,
        visibility: preset === 'clear' ? 22000 : preset === 'rain' ? 4000 : 2500,
        wind: Math.max(3, Math.round(p.wind + Math.sin(i * 0.6) * 4)),
        code: rainProb > 60 ? 63 : cloud > 70 ? 3 : preset === 'smog' ? 45 : 0,
      };
    });

    const daily = Array.from({ length: 7 }, (_, d) => {
      const dt = new Date(now.getTime() + d * 86400000);
      const sr = new Date(dt); sr.setHours(6, 48, 0, 0);
      const ss = new Date(dt); ss.setHours(17, 15, 0, 0);
      const shift = Math.round(Math.sin(d * 1.1) * 2);
      const rainProbMax = preset === 'rain' ? Math.max(40, 88 - d * 6) : preset === 'clear' ? Math.min(40, 8 + d * 4) : 15 + (d % 3) * 8;
      return {
        date: dt.toISOString().slice(0, 10),
        tempMax: p.temp + 4 + shift,
        tempMin: p.temp - 5 + shift,
        rainProbMax,
        code: rainProbMax > 55 ? 63 : preset === 'smog' ? 45 : rainProbMax > 25 ? 2 : 0,
        sunrise: sr.toISOString(),
        sunset: ss.toISOString(),
      };
    });

    return { source: 'simulation', preset, updatedAt: new Date().toISOString(), current: { ...p }, hourly, daily };
  }

  return {
    CITIES,
    I18N,
    DAYS_EN,
    DAYS_NP,
    toNepaliDigits,
    convertTemp,
    formatTemp,
    formatDisplayDate,
    weatherInfo,
    aqiCategory,
    scoreHour,
    evaluateTrek,
    buildSimulatedDataset,
  };
})();
