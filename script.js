const STORAGE_KEYS = {
    FAVORITES: 'worldExplorer_favorites',
    THEME: 'worldExplorer_theme',
    USER: 'worldExplorer_user',
    GROQ_KEY: 'worldExplorer_groqKey'
};

const COUNTRY_ENDPOINTS = [
    'https://cdn.jsdelivr.net/gh/mledoze/countries@master/countries.json',
    'https://raw.githubusercontent.com/mledoze/countries/master/countries.json'
];

const WEATHER_CODES = new Map([
    [0, { emoji: '☀️', text: 'Açıq səma' }],
    [1, { emoji: '🌤️', text: 'Əsasən açıq' }],
    [2, { emoji: '⛅', text: 'Qismən buludlu' }],
    [3, { emoji: '☁️', text: 'Buludlu' }],
    [45, { emoji: '🌫️', text: 'Dumanlı' }],
    [48, { emoji: '🌫️', text: 'Qırovlu duman' }],
    [51, { emoji: '🌦️', text: 'Yüngül çiskin' }],
    [53, { emoji: '🌦️', text: 'Çiskin' }],
    [55, { emoji: '🌧️', text: 'Sıx çiskin' }],
    [61, { emoji: '🌧️', text: 'Yüngül yağış' }],
    [63, { emoji: '🌧️', text: 'Yağışlı' }],
    [65, { emoji: '🌧️', text: 'Güclü yağış' }],
    [71, { emoji: '🌨️', text: 'Yüngül qar' }],
    [73, { emoji: '❄️', text: 'Qarlı' }],
    [75, { emoji: '❄️', text: 'Güclü qar' }],
    [80, { emoji: '🌦️', text: 'Leysan' }],
    [95, { emoji: '⚡', text: 'Şimşəkli fırtına' }]
]);

const COUNTRY_ALIASES = new Map([
    ['us', 'US'],
    ['usa', 'US'],
    ['united states', 'US'],
    ['united states of america', 'US'],
    ['uk', 'GB'],
    ['united kingdom', 'GB'],
    ['great britain', 'GB'],
    ['turkey', 'TR'],
    ['türkiye', 'TR'],
    ['turkiye', 'TR'],
    ['russia', 'RU'],
    ['russian federation', 'RU'],
    ['south korea', 'KR'],
    ['north korea', 'KP'],
    ['czech republic', 'CZ'],
    ['czechia', 'CZ'],
    ['ivory coast', 'CI'],
    ['democratic republic of the congo', 'CD'],
    ['republic of the congo', 'CG'],
    ['uae', 'AE'],
    ['azerbaycan', 'AZ'],
    ['azərbaycan', 'AZ'],
    ['almaniya', 'DE'],
    ['fransa', 'FR'],
    ['italiya', 'IT'],
    ['ispaniya', 'ES'],
    ['yaponiya', 'JP'],
    ['çin', 'CN'],
    ['cin', 'CN'],
    ['rusiya', 'RU'],
    ['gürcüstan', 'GE'],
    ['gurcustan', 'GE'],
    ['türkiyə', 'TR']
]);

const state = {
    countries: [],
    byCode: new Map(),
    byName: new Map(),
    favorites: loadJSON(STORAGE_KEYS.FAVORITES, []),
    selectedCountry: null,
    weatherController: null,
    populationController: null,
    aiController: null
};

const dom = {
    mapWrapper: document.querySelector('.map-wrapper'),
    mapStatus: document.querySelector('.map-status'),
    mapTooltip: document.querySelector('.map-tooltip'),
    backdrop: document.querySelector('.sidebar-backdrop'),
    countrySidebar: document.querySelector('.country-sidebar'),
    closeSidebarBtn: document.querySelector('.close-sidebar-btn'),
    countryName: document.querySelector('.country-name'),
    countryOfficial: document.querySelector('.country-official'),
    countryFlag: document.querySelector('.country-flag'),
    capital: document.querySelector('.capital'),
    population: document.querySelector('.population'),
    currency: document.querySelector('.currency'),
    region: document.querySelector('.region'),
    area: document.querySelector('.area'),
    weatherBox: document.querySelector('.weather-box'),
    favToggleBtn: document.querySelector('.fav-toggle-btn'),
    searchForm: document.querySelector('.search-form'),
    countryInput: document.querySelector('.input-country'),
    suggestions: document.querySelector('.search-suggestions'),
    errorMsg: document.querySelector('.error-msg'),
    openFavBtn: document.querySelector('.open-fav-btn'),
    favCountBadge: document.querySelector('.fav-count-badge'),
    favSidebar: document.querySelector('.fav-sidebar'),
    closeFavBtn: document.querySelector('.close-fav-btn'),
    favList: document.querySelector('.fav-list'),
    mainPageLink: document.querySelector('.main-page-link'),
    aiToggleBtn: document.querySelector('.ai-toggle-btn'),
    aiSearchBar: document.querySelector('.ai-search-bar'),
    aiForm: document.querySelector('.ai-form'),
    aiInput: document.querySelector('.ai-input'),
    aiKeyBtn: document.querySelector('.ai-key-btn'),
    aiSidebar: document.querySelector('.ai-sidebar'),
    closeAiBtn: document.querySelector('.close-ai-btn'),
    aiList: document.querySelector('.ai-list'),
    themeBtn: document.querySelector('.theme-btn'),
    themeIcon: document.querySelector('.theme-icon'),
    loginBtn: document.querySelector('.login-btn'),
    loginLabel: document.querySelector('.login-label'),
    loginIcon: document.querySelector('.login-icon'),
    loginModal: document.querySelector('.login-modal'),
    closeLoginBtn: document.querySelector('.close-login-btn'),
    loginForm: document.querySelector('.login-form'),
    userNameInput: document.querySelector('.user-name-input'),
    userPassInput: document.querySelector('.user-pass-input'),
    apiKeyModal: document.querySelector('.api-key-modal'),
    closeKeyBtn: document.querySelector('.close-key-btn'),
    apiKeyForm: document.querySelector('.api-key-form'),
    apiKeyInput: document.querySelector('.api-key-input'),
    clearKeyBtn: document.querySelector('.clear-key-btn'),
    toastContainer: document.querySelector('.toast-container')
};

function loadJSON(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;
    toast.textContent = message;
    dom.toastContainer.append(toast);

    setTimeout(() => {
        toast.remove();
    }, 3200);
}

function normalizeText(value = '') {
    return value
        .toString()
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');
}

function getWeatherInfo(code) {
    if (WEATHER_CODES.has(code)) {
        return WEATHER_CODES.get(code);
    }
    if (code >= 51 && code <= 67) return { emoji: '🌧️', text: 'Yağışlı' };
    if (code >= 71 && code <= 77) return { emoji: '❄️', text: 'Qarlı' };
    if (code >= 80 && code <= 82) return { emoji: '🌦️', text: 'Leysan' };
    if (code >= 95) return { emoji: '⚡', text: 'Fırtınalı' };
    return { emoji: '☁️', text: 'Buludlu' };
}

function normalizeCountryRecord(raw) {
    const cca2 = (raw.cca2 || '').toUpperCase();
    const lowerCode = cca2.toLowerCase();
    const latlng = raw.capitalInfo?.latlng?.length >= 2
        ? raw.capitalInfo.latlng
        : raw.latlng?.length >= 2
            ? raw.latlng
            : null;

    return {
        name: {
            common: raw.name?.common || 'Naməlum',
            official: raw.name?.official || ''
        },
        cca2,
        cca3: (raw.cca3 || '').toUpperCase(),
        capital: Array.isArray(raw.capital) ? raw.capital : raw.capital ? [raw.capital] : [],
        capitalInfo: latlng ? { latlng } : null,
        region: raw.region || 'N/A',
        population: typeof raw.population === 'number' ? raw.population : null,
        area: typeof raw.area === 'number' ? raw.area : null,
        currencies: raw.currencies || null,
        flags: {
            svg: raw.flags?.svg || (lowerCode ? `https://flagcdn.com/${lowerCode}.svg` : ''),
            png: raw.flags?.png || (lowerCode ? `https://flagcdn.com/w320/${lowerCode}.png` : '')
        }
    };
}

function indexCountries(list) {
    state.countries = list
        .map(normalizeCountryRecord)
        .filter(c => c.cca2)
        .toSorted((a, b) => a.name.common.localeCompare(b.name.common));

    state.byCode.clear();
    state.byName.clear();

    for (const country of state.countries) {
        if (country.cca2) state.byCode.set(country.cca2, country);
        if (country.cca3) state.byCode.set(country.cca3, country);
        if (country.name?.common) state.byName.set(normalizeText(country.name.common), country);
        if (country.name?.official) state.byName.set(normalizeText(country.name.official), country);
    }
}

function findCountry(query) {
    const normalized = normalizeText(query);
    if (!normalized) return null;

    const aliasCode = COUNTRY_ALIASES.get(normalized);
    if (aliasCode && state.byCode.has(aliasCode)) {
        return state.byCode.get(aliasCode);
    }

    const upper = normalized.toUpperCase();
    if (state.byCode.has(upper)) {
        return state.byCode.get(upper);
    }

    if (state.byName.has(normalized)) {
        return state.byName.get(normalized);
    }

    return (
        state.countries.find(c => {
            const common = normalizeText(c.name?.common);
            const official = normalizeText(c.name?.official);
            return common.includes(normalized) || official.includes(normalized) || normalized.includes(common);
        }) ?? null
    );
}

async function fetchCountries() {
    for (const url of COUNTRY_ENDPOINTS) {
        try {
            const res = await fetch(url);
            if (!res.ok) continue;
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
                indexCountries(data);
                return;
            }
        } catch {
            continue;
        }
    }
    showToast('Ölkə məlumatları yüklənə bilmədi. İnternet bağlantısını yoxlayın.', 'error');
}

async function loadInlineMap() {
    try {
        const res = await fetch('worldmap.svg');
        if (!res.ok) throw new Error('SVG tapılmadı');

        const svgText = await res.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(svgText, 'image/svg+xml');
        const svg = doc.querySelector('svg');

        if (!svg) throw new Error('Yanlış SVG formatı');

        const paths = svg.querySelectorAll('path');
        paths.forEach(path => {
            const rawKey = path.id || path.getAttribute('name') || path.getAttribute('class') || '';
            path.dataset.countryKey = rawKey.trim();
        });

        dom.mapStatus.classList.add('hidden');
        dom.mapWrapper.replaceChildren(svg);
        bindMapEvents(svg);
    } catch {
        dom.mapStatus.textContent =
            'Xəritə yüklənmədi. Zəhmət olmasa layihəni Live Server (localhost) üzərindən açın.';
    }
}

function highlightCountryOnMap(country) {
    const svg = dom.mapWrapper.querySelector('svg');
    if (!svg) return;

    svg.querySelectorAll('path.is-selected').forEach(p => p.classList.remove('is-selected'));
    if (!country) return;

    const code = country.cca2?.toLowerCase();
    const common = normalizeText(country.name?.common);

    svg.querySelectorAll('path').forEach(path => {
        const key = normalizeText(path.dataset.countryKey);
        const aliasCode = COUNTRY_ALIASES.get(key)?.toLowerCase();

        if (key === code || key === common || aliasCode === code) {
            path.classList.add('is-selected');
        }
    });
}

function bindMapEvents(svg) {
    svg.addEventListener('click', event => {
        const path = event.target.closest('path');
        if (!path) return;

        const key = path.dataset.countryKey;
        const country = findCountry(key);

        if (country) {
            dom.errorMsg.textContent = '';
            openCountrySidebar(country);
        } else {
            showToast(`"${key}" üçün məlumat tapılmadı.`, 'error');
        }
    });

    svg.addEventListener('mousemove', event => {
        const path = event.target.closest('path');
        if (!path || !path.dataset.countryKey) {
            dom.mapTooltip.classList.add('hidden');
            return;
        }

        const matched = findCountry(path.dataset.countryKey);
        dom.mapTooltip.textContent = matched ? matched.name.common : path.dataset.countryKey;
        dom.mapTooltip.style.left = `${event.clientX}px`;
        dom.mapTooltip.style.top = `${event.clientY}px`;
        dom.mapTooltip.classList.remove('hidden');
    });

    svg.addEventListener('mouseleave', () => {
        dom.mapTooltip.classList.add('hidden');
    });
}

function closeAllSidebars() {
    dom.countrySidebar.classList.remove('active');
    dom.favSidebar.classList.remove('active');
    dom.aiSidebar.classList.remove('active');
    dom.backdrop.classList.add('hidden');
    dom.mainPageLink.classList.add('active');
    dom.openFavBtn.classList.remove('active');
}

function openSidebarElement(sidebarEl) {
    closeAllSidebars();
    sidebarEl.classList.add('active');
    dom.backdrop.classList.remove('hidden');
}

function formatCurrency(currencies) {
    if (!currencies) return 'Məlumat yoxdur';
    const entries = Object.values(currencies);
    if (!entries.length) return 'Məlumat yoxdur';
    const { name, symbol } = entries[0];
    return symbol ? `${name} (${symbol})` : name;
}

async function loadWeather(country) {
    if (state.weatherController) {
        state.weatherController.abort();
    }

    const latlng = country.capitalInfo?.latlng;
    if (!latlng || latlng.length < 2) {
        const msg = document.createElement('div');
        msg.className = 'weather-loading';
        msg.textContent = '📍 Paytaxt koordinatları mövcud deyil.';
        dom.weatherBox.replaceChildren(msg);
        return;
    }

    const loading = document.createElement('div');
    loading.className = 'weather-loading';
    loading.textContent = '☁️ Canlı hava məlumatı yüklənir...';
    dom.weatherBox.replaceChildren(loading);

    state.weatherController = new AbortController();
    const [lat, lng] = latlng;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;

    try {
        const res = await fetch(url, { signal: state.weatherController.signal });
        if (!res.ok) throw new Error('Weather error');
        const data = await res.json();
        const current = data.current;
        const weather = getWeatherInfo(current.weather_code);

        const mainRow = document.createElement('div');
        mainRow.className = 'weather-main';

        const tempEl = document.createElement('span');
        tempEl.className = 'weather-temp';
        tempEl.textContent = `${Math.round(current.temperature_2m)}°C`;

        const descEl = document.createElement('span');
        descEl.className = 'weather-desc';
        descEl.textContent = `${weather.emoji} ${weather.text}`;

        mainRow.append(tempEl, descEl);

        const metaRow = document.createElement('div');
        metaRow.className = 'weather-meta';

        const humidity = document.createElement('span');
        humidity.textContent = `💧 Rütubət: ${current.relative_humidity_2m}%`;

        const wind = document.createElement('span');
        wind.textContent = `💨 Külək: ${current.wind_speed_10m} km/s`;

        metaRow.append(humidity, wind);
        dom.weatherBox.replaceChildren(mainRow, metaRow);
    } catch (err) {
        if (err.name === 'AbortError') return;
        const errEl = document.createElement('div');
        errEl.className = 'weather-loading';
        errEl.textContent = '⚠️ Hava məlumatı alına bilmədi.';
        dom.weatherBox.replaceChildren(errEl);
    }
}

async function loadPopulation(country) {
    if (state.populationController) {
        state.populationController.abort();
    }

    if (typeof country.population === 'number') {
        dom.population.textContent = country.population.toLocaleString('az-AZ');
        return;
    }

    dom.population.textContent = 'Yüklənir...';
    state.populationController = new AbortController();

    try {
        const res = await fetch(
            `https://api.worldbank.org/v2/country/${country.cca2}/indicator/SP.POP.TOTL?format=json&mrv=1`,
            { signal: state.populationController.signal }
        );
        if (!res.ok) throw new Error('Population error');

        const data = await res.json();
        const value = data?.[1]?.[0]?.value;

        if (typeof value === 'number') {
            country.population = value;
            dom.population.textContent = value.toLocaleString('az-AZ');
        } else {
            dom.population.textContent = 'Məlumat yoxdur';
        }
    } catch (err) {
        if (err.name === 'AbortError') return;
        dom.population.textContent = 'Məlumat yoxdur';
    }
}

function updateFavButtonUI() {
    if (!state.selectedCountry) return;
    const isFav = state.favorites.some(item => item.cca2 === state.selectedCountry.cca2);
    dom.favToggleBtn.classList.toggle('is-fav', isFav);

    const icon = document.createElement('i');
    icon.className = isFav ? 'bi bi-heart-fill' : 'bi bi-heart';

    const label = document.createElement('span');
    label.textContent = isFav ? 'Favoritlərdən çıxar' : 'Favoritlərə əlavə et';

    dom.favToggleBtn.replaceChildren(icon, label);
}

function openCountrySidebar(country) {
    state.selectedCountry = country;
    highlightCountryOnMap(country);

    dom.countryName.textContent = country.name?.common ?? 'Naməlum';
    dom.countryOfficial.textContent = country.name?.official ?? '';
    dom.countryFlag.src = country.flags?.svg || country.flags?.png || '';
    dom.countryFlag.alt = `${country.name?.common ?? 'Ölkə'} bayrağı`;
    dom.capital.textContent = country.capital?.[0] ?? 'Yoxdur';
    dom.currency.textContent = formatCurrency(country.currencies);
    dom.region.textContent = country.region ?? 'N/A';
    dom.area.textContent = country.area ? `${country.area.toLocaleString('az-AZ')} km²` : 'N/A';

    updateFavButtonUI();
    openSidebarElement(dom.countrySidebar);
    loadPopulation(country);
    loadWeather(country);
}

function saveFavorites() {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(state.favorites));
    renderFavorites();
}

function renderFavorites() {
    dom.favCountBadge.textContent = String(state.favorites.length);

    if (!state.favorites.length) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';

        const icon = document.createElement('i');
        icon.className = 'bi bi-heart';

        const text = document.createElement('p');
        text.textContent = 'Hələ ki, favorit ölkəniz yoxdur.';

        empty.append(icon, text);
        dom.favList.replaceChildren(empty);
        return;
    }

    const fragment = document.createDocumentFragment();

    for (const fav of state.favorites) {
        const item = document.createElement('div');
        item.className = 'list-item';

        const img = document.createElement('img');
        img.src = fav.flags?.png || fav.flags?.svg || '';
        img.alt = fav.name.common;

        const name = document.createElement('span');
        name.className = 'list-item-name';
        name.textContent = fav.name.common;

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'delete-item-btn';
        delBtn.setAttribute('aria-label', `${fav.name.common} sil`);

        const delIcon = document.createElement('i');
        delIcon.className = 'bi bi-trash3';
        delBtn.append(delIcon);

        item.addEventListener('click', () => {
            const fresh = state.byCode.get(fav.cca2) ?? fav;
            openCountrySidebar(fresh);
        });

        delBtn.addEventListener('click', event => {
            event.stopPropagation();
            state.favorites = state.favorites.filter(c => c.cca2 !== fav.cca2);
            saveFavorites();
            updateFavButtonUI();
            showToast(`${fav.name.common} favoritlərdən silindi.`);
        });

        item.append(img, name, delBtn);
        fragment.append(item);
    }

    dom.favList.replaceChildren(fragment);
}

function toggleFavorite() {
    if (!localStorage.getItem(STORAGE_KEYS.USER)) {
        showToast('Favorit əlavə etmək üçün əvvəlcə giriş edin.', 'error');
        dom.loginModal.showModal();
        return;
    }

    if (!state.selectedCountry) return;

    const exists = state.favorites.some(c => c.cca2 === state.selectedCountry.cca2);
    if (exists) {
        state.favorites = state.favorites.filter(c => c.cca2 !== state.selectedCountry.cca2);
        showToast(`${state.selectedCountry.name.common} favoritlərdən çıxarıldı.`);
    } else {
        state.favorites.push(state.selectedCountry);
        showToast(`${state.selectedCountry.name.common} favoritlərə əlavə olundu.`);
    }

    saveFavorites();
    updateFavButtonUI();
}

function renderSuggestions(query) {
    const normalized = normalizeText(query);
    if (normalized.length < 2) {
        dom.suggestions.classList.add('hidden');
        dom.suggestions.replaceChildren();
        return;
    }

    const matches = state.countries
        .filter(c => normalizeText(c.name?.common).includes(normalized))
        .slice(0, 6);

    if (!matches.length) {
        dom.suggestions.classList.add('hidden');
        dom.suggestions.replaceChildren();
        return;
    }

    const fragment = document.createDocumentFragment();
    for (const country of matches) {
        const li = document.createElement('li');
        li.className = 'suggestion-item';

        const img = document.createElement('img');
        img.src = country.flags?.png || country.flags?.svg || '';
        img.alt = country.name.common;

        const name = document.createElement('span');
        name.textContent = country.name.common;

        const region = document.createElement('span');
        region.className = 'suggestion-region';
        region.textContent = country.region;

        li.append(img, name, region);
        li.addEventListener('click', () => {
            dom.countryInput.value = country.name.common;
            dom.suggestions.classList.add('hidden');
            dom.errorMsg.textContent = '';
            openCountrySidebar(country);
        });

        fragment.append(li);
    }

    dom.suggestions.replaceChildren(fragment);
    dom.suggestions.classList.remove('hidden');
}

function handleSearchSubmit(event) {
    event.preventDefault();
    const query = dom.countryInput.value.trim();
    dom.suggestions.classList.add('hidden');

    if (!query) {
        dom.errorMsg.textContent = '';
        closeAllSidebars();
        return;
    }

    const found = findCountry(query);
    if (found) {
        dom.errorMsg.textContent = '';
        openCountrySidebar(found);
    } else {
        dom.errorMsg.textContent = 'Bu adda ölkə tapılmadı. İngilis dilində yazmağa çalışın.';
    }
}

function localSmartRecommend(prompt) {
    const q = normalizeText(prompt);
    let pool = [...state.countries];

    const regionRules = [
        { keys: ['avropa', 'europe', 'şengen', 'sengen'], region: 'Europe' },
        { keys: ['asiya', 'asia', 'şərq', 'serq'], region: 'Asia' },
        { keys: ['afrika', 'africa', 'safari'], region: 'Africa' },
        { keys: ['amerika', 'america'], region: 'Americas' },
        { keys: ['okeaniya', 'oceania', 'avstraliya'], region: 'Oceania' }
    ];

    for (const rule of regionRules) {
        if (rule.keys.some(k => q.includes(k))) {
            pool = pool.filter(c => c.region === rule.region);
            break;
        }
    }

    if (q.includes('böyük') || q.includes('boyuk') || q.includes('nəhəng')) {
        pool.sort((a, b) => (b.area ?? 0) - (a.area ?? 0));
    } else if (q.includes('kiçik') || q.includes('kicik') || q.includes('sakit')) {
        pool.sort((a, b) => (a.area ?? Infinity) - (b.area ?? Infinity));
    } else if (q.includes('əhali') || q.includes('ehali') || q.includes('sıx') || q.includes('məşhur')) {
        pool.sort((a, b) => (b.population ?? 0) - (a.population ?? 0));
    } else if (q.includes('isti') || q.includes('dəniz') || q.includes('deniz') || q.includes('yay') || q.includes('ada')) {
        const tropical = ['MV', 'TR', 'GR', 'ES', 'IT', 'TH', 'ID', 'PT', 'CY', 'HR', 'AE', 'EG'];
        const preferred = tropical.map(code => state.byCode.get(code)).filter(Boolean);
        if (preferred.length) return preferred.slice(0, 6);
    } else if (q.includes('soyuq') || q.includes('qar') || q.includes('qış') || q.includes('şimal')) {
        const cold = ['IS', 'NO', 'FI', 'SE', 'CA', 'CH', 'GL', 'EE'];
        const preferred = cold.map(code => state.byCode.get(code)).filter(Boolean);
        if (preferred.length) return preferred.slice(0, 6);
    } else {
        pool.sort(() => Math.random() - 0.5);
    }

    return pool.slice(0, 6);
}

function renderAiResults(countries, sourceLabel) {
    if (!countries.length) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';

        const icon = document.createElement('i');
        icon.className = 'bi bi-exclamation-circle';

        const text = document.createElement('p');
        text.textContent = 'Uyğun nəticə tapılmadı. Daha fərqli açar sözlərlə yoxlayın.';

        empty.append(icon, text);
        dom.aiList.replaceChildren(empty);
        return;
    }

    const fragment = document.createDocumentFragment();

    const badge = document.createElement('p');
    badge.style.fontSize = '0.78rem';
    badge.style.color = 'var(--text-muted)';
    badge.style.marginBottom = '4px';
    badge.textContent = sourceLabel;
    fragment.append(badge);

    for (const country of countries) {
        const item = document.createElement('div');
        item.className = 'list-item';

        const img = document.createElement('img');
        img.src = country.flags?.png || country.flags?.svg || '';
        img.alt = country.name.common;

        const name = document.createElement('span');
        name.className = 'list-item-name';
        name.textContent = country.name.common;

        const arrow = document.createElement('i');
        arrow.className = 'bi bi-chevron-right';
        arrow.style.color = 'var(--text-muted)';

        item.append(img, name, arrow);
        item.addEventListener('click', () => {
            openCountrySidebar(country);
        });

        fragment.append(item);
    }

    dom.aiList.replaceChildren(fragment);
}

async function handleAiSubmit(event) {
    event.preventDefault();
    const userText = dom.aiInput.value.trim();
    if (!userText) return;

    openSidebarElement(dom.aiSidebar);

    const loading = document.createElement('div');
    loading.className = 'empty-state';
    const spinner = document.createElement('i');
    spinner.className = 'bi bi-stars';
    const msg = document.createElement('p');
    msg.textContent = 'Ölkələr analiz edilir...';
    loading.append(spinner, msg);
    dom.aiList.replaceChildren(loading);

    const apiKey = localStorage.getItem(STORAGE_KEYS.GROQ_KEY);

    if (!apiKey) {
        const results = localSmartRecommend(userText);
        renderAiResults(results, 'Ağıllı daxili tövsiyə sistemi');
        return;
    }

    if (state.aiController) state.aiController.abort();
    state.aiController = new AbortController();

    try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            signal: state.aiController.signal,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'llama-3.1-8b-instant',
                temperature: 0.2,
                messages: [
                    {
                        role: 'system',
                        content:
                            'You are a geography expert. Understand queries in any language and return ONLY up to 6 comma-separated 2-letter ISO country codes (e.g. AZ, TR, JP, IT). No extra text.'
                    },
                    {
                        role: 'user',
                        content: userText
                    }
                ]
            })
        });

        if (!res.ok) throw new Error(`Groq HTTP ${res.status}`);

        const data = await res.json();
        const content = data?.choices?.[0]?.message?.content ?? '';
        const codes = content
            .toUpperCase()
            .match(/\b[A-Z]{2}\b/g) ?? [];

        const uniqueCountries = [...new Set(codes)]
            .map(code => state.byCode.get(code))
            .filter(Boolean);

        if (uniqueCountries.length) {
            renderAiResults(uniqueCountries, 'Groq AI tövsiyələri');
        } else {
            renderAiResults(localSmartRecommend(userText), 'Ağıllı daxili tövsiyə sistemi');
        }
    } catch (err) {
        if (err.name === 'AbortError') return;
        showToast('Groq API cavab vermədi, daxili tövsiyə sistemi işə salındı.', 'error');
        renderAiResults(localSmartRecommend(userText), 'Ağıllı daxili tövsiyə sistemi');
    }
}

function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    dom.themeIcon.className = isDark ? 'bi bi-sun-fill theme-icon' : 'bi bi-moon-stars-fill theme-icon';
    localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
}

function updateAuthUI() {
    const user = localStorage.getItem(STORAGE_KEYS.USER);
    if (user) {
        const displayName = user.length > 10 ? `${user.slice(0, 10)}...` : user;
        dom.loginLabel.textContent = displayName;
        dom.loginIcon.className = 'bi bi-person-check-fill login-icon';
    } else {
        dom.loginLabel.textContent = 'Giriş';
        dom.loginIcon.className = 'bi bi-person-plus login-icon';
    }
}

function bindEvents() {
    dom.searchForm.addEventListener('submit', handleSearchSubmit);
    dom.countryInput.addEventListener('input', e => renderSuggestions(e.target.value));

    document.addEventListener('click', e => {
        if (!dom.searchForm.contains(e.target)) {
            dom.suggestions.classList.add('hidden');
        }
    });

    dom.closeSidebarBtn.addEventListener('click', closeAllSidebars);
    dom.closeFavBtn.addEventListener('click', closeAllSidebars);
    dom.closeAiBtn.addEventListener('click', closeAllSidebars);
    dom.backdrop.addEventListener('click', closeAllSidebars);

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeAllSidebars();
    });

    dom.mainPageLink.addEventListener('click', closeAllSidebars);

    dom.openFavBtn.addEventListener('click', () => {
        openSidebarElement(dom.favSidebar);
        dom.mainPageLink.classList.remove('active');
        dom.openFavBtn.classList.add('active');
    });

    dom.favToggleBtn.addEventListener('click', toggleFavorite);

    dom.aiToggleBtn.addEventListener('click', () => {
        dom.aiSearchBar.classList.toggle('hidden');
        if (!dom.aiSearchBar.classList.contains('hidden')) {
            dom.aiInput.focus();
        }
    });

    dom.aiForm.addEventListener('submit', handleAiSubmit);

    dom.aiKeyBtn.addEventListener('click', () => {
        dom.apiKeyInput.value = localStorage.getItem(STORAGE_KEYS.GROQ_KEY) ?? '';
        dom.apiKeyModal.showModal();
    });

    dom.closeKeyBtn.addEventListener('click', () => dom.apiKeyModal.close());

    dom.apiKeyForm.addEventListener('submit', e => {
        e.preventDefault();
        const key = dom.apiKeyInput.value.trim();
        if (key) {
            localStorage.setItem(STORAGE_KEYS.GROQ_KEY, key);
            showToast('Groq API açarı yadda saxlanıldı.');
        }
        dom.apiKeyModal.close();
    });

    dom.clearKeyBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEYS.GROQ_KEY);
        dom.apiKeyInput.value = '';
        showToast('API açarı silindi.');
        dom.apiKeyModal.close();
    });

    dom.themeBtn.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
    });

    dom.loginBtn.addEventListener('click', () => {
        if (localStorage.getItem(STORAGE_KEYS.USER)) {
            localStorage.removeItem(STORAGE_KEYS.USER);
            updateAuthUI();
            showToast('Hesabdan çıxış edildi.');
        } else {
            dom.loginModal.showModal();
        }
    });

    dom.closeLoginBtn.addEventListener('click', () => dom.loginModal.close());

    dom.loginForm.addEventListener('submit', e => {
        e.preventDefault();
        const name = dom.userNameInput.value.trim();
        const pass = dom.userPassInput.value.trim();
        if (name.length < 3 || pass.length < 4) {
            showToast('Ad minimum 3, şifrə minimum 4 simvol olmalıdır.', 'error');
            return;
        }
        localStorage.setItem(STORAGE_KEYS.USER, name);
        updateAuthUI();
        dom.loginForm.reset();
        dom.loginModal.close();
        showToast(`Xoş gəldin, ${name}!`);
    });
}

async function init() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) ?? 'light';
    applyTheme(savedTheme);
    updateAuthUI();
    renderFavorites();
    bindEvents();

    await Promise.all([fetchCountries(), loadInlineMap()]);
}

init();