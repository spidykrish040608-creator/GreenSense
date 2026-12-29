import json
import time
import random
import paho.mqtt.client as mqtt

broker = "test.mosquitto.org"
port = 1883
topic = "greensense/kishore/sensors"

client = mqtt.Client(
    mqtt.CallbackAPIVersion.VERSION2
)

client.connect(broker, port, 60)
client.loop_start()

try:
    for i in range(5):
        data = {
            "temperature": round(random.uniform(25, 35), 2),
            "humidity": round(random.uniform(40, 80), 2),
            "soil_moisture": round(random.uniform(20, 70), 2)
        }

        message = json.dumps(data)
        client.publish(topic, message)

        print("Published:", message)
        time.sleep(3)

finally:
    client.loop_stop()
    client.disconnect()
