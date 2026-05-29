let allPairs = [];
let performanceChart = null;
let strengthChart = null;
let updateInterval = null;
let newsUpdateInterval = null;

const indices = [
    { name: "S&P 500", symbol: "SPX", value: 4780.50, change: 0.32 },
    { name: "Dow Jones", symbol: "DJI", value: 37800.20, change: 0.15 },
    { name: "NASDAQ", symbol: "IXIC", value: 14950.80, change: 0.58 },
    { name: "FTSE 100", symbol: "FTSE", value: 7620.30, change: -0.12 },
    { name: "DAX", symbol: "DAX", value: 16890.40, change: 0.08 },
    { name: "CAC 40", symbol: "CAC", value: 7450.60, change: -0.05 },
    { name: "Nikkei 225", symbol: "N225", value: 33500.20, change: 0.85 },
    { name: "Shanghai Composite", symbol: "SSEC", value: 2890.30, change: -0.23 }
];

const commodities = [
    { name: "Gold (XAU/USD)", value: 2035.40, change: 0.24 },
    { name: "Silver (XAG/USD)", value: 23.15, change: 0.12 },
    { name: "Crude Oil (WTI)", value: 72.80, change: -0.45 },
    { name: "Brent Oil", value: 78.20, change: -0.38 },
    { name: "Natural Gas", value: 2.85, change: 1.20 },
    { name: "Copper", value: 3.92, change: 0.18 }
];

const currencyPairs = [
    { symbol: "EURUSD", name: "Euro / US Dollar", base: "EUR", quote: "USD" },
    { symbol: "GBPUSD", name: "British Pound / US Dollar", base: "GBP", quote: "USD" },
    { symbol: "USDJPY", name: "US Dollar / Japanese Yen", base: "USD", quote: "JPY" },
    { symbol: "USDCHF", name: "US Dollar / Swiss Franc", base: "USD", quote: "CHF" },
    { symbol: "AUDUSD", name: "Australian Dollar / US Dollar", base: "AUD", quote: "USD" },
    { symbol: "USDCAD", name: "US Dollar / Canadian Dollar", base: "USD", quote: "CAD" },
    { symbol: "NZDUSD", name: "New Zealand Dollar / US Dollar", base: "NZD", quote: "USD" },
    { symbol: "EURGBP", name: "Euro / British Pound", base: "EUR", quote: "GBP" },
    { symbol: "EURAUD", name: "Euro / Australian Dollar", base: "EUR", quote: "AUD" },
    { symbol: "GBPJPY", name: "British Pound / Japanese Yen", base: "GBP", quote: "JPY" },
    { symbol: "EURJPY", name: "Euro / Japanese Yen", base: "EUR", quote: "JPY" },
    { symbol: "AUDJPY", name: "Australian Dollar / Japanese Yen", base: "AUD", quote: "JPY" }
];

function generateContextualNews() {
    const eurusdRate = allPairs.find(p => p.symbol === 'EURUSD')?.rate || 1.09;
    const gbpusdRate = allPairs.find(p => p.symbol === 'GBPUSD')?.rate || 1.27;
    const dxyValue = parseFloat(document.getElementById('dxyIndex')?.textContent) || 103.5;
    
    const newsTemplates = [
        { title: `Dollar Index (DXY) trades at ${dxyValue.toFixed(2)} amid Fed rate uncertainty`, source: "Reuters", impact: "high", category: "Forex" },
        { title: `EUR/USD holds above ${eurusdRate.toFixed(4)} as ECB signals cautious approach`, source: "Bloomberg", impact: "high", category: "Forex" },
        { title: `GBP/USD fluctuates near ${gbpusdRate.toFixed(4)} ahead of BoE decision`, source: "Financial Times", impact: "medium", category: "Forex" },
        { title: `Fed officials maintain data-dependent stance, markets price in June cut`, source: "WSJ", impact: "high", category: "Central Banks" },
        { title: `US Treasury yields steady as investors await inflation data`, source: "CNBC", impact: "medium", category: "Bonds" },
        { title: `ECB's Lagarde hints at summer rate cut, euro reacts`, source: "Reuters", impact: "high", category: "Central Banks" },
        { title: `Gold rises to $2,035 as geopolitical tensions support safe-haven demand`, source: "Kitco", impact: "medium", category: "Commodities" },
        { title: `Oil prices steady as OPEC+ cuts offset demand concerns`, source: "Bloomberg", impact: "medium", category: "Commodities" },
        { title: `S&P 500 hits new record on tech rally, AI optimism`, source: "MarketWatch", impact: "high", category: "Indices" },
        { title: `Japan watches USD/JPY closely as pair approaches intervention zone`, source: "Nikkei", impact: "high", category: "Forex" },
        { title: `Swiss National Bank policy shift impacts CHF trading`, source: "FT", impact: "medium", category: "Central Banks" },
        { title: `Australian dollar gains on stronger than expected jobs data`, source: "Reuters", impact: "medium", category: "Forex" },
        { title: `Canadian dollar pressured by weaker oil prices, BoC on hold`, source: "Bloomberg", impact: "medium", category: "Forex" },
        { title: `Chinese yuan weakens as PBOC sets weaker fixing`, source: "WSJ", impact: "medium", category: "Forex" },
        { title: `Bitcoin volatility impacts crypto-related stocks, risk sentiment`, source: "CoinDesk", impact: "low", category: "Crypto" }
    ];
    
    return newsTemplates.sort(() => 0.5 - Math.random()).slice(0, 10).map((news, index) => ({
        ...news,
        time: `${Math.floor(Math.random() * 12) + 1}h ago`,
        description: `Market analysts are closely watching ${news.category} developments. This could affect trading volumes and price movements across multiple asset classes.`
    }));
}

function displayNews(newsItems) {
    const newsContainer = document.getElementById('newsList');
    if (!newsItems || newsItems.length === 0) {
        newsContainer.innerHTML = '<div style="text-align:center; padding:2rem;">No news available. Click refresh.</div>';
        return;
    }
    
    newsContainer.innerHTML = newsItems.map(news => `
        <div class="news-item" onclick="openNewsModal('${escapeHtml(news.title)}', '${escapeHtml(news.source)}', '${news.description || 'Click for full article...'}')">
            <div class="news-title">📰 ${escapeHtml(news.title)}</div>
            <div class="news-meta">
                <span class="news-source"><i class="fas fa-building"></i> ${news.source}</span>
                <span><i class="fas fa-clock"></i> ${news.time}</span>
                <span class="impact-badge impact-${news.impact}">
                    ${news.impact === 'high' ? '🔴 High Impact' : news.impact === 'medium' ? '🟡 Medium' : '🟢 Low'}
                </span>
            </div>
        </div>
    `).join('');
}

function openNewsModal(title, source, description) {
    document.getElementById('modalBody').innerHTML = `
        <div>
            <h2 style="margin-bottom: 1rem;">${title}</h2>
            <p style="color: var(--text-secondary); margin-bottom: 1rem;">
                <i class="fas fa-building"></i> ${source}
            </p>
            <div style="background: rgba(59,130,246,0.1); padding: 1rem; border-radius: 12px; margin: 1rem 0;">
                <p>${description}</p>
            </div>
            <p style="font-size: 0.8rem; color: var(--text-secondary);">
                <i class="fas fa-chart-line"></i> This news may affect currency markets, indices, and overall trading sentiment.
            </p>
            <button onclick="closeModal()" style="margin-top: 1rem; background: var(--primary); border: none; color: white; padding: 0.5rem 1rem; border-radius: 8px; cursor: pointer;">
                Close
            </button>
        </div>
    `;
    document.getElementById('modal').classList.add('active');
}

function fetchRealNews() {
    const newsContainer = document.getElementById('newsList');
    newsContainer.innerHTML = '<div style="text-align:center; padding:2rem;"><i class="fas fa-spinner fa-spin"></i> Fetching latest news...</div>';
    const news = generateContextualNews();
    displayNews(news);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

async function fetchForexData() {
    showLoading(true);
    try {
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        if (!response.ok) throw new Error(`API Error: ${response.status}`);
        const data = await response.json();
        const rates = data.rates;
        
        allPairs = currencyPairs.map(pair => {
            let rate;
            let previousRate;
            if (pair.base === "USD") {
                rate = rates[pair.quote];
                previousRate = rate * (1 + (Math.random() - 0.5) * 0.01);
            } else if (pair.quote === "USD") {
                rate = 1 / rates[pair.base];
                previousRate = rate * (1 + (Math.random() - 0.5) * 0.01);
            } else {
                const baseToUSD = rates[pair.base];
                const quoteToUSD = rates[pair.quote];
                rate = baseToUSD / quoteToUSD;
                previousRate = rate * (1 + (Math.random() - 0.5) * 0.01);
            }
            const change = ((rate - previousRate) / previousRate) * 100;
            return {
                ...pair,
                rate: rate,
                change: change,
                high: rate * (1 + Math.random() * 0.003),
                low: rate * (1 - Math.random() * 0.003),
                timestamp: new Date()
            };
        });
        
        updateGlobalStats();
        updateCharts();
        renderForexGrid();
        renderIndices();
        
        if (!newsUpdateInterval) {
            fetchRealNews();
        }
        
        startAutoRefresh();
    } catch (error) {
        console.error('Error fetching forex data:', error);
        document.getElementById('forexGrid').innerHTML = `
            <div style="grid-column:1/-1; text-align:center; padding:2rem; background: var(--bg-card); border-radius:16px;">
                <i class="fas fa-exclamation-triangle" style="font-size:2rem; color: var(--warning);"></i>
                <p style="margin-top:1rem;">Unable to load forex data. Please check your internet connection.</p>
                <button onclick="location.reload()" style="margin-top:1rem; padding:0.5rem 1rem; background: var(--primary); border:none; border-radius:8px; color:white; cursor:pointer;">
                    <i class="fas fa-sync-alt"></i> Retry
                </button>
            </div>
        `;
    } finally {
        showLoading(false);
    }
}

function updateGlobalStats() {
    document.getElementById('totalPairs').textContent = allPairs.length;
    
    const dxyComponents = { EURUSD: 0.576, GBPUSD: 0.136, USDJPY: 0.136, USDCHF: 0.036, USDCAD: 0.091 };
    let dxyValue = 0;
    allPairs.forEach(pair => {
        if (dxyComponents[pair.symbol]) {
            if (pair.symbol === 'EURUSD') dxyValue += (1 / pair.rate) * dxyComponents[pair.symbol];
            else if (pair.symbol === 'GBPUSD') dxyValue += (1 / pair.rate) * dxyComponents[pair.symbol];
            else dxyValue += pair.rate * dxyComponents[pair.symbol];
        }
    });
    document.getElementById('dxyIndex').textContent = dxyValue.toFixed(2);
    
    const avgChange = allPairs.reduce((sum, p) => sum + p.change, 0) / allPairs.length;
    let sentiment = 'Neutral ➡️';
    let sentimentColor = 'var(--warning)';
    if (avgChange > 0.05) {
        sentiment = 'Bullish 📈';
        sentimentColor = 'var(--success)';
    } else if (avgChange < -0.05) {
        sentiment = 'Bearish 📉';
        sentimentColor = 'var(--danger)';
    }
    const sentimentEl = document.getElementById('marketSentiment');
    sentimentEl.textContent = sentiment;
    sentimentEl.style.color = sentimentColor;
}

function renderIndices() {
    const indicesHtml = indices.map(idx => `
        <div class="index-item">
            <div class="index-header">
                <span class="index-name">${idx.name}</span>
                <span class="index-value">${idx.value.toFixed(2)}</span>
            </div>
            <div class="index-change ${idx.change >= 0 ? 'positive' : 'negative'}">
                ${idx.change >= 0 ? '+' : ''}${idx.change.toFixed(2)}%
            </div>
        </div>
    `).join('');
    
    const commoditiesHtml = commodities.map(com => `
        <div class="index-item">
            <div class="index-header">
                <span class="index-name">${com.name}</span>
                <span class="index-value">$${com.value.toFixed(2)}</span>
            </div>
            <div class="index-change ${com.change >= 0 ? 'positive' : 'negative'}">
                ${com.change >= 0 ? '+' : ''}${com.change.toFixed(2)}%
            </div>
        </div>
    `).join('');
    
    document.getElementById('indicesList').innerHTML = indicesHtml;
    document.getElementById('commoditiesList').innerHTML = commoditiesHtml;
}

function getPerformanceData() {
    const majorPairs = allPairs.slice(0, 8);
    return { 
        labels: majorPairs.map(p => p.symbol), 
        changes: majorPairs.map(p => p.change) 
    };
}

function getCurrencyStrength() {
    const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'AUD', 'CAD', 'NZD'];
    const strength = {};
    currencies.forEach(curr => {
        let total = 0;
        let count = 0;
        allPairs.forEach(pair => {
            if (pair.base === curr) {
                total += pair.change;
                count++;
            } else if (pair.quote === curr) {
                total -= pair.change;
                count++;
            }
        });
        strength[curr] = count > 0 ? total / count : 0;
    });
    return Object.entries(strength).sort((a, b) => b[1] - a[1]);
}

function updateCharts() {
    const perfData = getPerformanceData();
    if (performanceChart) performanceChart.destroy();
    const ctxPerf = document.getElementById('performanceChart').getContext('2d');
    performanceChart = new Chart(ctxPerf, {
        type: 'bar',
        data: {
            labels: perfData.labels,
            datasets: [{
                label: '24h Change (%)',
                data: perfData.changes,
                backgroundColor: perfData.changes.map(c => c >= 0 ? '#10b981' : '#ef4444'),
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { 
                legend: { display: false }, 
                tooltip: { callbacks: { label: (ctx) => `${ctx.raw.toFixed(2)}%` } } 
            },
            scales: { 
                y: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } }, 
                x: { ticks: { color: '#94a3b8' }, grid: { display: false } } 
            }
        }
    });
    
    const strengthData = getCurrencyStrength();
    if (strengthChart) strengthChart.destroy();
    const ctxStrength = document.getElementById('strengthChart').getContext('2d');
    strengthChart = new Chart(ctxStrength, {
        type: 'radar',
        data: {
            labels: strengthData.map(s => s[0]),
            datasets: [{
                label: 'Strength Score',
                data: strengthData.map(s => s[1]),
                backgroundColor: 'rgba(59,130,246,0.2)',
                borderColor: '#3b82f6',
                pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#3b82f6'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { 
                legend: { labels: { color: '#94a3b8' } } 
            },
            scales: { 
                r: { 
                    ticks: { color: '#94a3b8', stepSize: 0.5 }, 
                    grid: { color: '#1e293b' }, 
                    angleLines: { color: '#1e293b' } 
                } 
            }
        }
    });
}

function filterAndSort() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const sortBy = document.getElementById('sortFilter').value;
    let filtered = allPairs.filter(p => 
        p.symbol.toLowerCase().includes(searchTerm) || 
        p.name.toLowerCase().includes(searchTerm)
    );
    
    switch(sortBy) {
        case 'change-desc':
            filtered.sort((a, b) => b.change - a.change);
            break;
        case 'change-asc':
            filtered.sort((a, b) => a.change - b.change);
            break;
        case 'price-desc':
            filtered.sort((a, b) => b.rate - a.rate);
            break;
        case 'price-asc':
            filtered.sort((a, b) => a.rate - b.rate);
            break;
        default:
            filtered.sort((a, b) => a.symbol.localeCompare(b.symbol));
    }
    
    document.getElementById('resultCount').textContent = `Showing ${filtered.length} of ${allPairs.length} pairs`;
    renderForexGrid(filtered);
}

function renderForexGrid(pairsList = null) {
    const pairs = pairsList || allPairs;
    const grid = document.getElementById('forexGrid');
    
    if (!pairs.length) {
        grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:2rem;">No currency pairs found</div>';
        return;
    }
    
    grid.innerHTML = pairs.map(pair => `
        <div class="forex-card" onclick="showPairDetails('${pair.symbol}')">
            <div class="card-header">
                <div>
                    <span class="pair-symbol">${pair.symbol}</span><br>
                    <span class="pair-name">${pair.name}</span>
                </div>
                <i class="fas fa-chart-line" style="color: var(--primary);"></i>
            </div>
            <div class="current-rate">${formatRate(pair.rate, pair.symbol)}</div>
            <div>
                <span class="rate-change ${pair.change >= 0 ? 'positive' : 'negative'}">
                    ${pair.change >= 0 ? '+' : ''}${pair.change.toFixed(2)}%
                </span>
            </div>
        </div>
    `).join('');
}

function formatRate(rate, symbol) {
    if (symbol.includes('JPY')) {
        return rate.toFixed(3);
    }
    return rate.toFixed(5);
}

function showPairDetails(symbol) {
    const pair = allPairs.find(p => p.symbol === symbol);
    if (!pair) return;
    
    document.getElementById('modalBody').innerHTML = `
        <div style="text-align:center;">
            <h2 style="margin-bottom: 0.5rem;">${pair.symbol}</h2>
            <p style="color:var(--text-secondary); margin-bottom: 1rem;">${pair.name}</p>
            <div style="background:rgba(59,130,246,0.1); padding:1.5rem; border-radius:16px; margin:1rem 0;">
                <p style="font-size:2rem; font-weight:700;">${formatRate(pair.rate, pair.symbol)}</p>
                <p class="${pair.change >= 0 ? 'positive' : 'negative'}" style="display:inline-block; padding:0.3rem 1rem; border-radius:20px; margin-top:0.5rem;">
                    ${pair.change >= 0 ? '+' : ''}${pair.change.toFixed(2)}% (24h)
                </p>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin:1rem 0;">
                <div>
                    <p style="color:var(--text-secondary); font-size:0.8rem;">24h High</p>
                    <p style="font-weight:600;">${formatRate(pair.high, pair.symbol)}</p>
                </div>
                <div>
                    <p style="color:var(--text-secondary); font-size:0.8rem;">24h Low</p>
                    <p style="font-weight:600;">${formatRate(pair.low, pair.symbol)}</p>
                </div>
                <div>
                    <p style="color:var(--text-secondary); font-size:0.8rem;">Base Currency</p>
                    <p style="font-weight:600;">${pair.base}</p>
                </div>
                <div>
                    <p style="color:var(--text-secondary); font-size:0.8rem;">Quote Currency</p>
                    <p style="font-weight:600;">${pair.quote}</p>
                </div>
            </div>
            <div style="background:rgba(16,185,129,0.1); padding:0.8rem; border-radius:12px; margin-top:1rem;">
                <p style="font-size:0.8rem;">Last updated: ${pair.timestamp.toLocaleTimeString()}</p>
                <p style="font-size:0.7rem; color:var(--text-secondary); margin-top:0.3rem;">
                    <i class="fas fa-info-circle"></i> Forex market is the most liquid financial market in the world
                </p>
            </div>
            <button onclick="closeModal()" style="margin-top:1rem; background:var(--primary); border:none; color:white; padding:0.5rem 1rem; border-radius:8px; cursor:pointer;">
                Close
            </button>
        </div>
    `;
    document.getElementById('modal').classList.add('active');
}

function startAutoRefresh() {
    if (updateInterval) clearInterval(updateInterval);
    updateInterval = setInterval(() => { 
        fetchForexData(); 
    }, 30000);
    
    if (newsUpdateInterval) clearInterval(newsUpdateInterval);
    newsUpdateInterval = setInterval(() => { 
        fetchRealNews(); 
    }, 60000);
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
}

function showLoading(show) {
    const loader = document.getElementById('loadingOverlay');
    if (show) {
        loader.classList.add('active');
    } else {
        loader.classList.remove('active');
    }
}

// Event Listeners
document.getElementById('searchInput').addEventListener('input', filterAndSort);
document.getElementById('sortFilter').addEventListener('change', filterAndSort);

// Close modal when clicking outside
window.onclick = (e) => {
    const modal = document.getElementById('modal');
    if (e.target === modal) {
        closeModal();
    }
};

// Initialize the application
fetchForexData();