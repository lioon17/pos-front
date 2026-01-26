import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProductList({ onAdd }) {
  const [allProducts, setAllProducts] = useState([]); // store all products
  const [results, setResults] = useState([]); // filtered products
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // ============================
  // 📌 FETCH ALL PRODUCTS ONCE
  // ============================
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await fetch("https://pos-dala-wfap.vercel.app/api/products");
      const data = await res.json();

      if (data.success) {
        setAllProducts(data.products);
      }

      setLoading(false);
    } catch (err) {
      console.log("❌ Error loading products:", err);
      setLoading(false);
    }
  };

  // ============================
  // 🔍 FILTER PRODUCTS LOCALLY
  // ============================
  useEffect(() => {
    if (!search.trim()) {
      setResults([]); // show nothing when search is empty
      return;
    }

    const filtered = allProducts.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()),
    );

    setResults(filtered);
  }, [search]);

  // ============================
  // 🎁 RENDER ITEM
  // ============================
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.price}>KES {item.price}</Text>

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() =>
          onAdd({
            id: item._id,
            name: item.name,
            price: item.price,
            quantity: 1,
          })
        }
      >
        <Text style={styles.addText}>+ Add to Cart</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      {/* Search bar */}
      <TextInput
        placeholder="Search product..."
        placeholderTextColor="#666"
        style={styles.search}
        value={search}
        onChangeText={setSearch}
      />

      {/* Loading spinner */}
      {loading && <ActivityIndicator size="large" color="#1e3a8a" />}

      {/* No results */}
      {!loading && results.length === 0 && search.length > 0 && (
        <Text style={styles.info}>No products found.</Text>
      )}

      {!loading && results.length === 0 && search.length === 0 && (
        <Text style={styles.info}>Search to find products…</Text>
      )}

      {/* Display filtered results */}
      <FlatList
        data={results}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    backgroundColor: "#f1f5f9",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  info: {
    textAlign: "center",
    fontSize: 14,
    color: "#64748b",
    marginTop: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
  },
  price: {
    marginTop: 5,
    color: "#334155",
  },
  addBtn: {
    marginTop: 10,
    backgroundColor: "#1e3a8a",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  addText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
