import React from "react";

import { View, Text, StyleSheet, ScrollView } from "react-native";

import { router } from "expo-router";

import CategoryCard from "../../components/wardrobe/CategoryCard";
import CustomButton from "../../components/common/CustomButton";
import categories from "../../constants/categories";

export default function Wardrobe() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>My Wardrobe</Text>

      <Text style={styles.subtitle}>Explore your clothing collection.</Text>

      <CustomButton
        title="+ Add New Clothes"
        onPress={() => router.push("/clothes/add-clothes")}
      />

      <Text style={styles.sectionTitle}>Categories</Text>

      {categories.map((item) => (
        <CategoryCard
          key={item.name}
          item={item}
          onPress={() =>
            router.push({
              pathname: "/clothes/[category]",
              params: { category: item.name },
            })
          }
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7F4",
    padding: 20,
  },
  heading: {
    fontSize: 27,
    fontWeight: "900",
    color: "#222",
    marginTop: 40,
  },
  subtitle: {
    color: "#888",
    marginTop: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginTop: 30,
    marginBottom: 18,
  },
});
