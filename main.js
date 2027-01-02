import './style.css';
import Chart from 'chart.js/auto';
import mqtt from 'mqtt';

document.querySelector('#app').innerHTML = `
  <header>
    <h1>🌱 GreenSense</h1>
    <p>Smart Agriculture Monitoring System</p>
    <p id="connection">Demo Mode</p>
  </header>

  <main class="container">
    <section class="cards">
      <article class="card">
        <h3>🌡️ Temperature</h3>
        <div class="value" id="temperature">28 °C</div>
        <p>Air temperature</p>
      </article>

      <article class="card">
        <h3>💧 Humidity</h3>
        <div class="value" id="humidity">67 %</div>
        <p>Air humidity</p>
      </article>

      <article class="card">
        <h3>🌱 Soil Moisture</h3>
        <div class="value" id="soil">43 %</div>
        <p>Soil water level</p>
      </article>
    </section>

    <div class="status" id="status">
      Soil Status: Sufficient
    </div>

    <h2>Sensor Monitoring Chart</h2>
    <canvas id="sensorChart"></canvas>
  </main>
`;
const ctx = document.getElementById('sensorChart');

const sensorChart = new Chart(ctx, {
  type: 'bar',

  data: {
    labels: ['Temperature', 'Humidity', 'Soil Moisture'],

    datasets: [{
      label: 'Sensor Readings',
      data: [28, 67, 43],
      backgroundColor: [
        '#e69b45',
        '#4299e1',
        '#38a169'
      ]
    }]
  },

  options: {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true
      }
    }
  }
});
const broker = 'wss://broker.hivemq.com:8884/mqtt';

const client = mqtt.connect(broker);

client.on('connect', () => {
  document.getElementById('connection').textContent =
    'MQTT Connected';

  client.subscribe('greensense/kishore/sensors');
});

client.on('error', (error) => {
  console.log('MQTT Error:', error);
});
client.on('message', (topic, message) => {
  try {
    const data = JSON.parse(message.toString());

    document.getElementById('temperature').textContent =
      data.temperature + ' °C';

    document.getElementById('humidity').textContent =
      data.humidity + ' %';

    document.getElementById('soil').textContent =
      data.soil_moisture + ' %';

    sensorChart.data.datasets[0].data = [
      data.temperature,
      data.humidity,
      data.soil_moisture
    ];

    sensorChart.update();

    document.getElementById('status').textContent =
      data.soil_moisture >= 40
        ? 'Soil Status: Sufficient'
        : 'Soil Status: Low';

  } catch (error) {
    console.log('Invalid sensor data:', error);
  }
});
