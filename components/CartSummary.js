import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function CartSummary({
  cart,
  onUpdateQuantity,
  onRemove,
  onCheckout,
}) {
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax = subtotal * 0.16;
  const total = subtotal + tax;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Shopping Cart ({cart.length} items)</Text>
      {cart.length === 0 ? (
        <Text style={styles.empty}>Cart is empty</Text>
      ) : (
        cart.map((item) => (
          <View key={item.id} style={styles.item}>
            <View>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>KES {item.price}</Text>
            </View>
            <View style={styles.qty}>
              <TouchableOpacity
                onPress={() =>
                  onUpdateQuantity(item.id, item.quantity - 1)
                }
              >
                <Text style={styles.qtyBtn}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyText}>{item.quantity}</Text>
              <TouchableOpacity
                onPress={() =>
                  onUpdateQuantity(item.id, item.quantity + 1)
                }
              >
                <Text style={styles.qtyBtn}>+</Text>
              </TouchableOpacity>
            <TouchableOpacity onPress={() => onRemove(item.id)} style={styles.removeBtn}>
              <Ionicons name="trash-outline" size={20} color="#ff3b30" />
            </TouchableOpacity>

            </View>
          </View>
        ))
      )}

      {/* Totals */}
      <View style={styles.summary}>
        <Text style={styles.total}>
          Total: KES {Math.round(total).toLocaleString()}
        </Text>
      </View>
 
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
  },
  title: { fontWeight: "700", marginBottom: 8, fontSize: 16 },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  name: { fontWeight: "600" },
  price: { color: "#777" },
  qty: { flexDirection: "row", alignItems: "center" },
  qtyBtn: { fontSize: 20, marginHorizontal: 8 },
  qtyText: { fontWeight: "600" },
  remove: { color: "red", marginLeft: 8 },
    removeBtn: {
    marginLeft: 8,
    padding: 4,
  },

  empty: { color: "#999", textAlign: "center", padding: 20 },
  summary: {
    borderTopWidth: 1,
    borderColor: "#ddd",
    marginTop: 8,
    paddingTop: 8,
  },
  total: { fontWeight: "700", fontSize: 16 },
  checkoutBtn: {
    backgroundColor: "#007bff",
    padding: 14,
    borderRadius: 10,
    marginTop: 16,
  },
  checkoutText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 16,
  },
});
