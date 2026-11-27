import React, { useCallback, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";

import { router, useFocusEffect } from "expo-router";

import { useAuth } from "../../context/authContext";
import clothesService from "../../services/clothesService";

import CustomButton from "../../components/common/CustomButton";
import categories from "../../constants/categories";

export default function Home() {
  const { user, logout } = useAuth();

  const [clothes, setClothes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchClothes = useCallback(async () => {
    try {
      const data = await clothesService.getClothes();
      setClothes(data.clothes || []);
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Unable to load wardrobe."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchClothes();
    }, [fetchClothes])
  );

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/(auth)/login");
    } catch (error) {
      Alert.alert("Error", "Unable to logout. Please try again.");
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>ClosetAI.</Text>
          <Text style={styles.greeting}>Hello, {user?.name || "there"} 👋</Text>
          <Text style={styles.subtitle}>Your personal wardrobe space.</Text>
        </View>

        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Your Style, Your Closet.</Text>
        <Text style={styles.bannerSubtitle}>
          Keep all your favourite clothes organised in one place.
        </Text>

        <CustomButton
          title="+ Add New Clothes"
          onPress={() => router.push("/clothes/add-clothes")}
        />
      </View>

      <View style={styles.stats}>
        <Text style={styles.statNumber}>
          {loading ? "..." : clothes.length}
        </Text>
        <Text style={styles.statLabel}>Total clothing items</Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>My Categories</Text>

        <TouchableOpacity onPress={() => router.push("/(tabs)/wardrobe")}>
          <Text style={styles.seeAll}>See all</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#222" />
      ) : (
        categories.map((item) => {
          const count = clothes.filter(
            (cloth) => cloth.category === item.name
          ).length;

          return (
            <TouchableOpacity
              key={item.name}
              style={styles.category}
              onPress={() =>
                router.push({
                  pathname: "/clothes/[category]",
                  params: { category: item.name },
                })
              }
            >
              <Text style={styles.categoryIcon}>{item.icon}</Text>

              <View style={{ flex: 1 }}>
                <Text style={styles.categoryName}>{item.name}</Text>
                <Text style={styles.categoryCount}>{count} items</Text>
              </View>

              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          );
        })
      )}

      <View style={{ height: 35 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7F4",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 35,
    marginBottom: 25,
  },
  logo: {
    fontSize: 27,
    fontWeight: "900",
    color: "#222",
  },
  greeting: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 18,
    color: "#333",
  },
  subtitle: {
    color: "#888",
    marginTop: 5,
  },
  logout: {
    color: "#B33B3B",
    fontWeight: "700",
  },
  banner: {
    backgroundColor: "#E9E3D8",
    borderRadius: 18,
    padding: 22,
    marginBottom: 22,
  },
  bannerTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#222",
  },
  bannerSubtitle: {
    color: "#666",
    marginTop: 9,
    lineHeight: 21,
  },
  stats: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: "#EEEEEE",
  },
  statNumber: {
    fontSize: 30,
    fontWeight: "800",
    color: "#222",
  },
  statLabel: {
    color: "#888",
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  seeAll: {
    color: "#777",
    fontWeight: "600",
  },
  category: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 15,
    marginBottom: 11,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EEEEEE",
  },
  categoryIcon: {
    fontSize: 30,
    marginRight: 15,
  },
  categoryName: {
    fontWeight: "700",
    fontSize: 15,
  },
  categoryCount: {
    color: "#888",
    fontSize: 12,
    marginTop: 4,
  },
  arrow: {
    fontSize: 25,
    color: "#888",
  },
});
