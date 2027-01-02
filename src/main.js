import './style.css';
import mqtt from 'mqtt';
import Chart from 'chart.js/auto';

// GreenSense configuration
const BROKER_URL = 'wss://broker.hivemq.com:8884/mqtt';

const TOPIC_TELEMETRY = 'greensense/kishore/sensors';
const TOPIC_STATUS = 'greensense/kishore/status';

const MAX_POINTS = 300;
const STALE_AFTER_MS = 10000;

// Alert rules with hysteresis
const RULES = [
  {
    field: 'temperature',
    label: 'Temperature',
    unit: '°C',
    above: 35,
    clearAt: 33
  },
  {
    field: 'humidity',
    label: 'Humidity',
    unit: '%',
    below: 40,
    clearAt: 45
  },
  {
    field: 'soil_moisture',
    label: 'Soil moisture',
    unit: '%',
    below: 30,
    clearAt: 35
  }
];

const activeAlerts = new Set();

// Dashboard layout
document.querySelector('#app').innerHTML = `
  <header>
    <h1>🌱 GreenSense</h1>
    <p>Smart Agriculture Monitoring System</p>

    <div class="connection-panel">
      <span id="connection">Connecting to MQTT...</span>
      <span id="nodeStatus">Sensor Node: Offline</span>
      <span id="dataStatus">Waiting for sensor data</span>
    </div>
  </header>

  <main class="container">

    <section class="gauges">
      <article class="card">
        <h3>🌡️ Temperature</h3>
        <canvas id="temperatureGauge"></canvas>
        <div class="value" id="temperature">-- °C</div>
      </article>

      <article class="card">
        <h3>💧 Humidity</h3>
        <canvas id="humidityGauge"></canvas>
        <div class="value" id="humidity">-- %</div>
      </article>

      <article class="card">
        <h3>🌱 Soil Moisture</h3>
        <canvas id="soilGauge"></canvas>
        <div class="value" id="soil">-- %</div>
      </article>
    </section>

    <section id="alertBanner" class="alert-banner">
      No active alerts
    </section>

    <h2>Live Sensor Trends</h2>

    <div class="chart-card">
      <canvas id="trendChart"></canvas>
    </div>

    <h2>Alert History</h2>

    <section class="card">
      <ul id="alertHistory">
        <li>No alerts recorded yet.</li>
      </ul>
    </section>

  </main>
`;

// Create half-circle sensor gauges
function createGauge(canvasId, color, maxValue) {
  return new Chart(document.getElementById(canvasId), {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [0, maxValue],
        backgroundColor: [color, '#e5e7eb'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      rotation: -90,
      circumference: 180,
      cutout: '75%',
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      }
    }
  });
}

const temperatureGauge =
  createGauge('temperatureGauge', '#e69b45', 50);

const humidityGauge =
  createGauge('humidityGauge', '#4299e1', 100);

const soilGauge =
  createGauge('soilGauge', '#38a169', 100);

// Update gauge display
function updateGauge(gauge, value, maxValue) {
  const safeValue = Math.max(0, Math.min(value, maxValue));

  gauge.data.datasets[0].data = [
    safeValue,
    maxValue - safeValue
  ];

  gauge.update();
}

// Store recent sensor readings
const history = {
  labels: [],
  temperature: [],
  humidity: [],
  soil: []
};

// Create rolling real-time chart
const trendChart = new Chart(
  document.getElementById('trendChart'),
  {
    type: 'line',
    data: {
      labels: history.labels,
      datasets: [
        {
          label: 'Temperature (°C)',
          data: history.temperature,
          borderColor: '#e69b45',
          tension: 0.3
        },
        {
          label: 'Humidity (%)',
          data: history.humidity,
          borderColor: '#4299e1',
          tension: 0.3
        },
        {
          label: 'Soil Moisture (%)',
          data: history.soil,
          borderColor: '#38a169',
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      animation: false,
      scales: {
        y: { beginAtZero: true }
      }
    }
  }
);

// Record alert events
function recordAlert(message) {
  const historyList = document.getElementById('alertHistory');

  const item = document.createElement('li');
  item.textContent =
    `${new Date().toLocaleTimeString()} - ${message}`;

  historyList.prepend(item);

  while (historyList.children.length > 50) {
    historyList.lastElementChild.remove();
  }
}

// Check alert conditions with hysteresis
function checkAlerts(data) {
  RULES.forEach(rule => {
    const value = data[rule.field];

    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return;
    }

    const isActive = activeAlerts.has(rule.field);

    let shouldRaise = false;
    let shouldClear = false;

    if (rule.above !== undefined) {
      shouldRaise = value > rule.above;
      shouldClear = value <= rule.clearAt;
    }

    if (rule.below !== undefined) {
      shouldRaise = value < rule.below;
      shouldClear = value >= rule.clearAt;
    }

    if (!isActive && shouldRaise) {
      activeAlerts.add(rule.field);
      recordAlert(`ALERT: ${rule.label} threshold exceeded`);
    } else if (isActive && shouldClear) {
      activeAlerts.delete(rule.field);
      recordAlert(`CLEARED: ${rule.label} returned to safe range`);
    }
  });

  const banner = document.getElementById('alertBanner');

  if (activeAlerts.size > 0) {
    banner.textContent =
      '⚠️ Active Alerts: ' + [...activeAlerts].join(', ');

    banner.classList.add('active');
  } else {
    banner.textContent = '✅ No active alerts';
    banner.classList.remove('active');
  }
}

// Update dashboard using incoming sensor data
function updateDashboard(data) {
  const temperature = Number(data.temperature);
  const humidity = Number(data.humidity);
  const soil = Number(data.soil_moisture);

  if (
    !Number.isFinite(temperature) ||
    !Number.isFinite(humidity) ||
    !Number.isFinite(soil)
  ) {
    console.log('Invalid sensor payload:', data);
    return;
  }

  document.getElementById('temperature').textContent =
    temperature + ' °C';

  document.getElementById('humidity').textContent =
    humidity + ' %';

  document.getElementById('soil').textContent =
    soil + ' %';

  updateGauge(temperatureGauge, temperature, 50);
  updateGauge(humidityGauge, humidity, 100);
  updateGauge(soilGauge, soil, 100);

  // Add reading to rolling chart
  history.labels.push(new Date().toLocaleTimeString());
  history.temperature.push(temperature);
  history.humidity.push(humidity);
  history.soil.push(soil);

  if (history.labels.length > MAX_POINTS) {
    history.labels.shift();
    history.temperature.shift();
    history.humidity.shift();
    history.soil.shift();
  }

  trendChart.update();

  checkAlerts({
    temperature,
    humidity,
    soil_moisture: soil
  });

  document.getElementById('dataStatus').textContent =
    'Latest sensor update: ' + new Date().toLocaleTimeString();
}

// Connect to HiveMQ
const client = mqtt.connect(BROKER_URL);

let lastMessageTime = 0;

client.on('connect', () => {
  document.getElementById('connection').textContent =
    '🟢 MQTT Connected';

  client.subscribe(TOPIC_TELEMETRY, (error) => {
    if (error) {
      console.error('Subscription failed:', error);
    } else {
      console.log('Telemetry subscribed');
    }
  });

  client.subscribe(TOPIC_STATUS, (error) => {
    if (error) {
      console.error('Status subscription failed:', error);
    }
  });
});

client.on('message', (topic, message) => {
  try {
    const data = JSON.parse(message.toString());

    if (topic === TOPIC_TELEMETRY) {
      lastMessageTime = Date.now();

      document.getElementById('nodeStatus').textContent =
        '🟢 Sensor Node: Online';

      updateDashboard(data);
    }

    if (topic === TOPIC_STATUS) {
      document.getElementById('nodeStatus').textContent =
        data.online
          ? '🟢 Sensor Node: Online'
          : '🔴 Sensor Node: Offline';
    }
  } catch (error) {
    console.error('Invalid MQTT message:', error);
  }
});

client.on('error', (error) => {
  document.getElementById('connection').textContent =
    '🔴 MQTT Error';

  console.error(error);
});

client.on('close', () => {
  document.getElementById('connection').textContent =
    '🔴 MQTT Disconnected';
});

// Detect missing sensor updates
setInterval(() => {
  const now = Date.now();

  if (
    lastMessageTime === 0 ||
    now - lastMessageTime > STALE_AFTER_MS
  ) {
    document.getElementById('dataStatus').textContent =
      '⚠️ Warning: Sensor data is stale';

    document.getElementById('nodeStatus').textContent =
      '🔴 Sensor Node: Offline';
  }
}, 2000);
