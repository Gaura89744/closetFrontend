import React, { useState } from "react";

import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  Modal,
  Pressable,
} from "react-native";

import ActionMenu from "../common/ActionMenu";

const ClothesCard = ({ item, onDelete, onShare }) => {
  const [showImage, setShowImage] = useState(false);

  const confirmDelete = () => {
    const message = `Are you sure you want to delete "${item.name}"?`;

    const deleteItem = () => {
      onDelete?.(item._id);
    };

    if (Platform.OS === "web") {
      if (window.confirm(message)) {
        deleteItem();
      }
    } else {
      Alert.alert("Confirm Delete", message, [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: deleteItem,
        },
      ]);
    }
  };

  const menuOptions = [
    {
      label: "Share",
      icon: "🔗",
      onPress: () => {
        console.log("SHARE CLICKED:", item);
        onShare?.(item);
      },
    },
    {
      label: "Edit",
      icon: "✏️",
      disabled: true,
    },
    {
      label: "Move to Folder",
      icon: "📁",
      disabled: true,
    },
    {
      label: "Delete",
      icon: "🗑️",
      danger: true,
      onPress: confirmDelete,
    },
  ];

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.itemLabel}>CLOTHING</Text>

        <ActionMenu options={menuOptions} />
      </View>

      <TouchableOpacity activeOpacity={0.9} onPress={() => setShowImage(true)}>
        <Image source={{ uri: item.imageUrl }} style={styles.image} />
      </TouchableOpacity>

      <View style={styles.details}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.type}>{item.type}</Text>
        <Text style={styles.colour}>{item.colour || "No colour"}</Text>
      </View>

      <Modal
        visible={showImage}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowImage(false)}
      >
        <View style={styles.modalContainer}>
          <Pressable
            style={styles.closeButton}
            onPress={() => setShowImage(false)}
          >
            <Text style={styles.closeText}>✕</Text>
          </Pressable>

          <Image
            source={{ uri: item.imageUrl }}
            style={styles.fullImage}
            resizeMode="contain"
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EEEEEE",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  itemLabel: {
    fontSize: 10,
    color: "#999",
    fontWeight: "700",
    letterSpacing: 1,
  },
  image: {
    width: "100%",
    height: 150,
    borderRadius: 10,
    backgroundColor: "#EEEEEE",
    resizeMode: "cover",
  },
  details: {
    marginTop: 10,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
    color: "#222",
  },
  type: {
    marginTop: 4,
    color: "#777",
    fontSize: 13,
  },
  colour: {
    marginTop: 3,
    color: "#999",
    fontSize: 12,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: {
    width: "100%",
    height: "85%",
  },
  closeButton: {
    position: "absolute",
    top: 45,
    right: 25,
    zIndex: 10,
    padding: 12,
    backgroundColor: "#333",
    borderRadius: 25,
  },
  closeText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
  },
});

export default ClothesCard;
