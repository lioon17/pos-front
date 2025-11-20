import { Link, useRouter } from "expo-router";
import { useRef, useState } from "react";

import {
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CartSummary from "../components/CartSummary";
import POSHeader from "../components/POSHeader";
import ProductList from "../components/ProductList";



export default function Index() {
  const [cart, setCart] = useState([]);
  const router = useRouter();
  const productListRef = useRef(null);

const handleSearch = (query) => {
  if (productListRef.current?.filterProducts) {
    productListRef.current.filterProducts(query);
  }
};

 


  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, qty) => {
    setCart((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, quantity: Math.max(qty, 1) } : i
      )
    );
  };

  const removeFromCart = (id) =>
    setCart((prev) => prev.filter((i) => i.id !== id));

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <POSHeader />

      {/* Main POS layout container */}
      <View style={styles.contentContainer}>
        {/* Product List (FlatList wrapped safely) */}
        <View style={styles.productListWrapper}>
         <ProductList onAdd={addToCart} ref={productListRef} onSearch={handleSearch} />

        </View>

        {/* Cart Summary */}
        <CartSummary
          cart={cart}
          onUpdateQuantity={updateQuantity}
          onRemove={removeFromCart}
        />
    

        {/* Checkout Button */}
        {cart.length > 0 && (
          <Link
            href={{
              pathname: "/checkout",
              params: { cart: JSON.stringify(cart) },
            }}
            asChild
          >
            <TouchableOpacity style={styles.checkoutBtn}>
              <Text style={styles.checkoutText}>Proceed to Checkout</Text>
            </TouchableOpacity>
          </Link>
        )}

            {/* Daily Sales Button */}
          <Link href="/DailySales" asChild>
            <TouchableOpacity style={styles.salesBtn}>
              <Text style={styles.salesText}>View Daily Sales</Text>
            </TouchableOpacity>
          </Link>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f8f8f8" 
  },

  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 20,
    marginTop:
      Platform.OS === "android"
        ? (StatusBar.currentHeight || 40) + 80
        : 120,
  },

  productListWrapper: {
    flex: 1, 
    marginBottom: 20,
  },

  checkoutBtn: {
    backgroundColor: "#007bff",
    padding: 16,
    borderRadius: 10,
    marginTop: 10,
  },

  checkoutText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 16,
  },
  salesBtn: {
  backgroundColor: "#1e3a8a",
  padding: 14,
  borderRadius: 10,
  marginTop: 10,
},

salesText: {
  color: "#fff",
  textAlign: "center",
  fontSize: 16,
  fontWeight: "bold",
},

});
