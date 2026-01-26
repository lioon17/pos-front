import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CheckoutFlow({ cart, onComplete }) {
  const [step, setStep] = useState("payment-method");
  const [mpesaPhone, setMpesaPhone] = useState("");
  const [mpesaCode, setMpesaCode] = useState("");
  const [verifying, setVerifying] = useState(false);

  // CASH PAYMENT STATES
  const [cashGiven, setCashGiven] = useState("");

  // 💰 Amount calc (rounded for STK)
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const tax = subtotal * 0.16;
  const total = Math.round(subtotal + tax);

  // 🔵 STK PUSH FUNCTION
  const sendSTKPush = async () => {
    if (!mpesaPhone) {
      Alert.alert("Error", "Please enter phone number");
      return;
    }

    try {
      setStep("processing");

      const response = await fetch(
        "https://pos-dala-wfap.vercel.app/api/mpesa/stk",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: mpesaPhone,
            amount: total,
            items: cart,
          }),
        },
      );

      const data = await response.json();
      console.log("🔵 Mobile STK Response:", data);

      if (data.ResponseCode === "0") {
        setTimeout(() => {
          setStep("verify-payment");
        }, 1500);
      } else {
        Alert.alert(
          "STK Error",
          data.errorMessage || "Failed to initiate STK push",
        );
        setStep("mpesa");
      }
    } catch (err) {
      console.log("❌ STK Push Error:", err);
      Alert.alert("Error", "Unable to send STK push.");
      setStep("mpesa");
    }
  };

  // 🟢 VERIFY PAYMENT FUNCTION → calls /api/mpesa/verify
  const verifyPayment = async () => {
    if (!mpesaCode) {
      Alert.alert("Error", "Please enter the MPesa confirmation code");
      return;
    }

    try {
      setVerifying(true);

      const response = await fetch(
        "https://pos-dala-wfap.vercel.app/api/mpesa/verify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mpesaReceipt: mpesaCode, // ONLY field backend needs
          }),
        },
      );

      const data = await response.json();
      console.log("🟢 Verify Response:", data);

      if (!data.success) {
        Alert.alert("Verification Failed", data.message || "Payment not found");
        return;
      }

      onComplete({
        id: data.transaction.transactionId,
        mpesaReceipt: data.transaction.mpesaReceipt,
        amount: data.transaction.amount,
        status: data.transaction.status,
        phone: data.transaction.phone,
        method: "mpesa",
        timestamp: data.transaction.timestamp,
        items: data.transaction.items,
      });
    } catch (err) {
      console.log("❌ Verify Error:", err);
      Alert.alert("Error", "Could not verify MPesa payment");
    } finally {
      setVerifying(false);
    }
  };

  // 💵 CASH PAYMENT HANDLER
  const handleCashPayment = async () => {
    const cash = Number(cashGiven);

    if (!cashGiven || isNaN(cash)) {
      Alert.alert("Error", "Please enter the cash amount received.");
      return;
    }

    if (cash < total) {
      Alert.alert("Insufficient Cash", `Total due: KES ${total}`);
      return;
    }

    const change = cash - total;

    try {
      const response = await fetch(
        "https://pos-dala-wfap.vercel.app/api/transactions",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            transactionId: "CASH-" + Date.now(),
            method: "cash",
            total: total,
            items: cart.map((item) => ({
              name: item.name,
              qty: item.quantity,
            })),
          }),
        },
      );

      const data = await response.json();
      console.log("🟢 Cash Transaction Saved:", data);

      if (!data.success) {
        Alert.alert("Error", "Failed to save transaction.");
        return;
      }

      onComplete({
        id: data.id,
        method: "cash",
        amount: total,
        cashGiven: cash,
        change,
        items: cart,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      console.log("❌ Cash Payment Error:", err);
      Alert.alert("Error", "Could not save transaction.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View>
        {/* ───────────── PAYMENT METHOD ───────────── */}
        {step === "payment-method" && (
          <View>
            <Text style={styles.title}>Select Payment Method</Text>

            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={() => setStep("mpesa")}
            >
              <Text style={styles.btnText}>📱 M-Pesa STK Push</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnSecondary}
              onPress={() => setStep("cash")}
            >
              <Text style={styles.btnText}>💵 Cash Payment</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ───────────── CASH PAYMENT STEP ───────────── */}
        {step === "cash" && (
          <View>
            <Text style={styles.title}>Cash Payment</Text>

            <Text style={styles.amount}>
              Amount Due: KES {total.toLocaleString()}
            </Text>

            <TextInput
              placeholder="Enter cash received"
              keyboardType="numeric"
              value={cashGiven}
              onChangeText={setCashGiven}
              style={styles.input}
            />

            <View style={styles.row}>
              <TouchableOpacity
                style={styles.btnSecondary}
                onPress={() => setStep("payment-method")}
              >
                <Text style={styles.btnText}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={handleCashPayment}
              >
                <Text style={styles.btnText}>Complete Sale</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ───────────── MPESA PAYMENT STEP ───────────── */}
        {step === "mpesa" && (
          <View>
            <Text style={styles.title}>M-Pesa Payment</Text>
            <Text style={styles.amount}>
              Amount Due: KES {total.toLocaleString()}
            </Text>

            <TextInput
              placeholder="2547XXXXXXXX"
              keyboardType="number-pad"
              value={mpesaPhone}
              onChangeText={setMpesaPhone}
              style={styles.input}
            />

            <View style={styles.row}>
              <TouchableOpacity
                style={styles.btnSecondary}
                onPress={() => setStep("payment-method")}
              >
                <Text style={styles.btnText}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.btnPrimary} onPress={sendSTKPush}>
                <Text style={styles.btnText}>Send STK Push</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ───────────── PROCESSING STEP ───────────── */}
        {step === "processing" && (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#007bff" />
            <Text style={styles.loading}>Waiting for payment...</Text>
          </View>
        )}

        {/* ───────────── VERIFY PAYMENT STEP ───────────── */}
        {step === "verify-payment" && (
          <View>
            <Text style={styles.title}>Payment Verification</Text>
            <Text style={styles.subtitle}>
              Enter the MPesa confirmation code sent via SMS.
            </Text>

            <TextInput
              placeholder="MPESA CODE (e.g. QBC123XYZ)"
              style={styles.input}
              value={mpesaCode}
              onChangeText={setMpesaCode}
              autoCapitalize="characters"
            />

            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={verifyPayment}
              disabled={verifying}
            >
              <Text style={styles.btnText}>
                {verifying ? "Verifying..." : "Complete Checkout"}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f9f9f9" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 10 },
  subtitle: { color: "#555", marginBottom: 15 },
  amount: { fontSize: 18, fontWeight: "600", marginVertical: 10 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  btnPrimary: {
    backgroundColor: "#007bff",
    padding: 14,
    borderRadius: 10,
    marginTop: 10,
    alignItems: "center",
  },
  btnSecondary: {
    backgroundColor: "#bbb",
    padding: 14,
    borderRadius: 10,
    marginTop: 10,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  center: { alignItems: "center", justifyContent: "center", marginTop: 50 },
  loading: { marginTop: 15, fontSize: 16 },
});
