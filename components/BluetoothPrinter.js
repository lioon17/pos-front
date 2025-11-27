import EscPosEncoder from "esc-pos-encoder";
import BluetoothSerial from "react-native-bluetooth-serial-next";

export async function connectToPrinter(printerName = "MTP-II") {
  try {
    // Ensure Bluetooth is enabled
    const isEnabled = await BluetoothSerial.isEnabled();
    if (!isEnabled) {
      await BluetoothSerial.enable();
    }

    // List already paired devices
    const devices = await BluetoothSerial.list();

    // Try to find the printer
    const device = devices.find((d) => d.name === printerName);

    if (!device) throw new Error("Printer not found: " + printerName);

    // Connect to the printer
    const connected = await BluetoothSerial.connect(device.id);
    if (!connected) throw new Error("Failed to connect to printer");

    return device;
  } catch (err) {
    console.error("Bluetooth printer connection error:", err);
    throw err;
  }
}

export async function printReceipt(transaction, device) {
  try {
    const encoder = new EscPosEncoder();
    const result = encoder
      .initialize()
      .align("center")
      .bold(true)
      .line("FABRIKICK COLLECTIONS")
      .bold(false)
      .line("-----------------------------")
      .line(`Receipt: ${transaction.transactionId}`)
      .line(new Date(transaction.timestamp).toLocaleString())
      .line("")
      .align("left")
      .bold(true)
      .line("Items:")
      .bold(false);

    transaction.items.forEach((item) => {
      result.line(`${item.name} x${item.qty} - KES ${item.qty * item.price}`);
    });

    result
      .line("-----------------------------")
      .bold(true)
      .line(`TOTAL: KES ${transaction.total}`)
      .bold(false)
      .line(`Method: ${transaction.method}`)
      .line("")
      .align("center")
      .line("Thank you for shopping!")
      .newline()
      .cut();

    const data = result.encode();

    await BluetoothSerial.write(Uint8Array.from(data));
  } catch (err) {
    console.error("Error printing receipt:", err);
  }
}
