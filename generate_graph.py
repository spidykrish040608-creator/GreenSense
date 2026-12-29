
import random
import matplotlib.pyplot as plt

temperature = []
humidity = []
soil_moisture = []

for i in range(5):
    temperature.append(round(random.uniform(25, 35), 2))
    humidity.append(round(random.uniform(40, 80), 2))
    soil_moisture.append(round(random.uniform(20, 70), 2))

days = [1, 2, 3, 4, 5]

plt.plot(days, temperature, marker='o',
         label='Temperature')

plt.plot(days, humidity, marker='s',
         label='Humidity')

plt.plot(days, soil_moisture, marker='^',
         label='Soil Moisture')

plt.xlabel('Reading Number')
plt.ylabel('Sensor Values')
plt.title('GreenSense - Simulated Sensor Data')
plt.legend()
plt.grid(True)

plt.savefig('graph.png')
plt.show()

print("Graph saved as graph.png")
