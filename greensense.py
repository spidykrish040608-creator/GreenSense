import random
import json

print("GREEN SENSE PROJECT")
print("-------------------")

for i in range(5):

    temperature = round(random.uniform(20, 40), 2)
    humidity = round(random.uniform(40, 90), 2)
    soil_moisture = round(random.uniform(20, 80), 2)

    sensor_data = {
        "temperature": temperature,
        "humidity": humidity,
        "soil_moisture": soil_moisture
    }

    print("Reading", i + 1)
    print(json.dumps(sensor_data))
