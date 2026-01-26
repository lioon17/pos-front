// BluetoothPrinter.js
import { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { BleManager } from 'react-native-ble-plx';

const manager = new BleManager();

export default function BluetoothPrinter() {
  const [devices, setDevices] = useState([]);

  useEffect(() => {
    const subscription = manager.onStateChange((state) => {
      if (state === 'PoweredOn') {
        scanForDevices();
        subscription.remove();
      }
    }, true);
  }, []);

  const scanForDevices = () => {
    manager.startDeviceScan(null, null, (error, device) => {
      if (error) {
        console.log('Scan error:', error);
        return;
      }

      if (device?.name && !devices.find((d) => d.id === device.id)) {
        setDevices((prev) => [...prev, device]);
      }
    });

    // Stop scan after 10 seconds
    setTimeout(() => {
      manager.stopDeviceScan();
    }, 10000);
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontWeight: 'bold', fontSize: 18 }}>Discovered BLE Devices:</Text>
      <FlatList
        data={devices}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Text style={{ padding: 10 }}>{item.name} ({item.id})</Text>
        )}
      />
    </View>
  );
}
export async function connectToPrinter(targetName) {
  return new Promise((resolve, reject) => {
    manager.startDeviceScan(null, null, async (error, device) => {
      if (error) {
        manager.stopDeviceScan();
        return reject(error);
      }

      if (device?.name === targetName) {
        manager.stopDeviceScan();
        try {
          const connectedDevice = await device.connect();
          await connectedDevice.discoverAllServicesAndCharacteristics();
          resolve(connectedDevice);
        } catch (err) {
          reject(err);
        }
      }
    });

    // Timeout after 10s
    setTimeout(() => {
      manager.stopDeviceScan();
      reject(new Error("Printer not found"));
    }, 10000);
  });
}

// Send data to printer
export async function writeToPrinter(device, data) {
  const serviceUUID = "0000ffe0-0000-1000-8000-00805f9b34fb"; // Example UUID (common for printers)
  const characteristicUUID = "0000ffe1-0000-1000-8000-00805f9b34fb";

  const base64Data = Buffer.from(data).toString('base64');

  await device.writeCharacteristicWithResponseForService(
    serviceUUID,
    characteristicUUID,
    base64Data
  );
}
