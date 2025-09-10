export function renderPerformanceChart(ctx, data, labels) {
    if (window.performanceChartInstance) {
        window.performanceChartInstance.destroy();
    }
    window.performanceChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Visualizações',
                data: data,
                borderColor: '#3949ab',
                backgroundColor: 'rgba(57,73,171,0.1)',
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: true },
                title: { display: false }
            },
            scales: {
                x: { display: true },
                y: { display: true }
            }
        }
    });
}
