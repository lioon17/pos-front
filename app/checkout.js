import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CheckoutFlow from "../components/CheckoutFlow";
import POSHeader from "../components/POSHeader";
import ReceiptView from "../components/ReceiptView";

export default function Checkout() {
  const { cart } = useLocalSearchParams();
  const parsedCart = JSON.parse(cart || "[]");
  const [completedTransaction, setCompletedTransaction] = useState(null);

  const handleComplete = (transaction) => setCompletedTransaction(transaction);
  const handleDone = () => router.replace("/");

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* FIX: HEADER FLOATS OVER CONTENT */}
      <POSHeader />

      {/* FIX: CONTENT STARTS *BELOW* THE HEADER */}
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
            completedTransaction={completedTransaction}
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
        ? (StatusBar.currentHeight || 40) + 80 // SAME OFFSET AS index.js
        : 120, // SAME FOR iOS
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
});
