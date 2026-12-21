/* ============================================
   TV KIOSK - SETUP.JS (Güvenli & Modüler Yönetim Paneli)
   ============================================ */

(function () {
    'use strict';

    const MAX_VISIBLE_ITEMS = 7;

    // Türkiye'nin 81 ili (alfabetik, Open-Meteo uyumlu enlem/boylam)
    const TR_CITIES = [
        ['Adana', 37.0000, 35.3213],
        ['Adıyaman', 37.7648, 38.2786],
        ['Afyonkarahisar', 38.7507, 30.5567],
        ['Ağrı', 39.7191, 43.0503],
        ['Aksaray', 38.3687, 34.0370],
        ['Amasya', 40.6499, 35.8353],
        ['Ankara', 39.9334, 32.8597],
        ['Antalya', 36.8969, 30.7133],
        ['Ardahan', 41.1105, 42.7022],
        ['Artvin', 41.1828, 41.8183],
        ['Aydın', 37.8560, 27.8416],
        ['Balıkesir', 39.6484, 27.8826],
        ['Bartın', 41.6344, 32.3375],
        ['Batman', 37.8812, 41.1351],
        ['Bayburt', 40.2552, 40.2249],
        ['Bilecik', 40.0567, 30.0665],
        ['Bingöl', 38.8854, 40.4983],
        ['Bitlis', 38.4006, 42.1095],
        ['Bolu', 40.7350, 31.6061],
        ['Burdur', 37.7203, 30.2908],
        ['Bursa', 40.1885, 29.0610],
        ['Çanakkale', 40.1553, 26.4142],
        ['Çankırı', 40.6013, 33.6134],
        ['Çorum', 40.5506, 34.9556],
        ['Denizli', 37.7765, 29.0864],
        ['Diyarbakır', 37.9144, 40.2306],
        ['Düzce', 40.8438, 31.1565],
        ['Edirne', 41.6818, 26.5623],
        ['Elazığ', 38.6810, 39.2264],
        ['Erzincan', 39.7500, 39.5000],
        ['Erzurum', 39.9000, 41.2700],
        ['Eskişehir', 39.7667, 30.5256],
        ['Gaziantep', 37.0662, 37.3833],
        ['Giresun', 40.9128, 38.3895],
        ['Gümüşhane', 40.4603, 39.4814],
        ['Hakkâri', 37.5833, 43.7333],
        ['Hatay', 36.4018, 36.3498],
        ['Iğdır', 39.9167, 44.0333],
        ['Isparta', 37.7648, 30.5566],
        ['İstanbul', 41.0082, 28.9784],
        ['İzmir', 38.4237, 27.1428],
        ['Kahramanmaraş', 37.5858, 36.9371],
        ['Karabük', 41.2061, 32.6204],
        ['Karaman', 37.1759, 33.2287],
        ['Kars', 40.6167, 43.1000],
        ['Kastamonu', 41.3887, 33.7827],
        ['Kayseri', 38.7312, 35.4787],
        ['Kırıkkale', 39.8468, 33.5153],
        ['Kırklareli', 41.7333, 27.2167],
        ['Kırşehir', 39.1425, 34.1709],
        ['Kilis', 36.7184, 37.1212],
        ['Kocaeli', 40.8533, 29.8815],
        ['Konya', 37.8667, 32.4833],
        ['Kütahya', 39.4167, 29.9833],
        ['Malatya', 38.3552, 38.3095],
        ['Manisa', 38.6191, 27.4289],
        ['Mardin', 37.3212, 40.7245],
        ['Mersin', 36.8121, 34.6415],
        ['Muğla', 37.2153, 28.3636],
        ['Muş', 38.9462, 41.7539],
        ['Nevşehir', 38.6939, 34.6857],
        ['Niğde', 37.9667, 34.6833],
        ['Ordu', 40.9839, 37.8764],
        ['Osmaniye', 37.0742, 36.2478],
        ['Rize', 41.0201, 40.5234],
        ['Sakarya', 40.6940, 30.4358],
        ['Samsun', 41.2928, 36.3313],
        ['Siirt', 37.9333, 41.9500],
        ['Sinop', 42.0231, 35.1531],
        ['Sivas', 39.7477, 37.0179],
        ['Şanlıurfa', 37.1591, 38.7969],
        ['Şırnak', 37.5164, 42.4611],
        ['Tekirdağ', 40.9833, 27.5167],
        ['Tokat', 40.3167, 36.5500],
        ['Trabzon', 41.0015, 39.7178],
        ['Tunceli', 39.1079, 39.5401],
        ['Uşak', 38.6823, 29.4082],
        ['Van', 38.4891, 43.4089],
        ['Yalova', 40.6500, 29.2667],
        ['Yozgat', 39.8181, 34.8147],
        ['Zonguldak', 41.4564, 31.7987]
    ];

    // GLOBAL NÖBET VERİSİ
    const nobetData = {
        sabahci: [],
        oglenci: [],
        ogretmenler: {
            'Pazartesi': { sabahci: [], oglenci: [] },
            'Salı': { sabahci: [], oglenci: [] },
            'Çarşamba': { sabahci: [], oglenci: [] },
            'Perşembe': { sabahci: [], oglenci: [] },
            'Cuma': { sabahci: [], oglenci: [] }
        },
        ogrenciler: []
    };

    let isAuthenticated = false;
    let savedPassword = localStorage.getItem('kiosk_admin_password') || '';
    let currentEditRowIndex = null;
    let pendingTargetTab = 'tab-icerik';
    let currentEducationMode = 'ikili';

    function applyEducationMode(mode) {
        const isTamGun = mode === 'tamgun';
        currentEducationMode = isTamGun ? 'tamgun' : 'ikili';

        const hiddenInput = document.getElementById('education-mode');
        if (hiddenInput) hiddenInput.value = currentEducationMode;

        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === currentEducationMode);
        });

        const colOglenciBlocks = document.getElementById('col-oglenci-blocks');
        const colTeachersOglenci = document.getElementById('col-teachers-oglenci');
        if (colOglenciBlocks) {
            colOglenciBlocks.classList.toggle('mode-hidden', isTamGun);
            colOglenciBlocks.querySelectorAll('input').forEach(inp => { inp.disabled = isTamGun; });
        }
        if (colTeachersOglenci) {
            colTeachersOglenci.classList.toggle('mode-hidden', isTamGun);
            colTeachersOglenci.querySelectorAll('input').forEach(inp => { inp.disabled = isTamGun; });
        }

        const labelSabahciBlocks = document.getElementById('label-sabahci-blocks');
        const labelTeachersSabahci = document.getElementById('label-teachers-sabahci');
        const btnAddTeacherSabahci = document.getElementById('btn-add-teacher-sabahci');
        if (labelSabahciBlocks) {
            labelSabahciBlocks.textContent = isTamGun ? '🕐 Ders Saatleri (Tam Gün)' : '☀️ Sabahçı Dersleri';
        }
        if (labelTeachersSabahci) {
            labelTeachersSabahci.textContent = isTamGun ? 'Nöbetçi Öğretmenler (Tam Gün)' : 'Sabahçı Nöbetçiler';
        }
        if (btnAddTeacherSabahci) {
            btnAddTeacherSabahci.textContent = isTamGun ? '+ Nöbet Yeri Ekle' : '+ Sabahçı Nöbet Yeri Ekle';
        }
    }

    const loginOverlay = document.getElementById('login-overlay');
    const mainTabsEl = document.getElementById('main-tabs');
    const btnLogout = document.getElementById('btn-logout');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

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

    let editorSyncFn = () => { };
    let editorSetContentFn = () => { };

    function initRichTextEditor() {
        const editor = document.getElementById('c-icerik-editor');
        const hiddenInput = document.getElementById('c-icerik');
        const toolbar = document.getElementById('editor-toolbar');
        const charCount = document.getElementById('editor-char-count');
        if (!editor || !hiddenInput || !toolbar) return;

        function isInsideMark(node) {
            let cur = node;
            while (cur && cur !== editor) {
                if (cur.nodeType === 1 && cur.tagName.toLowerCase() === 'mark') return cur;
                cur = cur.parentNode;
            }
            return null;
        }

        function syncEditorToInput() {
            const sanitized = sanitizeRichText(editor.innerHTML);
            hiddenInput.value = sanitized;
            if (charCount) {
                const len = stripHtmlToPlainText(sanitized).length;
                charCount.textContent = `${len} karakter`;
            }
        }

        function setEditorContent(rawHtml) {
            editor.innerHTML = sanitizeRichText(rawHtml || '');
            syncEditorToInput();
            updateToolbarState();
        }

        function updateToolbarState() {
            const sel = window.getSelection();
            const inEditor = sel && sel.rangeCount > 0 && editor.contains(sel.anchorNode);
            toolbar.querySelectorAll('.editor-btn').forEach(btn => {
                const cmd = btn.dataset.cmd;
                let active = false;
                if (inEditor) {
                    if (cmd === 'highlight') {
                        active = Boolean(isInsideMark(sel.anchorNode));
                    } else if (['bold', 'italic', 'underline', 'insertUnorderedList', 'insertOrderedList'].includes(cmd)) {
                        try { active = document.queryCommandState(cmd); } catch (e) { active = false; }
                    }
                }
                btn.classList.toggle('is-active', active);
            });
        }

        function toggleHighlight() {
            const sel = window.getSelection();
            if (!sel || sel.rangeCount === 0 || !editor.contains(sel.anchorNode)) return;
            const existingMark = isInsideMark(sel.anchorNode);
            if (existingMark) {
                const parent = existingMark.parentNode;
                while (existingMark.firstChild) {
                    parent.insertBefore(existingMark.firstChild, existingMark);
                }
                parent.removeChild(existingMark);
                return;
            }
            const range = sel.getRangeAt(0);
            if (range.collapsed) return;
            const mark = document.createElement('mark');
            try {
                range.surroundContents(mark);
            } catch (e) {
                const fragment = range.extractContents();
                mark.appendChild(fragment);
                range.insertNode(mark);
            }
            sel.removeAllRanges();
            const after = document.createRange();
            after.selectNodeContents(mark);
            after.collapse(false);
            sel.addRange(after);
        }

        function insertLineBreak() {
            if (typeof document.execCommand === 'function') {
                const ok = document.execCommand('insertLineBreak');
                if (ok) return;
            }
            const sel = window.getSelection();
            if (!sel || sel.rangeCount === 0 || !editor.contains(sel.anchorNode)) return;
            const range = sel.getRangeAt(0);
            range.deleteContents();
            const br = document.createElement('br');
            range.insertNode(br);
            range.setStartAfter(br);
            range.collapse(true);
            sel.removeAllRanges();
            sel.addRange(range);
        }

        function clearFormatting() {
            const sel = window.getSelection();
            if (sel && sel.rangeCount > 0 && !sel.isCollapsed && editor.contains(sel.anchorNode)) {
                const text = sel.toString();
                document.execCommand('insertHTML', false, escapeHtml(text).replace(/\r\n|\r|\n/g, '<br>'));
            } else {
                const plain = stripHtmlToPlainText(editor.innerHTML);
                editor.innerHTML = escapeHtml(plain).replace(/\r\n|\r|\n/g, '<br>');
            }
        }

        toolbar.querySelectorAll('.editor-btn').forEach(btn => {
            btn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                editor.focus();
                const cmd = btn.dataset.cmd;
                if (cmd === 'highlight') {
                    toggleHighlight();
                } else if (cmd === 'lineBreak') {
                    insertLineBreak();
                } else if (cmd === 'clearFormat') {
                    clearFormatting();
                } else if (cmd) {
                    document.execCommand(cmd, false, null);
                }
                syncEditorToInput();
                updateToolbarState();
            });
        });

        editor.addEventListener('input', () => {
            syncEditorToInput();
            updateToolbarState();
        });
        editor.addEventListener('keyup', updateToolbarState);
        editor.addEventListener('mouseup', updateToolbarState);
        document.addEventListener('selectionchange', () => {
            if (document.activeElement === editor) updateToolbarState();
        });

        editor.addEventListener('paste', (e) => {
            e.preventDefault();
            const cb = e.clipboardData || window.clipboardData;
            if (!cb) return;
            const htmlData = cb.getData('text/html');
            const textData = cb.getData('text/plain');
            const cleanHtml = htmlData
                ? sanitizeRichText(htmlData)
                : escapeHtml(textData || '').replace(/\r\n|\r|\n/g, '<br>');
            document.execCommand('insertHTML', false, cleanHtml);
            syncEditorToInput();
            updateToolbarState();
        });

        editorSyncFn = syncEditorToInput;
        editorSetContentFn = setEditorContent;
        syncEditorToInput();
    }

    function getScriptUrl() {
        return localStorage.getItem('kiosk_script_url') || localStorage.getItem('kiosk_scripturl') || '';
    }

    function getCleanSheetId(sheetInput) {
        if (!sheetInput) return '';
        const str = sheetInput.toString().trim();
        if (str.includes('docs.google.com')) {
            const match = str.match(/\/d\/([a-zA-Z0-9_-]+)/);
            return match ? match[1] : str;
        }
        return str;
    }

    function getTodayDateKey() {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    function formatCellDateForInput(cell) {
        if (!cell) return '';
        const raw = (cell.f || cell.v || '').toString().trim();
        if (!raw) return '';
        // gviz Date(YYYY,M,D) format (ay 0 tabanlı)
        const gvizMatch = raw.match(/^Date\((\d{4}),\s*(\d{1,2}),\s*(\d{1,2})/);
        if (gvizMatch) {
            const y = gvizMatch[1];
            const m = String(Number(gvizMatch[2]) + 1).padStart(2, '0');
            const d = String(Number(gvizMatch[3])).padStart(2, '0');
            return `${y}-${m}-${d}`;
        }
        // YYYY-MM-DD
        if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
        // DD.MM.YYYY or DD/MM/YYYY
        const trMatch = raw.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);
        if (trMatch) {
            return `${trMatch[3]}-${String(trMatch[2]).padStart(2, '0')}-${String(trMatch[1]).padStart(2, '0')}`;
        }
        return '';
    }

    function loadJsonp(url, callbackName, onSuccess, onError, timeoutMs = 9000) {
        let settled = false;
        const script = document.createElement('script');
        const cleanup = () => {
            clearTimeout(timer);
            try { delete window[callbackName]; } catch (e) { window[callbackName] = undefined; }
            if (script.parentNode) script.remove();
        };
        const timer = setTimeout(() => {
            if (settled) return;
            settled = true;
            cleanup();
            if (onError) onError(new Error('Zaman aşımı'));
        }, timeoutMs);

        window[callbackName] = function (json) {
            if (settled) return;
            settled = true;
            cleanup();
            if (onSuccess) onSuccess(json);
        };

        script.src = url;
        script.onerror = function () {
            if (settled) return;
            settled = true;
            cleanup();
            if (onError) onError(new Error('Ağ hatası'));
        };
        document.body.appendChild(script);
    }

    function setPanelVisibility(visible) {
        if (mainTabsEl) mainTabsEl.classList.toggle('panel-hidden', !visible);
        tabContents.forEach(c => {
            if (!visible) c.classList.add('panel-hidden');
            else c.classList.remove('panel-hidden');
        });
        if (btnLogout) {
            btnLogout.style.display = (visible && savedPassword && isAuthenticated) ? 'inline-block' : 'none';
        }
    }

    function showLoginModal(targetTab) {
        pendingTargetTab = targetTab || 'tab-icerik';
        const err = document.getElementById('login-error');
        const passInput = document.getElementById('login-password');
        if (err) err.style.display = 'none';
        if (passInput) passInput.value = '';
        if (loginOverlay) loginOverlay.style.display = 'flex';
        setPanelVisibility(false);
        if (passInput) setTimeout(() => passInput.focus(), 50);
    }

    function requireAuth(targetTab) {
        if (savedPassword && !isAuthenticated) {
            showLoginModal(targetTab || 'tab-icerik');
            return false;
        }
        return true;
    }

    function ensureApiConfig() {
        const sheetId = getCleanSheetId(localStorage.getItem('kiosk_sheet_id'));
        const scriptUrl = getScriptUrl();
        if (!sheetId || !scriptUrl) {
            alert('Google Sheet ID veya App Script URL tanımlı değil. Lütfen "Bağlantı" veya "Sistem Ayarları" sekmesinden yapılandırın.');
            return null;
        }
        return { sheetId, scriptUrl };
    }

    function populateCities() {
        const select = document.getElementById('s-sehir');
        if (!select) return;
        select.innerHTML = '';
        TR_CITIES.forEach(([name, lat, lon]) => {
            const opt = document.createElement('option');
            opt.value = name;
            opt.textContent = name;
            opt.dataset.lat = String(lat);
            opt.dataset.lon = String(lon);
            select.appendChild(opt);
        });
    }

    function syncCityCoordsFromSelection() {
        const select = document.getElementById('s-sehir');
        if (!select) return;
        const selected = select.options[select.selectedIndex];
        if (selected && selected.dataset.lat) {
            document.getElementById('s-enlem').value = selected.dataset.lat;
            document.getElementById('s-boylam').value = selected.dataset.lon;
        }
    }

    // --- TÖREN LİNKLERİ ---
    function fetchTorenLinksFromSheet() {
        const sheetId = getCleanSheetId(localStorage.getItem('kiosk_sheet_id'));
        if (!sheetId) return;
        const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:json;responseHandler:loadTorenLinksCb&sheet=YAN_PANEL&headers=0&t=${Date.now()}`;
        loadJsonp(url, 'loadTorenLinksCb', (json) => {
            try {
                if (json.table.rows.length > 0 && json.table.rows[0].c && json.table.rows[0].c[0]) {
                    const savedData = JSON.parse(json.table.rows[0].c[0].v);
                    if (savedData.torenLink1) {
                        const input1 = document.getElementById('toren-link-1');
                        if (input1) input1.value = savedData.torenLink1;
                        localStorage.setItem('kiosk_toren_link_1', savedData.torenLink1);
                    }
                    if (savedData.torenLink2) {
                        const input2 = document.getElementById('toren-link-2');
                        if (input2) input2.value = savedData.torenLink2;
                        localStorage.setItem('kiosk_toren_link_2', savedData.torenLink2);
                    }
                }
            } catch (e) { console.error('Tören linkleri yüklenemedi:', e); }
        }, () => { });
    }

    function updateTorenLinksInSheet(type, newLink) {
        const cfg = ensureApiConfig();
        if (!cfg) return;
        const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(cfg.sheetId)}/gviz/tq?tqx=out:json;responseHandler:updateTorenCb&sheet=YAN_PANEL&headers=0&t=${Date.now()}`;
        loadJsonp(url, 'updateTorenCb', async (json) => {
            try {
                let savedData = {};
                if (json.table.rows.length > 0 && json.table.rows[0].c && json.table.rows[0].c[0]) {
                    savedData = JSON.parse(json.table.rows[0].c[0].v);
                }
                if (type === 1) savedData.torenLink1 = newLink;
                if (type === 2) savedData.torenLink2 = newLink;

                const resp = await fetch(cfg.scriptUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify({ sheetId: cfg.sheetId, action: 'saveSidebarData', sidebarData: savedData })
                });
                if (!resp.ok) console.error('Tören linki kaydedilemedi: HTTP', resp.status);
            } catch (e) { console.error('Tören linki güncellenirken hata:', e); }
        }, () => { });
    }

    async function uploadChunkedYouTube(scriptUrl, sheetId, file, title, onProgress) {
        const urlResp = await fetch(scriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
                sheetId: sheetId,
                action: 'getYouTubeUploadUrl',
                videoTitle: title,
                mimeType: file.type,
                size: file.size,
                origin: window.location.origin
            })
        });
        if (!urlResp.ok) throw new Error(`YouTube yetki isteği başarısız (HTTP ${urlResp.status})`);
        const responseJson = await urlResp.json();
        if (responseJson.status === 'error' || !responseJson.uploadUrl) {
            throw new Error(responseJson.message || 'YouTube yükleme adresi alınamadı.');
        }

        const uploadUrl = responseJson.uploadUrl;
        const CHUNK = 2 * 1024 * 1024;
        let uploaded = 0;

        while (uploaded < file.size) {
            const end = Math.min(uploaded + CHUNK, file.size);
            const put = await fetch(uploadUrl, {
                method: 'PUT',
                headers: { 'Content-Range': `bytes ${uploaded}-${end - 1}/${file.size}` },
                body: file.slice(uploaded, end)
            });

            if (put.status === 308) {
                uploaded = end;
                if (onProgress) onProgress(Math.round((uploaded / file.size) * 100));
            } else if (put.status === 200 || put.status === 201) {
                const putData = await put.json();
                if (!putData || !putData.id) throw new Error('YouTube video kimliği alınamadı.');
                if (onProgress) onProgress(100);
                return `https://www.youtube.com/watch?v=${putData.id}`;
            } else {
                throw new Error(`YouTube yükleme hatası (HTTP ${put.status})`);
            }
        }
        throw new Error('YouTube yüklemesi beklenmedik şekilde sonlandı.');
    }

    window.uploadTorenVideo = async function (type) {
        if (!requireAuth('tab-toren')) return;
        const cfg = ensureApiConfig();
        if (!cfg) return;

        const fileInput = document.getElementById('file-toren-' + type);
        if (!fileInput || fileInput.files.length === 0) {
            alert('Lütfen önce bilgisayarınızdan bir video dosyası seçin!');
            return;
        }
        const file = fileInput.files[0];
        if (!file.type.startsWith('video/')) {
            alert('Lütfen sadece video formatında bir dosya seçin!');
            return;
        }

        const progText = document.getElementById('progress-toren-' + type);
        const linkInput = document.getElementById('toren-link-' + type);
        progText.style.display = 'block';
        progText.style.color = '#60a5fa';
        progText.textContent = 'YouTube için yetki alınıyor...';

        try {
            const title = type === 1 ? 'Okul İstiklal Marşı Töreni' : 'Okul Saygı Duruşu ve İstiklal Marşı Töreni';
            const finalLink = await uploadChunkedYouTube(cfg.scriptUrl, cfg.sheetId, file, title, (pct) => {
                progText.textContent = `YouTube Kanalına Yükleniyor... %${pct}`;
            });
            linkInput.value = finalLink;
            localStorage.setItem('kiosk_toren_link_' + type, finalLink);
            updateTorenLinksInSheet(type, finalLink);

            progText.style.color = '#10b981';
            progText.textContent = '✅ Video Başarıyla YouTube Kanalınıza Yüklendi ve Kaydedildi!';
            setTimeout(() => { progText.style.display = 'none'; }, 5000);
        } catch (e) {
            progText.style.color = '#ef4444';
            progText.textContent = '❌ Hata: ' + e.message;
        }
    };

    window.sendTorenCommand = async function (typeOrCommand) {
        if (!requireAuth('tab-toren')) return;
        const cfg = ensureApiConfig();
        if (!cfg) return;

        let videoUrl = '';
        if (typeOrCommand === 'STOP') {
            videoUrl = 'STOP';
        } else {
            const inputId = typeOrCommand === 1 ? 'toren-link-1' : 'toren-link-2';
            videoUrl = document.getElementById(inputId).value.trim();
            if (!videoUrl || !videoUrl.includes('youtu')) {
                alert('Lütfen önce bir video yükleyin veya geçerli bir YouTube linki yapıştırın!');
                return;
            }
            localStorage.setItem('kiosk_toren_link_' + typeOrCommand, videoUrl);
            updateTorenLinksInSheet(typeOrCommand, videoUrl);
        }

        const statusDiv = document.getElementById('toren-status');
        statusDiv.style.display = 'block';
        statusDiv.style.background = 'rgba(59, 130, 246, 0.1)';
        statusDiv.style.color = '#60a5fa';
        statusDiv.textContent = typeOrCommand === 'STOP' ? '⏳ Durdurma komutu iletiliyor...' : '⏳ Komut iletiliyor...';

        try {
            const resp = await fetch(cfg.scriptUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ sheetId: cfg.sheetId, action: 'setCommand', command: videoUrl })
            });
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const res = await resp.json();
            if (res.status === 'success') {
                if (typeOrCommand === 'STOP') {
                    statusDiv.style.background = 'rgba(245, 158, 11, 0.1)';
                    statusDiv.style.color = '#f59e0b';
                    statusDiv.textContent = '🛑 Komut alındı! TV normal yayına dönüyor...';
                } else {
                    statusDiv.style.background = 'rgba(16,185,129,0.1)';
                    statusDiv.style.color = '#10b981';
                    statusDiv.textContent = "✅ Komut TV'ye iletildi. Yayın hemen başlıyor!";
                }
            } else {
                throw new Error(res.message || 'Komut gönderilemedi.');
            }
        } catch (e) {
            statusDiv.style.background = 'rgba(239, 68, 68, 0.1)';
            statusDiv.style.color = '#f87171';
            statusDiv.textContent = '❌ Hata: ' + e.message;
        } finally {
            setTimeout(() => { statusDiv.style.display = 'none'; }, 6000);
        }
    };

    // --- SEKME VE OTURUM YÖNETİMİ ---
    function switchTab(tabId) {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));

        const btn = document.querySelector(`[data-tab="${tabId}"]`);
        const content = document.getElementById(tabId);
        if (btn) btn.classList.add('active');
        if (content) content.classList.add('active');

        if (tabId === 'tab-icerik') fetchExistingContents();
        if (tabId === 'tab-nobet') fetchSidebarDataForSetup();
        if (tabId === 'tab-toren') fetchTorenLinksFromSheet();

        if (tabId === 'tab-ayarlar') {
            document.getElementById('s-okuladi').value = localStorage.getItem('kiosk_school_name') || '';
            document.getElementById('s-sifre').value = localStorage.getItem('kiosk_admin_password') || '';
            document.getElementById('s-scripturl').value = getScriptUrl();

            const savedCity = localStorage.getItem('kiosk_weather_city') || 'İstanbul';
            const citySelect = document.getElementById('s-sehir');
            citySelect.value = savedCity;
            if (!citySelect.value) citySelect.value = 'İstanbul';

            const savedLat = localStorage.getItem('kiosk_weather_lat');
            const savedLon = localStorage.getItem('kiosk_weather_lon');
            if (savedLat && savedLon) {
                document.getElementById('s-enlem').value = savedLat;
                document.getElementById('s-boylam').value = savedLon;
            } else {
                syncCityCoordsFromSelection();
            }
            document.getElementById('s-logourl').value = localStorage.getItem('kiosk_school_logo') || '';
        }
    }

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.dataset.tab;
            if (!requireAuth(targetTab)) return;
            switchTab(targetTab);
        });
    });

    document.getElementById('login-form').addEventListener('submit', function (e) {
        e.preventDefault();
        const passInput = document.getElementById('login-password');
        if (passInput.value === savedPassword) {
            isAuthenticated = true;
            passInput.value = '';
            loginOverlay.style.display = 'none';
            setPanelVisibility(true);
            switchTab(pendingTargetTab || 'tab-icerik');
        } else {
            document.getElementById('login-error').style.display = 'block';
        }
    });

    document.getElementById('btn-login-cancel').addEventListener('click', function () {
        document.getElementById('login-password').value = '';
        if (!isAuthenticated && savedPassword) {
            window.location.href = 'index.html';
        } else {
            loginOverlay.style.display = 'none';
            setPanelVisibility(true);
        }
    });

    if (btnLogout) {
        btnLogout.addEventListener('click', function () {
            isAuthenticated = false;
            showLoginModal('tab-icerik');
        });
    }

    const togglePassBtn = document.getElementById('btn-toggle-pass');
    if (togglePassBtn) {
        togglePassBtn.addEventListener('click', () => {
            const input = document.getElementById('s-sifre');
            const isPass = input.type === 'password';
            input.type = isPass ? 'text' : 'password';
            togglePassBtn.textContent = isPass ? '🙈' : '👁️';
        });
    }

    document.getElementById('s-sehir').addEventListener('change', syncCityCoordsFromSelection);

    // --- DOSYA KAPAK SEÇİMİ (XSS-Güvenli DOM Oluşturma) ---
    const fileInputElem = document.getElementById('c-file');
    if (fileInputElem) {
        fileInputElem.addEventListener('change', function () {
            const container = document.getElementById('cover-selection-container');
            const optionsDiv = document.getElementById('cover-options');
            optionsDiv.innerHTML = '';

            const files = Array.from(this.files);
            const imageFiles = files.filter(f => f.type.startsWith('image/'));

            if (files.length > 1 && imageFiles.length > 0) {
                container.style.display = 'block';
                imageFiles.forEach((file, index) => {
                    const div = document.createElement('div');
                    div.style.display = 'flex';
                    div.style.alignItems = 'center';
                    div.style.gap = '8px';

                    const radio = document.createElement('input');
                    radio.type = 'radio';
                    radio.name = 'cover_file';
                    radio.value = file.name;
                    radio.id = `cover_${index}`;
                    radio.checked = index === 0;
                    radio.style.width = 'auto';
                    radio.style.margin = '0';
                    radio.style.cursor = 'pointer';

                    const label = document.createElement('label');
                    label.htmlFor = `cover_${index}`;
                    label.textContent = file.name;
                    label.style.margin = '0';
                    label.style.fontSize = '13px';
                    label.style.color = 'white';
                    label.style.textTransform = 'none';
                    label.style.letterSpacing = 'normal';
                    label.style.cursor = 'pointer';

                    div.appendChild(radio);
                    div.appendChild(label);
                    optionsDiv.appendChild(div);
                });
            } else {
                container.style.display = 'none';
            }
        });
    }

    // --- DİNAMİK NÖBET VE DERS SATIRLARI (XSS-Güvenli DOM Oluşturma) ---
    window.addTimeBlock = function (type, start = '', end = '') {
        const container = document.getElementById(`list-${type}`);
        if (!container) return;
        const idx = container.children.length + 1;
        const div = document.createElement('div');
        div.className = 'dynamic-row';

        const lbl = document.createElement('div');
        lbl.className = 'lbl';
        lbl.textContent = `${idx}. Blok`;

        const inpStart = document.createElement('input');
        inpStart.type = 'time';
        inpStart.className = 'inp-start';
        inpStart.value = start || '';
        inpStart.required = true;
        inpStart.disabled = (type === 'oglenci' && currentEducationMode === 'tamgun');

        const sep = document.createElement('span');
        sep.style.color = '#94a3b8';
        sep.textContent = '-';

        const inpEnd = document.createElement('input');
        inpEnd.type = 'time';
        inpEnd.className = 'inp-end';
        inpEnd.value = end || '';
        inpEnd.required = true;
        inpEnd.disabled = (type === 'oglenci' && currentEducationMode === 'tamgun');

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-del';
        delBtn.textContent = 'X';
        delBtn.addEventListener('click', () => {
            div.remove();
            window.updateLabels(`list-${type}`);
        });

        div.append(lbl, inpStart, sep, inpEnd, delBtn);
        container.appendChild(div);
    };

    window.updateLabels = function (containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.querySelectorAll('.dynamic-row').forEach((r, i) => {
            const lbl = r.querySelector('.lbl');
            if (lbl) lbl.textContent = `${i + 1}. Blok`;
        });
    };

    window.addTeacherRow = function (type, loc = '', name = '') {
        const container = document.getElementById(`list-teachers-${type}`);
        if (!container) return;
        const div = document.createElement('div');
        div.className = 'dynamic-row';

        const inpLoc = document.createElement('input');
        inpLoc.type = 'text';
        inpLoc.className = 'inp-loc';
        inpLoc.value = loc || '';
        inpLoc.placeholder = 'Nöbet Yeri (Örn: Zemin)';
        inpLoc.style.flex = '1';
        inpLoc.required = true;
        inpLoc.disabled = (type === 'oglenci' && currentEducationMode === 'tamgun');

        const inpName = document.createElement('input');
        inpName.type = 'text';
        inpName.className = 'inp-name';
        inpName.value = name || '';
        inpName.placeholder = 'Öğretmen';
        inpName.style.flex = '1';
        inpName.required = true;
        inpName.disabled = (type === 'oglenci' && currentEducationMode === 'tamgun');

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-del';
        delBtn.textContent = 'X';
        delBtn.addEventListener('click', () => div.remove());

        div.append(inpLoc, inpName, delBtn);
        container.appendChild(div);
    };

    window.addStudentRow = function (loc = '', name = '') {
        const container = document.getElementById('list-students');
        if (!container) return;
        const div = document.createElement('div');
        div.className = 'dynamic-row';

        const inpLoc = document.createElement('input');
        inpLoc.type = 'text';
        inpLoc.className = 'inp-loc';
        inpLoc.value = loc || '';
        inpLoc.placeholder = 'Sınıf';
        inpLoc.style.flex = '1';
        inpLoc.required = true;

        const inpName = document.createElement('input');
        inpName.type = 'text';
        inpName.className = 'inp-name';
        inpName.value = name || '';
        inpName.placeholder = 'Öğrenci Adı Soyadı';
        inpName.style.flex = '2';
        inpName.required = true;

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-del';
        delBtn.textContent = 'X';
        delBtn.addEventListener('click', () => div.remove());

        div.append(inpLoc, inpName, delBtn);
        container.appendChild(div);
    };

    window.saveCurrentDayTeachers = function () {
        const daySelector = document.getElementById('day-selector');
        const currentDay = daySelector ? daySelector.value : '';
        if (!currentDay) return;

        nobetData.ogretmenler[currentDay] = { sabahci: [], oglenci: [] };
        document.querySelectorAll('#list-teachers-sabahci .dynamic-row').forEach(row => {
            const loc = row.querySelector('.inp-loc').value.trim();
            const name = row.querySelector('.inp-name').value.trim();
            if (loc || name) nobetData.ogretmenler[currentDay].sabahci.push({ loc, name });
        });
        document.querySelectorAll('#list-teachers-oglenci .dynamic-row').forEach(row => {
            const loc = row.querySelector('.inp-loc').value.trim();
            const name = row.querySelector('.inp-name').value.trim();
            if (loc || name) nobetData.ogretmenler[currentDay].oglenci.push({ loc, name });
        });
    };

    window.renderTeachersForSelectedDay = function () {
        const daySelector = document.getElementById('day-selector');
        const prevDay = daySelector.dataset.prev;

        if (prevDay) {
            nobetData.ogretmenler[prevDay] = { sabahci: [], oglenci: [] };
            document.querySelectorAll('#list-teachers-sabahci .dynamic-row').forEach(row => {
                const loc = row.querySelector('.inp-loc').value.trim();
                const name = row.querySelector('.inp-name').value.trim();
                if (loc || name) nobetData.ogretmenler[prevDay].sabahci.push({ loc, name });
            });
            document.querySelectorAll('#list-teachers-oglenci .dynamic-row').forEach(row => {
                const loc = row.querySelector('.inp-loc').value.trim();
                const name = row.querySelector('.inp-name').value.trim();
                if (loc || name) nobetData.ogretmenler[prevDay].oglenci.push({ loc, name });
            });
        }

        const newDay = daySelector.value;
        daySelector.dataset.prev = newDay;

        document.getElementById('list-teachers-sabahci').innerHTML = '';
        document.getElementById('list-teachers-oglenci').innerHTML = '';

        const sItems = (nobetData.ogretmenler[newDay] || {}).sabahci || [];
        const oItems = (nobetData.ogretmenler[newDay] || {}).oglenci || [];

        if (sItems.length === 0) window.addTeacherRow('sabahci');
        else sItems.forEach(i => window.addTeacherRow('sabahci', i.loc, i.name));
        if (oItems.length === 0) window.addTeacherRow('oglenci');
        else oItems.forEach(i => window.addTeacherRow('oglenci', i.loc, i.name));
    };

    function fetchSidebarDataForSetup() {
        const sheetId = getCleanSheetId(localStorage.getItem('kiosk_sheet_id'));
        if (!sheetId) return;
        const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:json;responseHandler:loadSidebarCb&sheet=YAN_PANEL&headers=0&t=${Date.now()}`;

        loadJsonp(url, 'loadSidebarCb', (json) => {
            try {
                if (json.table.rows.length > 0 && json.table.rows[0].c && json.table.rows[0].c[0]) {
                    const savedData = JSON.parse(json.table.rows[0].c[0].v);

                    const todayStr = getTodayDateKey();
                    if (savedData.studentSaveDate && savedData.studentSaveDate !== todayStr) {
                        savedData.ogrenciler = [];
                        savedData.studentSaveDate = todayStr;
                        const scriptUrl = getScriptUrl();
                        if (scriptUrl && sheetId) {
                            fetch(scriptUrl, {
                                method: 'POST',
                                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                                body: JSON.stringify({ sheetId: sheetId, action: 'saveSidebarData', sidebarData: savedData })
                            }).catch(e => console.log('Otomatik temizleme işlemi başarısız', e));
                        }
                    }

                    if (savedData.torenLink1) {
                        const input1 = document.getElementById('toren-link-1');
                        if (input1) input1.value = savedData.torenLink1;
                        localStorage.setItem('kiosk_toren_link_1', savedData.torenLink1);
                    }
                    if (savedData.torenLink2) {
                        const input2 = document.getElementById('toren-link-2');
                        if (input2) input2.value = savedData.torenLink2;
                        localStorage.setItem('kiosk_toren_link_2', savedData.torenLink2);
                    }

                    document.getElementById('list-sabahci').innerHTML = '';
                    if (Array.isArray(savedData.sabahci)) savedData.sabahci.forEach(b => window.addTimeBlock('sabahci', b.start, b.end));

                    document.getElementById('list-oglenci').innerHTML = '';
                    if (Array.isArray(savedData.oglenci)) savedData.oglenci.forEach(b => window.addTimeBlock('oglenci', b.start, b.end));

                    document.getElementById('list-students').innerHTML = '';
                    if (Array.isArray(savedData.ogrenciler)) savedData.ogrenciler.forEach(s => window.addStudentRow(s.loc, s.name));

                    const VALID_DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
                    VALID_DAYS.forEach(day => {
                        nobetData.ogretmenler[day] = { sabahci: [], oglenci: [] };
                    });
                    if (savedData.ogretmenler && typeof savedData.ogretmenler === 'object') {
                        VALID_DAYS.forEach(day => {
                            const entry = savedData.ogretmenler[day];
                            if (Array.isArray(entry)) {
                                nobetData.ogretmenler[day] = { sabahci: entry, oglenci: [] };
                            } else if (entry && typeof entry === 'object') {
                                nobetData.ogretmenler[day] = {
                                    sabahci: Array.isArray(entry.sabahci) ? entry.sabahci : [],
                                    oglenci: Array.isArray(entry.oglenci) ? entry.oglenci : []
                                };
                            }
                        });
                    }

                    const daySelector = document.getElementById('day-selector');
                    daySelector.value = 'Pazartesi';
                    delete daySelector.dataset.prev;
                    window.renderTeachersForSelectedDay();

                    let mode = 'ikili';
                    if (savedData.egitimTuru === 'tamgun') {
                        mode = 'tamgun';
                    } else if (savedData.egitimTuru === 'ikili') {
                        mode = 'ikili';
                    } else if (Array.isArray(savedData.sabahci) && savedData.sabahci.length > 0 && (!Array.isArray(savedData.oglenci) || savedData.oglenci.length === 0)) {
                        const endsLate = savedData.sabahci.some(b => {
                            if (!b || typeof b.end !== 'string' || !b.end.includes(':')) return false;
                            const [h, m] = b.end.split(':').map(Number);
                            return Number.isFinite(h) && Number.isFinite(m) && (h * 60 + m) > 780;
                        });
                        if (endsLate) mode = 'tamgun';
                    }
                    applyEducationMode(mode);
                }
            } catch (e) { console.error(e); }
        }, () => { });
    }

    const nobetForm = document.getElementById('nobet-form');
    if (nobetForm) {
        nobetForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            if (!requireAuth('tab-nobet')) return;
            const cfg = ensureApiConfig();
            if (!cfg) return;

            window.saveCurrentDayTeachers();
            const isTamGun = currentEducationMode === 'tamgun';
            const teachersToSave = {};
            for (const day in nobetData.ogretmenler) {
                const dayObj = nobetData.ogretmenler[day] || { sabahci: [], oglenci: [] };
                teachersToSave[day] = {
                    sabahci: Array.isArray(dayObj.sabahci) ? dayObj.sabahci : [],
                    oglenci: isTamGun ? [] : (Array.isArray(dayObj.oglenci) ? dayObj.oglenci : [])
                };
            }

            const finalData = {
                egitimTuru: currentEducationMode,
                sabahci: [],
                oglenci: [],
                ogretmenler: teachersToSave,
                ogrenciler: [],
                studentSaveDate: getTodayDateKey(),
                torenLink1: localStorage.getItem('kiosk_toren_link_1') || '',
                torenLink2: localStorage.getItem('kiosk_toren_link_2') || ''
            };

            document.querySelectorAll('#list-sabahci .dynamic-row').forEach(r => {
                finalData.sabahci.push({ start: r.querySelector('.inp-start').value, end: r.querySelector('.inp-end').value });
            });
            if (!isTamGun) {
                document.querySelectorAll('#list-oglenci .dynamic-row').forEach(r => {
                    finalData.oglenci.push({ start: r.querySelector('.inp-start').value, end: r.querySelector('.inp-end').value });
                });
            }
            document.querySelectorAll('#list-students .dynamic-row').forEach(r => {
                finalData.ogrenciler.push({ loc: r.querySelector('.inp-loc').value, name: r.querySelector('.inp-name').value });
            });

            const overlay = document.getElementById('nobet-loading');
            overlay.style.display = 'flex';
            try {
                const resp = await fetch(cfg.scriptUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify({ sheetId: cfg.sheetId, action: 'saveSidebarData', sidebarData: finalData })
                });
                if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
                const res = await resp.json();
                if (res.status === 'success') {
                    const msg = document.getElementById('nobet-success-msg');
                    msg.style.display = 'block';
                    setTimeout(() => { msg.style.display = 'none'; }, 3000);
                } else {
                    alert('Hata: ' + (res.message || 'Kaydedilemedi.'));
                }
            } catch (error) {
                alert('Bağlantı hatası: ' + error.message);
            } finally {
                overlay.style.display = 'none';
            }
        });
    }

    // --- İÇERİK YÖNETİMİ ---
    function fetchExistingContents() {
        const sheetId = getCleanSheetId(localStorage.getItem('kiosk_sheet_id'));
        if (!sheetId) return;
        const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:json;responseHandler:loadContentsCallback&sheet=DUYURULAR&headers=1&t=${Date.now()}`;
        loadJsonp(url, 'loadContentsCallback', (json) => {
            try { renderContentList(json.table.rows); } catch (e) { }
        }, () => { });
    }

    function renderContentList(rows) {
        const container = document.getElementById('content-list-container');
        if (!container) return;
        container.innerHTML = `<div style="border-bottom:1px solid var(--glass-border); padding-bottom:12px; margin-bottom:16px;"><h3>Yayın Akışı Yönetimi</h3></div>`;
        if (!rows || rows.length === 0) {
            container.innerHTML += '<p>Tabloda içerik bulunmuyor.</p>';
            return;
        }
        let activeCount = 0;
        rows.forEach((row, index) => {
            const rowIndex = index + 2;
            const baslik = row.c[0] ? (row.c[0].v || '') : '';
            const kategori = row.c[2] ? (row.c[2].v || 'duyuru') : 'duyuru';
            const aktifVal = (row.c[4] ? (row.c[4].v || 'EVET') : 'EVET').toString().trim().toUpperCase();
            const isAktif = !(aktifVal === 'HAYIR' || aktifVal === 'HAYİR' || aktifVal === 'H' || aktifVal === 'NO' || aktifVal === 'FALSE' || aktifVal === '0');
            const bantVal = (row.c[5] ? (row.c[5].v || 'HAYIR') : 'HAYIR').toString().trim().toLowerCase();
            const isBant = (bantVal === 'evet' || bantVal === 'e' || bantVal === 'yes' || bantVal === 'true' || bantVal === '1' || bantVal === 'var');
            const kaynakVal = (row.c[9] ? (row.c[9].v || '') : '').toString().trim().toLowerCase();
            const isBot = kaynakVal === 'bot';

            let statusHtml = '';
            if (isAktif) {
                activeCount++;
                statusHtml = activeCount <= MAX_VISIBLE_ITEMS
                    ? '<span class="badge" style="color: #10b981;">📺 YAYINDA</span>'
                    : '<span class="badge" style="color: #fbbf24;">📁 YEDEK</span>';
                if (isBant || isBot) {
                    statusHtml += ' <span class="badge" style="color: #38bdf8;">📢 BANT</span>';
                }
            } else if (isBant) {
                statusHtml = '<span class="badge" style="color: #38bdf8;">📢 SADECE ALT BANT</span>';
            } else {
                statusHtml = '<span class="badge" style="color: #f87171;">❌ KAPALI</span>';
            }
            if (isBot) {
                statusHtml += ' <span class="badge" style="color: #c084fc;">🤖 OTOMATİK</span>';
            }

            const itemDiv = document.createElement('div');
            itemDiv.className = 'content-item';
            itemDiv.style.opacity = isAktif ? '1' : (isBant ? '0.85' : '0.4');
            itemDiv.innerHTML = `
                <div class="content-item-info">
                    <h4>${statusHtml} ${escapeHtml(baslik)} <span class="badge category-badge">${escapeHtml(kategori)}</span></h4>
                </div>
                <div class="content-item-actions">
                    <button type="button" class="btn-icon move move-up" data-index="${rowIndex}" ${index === 0 ? 'disabled' : ''}>▲</button>
                    <button type="button" class="btn-icon move move-down" data-index="${rowIndex}" ${index === rows.length - 1 ? 'disabled' : ''}>▼</button>
                    <button type="button" class="btn-icon edit" data-index="${rowIndex}">Düzenle</button>
                    <button type="button" class="btn-icon delete" data-index="${rowIndex}">Sil</button>
                </div>`;

            itemDiv.querySelector('.edit').addEventListener('click', () => startEditing(rowIndex, row));
            const gorselUrl = row.c[6] ? (row.c[6].v || '') : '';
            const videoUrl = row.c[7] ? (row.c[7].v || '') : '';
            itemDiv.querySelector('.delete').addEventListener('click', () => deleteItem(rowIndex, gorselUrl, videoUrl));
            itemDiv.querySelector('.move-up').addEventListener('click', (e) => { if (!e.currentTarget.disabled) moveItem(rowIndex, 'up'); });
            itemDiv.querySelector('.move-down').addEventListener('click', (e) => { if (!e.currentTarget.disabled) moveItem(rowIndex, 'down'); });
            container.appendChild(itemDiv);
        });
    }

    async function moveItem(rowIndex, direction) {
        if (!requireAuth('tab-icerik')) return;
        const cfg = ensureApiConfig();
        if (!cfg) return;

        const overlay = document.getElementById('loading-overlay');
        overlay.style.display = 'flex';
        try {
            const resp = await fetch(cfg.scriptUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ sheetId: cfg.sheetId, action: 'moveContent', rowIndex: rowIndex, direction: direction })
            });
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const res = await resp.json();
            if (res.status !== 'success') throw new Error(res.message || 'Sıralama güncellenemedi.');
            fetchExistingContents();
        } catch (e) {
            alert('Hata: ' + e.message);
        } finally {
            overlay.style.display = 'none';
        }
    }

    function startEditing(rowIndex, row) {
        if (!requireAuth('tab-icerik')) return;
        currentEditRowIndex = rowIndex;
        document.getElementById('form-title').textContent = 'İÇERİĞİ DÜZENLE';
        document.getElementById('btn-submit-content').innerHTML = '💾 Kaydet';
        document.getElementById('btn-cancel-edit').style.display = 'block';
        document.getElementById('cover-selection-container').style.display = 'none';

        document.getElementById('c-baslik').value = row.c[0] ? (row.c[0].v || '') : '';
        editorSetContentFn(row.c[1] ? (row.c[1].v || '') : '');
        document.getElementById('c-kategori').value = (row.c[2] ? (row.c[2].v || 'duyuru') : 'duyuru').toString().toLowerCase();
        document.getElementById('c-tarih').value = formatCellDateForInput(row.c[3]);
        document.getElementById('c-aktif').value = (row.c[4] ? (row.c[4].v || 'EVET') : 'EVET').toString().toUpperCase();
        document.getElementById('c-bant').value = (row.c[5] ? (row.c[5].v || 'HAYIR') : 'HAYIR').toString().toUpperCase();
        document.getElementById('c-gorsel-url').value = row.c[6] ? (row.c[6].v || '') : '';
        document.getElementById('c-video-url').value = row.c[7] ? (row.c[7].v || '') : '';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    document.getElementById('btn-cancel-edit').addEventListener('click', () => {
        currentEditRowIndex = null;
        document.getElementById('form-title').textContent = 'YENİ İÇERİK EKLE';
        document.getElementById('btn-submit-content').innerHTML = '🚀 İçeriği Tabloya Ekle';
        document.getElementById('loading-text').textContent = 'Yükleniyor... Lütfen bekleyin.';
        document.getElementById('btn-cancel-edit').style.display = 'none';
        document.getElementById('content-form').reset();
        editorSetContentFn('');
        document.getElementById('upload-progress-container').style.display = 'none';
        document.getElementById('cover-selection-container').style.display = 'none';
    });

    async function deleteItem(rowIndex, gorselUrl, videoUrl) {
        if (!requireAuth('tab-icerik')) return;
        const cfg = ensureApiConfig();
        if (!cfg) return;

        if (!confirm('Bu içeriği tamamen silmek istediğinize emin misiniz?')) return;
        let deleteMedia = false;
        if (gorselUrl || videoUrl) {
            deleteMedia = confirm('Bu duyuruya ait bir medya dosyası var.\n\nSistemden (Drive / YouTube) tamamen SİLİNSİN Mİ?');
        }
        const overlay = document.getElementById('loading-overlay');
        overlay.style.display = 'flex';
        try {
            const resp = await fetch(cfg.scriptUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ sheetId: cfg.sheetId, action: 'deleteContent', rowIndex: rowIndex, deleteMedia: deleteMedia })
            });
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const res = await resp.json();
            if (res.status !== 'success') throw new Error(res.message || 'Silme işlemi başarısız.');
            fetchExistingContents();
            if (currentEditRowIndex === rowIndex) document.getElementById('btn-cancel-edit').click();
        } catch (e) {
            alert('Silme başarısız: ' + e.message);
        } finally {
            overlay.style.display = 'none';
        }
    }

    // --- SİHİRLİ KURULUM ---
    function runMagicSetup(sheetInput, isSilentLoad) {
        const cleanSheetId = getCleanSheetId(sheetInput);
        if (!cleanSheetId) {
            if (!isSilentLoad) alert('Geçerli bir Google Sheet URL veya ID giriniz.');
            return;
        }
        const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(cleanSheetId)}/gviz/tq?tqx=out:json;responseHandler:magicSetupCallback&sheet=AYARLAR&headers=0&t=${Date.now()}`;
        const loadingEl = document.getElementById('setup-loading');
        if (!isSilentLoad && loadingEl) loadingEl.style.display = 'flex';

        loadJsonp(url, 'magicSetupCallback', (json) => {
            try {
                const settings = {};
                if (json && json.table && Array.isArray(json.table.rows)) {
                    json.table.rows.forEach(row => {
                        if (row.c && row.c.length >= 2) {
                            const k = (row.c[0]?.v || '').toString().replace(/\s+/g, '').toLowerCase();
                            if (k) settings[k] = (row.c[1]?.v || '').toString().trim();
                        }
                    });
                }
                localStorage.setItem('kiosk_sheet_id', cleanSheetId);
                for (const key in settings) {
                    if (key.includes('scripturl') || key.includes('appscripturl')) {
                        localStorage.setItem('kiosk_script_url', settings[key]);
                        localStorage.removeItem('kiosk_scripturl');
                    } else if (key.includes('okuladi') || key.includes('okuladı')) {
                        localStorage.setItem('kiosk_school_name', settings[key]);
                    } else if (key.includes('sifre') || key.includes('şifre')) {
                        localStorage.setItem('kiosk_admin_password', settings[key]);
                        savedPassword = settings[key];
                    } else if (key.includes('logourl')) {
                        localStorage.setItem('kiosk_school_logo', settings[key]);
                    } else if (key.includes('sehir') || key.includes('şehir')) {
                        localStorage.setItem('kiosk_weather_city', settings[key]);
                    } else if (key.includes('enlem')) {
                        localStorage.setItem('kiosk_weather_lat', settings[key]);
                    } else if (key.includes('boylam')) {
                        localStorage.setItem('kiosk_weather_lon', settings[key]);
                    }
                }

                if (!isSilentLoad) {
                    if (loadingEl) loadingEl.style.display = 'none';
                    isAuthenticated = true;
                    document.getElementById('success-msg').style.display = 'block';
                    setPanelVisibility(true);
                    setTimeout(() => {
                        document.getElementById('success-msg').style.display = 'none';
                        switchTab('tab-icerik');
                    }, 1200);
                } else if (savedPassword && !isAuthenticated) {
                    showLoginModal('tab-icerik');
                } else {
                    setPanelVisibility(true);
                    switchTab('tab-icerik');
                }
            } catch (e) {
                if (!isSilentLoad) {
                    alert('Ayarlar okunamadı! Sheet paylaşım ayarlarını kontrol edin.');
                    if (loadingEl) loadingEl.style.display = 'none';
                }
            }
        }, (err) => {
            if (!isSilentLoad) {
                alert('Bağlantı hatası: ' + err.message);
                if (loadingEl) loadingEl.style.display = 'none';
            } else if (savedPassword && !isAuthenticated) {
                showLoginModal('tab-icerik');
            }
        });
    }

    // --- FORM DİNLEYİCİLERİ ---
    document.getElementById('setup-form').addEventListener('submit', function (e) {
        e.preventDefault();
        if (savedPassword && !isAuthenticated) { showLoginModal('tab-kurulum'); return; }
        runMagicSetup(document.getElementById('sheet-id').value.trim(), false);
    });
    document.getElementById('btn-demo').addEventListener('click', function () { window.location.href = 'index.html'; });
    document.getElementById('btn-reset').addEventListener('click', function () {
        if (!requireAuth('tab-kurulum')) return;
        if (confirm('Sıfırlansın mı?')) { localStorage.clear(); window.location.reload(); }
    });

    const contentForm = document.getElementById('content-form');
    if (contentForm) {
        contentForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            if (!requireAuth('tab-icerik')) return;
            const cfg = ensureApiConfig();
            if (!cfg) return;

            const btnSubmit = document.getElementById('btn-submit-content');
            const overlay = document.getElementById('loading-overlay');
            const errorMsg = document.getElementById('content-error-msg');
            const progContainer = document.getElementById('upload-progress-container');
            const progBar = document.getElementById('upload-progress-bar');
            const progText = document.getElementById('upload-progress-text');

            overlay.style.display = 'flex';
            errorMsg.style.display = 'none';
            btnSubmit.disabled = true;

            try {
                const manualGorsel = document.getElementById('c-gorsel-url').value.trim();
                const manualVideo = document.getElementById('c-video-url').value.trim();
                const fileInput = document.getElementById('c-file');

                const uploadedGLinks = [];
                const uploadedVLinks = [];

                let coverFileName = null;
                let coverUrl = '';
                const coverSelectionContainer = document.getElementById('cover-selection-container');
                if (coverSelectionContainer.style.display === 'block') {
                    const selectedRadio = document.querySelector('input[name="cover_file"]:checked');
                    if (selectedRadio) coverFileName = selectedRadio.value;
                }

                if (fileInput.files.length > 0) {
                    progContainer.style.display = 'block';
                    for (let i = 0; i < fileInput.files.length; i++) {
                        const file = fileInput.files[i];
                        progText.textContent = `Yükleniyor (${i + 1}/${fileInput.files.length}): ${file.name}`;
                        progBar.style.width = '0%';

                        if (file.type.startsWith('image/')) {
                            const base64 = await new Promise((resolve, reject) => {
                                const rd = new FileReader();
                                rd.onload = ev => resolve(ev.target.result);
                                rd.onerror = () => reject(new Error('Dosya okunamadı.'));
                                rd.readAsDataURL(file);
                            });
                            const resp = await fetch(cfg.scriptUrl, {
                                method: 'POST',
                                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                                body: JSON.stringify({ sheetId: cfg.sheetId, action: 'uploadFile', file: { name: file.name, mimeType: file.type, content: base64 } })
                            });
                            if (!resp.ok) throw new Error(`Resim yükleme hatası (HTTP ${resp.status})`);
                            const res = await resp.json();
                            if (res.status === 'success' && res.url) {
                                if (coverFileName === file.name) coverUrl = res.url;
                                else uploadedGLinks.push(res.url);
                            } else {
                                throw new Error(res.message || 'Resim linki alınamadı');
                            }
                            progBar.style.width = '100%';
                        } else if (file.type.startsWith('video/')) {
                            const ytUrl = await uploadChunkedYouTube(
                                cfg.scriptUrl,
                                cfg.sheetId,
                                file,
                                document.getElementById('c-baslik').value,
                                (pct) => { progBar.style.width = `${pct}%`; }
                            );
                            uploadedVLinks.push(ytUrl);
                        }
                    }
                }

                if (coverUrl) uploadedGLinks.unshift(coverUrl);

                const finalGorsel = [manualGorsel, ...uploadedGLinks].filter(Boolean).join(',');
                const finalVideo = [manualVideo, ...uploadedVLinks].filter(Boolean).join(',');

                document.getElementById('loading-text').textContent = 'Google Sheet güncelleniyor...';
                editorSyncFn();
                const finalPayload = {
                    sheetId: cfg.sheetId,
                    action: currentEditRowIndex ? 'editContent' : 'addContent',
                    rowIndex: currentEditRowIndex,
                    item: {
                        baslik: document.getElementById('c-baslik').value.trim(),
                        icerik: document.getElementById('c-icerik').value.trim(),
                        kategori: document.getElementById('c-kategori').value,
                        tarih: document.getElementById('c-tarih').value,
                        aktif: document.getElementById('c-aktif').value,
                        bant: document.getElementById('c-bant').value,
                        gorsel: finalGorsel,
                        video: finalVideo
                    }
                };

                const finalResp = await fetch(cfg.scriptUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify(finalPayload)
                });
                if (!finalResp.ok) throw new Error(`HTTP ${finalResp.status}`);
                const finalData = await finalResp.json();

                if (finalData.status === 'success') {
                    document.getElementById('btn-cancel-edit').click();
                    fetchExistingContents();
                    const successMsg = document.getElementById('content-success-msg');
                    successMsg.style.display = 'block';
                    setTimeout(() => { successMsg.style.display = 'none'; }, 4000);
                } else {
                    throw new Error(finalData.message || 'Kayıt başarısız.');
                }
            } catch (error) {
                errorMsg.textContent = '❌ Hata: ' + error.message;
                errorMsg.style.display = 'block';
            } finally {
                overlay.style.display = 'none';
                btnSubmit.disabled = false;
                document.getElementById('loading-text').textContent = 'Yükleniyor... Lütfen bekleyin.';
            }
        });
    }

    const settingsForm = document.getElementById('settings-form');
    if (settingsForm) {
        settingsForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            if (!requireAuth('tab-ayarlar')) return;
            const cfg = ensureApiConfig();
            if (!cfg) return;

            const overlay = document.getElementById('settings-loading-overlay');
            const errEl = document.getElementById('settings-error-msg');
            overlay.style.display = 'flex';
            errEl.style.display = 'none';

            const payload = {
                sheetId: cfg.sheetId,
                action: 'updateSettings',
                settings: {
                    OkulAdi: document.getElementById('s-okuladi').value,
                    Sifre: document.getElementById('s-sifre').value,
                    ScriptURL: document.getElementById('s-scripturl').value,
                    Sehir: document.getElementById('s-sehir').value,
                    Enlem: document.getElementById('s-enlem').value,
                    Boylam: document.getElementById('s-boylam').value,
                    LogoURL: document.getElementById('s-logourl').value
                }
            };

            try {
                const resp = await fetch(cfg.scriptUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify(payload)
                });
                if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
                const res = await resp.json();
                if (res.status === 'success') {
                    localStorage.setItem('kiosk_school_name', payload.settings.OkulAdi);
                    localStorage.setItem('kiosk_admin_password', payload.settings.Sifre);
                    localStorage.setItem('kiosk_script_url', payload.settings.ScriptURL);
                    localStorage.removeItem('kiosk_scripturl');
                    localStorage.setItem('kiosk_weather_city', payload.settings.Sehir);
                    localStorage.setItem('kiosk_weather_lat', payload.settings.Enlem);
                    localStorage.setItem('kiosk_weather_lon', payload.settings.Boylam);
                    localStorage.setItem('kiosk_school_logo', payload.settings.LogoURL);
                    savedPassword = payload.settings.Sifre;
                    if (btnLogout) btnLogout.style.display = savedPassword ? 'inline-block' : 'none';

                    const msg = document.getElementById('settings-success-msg');
                    msg.style.display = 'block';
                    setTimeout(() => { msg.style.display = 'none'; }, 3000);
                } else {
                    throw new Error(res.message || 'Ayarlar kaydedilemedi.');
                }
            } catch (err) {
                errEl.textContent = '❌ Hata: ' + err.message;
                errEl.style.display = 'block';
            } finally {
                overlay.style.display = 'none';
            }
        });
    }

    // --- BAŞLATMA ---
    document.addEventListener('DOMContentLoaded', () => {
        populateCities();
        initRichTextEditor();

        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                applyEducationMode(btn.dataset.mode);
            });
        });
        applyEducationMode('ikili');

        const savedLink1 = localStorage.getItem('kiosk_toren_link_1');
        const savedLink2 = localStorage.getItem('kiosk_toren_link_2');
        if (savedLink1 && document.getElementById('toren-link-1')) document.getElementById('toren-link-1').value = savedLink1;
        if (savedLink2 && document.getElementById('toren-link-2')) document.getElementById('toren-link-2').value = savedLink2;

        const localSheetId = localStorage.getItem('kiosk_sheet_id');
        if (localSheetId) {
            document.getElementById('sheet-id').value = localSheetId;
            if (savedPassword) {
                showLoginModal('tab-icerik');
            }
            fetchTorenLinksFromSheet();
            runMagicSetup(localSheetId, true);
        } else {
            switchTab('tab-kurulum');
        }
    });
})();
