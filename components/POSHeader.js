import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function POSHeader() {
  const insets = useSafeAreaInsets();   // ⭐ Automatically gets device safe area

  return (
    <BlurView
      intensity={60}
      tint="dark"
      style={[styles.header, { paddingTop: insets.top + 10 }]} // ⭐ FIXED
    >
      <View style={styles.leftSection}>
        <Ionicons name="watch-outline" size={22} color="#fff" />
        <Text style={styles.headerText}>FABRIKICK COLLECTIONS</Text>
      </View>

      <Text style={styles.status}>Online</Text>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
  },
  status: {
    color: "#0f0",
    fontSize: 12,
    fontWeight: "600",
  },
});
