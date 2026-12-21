/* ============================================
   TV KIOSK - APP.JS v7.17 (Güvenlik Sertleştirme, Bug Fix & Sadeleştirme)
   ============================================ */

(function () {
    'use strict';

    const CONFIG = {
        SLIDE_INTERVAL: 10000,
        DATA_REFRESH: 120000,
        CLOCK_REFRESH: 1000,
        COMMAND_CHECK: 3000, // Tören ve Acil Durum komutlarını 3 saniyede bir tarar
        TICKER_SCROLL_SPEED: 70,
        PROGRESS_STEP: 50,
        WEATHER_REFRESH: 600000,
        SIDEBAR_REFRESH: 60000,
        NEXT_PREVIEW_SHOW: 3000,
        JENERIK_DURATION: 2000,
        WEATHER_CITY: 'İstanbul',
        WEATHER_LAT: '41.0082',
        WEATHER_LON: '28.9784'
    };

    window.ytApiReady = false;
    window.ytPlayers = {};
    window.onYouTubeIframeAPIReady = function () {
        window.ytApiReady = true;
        initYouTubePlayers();
    };
    if (window.YT && window.YT.Player) {
        window.ytApiReady = true;
    } else if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const ytScript = document.createElement('script');
        ytScript.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        if (firstScriptTag) firstScriptTag.parentNode.insertBefore(ytScript, firstScriptTag);
        else document.head.appendChild(ytScript);
    }

    const CATEGORY_MAP = {
        'duyuru': { icon: '📋', class: 'cat-duyuru', label: 'Duyuru' },
        'etkinlik': { icon: '🎉', class: 'cat-etkinlik', label: 'Etkinlik' },
        'sinav': { icon: '📝', class: 'cat-sinav', label: 'Sınav' },
        'sınav': { icon: '📝', class: 'cat-sinav', label: 'Sınav' },
        'onemli': { icon: '🔴', class: 'cat-onemli', label: 'Önemli' },
        'önemli': { icon: '🔴', class: 'cat-onemli', label: 'Önemli' },
        'acil': { icon: '🚨', class: 'cat-onemli', label: 'Acil' },
        'spor': { icon: '⚽', class: 'cat-etkinlik', label: 'Spor' },
        'genelkultur': { icon: '💡', class: 'cat-duyuru', label: 'Genel Kültür' },
        'proje': { icon: '🚀', class: 'cat-etkinlik', label: 'Proje & Yarışma' },
        'tebrik': { icon: '🏆', class: 'cat-etkinlik', label: 'Tebrikler' },
        'bilim': { icon: '🔬', class: 'cat-etkinlik', label: 'Bilim' },
        'teknoloji': { icon: '💻', class: 'cat-etkinlik', label: 'Teknoloji' },
        'toplantı': { icon: '👥', class: 'cat-duyuru', label: 'Toplantı' },
        'toplanti': { icon: '👥', class: 'cat-duyuru', label: 'Toplantı' },
        'kutlama': { icon: '🎊', class: 'cat-etkinlik', label: 'Kutlama' }
    };
    const DEFAULT_CATEGORY = { icon: '📌', class: 'cat-default', label: 'Bilgi' };
    const TR_MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const TR_DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

    let slides = [];
    let tickerItems = [];
    let currentSlideIndex = 0;
    let currentAlbumIndex = 0;

    let currentSlideTimeout = null;
    let progressTimer = null;
    let nextPreviewTimer = null;
    let fullscreenTriggerTimer = null;
    let fallbackTimer = null;
    let albumTransitionTimer = null;
    let currentDataString = null;
    let timeOffset = 0;
    let isCeremonyMode = false;
    let isCheckingCommand = false; // Ağ şişmesini önleyen güvenlik kilidi
    const els = {};

    let sidebarData = { egitimTuru: 'ikili', sabahci: [], oglenci: [], ogretmenler: { sabahci: [], oglenci: [] }, ogrenciler: [] };
    let dutyPages = { teachers: 0, students: 0 };
    let currentLoadedLogoRaw = '';

    function getScriptUrl() {
        return localStorage.getItem('kiosk_script_url') || localStorage.getItem('kiosk_scripturl') || '';
    }

    function getCleanSheetId(sheetId) {
        if (!sheetId) return '';
        const str = sheetId.toString().trim();
        if (str.includes('docs.google.com')) {
            const match = str.match(/\/d\/([a-zA-Z0-9_-]+)/);
            return match ? match[1] : str;
        }
        return str;
    }

    function isSafeUrl(url) {
        if (!url || typeof url !== 'string') return false;
        const clean = url.replace(/[\u0000-\u001F\u007F]/g, '').trim();
        if (!clean) return false;
        if (/^(\/(?!\/)|\.\/|\.\.\/)/.test(clean)) return true;
        if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(clean) && !clean.startsWith('//')) return true;
        try {
            const parsed = new URL(clean);
            return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch (e) {
            return false;
        }
    }

    function cacheDom() {
        els.setupPrompt = document.getElementById('setup-prompt');
        els.mainDisplay = document.getElementById('main-display');
        els.offlineBadge = document.getElementById('offline-badge');
        els.schoolName = document.getElementById('school-name');
        els.schoolLogo = document.getElementById('school-logo');
        els.defaultSchoolIcon = document.getElementById('default-school-icon');
        els.time = document.getElementById('time');
        els.date = document.getElementById('date');
        els.slidesContainer = document.getElementById('slides-container');
        els.slideDots = document.getElementById('slide-dots');
        els.slideCounter = document.getElementById('slide-counter');
        els.tickerContent = document.getElementById('ticker-content');
        els.loadingSlide = document.getElementById('loading-slide');
        els.weatherIcon = document.getElementById('weather-icon');
        els.weatherTemp = document.getElementById('weather-temp');
        els.weatherDesc = document.getElementById('weather-desc');
        els.weatherCity = document.getElementById('weather-city');
        els.nextPreview = document.getElementById('next-slide-preview');
        els.nextPreviewTitle = document.getElementById('next-preview-title');

        els.statusSabahci = document.getElementById('status-sabahci');
        els.statusOglenci = document.getElementById('status-oglenci');
        els.lessonTimer = document.getElementById('lesson-countdown');
        els.lessonProgress = document.getElementById('lesson-progress');
    }

    function clearAllTimers() {
        if (currentSlideTimeout) { clearTimeout(currentSlideTimeout); currentSlideTimeout = null; }
        if (progressTimer) { clearInterval(progressTimer); progressTimer = null; }
        if (nextPreviewTimer) { clearTimeout(nextPreviewTimer); nextPreviewTimer = null; }
        if (fullscreenTriggerTimer) { clearTimeout(fullscreenTriggerTimer); fullscreenTriggerTimer = null; }
        if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
        if (albumTransitionTimer) { clearTimeout(albumTransitionTimer); albumTransitionTimer = null; }
    }

    function destroyAllPlayers() {
        for (const idx in window.ytPlayers) {
            if (window.ytPlayers[idx] && typeof window.ytPlayers[idx].destroy === 'function') {
                try { window.ytPlayers[idx].destroy(); } catch (e) { }
            }
        }
        window.ytPlayers = {};
    }

    function applyAutoScaling() {
        const viewport = document.querySelector('meta[name="viewport"]');
        if (viewport) viewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
        document.documentElement.style.overflow = 'hidden';
        document.body.style.width = '100vw';
        document.body.style.height = '100vh';
        document.body.style.margin = '0';
        document.body.style.padding = '0';
        document.body.style.overflow = 'hidden';

        function setFixedCanvas(el) {
            if (!el) return;
            el.style.width = '1920px';
            el.style.height = '1080px';
            el.style.position = 'absolute';
            el.style.top = '50%';
            el.style.left = '50%';
            el.style.transformOrigin = 'center center';
        }
        setFixedCanvas(document.getElementById('layout-wrapper'));
        setFixedCanvas(els.setupPrompt);

        function resizeKiosk() {
            const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
            const wrapper = document.getElementById('layout-wrapper');
            if (wrapper) wrapper.style.transform = `translate(-50%, -50%) scale(${scale})`;
            if (els.setupPrompt) els.setupPrompt.style.transform = `translate(-50%, -50%) scale(${scale})`;
        }
        window.addEventListener('resize', resizeKiosk);
        resizeKiosk();
    }

    async function syncInternetTime() {
        const scriptUrl = getScriptUrl();
        if (!scriptUrl) return;
        try {
            const response = await fetch(scriptUrl);
            if (response.ok) {
                const data = await response.json();
                if (data.status === 'success' && data.timestamp) {
                    timeOffset = data.timestamp - Date.now();
                }
            }
        } catch (e) { }
    }

    // Google önbelleğini atlayan ve Apps Script API'sini doğrudan okuyan komut taraması
    async function checkRemoteCommands() {
        if (isCheckingCommand) return;
        const sheetId = localStorage.getItem('kiosk_sheet_id');
        const scriptUrl = getScriptUrl();
        if (!sheetId || !scriptUrl) return;

        isCheckingCommand = true;
        try {
            const response = await fetch(`${scriptUrl}?sheetId=${encodeURIComponent(sheetId)}&t=${Date.now()}`);
            if (!response.ok) return;
            const data = await response.json();

            if (data.status === 'success') {
                const commandUrl = data.command;

                // ACİL DURDURMA EMRİ
                if (commandUrl === 'STOP') {
                    document.body.classList.add('ceremony-active');
                    els.slidesContainer.innerHTML = `<div style="width:100%; height:100%; background:#000; display:flex; flex-direction:column; align-items:center; justify-content:center; color:#ef4444;">
                        <div style="font-size:80px; margin-bottom:20px;">🛑</div>
                        <div style="font-size:28px; font-weight:bold;">Tören iptal edildi.</div>
                        <div style="font-size:18px; opacity:0.8; margin-top:10px;">Sistem normal yayın akışına döndürülüyor...</div>
                    </div>`;

                    await fetch(scriptUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                        body: JSON.stringify({ sheetId: sheetId, action: 'clearCommand' })
                    }).catch(() => { });
                    window.location.reload();
                    return;
                }
                // TÖREN BAŞLATMA EMRİ
                else if (commandUrl && !isCeremonyMode) {
                    startCeremony(commandUrl);
                }
            }
        } catch (e) {
            // Ağ hatası olursa televizyon çökmez, bir sonraki döngüyü bekler.
        } finally {
            isCheckingCommand = false;
        }
    }

    function startCeremony(vidUrl) {
        isCeremonyMode = true;
        clearAllTimers();
        destroyAllPlayers();

        const vidId = getYouTubeId(vidUrl || '');
        if (!vidId) {
            window.location.reload();
            return;
        }

        document.body.classList.add('ceremony-active');
        els.slidesContainer.innerHTML = `
            <div class="slide active" style="z-index: 99999;">
                <div class="slide-card no-media" style="background:#000; padding:0; overflow:hidden; border-radius: 0; width:100%; height:100%;">
                    <div id="ceremony-yt-player" style="width:100%; height:100%; pointer-events:none;"></div>
                </div>
            </div>
        `;

        const scriptUrl = getScriptUrl();
        const sheetId = localStorage.getItem('kiosk_sheet_id');
        if (scriptUrl && sheetId) {
            fetch(scriptUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ sheetId: sheetId, action: 'clearCommand' })
            }).catch(() => { });
        }

        setTimeout(() => {
            if (!window.ytApiReady) {
                els.slidesContainer.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(vidId)}?autoplay=1&controls=0&rel=0&modestbranding=1" style="width:100%; height:100%; border:none;" allow="autoplay"></iframe>`;
                setTimeout(() => window.location.reload(), 180000);
                return;
            }

            new YT.Player('ceremony-yt-player', {
                videoId: vidId,
                playerVars: {
                    autoplay: 1, controls: 0, modestbranding: 1, rel: 0, showinfo: 0, disablekb: 1, iv_load_policy: 3
                },
                events: {
                    onReady: function (e) {
                        e.target.playVideo();
                    },
                    onStateChange: function (e) {
                        if (e.data === 0) {
                            els.slidesContainer.innerHTML = `<div style="width:100%; height:100%; background:#000; display:flex; align-items:center; justify-content:center; color:#64748b; font-size:24px;">Tören sona erdi. Yayın akışına dönülüyor...</div>`;
                            setTimeout(() => {
                                window.location.reload();
                            }, 2000);
                        }
                    },
                    onError: function () {
                        setTimeout(() => window.location.reload(), 5000);
                    }
                }
            });
        }, 100);
    }

    function init() {
        cacheDom();
        applyAutoScaling();
        if (!navigator.onLine && els.offlineBadge) els.offlineBadge.classList.remove('hidden');
        const magicId = new URLSearchParams(window.location.search).get('id');
        if (magicId) { runMagicBoot(magicId); return; }
        continueInit();
    }

    function getLogoCandidates(rawUrl) {
        if (!rawUrl || !isSafeUrl(rawUrl)) return [];
        const clean = rawUrl.replace(/[\u0000-\u001F\u007F]/g, '').trim();
        if (!clean) return [];

        const candidates = [];
        const driveMatch = clean.match(/(?:drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)|lh3\.googleusercontent\.com\/d\/)([a-zA-Z0-9_-]+)/);
        if (driveMatch && driveMatch[1]) {
            const fileId = driveMatch[1];
            candidates.push(`https://lh3.googleusercontent.com/d/${fileId}=w512`);
            candidates.push(`https://lh3.googleusercontent.com/d/${fileId}`);
            candidates.push(`https://drive.google.com/thumbnail?id=${fileId}&sz=w512`);
            candidates.push(`https://drive.google.com/uc?export=view&id=${fileId}`);
            return Array.from(new Set(candidates));
        }

        const pageProtocol = (typeof window !== 'undefined' && window.location) ? window.location.protocol : 'https:';
        const isAbsoluteHttp = /^https?:\/\//i.test(clean);
        let primaryUrl = clean;

        if (isAbsoluteHttp) {
            const upgraded = clean.replace(/^http:\/\//i, 'https://');
            if (pageProtocol === 'https:' && /^http:\/\//i.test(clean)) {
                candidates.push(upgraded);
                candidates.push(clean);
                primaryUrl = upgraded;
            } else {
                candidates.push(clean);
                primaryUrl = clean;
            }
            candidates.push(`https://wsrv.nl/?url=${encodeURIComponent(primaryUrl)}&w=256&fit=inside&output=png`);
        } else {
            candidates.push(clean);
        }

        return Array.from(new Set(candidates));
    }

    function loadSchoolLogo(rawUrl) {
        if (!els.schoolLogo) return;
        const clean = (rawUrl || '').toString().trim();
        if (!clean || !isSafeUrl(clean)) {
            currentLoadedLogoRaw = '';
            els.schoolLogo.onload = null;
            els.schoolLogo.onerror = null;
            els.schoolLogo.src = '';
            els.schoolLogo.style.display = 'none';
            if (els.defaultSchoolIcon) els.defaultSchoolIcon.style.display = '';
            return;
        }
        if (clean === currentLoadedLogoRaw && els.schoolLogo.style.display === 'block' && els.schoolLogo.complete && els.schoolLogo.naturalWidth > 0) {
            return;
        }

        const candidates = getLogoCandidates(clean);
        if (candidates.length === 0) return;

        els.schoolLogo.referrerPolicy = 'no-referrer';
        let attempt = 0;

        const tryNext = () => {
            if (attempt >= candidates.length) {
                currentLoadedLogoRaw = '';
                els.schoolLogo.onload = null;
                els.schoolLogo.onerror = null;
                els.schoolLogo.style.display = 'none';
                if (els.defaultSchoolIcon) els.defaultSchoolIcon.style.display = '';
                return;
            }
            const nextSrc = candidates[attempt++];
            els.schoolLogo.src = nextSrc;
        };

        els.schoolLogo.onload = () => {
            if (els.schoolLogo.naturalWidth > 0) {
                currentLoadedLogoRaw = clean;
                els.schoolLogo.style.display = 'block';
                if (els.defaultSchoolIcon) els.defaultSchoolIcon.style.display = 'none';
            } else {
                tryNext();
            }
        };
        els.schoolLogo.onerror = () => {
            tryNext();
        };

        tryNext();
    }

    function applyBrandFromStorage() {
        const schoolName = localStorage.getItem('kiosk_school_name');
        if (schoolName && els.schoolName) {
            els.schoolName.textContent = schoolName + ' Bilgi Ekranı';
            document.title = schoolName + ' — Bilgi Ekranı';
        }
        loadSchoolLogo(localStorage.getItem('kiosk_school_logo'));
    }

    function fetchSettingsFromSheet(sheetId, onDone) {
        const cleanId = getCleanSheetId(sheetId);
        if (!cleanId || !navigator.onLine) {
            if (onDone) onDone();
            return;
        }
        const cbName = 'settingsSyncCb';
        const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(cleanId)}/gviz/tq?tqx=out:json;responseHandler:${cbName}&sheet=AYARLAR&headers=0&t=${Date.now()}`;
        let finished = false;
        const finish = () => {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
            if (onDone) onDone();
        };
        const timer = setTimeout(finish, 8000);

        window[cbName] = function (json) {
            try {
                const prevCity = localStorage.getItem('kiosk_weather_city') || '';
                const prevLat = localStorage.getItem('kiosk_weather_lat') || '';
                const prevLon = localStorage.getItem('kiosk_weather_lon') || '';

                const settings = {};
                if (json && json.table && Array.isArray(json.table.rows)) {
                    json.table.rows.forEach(row => {
                        if (row.c && row.c[0]) {
                            const key = (row.c[0].v || '').toString().replace(/\s+/g, '').toLowerCase();
                            const val = row.c[1] ? (row.c[1].v || '').toString().trim() : '';
                            if (key) settings[key] = val;
                        }
                    });
                }

                const schoolName = settings['okuladi'] || settings['okuladı'];
                const scriptUrl = settings['scripturl'] || settings['appscripturl'];
                const adminPass = settings['sifre'] || settings['şifre'];
                const hasLogoKey = Object.prototype.hasOwnProperty.call(settings, 'logourl');
                const logoUrl = settings['logourl'];
                const city = settings['sehir'] || settings['şehir'];
                const lat = settings['enlem'];
                const lon = settings['boylam'];

                if (schoolName) localStorage.setItem('kiosk_school_name', schoolName);
                if (scriptUrl) {
                    localStorage.setItem('kiosk_script_url', scriptUrl);
                    localStorage.removeItem('kiosk_scripturl');
                }
                if (adminPass) localStorage.setItem('kiosk_admin_password', adminPass);
                if (hasLogoKey) {
                    if (logoUrl && isSafeUrl(logoUrl)) localStorage.setItem('kiosk_school_logo', logoUrl);
                    else if (!logoUrl) localStorage.removeItem('kiosk_school_logo');
                }
                if (city) localStorage.setItem('kiosk_weather_city', city);
                if (lat) localStorage.setItem('kiosk_weather_lat', lat);
                if (lon) localStorage.setItem('kiosk_weather_lon', lon);

                applyBrandFromStorage();

                const weatherChanged = (
                    (city && city !== prevCity) ||
                    (lat && lat !== prevLat) ||
                    (lon && lon !== prevLon)
                );
                if (weatherChanged) fetchWeather();
            } catch (e) { }
            finish();
        };

        const script = document.createElement('script');
        script.src = url;
        script.onload = () => script.remove();
        script.onerror = () => {
            script.remove();
            finish();
        };
        document.body.appendChild(script);
    }

    function runMagicBoot(sheetId) {
        const cleanId = getCleanSheetId(sheetId);
        if (!cleanId) { continueInit(); return; }
        localStorage.setItem('kiosk_sheet_id', cleanId);
        localStorage.removeItem('kiosk_demo_mode');
        if (!navigator.onLine) { continueInit(); return; }
        if (els.loadingSlide) {
            const contentEl = els.loadingSlide.querySelector('.slide-content');
            if (contentEl) contentEl.textContent = 'Sistem ayarları çekiliyor...';
        }

        fetchSettingsFromSheet(cleanId, () => {
            if (window.history && window.history.replaceState) {
                window.history.replaceState({}, document.title, window.location.protocol + '//' + window.location.host + window.location.pathname);
            }
            continueInit();
        });
    }

    function continueInit() {
        const isDemo = new URLSearchParams(window.location.search).has('demo') || localStorage.getItem('kiosk_demo_mode') === 'true';
        if (isDemo) { startDemoMode(); return; }

        const sheetId = localStorage.getItem('kiosk_sheet_id');
        if (!sheetId) {
            if (els.setupPrompt) els.setupPrompt.classList.remove('hidden');
            const wrapper = document.getElementById('layout-wrapper');
            if (wrapper) wrapper.classList.add('hidden');
            return;
        }

        applyBrandFromStorage();
        fetchSettingsFromSheet(sheetId);

        syncInternetTime();
        startClock();
        fetchWeather();
        fetchData(sheetId);
        fetchSidebarData();

        setInterval(checkRemoteCommands, CONFIG.COMMAND_CHECK);
        setInterval(() => fetchData(sheetId), CONFIG.DATA_REFRESH);
        setInterval(() => {
            fetchSettingsFromSheet(sheetId);
            fetchWeather();
        }, CONFIG.WEATHER_REFRESH);
        setInterval(fetchSidebarData, CONFIG.SIDEBAR_REFRESH);
        setInterval(updateLessonTimer, 1000);
        setInterval(syncInternetTime, 3600000);
        setInterval(() => {
            if (isCeremonyMode) return;
            const mergedT = getMergedTeachers();
            if (mergedT.length > 4) renderDutyPage('duty-teachers', mergedT, 'teachers');
            if (sidebarData.ogrenciler.length > 4) renderDutyPage('duty-students', sidebarData.ogrenciler, 'students');
        }, 10000);
    }

    function startDemoMode() {
        if (els.schoolName) els.schoolName.textContent = 'Bilgi Ekranı';
        sidebarData = {
            egitimTuru: 'tamgun',
            sabahci: [{ start: '08:30', end: '09:50' }, { start: '10:05', end: '11:25' }, { start: '11:40', end: '13:00' }],
            oglenci: [],
            ogretmenler: {
                sabahci: [
                    { loc: 'Zemin Kat', name: 'Ahmet Yılmaz' },
                    { loc: '1. Kat', name: 'Ayşe Demir' }
                ],
                oglenci: []
            },
            ogrenciler: [
                { loc: '10-A', name: 'Efe Kaya' },
                { loc: '11-B', name: 'Zeynep Arslan' }
            ]
        };
        startClock();
        fetchFreeWeather();
        updateLessonTimer();
        renderDutyPage('duty-teachers', getMergedTeachers(), 'teachers');
        renderDutyPage('duty-students', sidebarData.ogrenciler, 'students');
        processData([
            { baslik: 'Örnek Duyuru', icerik: 'Sistem demo modunda çalışıyor.', kategori: 'duyuru', aktif: 'evet' },
            { baslik: 'Bilim Şenliği', icerik: 'Okul bahçesinde proje sergisi düzenlenecektir.', kategori: 'proje', aktif: 'evet' }
        ]);
    }

    function startClock() {
        updateClock();
        setInterval(updateClock, CONFIG.CLOCK_REFRESH);
    }

    function updateClock() {
        const now = new Date(Date.now() + timeOffset);
        if (els.time) els.time.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        if (els.date) els.date.textContent = `${now.getDate()} ${TR_MONTHS[now.getMonth()]} ${now.getFullYear()}, ${TR_DAYS[now.getDay()]}`;
    }

    function detectEducationMode(dataObj) {
        if (!dataObj) return 'ikili';
        if (dataObj.egitimTuru === 'tamgun') return 'tamgun';
        if (dataObj.egitimTuru === 'ikili') return 'ikili';
        const hasSabah = Array.isArray(dataObj.sabahci) && dataObj.sabahci.length > 0;
        const hasOglenci = Array.isArray(dataObj.oglenci) && dataObj.oglenci.length > 0;
        if (hasSabah && !hasOglenci) {
            let lastEnd = NaN;
            dataObj.sabahci.forEach(b => {
                const end = getMins(b && b.end);
                if (Number.isFinite(end) && (!Number.isFinite(lastEnd) || end > lastEnd)) lastEnd = end;
            });
            if (Number.isFinite(lastEnd) && lastEnd > 780) return 'tamgun';
        }
        return 'ikili';
    }

    function fetchSidebarData() {
        if (isCeremonyMode) return;
        const id = localStorage.getItem('kiosk_sheet_id');
        if (!id || !navigator.onLine) return;
        const cleanId = getCleanSheetId(id);
        const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(cleanId)}/gviz/tq?tqx=out:json;responseHandler:sidebarCb&sheet=YAN_PANEL&headers=0&t=${Date.now()}`;

        const sidebarTimeout = setTimeout(() => {
            if (window.sidebarCb) delete window.sidebarCb;
        }, 8000);

        window.sidebarCb = function (json) {
            clearTimeout(sidebarTimeout);
            try {
                if (json && json.table && json.table.rows.length > 0 && json.table.rows[0].c && json.table.rows[0].c[0]) {
                    const dataObj = JSON.parse(json.table.rows[0].c[0].v);
                    sidebarData.egitimTuru = detectEducationMode(dataObj);
                    sidebarData.sabahci = Array.isArray(dataObj.sabahci) ? dataObj.sabahci : [];
                    sidebarData.oglenci = Array.isArray(dataObj.oglenci) ? dataObj.oglenci : [];

                    const now = new Date(Date.now() + timeOffset);
                    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                    if (dataObj.studentSaveDate === todayKey) {
                        sidebarData.ogrenciler = Array.isArray(dataObj.ogrenciler) ? dataObj.ogrenciler : [];
                    } else {
                        sidebarData.ogrenciler = [];
                    }

                    let todayT;
                    if (Array.isArray(dataObj.ogretmenler)) {
                        const dayIndex = now.getDay() - 1;
                        if (dayIndex >= 0 && dayIndex <= 4) {
                            todayT = dataObj.ogretmenler[dayIndex];
                        } else {
                            todayT = { sabahci: [], oglenci: [] };
                        }
                    } else {
                        const todayName = TR_DAYS[now.getDay()];
                        todayT = (dataObj.ogretmenler || {})[todayName];
                    }

                    if (Array.isArray(todayT)) {
                        sidebarData.ogretmenler = { sabahci: todayT, oglenci: [] };
                    } else {
                        sidebarData.ogretmenler = todayT || { sabahci: [], oglenci: [] };
                    }

                    dutyPages = { teachers: 0, students: 0 };
                    renderDutyPage('duty-teachers', getMergedTeachers(), 'teachers');
                    renderDutyPage('duty-students', sidebarData.ogrenciler, 'students');
                }
            } catch (e) { }
            delete window.sidebarCb;
        };
        const script = document.createElement('script');
        script.src = url;
        script.onload = () => script.remove();
        script.onerror = () => {
            clearTimeout(sidebarTimeout);
            delete window.sidebarCb;
            script.remove();
        };
        document.body.appendChild(script);
    }

    function getMergedTeachers() {
        const isTamGun = sidebarData.egitimTuru === 'tamgun';
        const now = new Date(Date.now() + timeOffset);
        const currentMins = (now.getHours() * 60) + now.getMinutes();
        let isSabah = true;
        let isOglenci = !isTamGun;

        if (!isTamGun && sidebarData.sabahci.length > 0 && sidebarData.oglenci.length > 0) {
            const sEnd = getMins(sidebarData.sabahci[sidebarData.sabahci.length - 1].end);
            const oStart = getMins(sidebarData.oglenci[0].start);
            if (Number.isFinite(sEnd) && Number.isFinite(oStart)) {
                isSabah = currentMins <= (sEnd + 30);
                isOglenci = currentMins >= (oStart - 30);
            }
        }

        const activeMap = {};
        const addToList = (list) => {
            if (!Array.isArray(list)) return;
            list.forEach(t => {
                if (!t) return;
                const loc = (t.loc || '').toString().trim();
                const name = (t.name || '').toString().trim();
                if (!loc && !name) return;
                if (!activeMap[loc]) activeMap[loc] = [];
                if (name && !activeMap[loc].includes(name)) activeMap[loc].push(name);
            });
        };

        if (isSabah) addToList(sidebarData.ogretmenler.sabahci);
        if (isOglenci) addToList(sidebarData.ogretmenler.oglenci);

        return Object.keys(activeMap).map(loc => ({
            loc: loc,
            name: activeMap[loc].join(' & ')
        }));
    }

    function renderDutyPage(containerId, items, typeKey) {
        if (isCeremonyMode) return;
        const container = document.getElementById(containerId);
        if (!container) return;
        if (!items || items.length === 0) {
            container.innerHTML = '<div class="duty-item">Kayıt bulunamadı.</div>';
            return;
        }

        const LIMIT = 4;
        const totalPages = Math.ceil(items.length / LIMIT);
        if (dutyPages[typeKey] >= totalPages) dutyPages[typeKey] = 0;

        const start = dutyPages[typeKey] * LIMIT;
        const pageItems = items.slice(start, start + LIMIT);

        let html = `<div class="duty-page-fade">` + pageItems.map(i => `
            <div class="duty-item">
                <span>${escapeHtml(i.name || '')}</span>
                ${i.loc ? `<span class="duty-loc">${escapeHtml(i.loc)}</span>` : ''}
            </div>`).join('') + `</div>`;

        if (totalPages > 1) {
            html += `<div class="page-indicator">` + Array.from({ length: totalPages }, (_, i) =>
                `<div class="page-dot ${i === dutyPages[typeKey] ? 'active' : ''}"></div>`).join('') + `</div>`;
        }
        container.innerHTML = html;
        dutyPages[typeKey]++;
    }

    function updateLessonTimer() {
        if (isCeremonyMode) return;
        const now = new Date(Date.now() + timeOffset);
        const currentMins = (now.getHours() * 60) + now.getMinutes();
        const currentSecs = now.getSeconds();
        const isTamGun = sidebarData.egitimTuru === 'tamgun';

        const sState = getScheduleState(sidebarData.sabahci, currentMins, !isTamGun);
        const oState = isTamGun
            ? { label: 'DERS DIŞI', isActive: false, isBreak: false, nextBell: null, durationMins: 40 }
            : getScheduleState(sidebarData.oglenci, currentMins, false);

        if (!els.statusSabahci || !els.statusOglenci || !els.lessonTimer) return;

        if (sidebarData.sabahci.length > 0) {
            els.statusSabahci.textContent = isTamGun ? sState.label : `Sabahçı: ${sState.label}`;
            els.statusSabahci.className = `status-row ${sState.isActive ? 'active-lesson' : (sState.isBreak ? 'active-break' : '')}`;
            els.statusSabahci.classList.remove('hidden');
        } else {
            els.statusSabahci.classList.add('hidden');
        }

        if (!isTamGun && sidebarData.oglenci.length > 0) {
            els.statusOglenci.textContent = `Öğlenci: ${oState.label}`;
            els.statusOglenci.className = `status-row ${oState.isActive ? 'active-lesson' : (oState.isBreak ? 'active-break' : '')}`;
            els.statusOglenci.classList.remove('hidden');
        } else {
            els.statusOglenci.classList.add('hidden');
        }

        const events = [];
        if (Number.isFinite(sState.nextBell)) events.push({ nextBell: sState.nextBell, durationMins: sState.durationMins || 40 });
        if (!isTamGun && Number.isFinite(oState.nextBell)) events.push({ nextBell: oState.nextBell, durationMins: oState.durationMins || 40 });

        if (events.length > 0) {
            events.sort((a, b) => a.nextBell - b.nextBell);
            const target = events[0];
            let diffMins = target.nextBell - currentMins - 1;
            let diffSecs = 60 - currentSecs;
            if (diffSecs === 60) { diffMins += 1; diffSecs = 0; }
            if (diffMins < 0) { diffMins = 0; diffSecs = 0; }
            els.lessonTimer.textContent = `${String(diffMins).padStart(2, '0')}:${String(diffSecs).padStart(2, '0')}`;

            const totalSeconds = Math.max(60, target.durationMins * 60);
            const prog = 100 - (((diffMins * 60) + diffSecs) / totalSeconds) * 100;
            if (els.lessonProgress) els.lessonProgress.style.width = `${Math.max(0, Math.min(100, prog))}%`;
        } else {
            els.lessonTimer.textContent = '--:--';
            if (els.lessonProgress) els.lessonProgress.style.width = '0%';
        }
    }

    function getScheduleState(blocks, nowMins, isSabah) {
        const res = { label: 'DERS DIŞI', isActive: false, isBreak: false, nextBell: null, durationMins: 40 };
        if (!Array.isArray(blocks) || blocks.length === 0) return res;

        const validBlocks = blocks
            .map((b, idx) => ({ start: getMins(b && b.start), end: getMins(b && b.end), index: idx }))
            .filter(b => Number.isFinite(b.start) && Number.isFinite(b.end) && b.end > b.start);

        if (validBlocks.length === 0) return res;

        if (nowMins < validBlocks[0].start) {
            return { label: 'BEKLENİYOR', isActive: false, isBreak: false, nextBell: validBlocks[0].start, durationMins: 40 };
        }

        for (let i = 0; i < validBlocks.length; i++) {
            const { start, end, index } = validBlocks[i];

            if (isSabah && start < 735 && end >= 735) {
                if (nowMins >= start && nowMins < 735) {
                    return { label: `${index + 1}. BLOK (SON)`, isActive: true, isBreak: false, nextBell: 735, durationMins: Math.max(1, 735 - start) };
                }
            }

            if (nowMins >= start && nowMins < end) {
                return { label: `${index + 1}. BLOK DERS`, isActive: true, isBreak: false, nextBell: end, durationMins: Math.max(1, end - start) };
            }

            if (i < validBlocks.length - 1) {
                const nextStart = validBlocks[i + 1].start;
                if (nowMins >= end && nowMins < nextStart) {
                    return { label: 'TENEFFÜS', isActive: false, isBreak: true, nextBell: nextStart, durationMins: Math.max(1, nextStart - end) };
                }
            }
        }
        return res;
    }

    function getMins(t) {
        if (!t || typeof t !== 'string' || !t.includes(':')) return NaN;
        const parts = t.trim().split(':');
        if (parts.length < 2) return NaN;
        const h = Number(parts[0]);
        const m = Number(parts[1]);
        if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) return NaN;
        return (h * 60) + m;
    }

    function loadFromCache() {
        if (slides.length > 0) return;
        const cachedData = localStorage.getItem('cachedAnnouncements');
        if (cachedData) {
            try { processData(JSON.parse(cachedData)); }
            catch (e) { showError('Önbellek okunamadı. İnternet bekleniyor...'); }
        } else {
            showError('İnternet bağlantısı yok ve cihaz hafızasında kayıtlı veri bulunamadı.');
        }
    }

    function fetchData(sheetId) {
        if (isCeremonyMode) return;
        if (!navigator.onLine) { loadFromCache(); return; }
        const id = getCleanSheetId(sheetId);
        if (!id) { loadFromCache(); return; }
        const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/gviz/tq?tqx=out:json;responseHandler:parseGoogleSheetData&sheet=DUYURULAR&headers=1&t=${Date.now()}`;
        const fetchTimeout = setTimeout(() => {
            if (window.parseGoogleSheetData) {
                delete window.parseGoogleSheetData;
                loadFromCache();
            }
        }, 8000);

        window.parseGoogleSheetData = function (json) {
            clearTimeout(fetchTimeout);
            try {
                const resultData = [];
                const fallbackCols = ['baslik', 'icerik', 'kategori', 'tarih', 'aktif', 'bant', 'gorsel', 'video', 'album', 'kaynak'];
                json.table.rows.forEach(row => {
                    const rowObj = {};
                    json.table.cols.forEach((col, index) => {
                        const key = (col && col.label) ? col.label : (fallbackCols[index] || '');
                        if (key) {
                            const val = row.c[index] ? (row.c[index].f || row.c[index].v) : '';
                            rowObj[key] = (val === null || val === undefined) ? '' : val.toString().trim();
                        }
                    });
                    resultData.push(rowObj);
                });
                localStorage.setItem('cachedAnnouncements', JSON.stringify(resultData));
                processData(resultData);
            } catch (e) { loadFromCache(); }
            delete window.parseGoogleSheetData;
        };
        const script = document.createElement('script');
        script.src = url;
        script.onload = () => script.remove();
        script.onerror = function () {
            clearTimeout(fetchTimeout);
            delete window.parseGoogleSheetData;
            script.remove();
            loadFromCache();
        };
        document.body.appendChild(script);
    }

    function getMediaType(url) {
        if (!url || !isSafeUrl(url)) return null;
        const lower = url.toLowerCase();
        if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
        if (lower.includes('.m3u8')) return 'hls';
        if (['.mp4', '.webm', '.ogg', '.mov'].some(ext => lower.includes(ext))) return 'video';
        if (lower.includes('.html')) return 'iframe';
        return 'image';
    }

    function getYouTubeId(url) {
        if (!url || typeof url !== 'string') return null;
        const match = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|v\/|shorts\/|watch\?v=|watch\?.+&v=))([0-9A-Za-z_-]{11})/);
        return match ? match[1] : null;
    }

    function processData(rows) {
        const newDataString = JSON.stringify(rows);
        if (currentDataString === newDataString && slides.length > 0) {
            if (els.loadingSlide) els.loadingSlide.style.display = 'none';
            return;
        }
        currentDataString = newDataString;
        clearAllTimers();
        slides = [];
        tickerItems = [];

        rows.forEach(row => {
            const normalized = {};
            Object.keys(row).forEach(key => {
                normalized[(key || '').trim().toLowerCase()] = (row[key] || '').toString().trim();
            });
            const baslik = normalized['baslik'] || normalized['başlık'] || '';
            if (!baslik) return;

            const aktifRaw = (normalized['aktif'] || 'evet').toLowerCase();
            const isAktif = !(aktifRaw === 'hayır' || aktifRaw === 'hayir' || aktifRaw === 'h' || aktifRaw === 'no' || aktifRaw === 'false' || aktifRaw === '0');
            const bantRaw = (normalized['bant'] || normalized['alt bant'] || normalized['altbant'] || normalized['alt_bant'] || normalized['ticker'] || 'hayir').toLowerCase();
            const isBant = (bantRaw === 'evet' || bantRaw === 'e' || bantRaw === 'yes' || bantRaw === 'true' || bantRaw === '1' || bantRaw === 'var');
            if (!isAktif && !isBant) return;

            const videoLinks = Array.from(new Set((normalized['video'] || '').split(',').map(s => s.trim()).filter(Boolean)));
            const gorselLinks = Array.from(new Set((normalized['gorsel'] || normalized['görsel'] || normalized['resim'] || '').split(',').map(s => s.trim()).filter(Boolean)));
            const kaynak = (normalized['kaynak'] || '').toLowerCase();

            const album = [];
            videoLinks.forEach(v => {
                const type = getMediaType(v);
                if (type && (type !== 'youtube' || getYouTubeId(v))) album.push({ url: v, mediaType: type });
            });
            gorselLinks.forEach(g => {
                const type = getMediaType(g);
                if (type && (type !== 'youtube' || getYouTubeId(g))) album.push({ url: g, mediaType: type });
            });

            const kat = (normalized['kategori'] || '').toLowerCase();
            const item = {
                baslik,
                icerik: normalized['icerik'] || normalized['içerik'] || '',
                kategori: kat,
                catInfo: CATEGORY_MAP[kat] || DEFAULT_CATEGORY,
                album: album,
                isAlbum: album.length > 1
            };

            if (isBant || (isAktif && kaynak === 'bot')) tickerItems.push(item);
            if (isAktif) slides.push(item);
        });

        if (slides.length > 7) slides = slides.slice(0, 7);
        if (els.loadingSlide) els.loadingSlide.style.display = 'none';
        renderTicker();
        if (slides.length === 0) { showError('Gösterilecek aktif duyuru bulunamadı.'); return; }
        renderSlides();
        renderDots();
        startSlideshow();
    }

    function buildMediaHtml(item, slideIndex) {
        if (!item.album || item.album.length === 0) return '';
        let html = `<div class="slide-media" id="media-container-${slideIndex}">`;

        item.album.forEach((media, albumIndex) => {
            if (!media || !isSafeUrl(media.url)) return;
            let innerHtml = '';

            if (media.mediaType === 'image') {
                innerHtml = `
                    <div style="position:absolute; top:0; left:0; width:100%; height:100%; background-image:url('${escapeAttr(media.url)}'); background-size:cover; background-position:center; filter:blur(40px); opacity:0.5; transform:scale(1.2);"></div>
                    <div style="position:relative; z-index:1; width:100%; height:100%; display:flex; align-items:center; justify-content:center; padding:40px; box-sizing:border-box;">
                        <img src="${escapeAttr(media.url)}" loading="lazy" referrerpolicy="no-referrer" style="max-width:100%; max-height:100%; object-fit:contain; border-radius:16px; box-shadow:0 25px 50px -12px rgba(0,0,0,0.6); display:block;">
                    </div>
                `;
            } else if (media.mediaType === 'video') {
                innerHtml = `
                    <div style="position:absolute; top:0; left:0; width:100%; height:100%; background:linear-gradient(135deg, #1e293b, #0f172a);"></div>
                    <div style="position:relative; z-index:1; width:100%; height:100%; display:flex; align-items:center; justify-content:center; padding:40px; box-sizing:border-box;">
                        <video id="html-video-${slideIndex}-${albumIndex}" src="${escapeAttr(media.url)}" playsinline style="max-width:100%; max-height:100%; object-fit:contain; border-radius:16px; box-shadow:0 25px 50px -12px rgba(0,0,0,0.6); background:#000;"></video>
                    </div>
                `;
            } else if (media.mediaType === 'youtube') {
                const vid = getYouTubeId(media.url);
                if (!vid) return;
                innerHtml = `<div id="yt-player-${slideIndex}-${albumIndex}" data-vid="${escapeAttr(vid)}" style="width:100%;height:100%;pointer-events:none;"></div>`;
            } else if (media.mediaType === 'hls') {
                innerHtml = `
                    <div style="position:absolute; top:0; left:0; width:100%; height:100%; background:linear-gradient(135deg, #1e293b, #0f172a);"></div>
                    <div style="position:relative; z-index:1; width:100%; height:100%; display:flex; align-items:center; justify-content:center; padding:40px; box-sizing:border-box;">
                        <video id="hls-video-${slideIndex}-${albumIndex}" data-src="${escapeAttr(media.url)}" playsinline autoplay style="max-width:100%; max-height:100%; object-fit:contain; border-radius:16px; box-shadow:0 25px 50px -12px rgba(0,0,0,0.6); background:#000;"></video>
                    </div>
                `;
            } else if (media.mediaType === 'iframe') {
                innerHtml = `
                    <div style="position:absolute; top:0; left:0; width:100%; height:100%; background:linear-gradient(135deg, #1e293b, #0f172a);"></div>
                    <div style="position:relative; z-index:1; width:100%; height:100%; display:flex; align-items:center; justify-content:center; padding:40px; box-sizing:border-box;">
                        <iframe src="${escapeAttr(media.url)}" sandbox="allow-scripts allow-same-origin" referrerpolicy="no-referrer" style="width:100%; height:100%; border:none; border-radius:16px; box-shadow:0 25px 50px -12px rgba(0,0,0,0.6); background:#0b0f19;"></iframe>
                    </div>
                `;
            }

            html += `<div class="album-item" id="album-item-${slideIndex}-${albumIndex}">${innerHtml}</div>`;
        });

        return html + `</div>`;
    }

    function renderSlides() {
        destroyAllPlayers();
        els.slidesContainer.innerHTML = '';
        slides.forEach((item, index) => {
            const slideEl = document.createElement('div');
            slideEl.className = `slide ${index === 0 ? 'active' : ''}`;
            const noMediaClass = item.album.length > 0 ? '' : 'no-media';
            slideEl.innerHTML = `
                <div class="slide-card ${item.catInfo.class} ${noMediaClass}">
                    ${buildMediaHtml(item, index)}
                    <div class="slide-text">
                        ${item.album.length > 0 ? '' : `<div class="slide-icon">${item.catInfo.icon}</div>`}
                        <div class="slide-category ${item.catInfo.class}">${escapeHtml(item.catInfo.label)}</div>
                        <h2 class="slide-title">${escapeHtml(item.baslik)}</h2>
                        <div class="slide-content">${sanitizeRichText(item.icerik)}</div>
                    </div>
                    <div class="slide-progress" id="progress-${index}"></div>
                </div>`;
            els.slidesContainer.appendChild(slideEl);
        });
        initYouTubePlayers();
        currentSlideIndex = 0;
        if (els.slideCounter) els.slideCounter.innerHTML = `<span class="current">1</span> / ${slides.length}`;
    }

    function initYouTubePlayers() {
        if (!window.ytApiReady) return;
        document.querySelectorAll('[id^="yt-player-"]').forEach(el => {
            const vid = el.getAttribute('data-vid');
            const idx = el.id.replace('yt-player-', '');
            if (!vid || window.ytPlayers[idx]) return;
            window.ytPlayers[idx] = new YT.Player(el.id, {
                videoId: vid,
                playerVars: { autoplay: 0, controls: 0, modestbranding: 1, rel: 0, mute: 0, showinfo: 0, disablekb: 1 },
                events: {
                    onStateChange: (e) => { if (window.currentYtStateCallback) window.currentYtStateCallback(e.data); },
                    onError: (e) => { if (window.currentYtErrorCallback) window.currentYtErrorCallback(e.data); }
                }
            });
        });
    }

    function renderDots() {
        els.slideDots.innerHTML = '';
        slides.forEach((_, i) => {
            const dot = document.createElement('div');
            dot.className = `slide-dot ${i === 0 ? 'active' : ''}`;
            els.slideDots.appendChild(dot);
        });
    }

    function renderTicker() {
        const items = tickerItems.length > 0 ? tickerItems : slides;
        const displayItems = items.map(s => {
            const plainDesc = stripHtmlToPlainText(s.icerik);
            return { icon: s.catInfo.icon, text: s.baslik + (plainDesc ? '  —  ' + plainDesc : '') };
        });

        if (displayItems.length === 0) {
            els.tickerContent.textContent = 'Henüz duyuru bulunmuyor';
            els.tickerContent.classList.remove('scroll-mode');
            return;
        }

        els.tickerContent.classList.remove('scroll-mode');
        const buildItems = () => displayItems.map(item => `<span class="ticker-item"><span class="ticker-item-icon">${item.icon}</span> ${escapeHtml(item.text)}</span>`).join('<span class="ticker-separator">●</span>');
        els.tickerContent.innerHTML = buildItems() + '<span class="ticker-separator">●</span>' + buildItems();

        void els.tickerContent.offsetWidth;
        els.tickerContent.classList.add('scroll-mode');
        requestAnimationFrame(() => {
            els.tickerContent.style.setProperty('--ticker-duration', `${(els.tickerContent.scrollWidth / 2) / CONFIG.TICKER_SCROLL_SPEED}s`);
        });
    }

    function startSlideshow() {
        if (slides.length > 0 && !isCeremonyMode) playCurrentSlide();
    }

    function createJenerikHTML(category, defaultTitle) {
        const rawCat = category ? category.toLowerCase().trim() : 'duyuru';
        const normalizedCatMap = {
            'sınav': 'sinav',
            'önemli': 'onemli',
            'toplantı': 'duyuru',
            'toplanti': 'duyuru',
            'acil': 'onemli',
            'bilim': 'etkinlik',
            'teknoloji': 'etkinlik',
            'kutlama': 'etkinlik'
        };
        const cat = normalizedCatMap[rawCat] || rawCat;
        let title = defaultTitle || 'DUYURU';

        const customTitles = {
            'spor': 'SPOR HABERİ',
            'genelkultur': 'GENEL KÜLTÜR',
            'proje': 'PROJE & YARIŞMA',
            'tebrik': 'TEBRİKLER',
            'sinav': 'SINAV TAKVİMİ'
        };
        if (customTitles[cat]) title = customTitles[cat];
        else title = title.toUpperCase();

        let shapes = '';
        for (let i = 0; i < 12; i++) {
            const size = 40 + Math.random() * 150;
            const mX = (Math.random() - 0.5) * 800;
            const mY = (Math.random() - 0.5) * 800;
            const rot = (Math.random() - 0.5) * 360;
            const type = Math.random() > 0.5 ? 'border-radius: 50%;' : '';
            shapes += `<div class="j-shape" style="top:${Math.random() * 100}%; left:${Math.random() * 100}%; width:${size}px; height:${size}px; ${type} --mX:${mX}px; --mY:${mY}px; --rot:${rot}deg;"></div>`;
        }

        const allowedCats = ['onemli', 'duyuru', 'sinav', 'etkinlik', 'spor', 'genelkultur', 'proje', 'tebrik'];
        const colorClass = allowedCats.includes(cat) ? `j-${cat}` : 'j-duyuru';

        return `
            <div class="jenerik-layer ${colorClass} temp-jenerik">
                ${shapes}
                <h1 class="jenerik-title">${escapeHtml(title)}</h1>
            </div>
        `;
    }

    function playCurrentSlide() {
        if (isCeremonyMode) return;
        clearAllTimers();
        document.querySelectorAll('.slide-progress').forEach(bar => {
            bar.style.width = '0%';
            bar.style.transition = 'none';
        });
        const item = slides[currentSlideIndex];
        if (!item) return;

        document.querySelectorAll('.temp-jenerik').forEach(e => e.remove());

        const slideNodes = els.slidesContainer.querySelectorAll('.slide');
        const activeSlideCard = slideNodes[currentSlideIndex] ? slideNodes[currentSlideIndex].querySelector('.slide-card') : null;
        if (activeSlideCard) {
            activeSlideCard.insertAdjacentHTML('beforeend', createJenerikHTML(item.kategori, item.catInfo.label));
        }

        currentSlideTimeout = setTimeout(() => {
            setTimeout(() => { document.querySelectorAll('.temp-jenerik').forEach(e => e.remove()); }, 1000);

            currentAlbumIndex = 0;
            if (item.album.length > 0) {
                playAlbumItem(item, currentSlideIndex, currentAlbumIndex);
            } else {
                startProgress(CONFIG.SLIDE_INTERVAL);
                currentSlideTimeout = setTimeout(nextSlide, CONFIG.SLIDE_INTERVAL);
                scheduleNextPreview();
            }
        }, CONFIG.JENERIK_DURATION);
    }

    function playAlbumItem(item, sIndex, aIndex) {
        if (isCeremonyMode) return;
        clearAllTimers();
        const media = item && item.album ? item.album[aIndex] : null;
        const container = document.getElementById(`media-container-${sIndex}`);
        const albumItemEl = document.getElementById(`album-item-${sIndex}-${aIndex}`);
        if (!media || !container || !albumItemEl) { nextSlide(); return; }
        const card = container.closest('.slide-card');
        const textElement = card ? card.querySelector('.slide-text') : null;

        document.querySelectorAll(`#media-container-${sIndex} .album-item`).forEach(el => el.classList.remove('active'));
        albumItemEl.classList.add('active');

        if (aIndex === 0) {
            container.classList.remove('fullscreen-media');
            if (textElement) textElement.classList.remove('text-hidden');

            const isVideoType = media.mediaType === 'youtube' || media.mediaType === 'video' || media.mediaType === 'hls';
            if (!isVideoType || item.isAlbum) {
                albumTransitionTimer = setTimeout(() => {
                    container.classList.add('fullscreen-media');
                    if (textElement) textElement.classList.add('text-hidden');
                }, 10000);
            }
        } else {
            container.classList.add('fullscreen-media');
            if (textElement) textElement.classList.add('text-hidden');
        }

        if (media.mediaType === 'youtube' || media.mediaType === 'video' || media.mediaType === 'hls') {
            handleVideoSlide(media, `${sIndex}-${aIndex}`, container, textElement, item);
        } else {
            let duration = aIndex === 0 ? 14000 : 6000;
            if (media.mediaType === 'iframe') duration = 15000;

            if (!item.isAlbum) {
                if (progressTimer) clearInterval(progressTimer);
                startProgress(duration);
            }
            currentSlideTimeout = setTimeout(() => { progressToNextAlbumItem(item, sIndex, aIndex); }, duration);
        }
    }

    function handleVideoSlide(media, idIndex, container, textElement, item) {
        if (isCeremonyMode) return;
        const advance = () => progressToNextAlbumItem(item, currentSlideIndex, currentAlbumIndex);
        if (media.mediaType === 'youtube' && !navigator.onLine) {
            currentSlideTimeout = setTimeout(advance, 100);
            return;
        }

        if (media.mediaType === 'youtube') {
            const playerObj = window.ytPlayers[idIndex];
            if (!window.ytApiReady || !playerObj || typeof playerObj.playVideo !== 'function') {
                currentSlideTimeout = setTimeout(advance, CONFIG.SLIDE_INTERVAL);
                return;
            }
            fallbackTimer = setTimeout(advance, 10000);
            playerObj.seekTo(0);
            playerObj.playVideo();
            window.currentYtErrorCallback = () => { clearTimeout(fallbackTimer); advance(); };
            window.currentYtStateCallback = (state) => {
                if (state === 1) clearTimeout(fallbackTimer);
                if (state === 3) { clearTimeout(fallbackTimer); fallbackTimer = setTimeout(advance, 15000); }
                if (state === 0) { clearTimeout(fallbackTimer); advance(); }
            };
        } else if (media.mediaType === 'video') {
            const playerObj = document.getElementById(`html-video-${idIndex}`);
            if (playerObj) {
                fallbackTimer = setTimeout(advance, 10000);
                playerObj.currentTime = 0;
                playerObj.play().then(() => clearTimeout(fallbackTimer)).catch(() => { clearTimeout(fallbackTimer); advance(); });
                playerObj.onwaiting = () => { clearTimeout(fallbackTimer); fallbackTimer = setTimeout(advance, 15000); };
                playerObj.onplaying = () => clearTimeout(fallbackTimer);
                playerObj.onended = () => { clearTimeout(fallbackTimer); advance(); };
                playerObj.onerror = () => { clearTimeout(fallbackTimer); advance(); };
            }
        } else if (media.mediaType === 'hls') {
            const playerObj = document.getElementById(`hls-video-${idIndex}`);
            if (playerObj) {
                if (progressTimer) clearInterval(progressTimer);
                const progressBar = document.getElementById(`progress-${currentSlideIndex}`);
                if (progressBar) {
                    progressBar.style.width = '100%';
                    progressBar.style.transition = 'none';
                }

                const src = playerObj.getAttribute('data-src');
                if (typeof Hls !== 'undefined' && Hls.isSupported()) {
                    if (playerObj.hlsObj) playerObj.hlsObj.destroy();
                    const hls = new Hls();
                    playerObj.hlsObj = hls;
                    hls.loadSource(src);
                    hls.attachMedia(playerObj);
                    hls.on(Hls.Events.MANIFEST_PARSED, function () {
                        playerObj.play().catch(e => console.log('Live TV play error', e));
                    });
                    hls.on(Hls.Events.ERROR, function (event, data) {
                        if (data.fatal) { advance(); }
                    });
                } else if (playerObj.canPlayType('application/vnd.apple.mpegurl')) {
                    playerObj.src = src;
                    playerObj.play().catch(e => console.log('Live TV native error', e));
                } else {
                    advance();
                }
            }
        }

        if (!item.isAlbum) {
            fullscreenTriggerTimer = setTimeout(() => {
                container.classList.add('fullscreen-media');
                if (textElement) textElement.classList.add('text-hidden');
            }, 4000);
        }
    }

    function progressToNextAlbumItem(item, sIndex, aIndex) {
        if (isCeremonyMode) return;
        stopSlideMedia(`${sIndex}-${aIndex}`, item.album[aIndex]);
        if (aIndex + 1 < item.album.length) {
            currentAlbumIndex++;
            playAlbumItem(item, sIndex, currentAlbumIndex);
        } else {
            const container = document.getElementById(`media-container-${sIndex}`);
            if (!container) { nextSlide(); return; }
            const card = container.closest('.slide-card');
            const textElement = card ? card.querySelector('.slide-text') : null;
            if (item.isAlbum || container.classList.contains('fullscreen-media')) {
                container.classList.remove('fullscreen-media');
                if (textElement) textElement.classList.remove('text-hidden');
                currentSlideTimeout = setTimeout(nextSlide, 1500);
            } else {
                nextSlide();
            }
        }
    }

    function stopSlideMedia(idIndex, media) {
        if (!media) return;
        if (media.mediaType === 'youtube' && window.ytPlayers[idIndex] && typeof window.ytPlayers[idIndex].pauseVideo === 'function') {
            window.ytPlayers[idIndex].pauseVideo();
        } else if (media.mediaType === 'video') {
            const video = document.getElementById(`html-video-${idIndex}`);
            if (video) video.pause();
        } else if (media.mediaType === 'hls') {
            const video = document.getElementById(`hls-video-${idIndex}`);
            if (video) {
                video.pause();
                if (video.hlsObj) { video.hlsObj.destroy(); video.hlsObj = null; }
            }
        }
    }

    function nextSlide() {
        if (isCeremonyMode) return;
        clearAllTimers();
        if (slides.length > 1) {
            const allSlides = els.slidesContainer.querySelectorAll('.slide');
            const allDots = els.slideDots.querySelectorAll('.slide-dot');
            if (allSlides[currentSlideIndex]) {
                allSlides[currentSlideIndex].classList.remove('active');
                allSlides[currentSlideIndex].classList.add('exit-left');
            }
            if (allDots[currentSlideIndex]) allDots[currentSlideIndex].classList.remove('active');
            const prevIndex = currentSlideIndex;
            setTimeout(() => { if (allSlides[prevIndex]) allSlides[prevIndex].classList.remove('exit-left'); }, 900);
            currentSlideIndex = (currentSlideIndex + 1) % slides.length;
            if (allSlides[currentSlideIndex]) {
                allSlides[currentSlideIndex].classList.remove('exit-left');
                allSlides[currentSlideIndex].classList.add('active');
            }
            if (allDots[currentSlideIndex]) allDots[currentSlideIndex].classList.add('active');
        }
        if (els.slideCounter) els.slideCounter.innerHTML = `<span class="current">${currentSlideIndex + 1}</span> / ${slides.length}`;
        playCurrentSlide();
    }

    function startProgress(duration) {
        if (isCeremonyMode) return;
        const progressBar = document.getElementById(`progress-${currentSlideIndex}`);
        if (!progressBar) return;
        let elapsed = 0;
        progressBar.style.transition = 'none';
        progressBar.style.width = '0%';
        void progressBar.offsetWidth;
        progressTimer = setInterval(() => {
            elapsed += CONFIG.PROGRESS_STEP;
            progressBar.style.width = `${Math.min((elapsed / duration) * 100, 100)}%`;
            progressBar.style.transition = `width ${CONFIG.PROGRESS_STEP}ms linear`;
        }, CONFIG.PROGRESS_STEP);
    }

    function scheduleNextPreview() {
        if (isCeremonyMode) return;
        if (nextPreviewTimer) clearTimeout(nextPreviewTimer);
        if (slides.length <= 1 || !els.nextPreview || !els.nextPreviewTitle) return;
        const currentItem = slides[currentSlideIndex];
        if (!currentItem || currentItem.album.length > 0) return;
        nextPreviewTimer = setTimeout(() => {
            els.nextPreviewTitle.textContent = slides[(currentSlideIndex + 1) % slides.length].baslik;
            els.nextPreview.classList.add('visible');
            setTimeout(() => els.nextPreview.classList.remove('visible'), 2800);
        }, CONFIG.SLIDE_INTERVAL - CONFIG.NEXT_PREVIEW_SHOW);
    }

    function showError(message) {
        els.slidesContainer.innerHTML = `<div class="slide active"><div class="slide-card cat-onemli no-media"><div class="slide-text"><div class="slide-icon">⚠️</div><h2 class="slide-title">Bilgi Ekranı</h2><p class="slide-content">${escapeHtml(message)}</p></div></div></div>`;
        if (els.slideCounter) els.slideCounter.innerHTML = `<span class="current">0</span> / 0`;
    }

    function escapeHtml(text) {
        if (text === null || text === undefined) return '';
        const div = document.createElement('div');
        div.textContent = String(text);
        return div.innerHTML;
    }

    function escapeAttr(text) {
        if (text === null || text === undefined) return '';
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    function sanitizeRichText(raw) {
        if (raw === null || raw === undefined) return '';
        const input = String(raw);
        if (!input) return '';

        const BLOCKED_TAGS = new Set(['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'noscript', 'template']);
        const ALLOWED_TAGS = new Set(['b', 'strong', 'i', 'em', 'u', 'mark', 'ul', 'ol', 'li', 'p']);

        function walk(node) {
            if (!node) return '';
            if (node.nodeType === 3) {
                return escapeHtml(node.nodeValue || '').replace(/\r\n|\r|\n/g, '<br>');
            }
            if (node.nodeType !== 1) return '';

            const tag = (node.tagName || '').toLowerCase();
            if (BLOCKED_TAGS.has(tag)) return '';
            if (tag === 'br') return '<br>';

            let children = '';
            if (node.childNodes) {
                for (let i = 0; i < node.childNodes.length; i++) {
                    children += walk(node.childNodes[i]);
                }
            }

            if (tag === 'div') {
                return children ? `<p>${children}</p>` : '';
            }
            if (tag === 'span') {
                let out = children;
                const st = node.style || {};
                const bg = (st.backgroundColor || '').toString().trim().toLowerCase();
                if (bg && bg !== 'transparent' && bg !== 'inherit' && bg !== 'initial' && bg !== 'rgba(0, 0, 0, 0)') {
                    out = `<mark>${out}</mark>`;
                }
                const td = (st.textDecoration || st.textDecorationLine || '').toString().toLowerCase();
                if (td.includes('underline')) out = `<u>${out}</u>`;
                if ((st.fontStyle || '').toString().toLowerCase() === 'italic') out = `<i>${out}</i>`;
                const fw = (st.fontWeight || '').toString().toLowerCase();
                if (fw === 'bold' || fw === 'bolder' || (Number(fw) >= 600)) out = `<b>${out}</b>`;
                return out;
            }
            if (ALLOWED_TAGS.has(tag)) {
                return `<${tag}>${children}</${tag}>`;
            }
            return children;
        }

        if (typeof DOMParser !== 'undefined') {
            const doc = new DOMParser().parseFromString(input, 'text/html');
            let html = '';
            if (doc && doc.body && doc.body.childNodes) {
                for (let i = 0; i < doc.body.childNodes.length; i++) {
                    html += walk(doc.body.childNodes[i]);
                }
            }
            return html
                .replace(/^(?:<br>|\s|<p>\s*<\/p>)+/gi, '')
                .replace(/(?:<br>|\s|<p>\s*<\/p>)+$/gi, '');
        }
        return escapeHtml(input).replace(/\r\n|\r|\n/g, '<br>');
    }

    function stripHtmlToPlainText(raw) {
        if (raw === null || raw === undefined) return '';
        const prepped = String(raw)
            .replace(/<br\s*\/?>/gi, ' ')
            .replace(/<\/(p|div|li|h[1-6])>/gi, ' ');
        let text = '';
        if (typeof DOMParser !== 'undefined') {
            const doc = new DOMParser().parseFromString(prepped, 'text/html');
            text = (doc && doc.body && doc.body.textContent) ? doc.body.textContent : '';
        } else {
            text = prepped
                .replace(/<(script|style|iframe|object|embed|svg|math|noscript|template)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
                .replace(/<[^>]+>/g, ' ')
                .replace(/&nbsp;/gi, ' ')
                .replace(/&amp;/gi, '&')
                .replace(/&lt;/gi, '<')
                .replace(/&gt;/gi, '>')
                .replace(/&quot;/gi, '"')
                .replace(/&#39;/gi, "'");
        }
        return text.replace(/\s+/g, ' ').trim();
    }

    function getWeatherInfo(code) {
        if (code === 0) return { icon: '☀️', desc: 'Açık' };
        if (code === 1 || code === 2) return { icon: '⛅', desc: 'Parçalı Bulutlu' };
        if (code === 3) return { icon: '☁️', desc: 'Bulutlu' };
        if (code === 45 || code === 48) return { icon: '🌫️', desc: 'Sisli' };
        if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { icon: '🌧️', desc: 'Yağmurlu' };
        if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { icon: '🌨️', desc: 'Karlı' };
        if (code >= 95 && code <= 99) return { icon: '⛈️', desc: 'Fırtınalı' };
        return { icon: '🌤️', desc: 'Güncel' };
    }

    function fetchFreeWeather() {
        const storedLat = parseFloat(localStorage.getItem('kiosk_weather_lat'));
        const storedLon = parseFloat(localStorage.getItem('kiosk_weather_lon'));
        const lat = Number.isFinite(storedLat) ? storedLat : parseFloat(CONFIG.WEATHER_LAT);
        const lon = Number.isFinite(storedLon) ? storedLon : parseFloat(CONFIG.WEATHER_LON);
        const city = localStorage.getItem('kiosk_weather_city') || CONFIG.WEATHER_CITY;
        if (!navigator.onLine) return;

        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current_weather=true`)
            .then(r => { if (!r.ok) throw new Error('weather'); return r.json(); })
            .then(data => {
                if (data && data.current_weather) {
                    const temp = Math.round(data.current_weather.temperature);
                    const info = getWeatherInfo(data.current_weather.weathercode);
                    if (els.weatherTemp) els.weatherTemp.textContent = `${temp}°C`;
                    if (els.weatherCity) els.weatherCity.textContent = city;
                    if (els.weatherDesc) els.weatherDesc.textContent = info.desc;
                    if (els.weatherIcon) els.weatherIcon.textContent = info.icon;
                }
            })
            .catch(() => { });
    }

    function fetchWeather() { fetchFreeWeather(); }

    window.addEventListener('online', () => { if (els.offlineBadge) els.offlineBadge.classList.add('hidden'); });
    window.addEventListener('offline', () => { if (els.offlineBadge) els.offlineBadge.classList.remove('hidden'); });
    document.addEventListener('DOMContentLoaded', init);
})();
