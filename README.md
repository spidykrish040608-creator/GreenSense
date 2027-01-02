# GreenSense – Smart Agriculture Monitoring System

## Mission 3: Live Sensor Monitoring Dashboard

GreenSense is an IoT-based smart agriculture monitoring system designed to monitor important environmental conditions in real time.

## Features

- Live temperature monitoring.
- Live humidity monitoring.
- Live soil moisture monitoring.
- Half-circle sensor gauges.
- Real-time sensor trend chart.
- MQTT broker connection status.
- Sensor node online/offline status.
- Automatic stale-data detection.
- Alert notifications.
- Alert history with raised and cleared events.
- Automatic alert clearing using separate thresholds.

## Technologies Used

- HTML
- CSS
- JavaScript
- Chart.js
- MQTT
- HiveMQ Public Broker
- StackBlitz

## MQTT Configuration

**Broker:** broker.hivemq.com

**WebSocket URL:** wss://broker.hivemq.com:8884/mqtt

**Telemetry Topic:** greensense/kishore/sensors

**Status Topic:** greensense/kishore/status

## Alert Rules

| Sensor | Alert condition | Clear condition |
|---|---|---|
| Temperature | Above 35°C | 33°C or below |
| Humidity | Below 40% | 45% or above |
| Soil Moisture | Below 30% | 35% or above |

## Stale Data Detection

The dashboard checks for incoming sensor readings. If no new reading arrives for 10 seconds, it displays a stale-data warning and marks the sensor node offline.

## Dashboard

The dashboard receives sensor readings through MQTT and updates the gauges, trend chart, connection status and alert history.

## Project Links

**GitHub Repository:**

https://github.com/spidykrish040608-creator/GreenSense-

**Live Dashboard (StackBlitz):**

https://stackblitz.com/edit/vitejs-vite-sztt1hrt

## Testing

The dashboard was tested with:

1. Normal sensor readings.
2. Low soil moisture alert.
3. Alert clearing after soil moisture returned to a safe range.
4. Sensor offline detection after stopping the publisher.
5. Sensor online recovery after restarting the publisher.

## Conclusion

GreenSense demonstrates how IoT, MQTT and real-time web technologies can support smart agriculture through continuous sensor monitoring and automatic alerts.
