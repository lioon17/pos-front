import { Alert, Platform, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
 

export default function ReceiptView({ transaction, onDone }) {
  const handlePrint = () => {
    Alert.alert("Print Receipt", "Printing feature will be added soon.");
  };

  const subtotal = transaction.amount / 1.16;
  const tax = transaction.amount - subtotal;

  return (
 

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          alignItems: "center",
          paddingBottom: 100,
          marginTop:
            Platform.OS === "android"
              ? (StatusBar.currentHeight || 30) + 10
              : 40, 
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.storeTitle}>FABRIKICK COLLECTIONS</Text>
        <Text style={styles.storeSubtitle}>Official Receipt</Text>

        <View style={styles.successBox}>
          <Text style={styles.successIcon}>✓</Text>
          <Text style={styles.successTitle}>Payment Successful!</Text>
          <Text style={styles.transactionId}>Transaction ID: {transaction.id}</Text>
        </View>

        <View style={styles.receiptCard}>
          <Text style={styles.receiptTitle}>RECEIPT</Text>

          {transaction.items?.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <Text style={styles.itemName}>{item.name} x{item.quantity}</Text>
              <Text style={styles.itemAmount}>
                KES {(item.price * item.quantity).toLocaleString()}
              </Text>
            </View>
          ))}

          <View style={styles.sectionDivider} />
          <View style={styles.itemRow}>
            <Text style={styles.itemLabel}>Subtotal:</Text>
            <Text style={styles.itemAmount}>KES {subtotal.toLocaleString()}</Text>
          </View>
          <View style={styles.itemRow}>
            <Text style={styles.itemLabel}>Tax (16%):</Text>
            <Text style={styles.itemAmount}>KES {tax.toLocaleString()}</Text>
          </View>
          <View style={styles.itemRow}>
            <Text style={[styles.itemLabel, styles.boldText]}>TOTAL:</Text>
            <Text style={[styles.itemAmount, styles.boldText]}>
              KES {transaction.amount.toLocaleString()}
            </Text>
          </View>

          <View style={styles.sectionDivider} />
          <View style={styles.itemRow}>
            <Text style={styles.itemLabel}>Method:</Text>
            <Text style={styles.boldText}>{transaction.method}</Text>
          </View>

          {transaction.phone && (
            <View style={styles.itemRow}>
              <Text style={styles.itemLabel}>Phone:</Text>
              <Text style={styles.itemValue}>{transaction.phone}</Text>
            </View>
          )}

          {transaction.change !== undefined && (
            <View style={styles.itemRow}>
              <Text style={[styles.itemLabel, { color: "#007bff" }]}>Change:</Text>
              <Text style={[styles.itemAmount, { color: "#007bff" }]}>
                KES {transaction.change.toLocaleString()}
              </Text>
            </View>
          )}

          <View style={styles.itemRow}>
            <Text style={styles.itemLabel}>Time:</Text>
            <Text style={styles.itemValue}>
              {new Date(transaction.timestamp).toLocaleTimeString()}
            </Text>
          </View>

          <Text style={styles.thankYou}>Thank you for your purchase!</Text>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.printBtn} onPress={handlePrint}>
            <Text style={styles.printText}>🖨️ Print</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.newSaleBtn} onPress={onDone}>
            <Text style={styles.newSaleText}>New Sale</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.businessFooter}>Business No: 123456</Text>
      </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f8f8f8" },
  storeTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111",
    textAlign: "center",
    marginBottom: 2,
    textTransform: "uppercase",
    fontStyle: "italic",
  },
  storeSubtitle: {
    fontSize: 13,
    color: "#666",
    textAlign: "center",
    marginBottom: 10,
  },
  successBox: { alignItems: "center", marginBottom: 16 },
  successIcon: { fontSize: 48, color: "#28a745", marginBottom: 8 },
  successTitle: { fontWeight: "700", fontSize: 20, color: "#28a745" },
  transactionId: { fontSize: 12, color: "#666", marginTop: 4 },
  receiptCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    width: "100%",
    padding: 16,
    marginVertical: 12,
  },
  receiptTitle: {
    textAlign: "center",
    fontWeight: "700",
    borderBottomWidth: 1,
    borderColor: "#ddd",
    paddingBottom: 8,
    marginBottom: 8,
  },
  itemRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 4 },
  itemName: { fontSize: 13, color: "#111" },
  itemLabel: { fontSize: 12, color: "#555" },
  itemAmount: { fontSize: 12, color: "#111" },
  itemValue: { fontSize: 12, color: "#111" },
  boldText: { fontWeight: "700" },
  sectionDivider: { borderTopWidth: 1, borderStyle: "dashed", borderColor: "#ccc", marginVertical: 8 },
  thankYou: {
    textAlign: "center",
    color: "#888",
    fontSize: 12,
    borderTopWidth: 1,
    borderColor: "#ccc",
    marginTop: 12,
    paddingTop: 8,
  },
  buttonRow: { flexDirection: "row", gap: 12, width: "100%" },
  printBtn: {
    flex: 1,
    backgroundColor: "#6c757d",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  newSaleBtn: {
    flex: 1,
    backgroundColor: "#007bff",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  printText: { color: "#fff", fontWeight: "600" },
  newSaleText: { color: "#fff", fontWeight: "600" },
  businessFooter: {
    textAlign: "center",
    marginTop: 16,
    fontSize: 12,
    color: "#444",
    fontWeight: "600",
  },
});
