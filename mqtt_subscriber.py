
import paho.mqtt.client as mqtt

broker = "test.mosquitto.org"
port = 1883
topic = "greensense/kishore/sensors"

def on_connect(client, userdata, flags, reason_code, properties):
    if reason_code == 0:
        print("Connected to MQTT broker!")
        client.subscribe(topic)
    else:
        print("Connection failed:", reason_code)

def on_message(client, userdata, message):
    print("Received sensor data:")
    print(message.payload.decode())

client = mqtt.Client(
    mqtt.CallbackAPIVersion.VERSION2
)

client.on_connect = on_connect
client.on_message = on_message

print("Waiting for sensor data...")

client.connect(broker, port, 60)
client.loop_forever()
