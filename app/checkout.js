import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import CheckoutFlow from "../components/CheckoutFlow";
import POSHeader from "../components/POSHeader";
import ReceiptView from "../components/ReceiptView";

export default function Checkout() {
  const { cart } = useLocalSearchParams();
  let parsedCart = [];

  try {
    parsedCart = JSON.parse(cart || "[]");
  } catch (e) {
    console.warn("⚠️ Failed to parse cart:", e);
  }

  const [completedTransaction, setCompletedTransaction] = useState(null);

  const handleComplete = (transaction) => {
    setCompletedTransaction(transaction);
  };

  const handleDone = () => {
    router.replace("/");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* Header */}
      <POSHeader />

      {/* Main content */}
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!completedTransaction ? (
          <CheckoutFlow
            cart={parsedCart}
            onComplete={handleComplete}
            onCancel={handleDone}
          />
        ) : (
          <ReceiptView
            transaction={completedTransaction}
            onDone={handleDone}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f8f8",
  },
  scrollArea: {
    flex: 1,
    marginTop:
      Platform.OS === "android"
        ? (StatusBar.currentHeight || 40) + 70
        : 120,
  },
  scrollContent: {
    paddingBottom: 60,
    paddingHorizontal: 16,
  },
});
