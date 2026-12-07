import { StyleSheet, Text, View } from "react-native";

export function OrderBanner({ eta }: { eta: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your beans are on the way</Text>
      <Text style={styles.subtitle}>Arriving {eta}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#2F5D50",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  title: {
    color: "#F6F1E7",
    fontSize: 17,
    fontWeight: "700",
    fontFamily: "Fraunces",
  },
  subtitle: {
    marginTop: 4,
    color: "#D7E3DE",
    fontSize: 13,
  },
});
