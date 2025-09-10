import { renderPerformanceChart } from '/components/ChartComponent.js';

const YOUTUBE_API_KEY = 'SUA_CHAVE_DE_API_AQUI'; // Insira sua chave de API
const CHANNEL_ID = 'UC_x5XG1OV2P6uZZ5FSM9Ttw'; // Exemplo: canal Google Developers

async function fetchYouTubeData() {
    // Estatísticas do canal
    const channelUrl = `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${CHANNEL_ID}&key=${YOUTUBE_API_KEY}`;
    const channelResp = await fetch(channelUrl);
    const channelData = await channelResp.json();
    const stats = channelData.items?.[0]?.statistics || null;

    // Vídeos recentes
    const videosUrl = `https://www.googleapis.com/youtube/v3/search?key=${YOUTUBE_API_KEY}&channelId=${CHANNEL_ID}&part=snippet,id&order=date&maxResults=7`;
    const videosResp = await fetch(videosUrl);
    const videosData = await videosResp.json();
    const videoIds = videosData.items?.map(item => item.id.videoId).filter(Boolean) || [];

    // Estatísticas dos vídeos
    let videoStats = [];
    if (videoIds.length > 0) {
        const statsUrl = `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${videoIds.join(',')}&key=${YOUTUBE_API_KEY}`;
        const statsResp = await fetch(statsUrl);
        const statsData = await statsResp.json();
        videoStats = statsData.items || [];
    }
    return { stats, videoStats };
}


const dashboardData = {
    '7': {
        metrics: [
            { label: 'Visualizações', value: 0 },
            { label: 'Inscritos', value: 0 },
            { label: 'Vídeos', value: 0 }
        ],
        chart: {
            data: [],
            labels: []
        }
    },
    '30': {
        metrics: [
            { label: 'Visualizações', value: 0 },
            { label: 'Inscritos', value: 0 },
            { label: 'Vídeos', value: 0 }
        ],
        chart: {
            data: [],
            labels: []
        }
    },
    '90': {
        metrics: [
            { label: 'Visualizações', value: 0 },
            { label: 'Inscritos', value: 0 },
            { label: 'Vídeos', value: 0 }
        ],
        chart: {
            data: [],
            labels: []
        }
    }
};

let currentPeriod = '7';

document.addEventListener('DOMContentLoaded', async () => {
    renderFilters();
    renderReports();
    addFilterListener();
    addExportListener();

    try {
        const yt = await fetchYouTubeData();
        if (yt.stats && yt.videoStats.length > 0) {
            updateDashboardWithYouTubeData(yt);
        }
        renderDashboard(currentPeriod);
    } catch (e) {
        renderDashboard(currentPeriod);
        console.error('Erro ao buscar dados do YouTube:', e);
    }
});

function updateDashboardWithYouTubeData(yt) {
    dashboardData['7'].metrics = [
        { label: 'Visualizações', value: yt.stats.viewCount },
        { label: 'Inscritos', value: yt.stats.subscriberCount },
        { label: 'Vídeos', value: yt.stats.videoCount }
    ];
    dashboardData['7'].chart = {
        data: yt.videoStats.map(v => v.statistics.viewCount),
        labels: yt.videoStats.map((v, i) => `Vídeo ${i + 1}`)
    };
}

renderCharts();
renderFilters();
renderDashboard(currentPeriod);
addFilterListener();
renderReports();
addExportListener();


function renderDashboard(period) {
    renderMetrics(period);
    renderCharts(period);
}

function renderMetrics(period) {
    const metrics = dashboardData[period].metrics;
    const metricsSection = document.getElementById('metrics');
    metricsSection.innerHTML = metrics.map(m => `
        <div class="card">
            <h2>${m.value}</h2>
            <p>${m.label}</p>
        </div>
    `).join('');
}

function renderFilters() {
    const filtersSection = document.getElementById('filters');
    filtersSection.innerHTML = `
        <label for="period">Período:</label>
        <select id="period">
            <option value="7">Últimos 7 dias</option>
            <option value="30">Últimos 30 dias</option>
            <option value="90">Últimos 90 dias</option>
        </select>
    `;
}

function addFilterListener() {
    const periodSelect = document.getElementById('period');
    periodSelect.value = currentPeriod;
    periodSelect.addEventListener('change', (e) => {
        currentPeriod = e.target.value;
        renderDashboard(currentPeriod);
    });
}

function renderCharts(period) {
    const chartsSection = document.getElementById('charts');
    chartsSection.innerHTML = `
        <canvas id="performanceChart" height="120"></canvas>
    `;
    const { data, labels } = dashboardData[period].chart;
    const ctx = document.getElementById('performanceChart').getContext('2d');
    renderPerformanceChart(ctx, data, labels);
}

function renderReports() {
    const reportsSection = document.getElementById('reports');
    reportsSection.innerHTML = `
        <button id="exportBtn">Exportar Dados</button>
        <div id="reportContent"></div>
    `;
}

function addExportListener() {
    document.addEventListener('click', function (e) {
        if (e.target && e.target.id === 'exportBtn') {
            exportCurrentDataAsCSV();
        }
    });
}

function exportCurrentDataAsCSV() {
    const period = currentPeriod;
    const metrics = dashboardData[period].metrics;
    const chart = dashboardData[period].chart;
    let csv = 'Tipo,Dado,Valor\n';
    metrics.forEach(m => {
        csv += `Métrica,${m.label},${m.value}\n`;
    });
    csv += 'Gráfico,Dia,Valor\n';
    chart.labels.forEach((label, idx) => {
        csv += `Gráfico,${label},${chart.data[idx]}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dashboard_dados_${period}_dias.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}