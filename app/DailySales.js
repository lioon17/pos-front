import { useEffect, useState } from "react";
import {
    FlatList,
    Modal,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import POSHeader from "../components/POSHeader";

export default function DailySalesScreen() {
  const [sales, setSales] = useState([]);
  const [totals, setTotals] = useState({ count: 0, amount: 0 });
  const [selectedSale, setSelectedSale] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);

  // 📌 LOAD DAILY SALES FROM BACKEND
  useEffect(() => {
    const loadSales = async () => {
      try {
        const response = await fetch("https://pos-dala.vercel.app/api/sales/today");
        const data = await response.json();

        console.log("📌 Daily Sales API:", data);

        if (!data.success) return;

        // Format sales for UI
        const formatted = data.sales.map((s) => ({
          id: s._id,
          time: new Date(s.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          items: s.items.map((i) => ({
            name: i.name,
            quantity: i.qty,
            price: i.price,
          })),
          total: s.total,
          method: s.method,
          printed: true,
          customer: "Walk-in Customer",
          subtotal: s.total,
          tax: 0,
        }));

        setSales(formatted);

        // Summary totals
        const totalAmount = formatted.reduce((sum, s) => sum + s.total, 0);

        setTotals({
          count: formatted.length,
          amount: totalAmount,
        });
      } catch (err) {
        console.log("❌ Load Sales Error:", err);
      }
    };

    loadSales();
  }, []);

  // Header for list
  const renderHeader = () => (
    <View style={{ paddingHorizontal: 16, paddingTop: 120 }}>
      <Text style={styles.pageTitle}>Daily Sales</Text>
      <Text style={styles.dateText}>{new Date().toDateString()}</Text>

      {/* Summary Cards */}
      <View style={styles.cardsRow}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Total Transactions</Text>
          <Text style={styles.cardNumber}>{totals.count}</Text>
          <Text style={styles.cardFooter}>sales today</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Total Revenue</Text>
          <Text style={styles.cardNumber}>
            KES {totals.amount.toFixed(2)}
          </Text>
          <Text style={styles.cardFooter}>today's total</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Sales Transactions</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" />
      <POSHeader />

      {/* MAIN LIST */}
      <FlatList
        data={sales}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.saleRow}
            onPress={() => {
              setSelectedSale(item);
              setShowReceipt(true);
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.saleTime}>{item.time}</Text>
              <Text style={styles.saleCustomer}>Walk-in Customer</Text>
              <Text style={styles.saleItems}>{item.items.length} items</Text>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.saleAmount}>
                KES {item.total.toFixed(2)}
              </Text>
              <Text style={styles.paymentMethod}>
                {item.method.toUpperCase()}
              </Text>

              <Text
                style={[
                  styles.printStatus,
                  {
                    backgroundColor: item.printed
                      ? "rgba(16, 185, 129, 0.15)"
                      : "rgba(234, 179, 8, 0.15)",
                    color: item.printed ? "#059669" : "#B45309",
                  },
                ]}
              >
                {item.printed ? "Printed" : "Pending"}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* RECEIPT MODAL */}
      <Modal visible={showReceipt} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBody}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.receiptTitle}>FABRIKICK COLLECTIONS</Text>
              <Text style={styles.receiptSubtitle}>Receipt</Text>

              <View style={styles.receiptSection}>
                <Text style={styles.receiptLabel}>Customer</Text>
                <Text style={styles.receiptValue}>Walk-in Customer</Text>
              </View>

              {/* Items */}
              <View style={styles.itemsBlock}>
                {selectedSale?.items.map((item, idx) => (
                  <View style={styles.itemRow} key={idx}>
                    <View>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.itemQty}>
                        Qty: {item.quantity}
                      </Text>
                    </View>
                    <Text style={styles.itemTotal}>
                      KES {(item.quantity * item.price).toFixed(2)}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Totals */}
              <View style={styles.totalsBlock}>
                <Text style={styles.totalRow}>
                  Subtotal: KES {selectedSale?.subtotal.toFixed(2)}
                </Text>
                <Text style={styles.totalRow}>Tax: KES 0.00</Text>
                <Text style={styles.grandTotal}>
                  Total: KES {selectedSale?.total.toFixed(2)}
                </Text>
              </View>

              <Text style={styles.paymentMethodFooter}>
                Payment: {selectedSale?.method.toUpperCase()}
              </Text>

              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setShowReceipt(false)}
              >
                <Text style={styles.closeText}>Close</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// (same styles as your original file)


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8faff",
  },

  pageTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1e3a8a",
  },

  dateText: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 20,
  },

  cardsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  card: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 6,
    elevation: 3,
  },

  cardLabel: {
    fontSize: 12,
    color: "#475569",
  },

  cardNumber: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2563eb",
    marginVertical: 6,
  },

  cardFooter: {
    fontSize: 12,
    color: "#94a3b8",
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    color: "#334155",
  },

  saleRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
  },

  saleTime: { fontSize: 13, color: "#64748b" },
  saleCustomer: { fontSize: 16, fontWeight: "600", color: "#0f172a" },
  saleItems: { fontSize: 12, color: "#475569", marginTop: 4 },

  saleAmount: { fontSize: 16, fontWeight: "700", color: "#2563eb" },
  paymentMethod: { fontSize: 13, color: "#64748b" },

  printStatus: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    fontSize: 11,
    fontWeight: "600",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },

  modalBody: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    maxHeight: "90%",
  },

  receiptTitle: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    color: "#1e3a8a",
  },

  receiptSubtitle: {
    textAlign: "center",
    color: "#475569",
    marginBottom: 20,
  },

  receiptSection: { marginBottom: 20 },
  receiptLabel: { color: "#6b7280", fontSize: 12 },
  receiptValue: { fontWeight: "700", fontSize: 16, color: "#111827" },

  itemsBlock: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#e5e7eb", paddingVertical: 10 },

  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  itemName: { fontWeight: "600", fontSize: 14, color: "#111827" },
  itemQty: { fontSize: 12, color: "#6b7280" },
  itemTotal: { fontWeight: "700", fontSize: 14, color: "#1e3a8a" },

  totalsBlock: { marginTop: 20 },
  totalRow: { fontSize: 14, color: "#475569" },
  grandTotal: { fontSize: 18, fontWeight: "700", color: "#2563eb", marginTop: 10 },

  paymentMethodFooter: {
    textAlign: "center",
    marginTop: 16,
    fontSize: 14,
    color: "#475569",
  },

  closeBtn: {
    marginTop: 20,
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 10,
  },

  closeText: { color: "#fff", textAlign: "center", fontWeight: "700" },
});
