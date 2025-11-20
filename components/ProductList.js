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
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  // ============================
  // 🔍 Run search when typing
  // ============================
  useEffect(() => {
    if (!search.trim()) {
      setResults([]); // ⛔ No products displayed
      return;
    }

    const delayDebounce = setTimeout(() => {
      searchProducts(search);
    }, 500); // small delay to prevent spam requests

    return () => clearTimeout(delayDebounce);
  }, [search]);

  // ============================
  // 📡 Search products from backend
  // ============================
  const searchProducts = async (query) => {
    setLoading(true);

    try {
      const res = await fetch(
        `https://pos-dala.vercel.app/api/products?search=${query}`
      );
      const data = await res.json();

      if (data.success) {
        setResults(data.products || []);
      } else {
        setResults([]);
      }
    } catch (err) {
      console.log("❌ Product search error:", err);
      setResults([]);
    }

    setLoading(false);
  };

  // ============================
  // 🎁 Render single product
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
      {/* Search input */}
      <TextInput
        placeholder="Search product to add..."
        placeholderTextColor="#666"
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      {/* Loading spinner */}
      {loading && <ActivityIndicator size="large" color="#1e3a8a" />}

      {/* No products until search */}
      {!loading && results.length === 0 && search.length === 0 && (
        <Text style={styles.infoText}>Search for products to begin</Text>
      )}

      {/* No matching found */}
      {!loading && results.length === 0 && search.length > 0 && (
        <Text style={styles.infoText}>No products found</Text>
      )}

      {/* Display search results */}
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

  infoText: {
    textAlign: "center",
    color: "#64748b",
    marginTop: 20,
    fontSize: 14,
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
    fontWeight: "700",
    fontSize: 16,
  },

  price: {
    marginTop: 6,
    fontSize: 14,
    color: "#334155",
  },

  addBtn: {
    backgroundColor: "#1e3a8a",
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 12,
    alignItems: "center",
  },

  addText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
});
