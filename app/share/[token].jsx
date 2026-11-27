import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Modal,
  Pressable,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import shareService from "../../services/shareService";

export default function PublicSharePage() {
    const [selectedImage, setSelectedImage] = useState(null);
  const { token } = useLocalSearchParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;

    const fetchSharedContent = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await shareService.getSharedContent(
          Array.isArray(token) ? token[0] : token
        );

        if (!result.success) {
          throw new Error("This sharing link is unavailable.");
        }

        setData(result);
      } catch (err) {
        console.log("Public share error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "This sharing link is invalid or has expired."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSharedContent();
  }, [token]);

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>Loading shared wardrobe...</Text>
      </SafeAreaView>
    );
  }

  if (error || !data) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorIcon}>🔗</Text>
        <Text style={styles.errorTitle}>Link Unavailable</Text>
        <Text style={styles.errorText}>
          {error || "This sharing link could not be found."}
        </Text>
        <Text style={styles.brand}>ClosetAI</Text>
      </SafeAreaView>
    );
  }

  const isFolder = data.targetType === "folder";

  // Folder response contains an array.
  // Item response may contain a single clothing object.
  const clothes = isFolder
    ? data.clothes || []
    : [data.clothes || data.item || data.clothing || {}];

  const folderName = data.folder?.name || "Shared Collection";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.logo}>ClosetAI</Text>
          <Text style={styles.tagline}>A wardrobe worth sharing</Text>
        </View>

        <View style={styles.heading}>
          <Text style={styles.eyebrow}>
            {isFolder ? "SHARED COLLECTION" : "SHARED CLOTHING"}
          </Text>

          <Text style={styles.title}>
            {isFolder ? folderName : clothes[0]?.name || "Shared Clothing"}
          </Text>

          {isFolder && (
            <Text style={styles.subtitle}>
              {data.folder?.category || "Clothing Collection"}
            </Text>
          )}

          <Text style={styles.count}>
            {isFolder
              ? `${data.count ?? clothes.length} items`
              : "1 clothing item"}
          </Text>
        </View>

        <View style={styles.grid}>
          {clothes.map((item, index) => (
            <View key={item._id || index} style={styles.card}>
              {item.imageUrl ? (
                <Pressable onPress={() => setSelectedImage(item.imageUrl)}>
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.image}
                    resizeMode="cover"
                  />
                </Pressable>
              ) : (
                <View style={[styles.image, styles.noImage]}>
                  <Text style={styles.noImageText}>No Image</Text>
                </View>
              )}

              <View style={styles.cardDetails}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {item.name || "Unnamed Clothing"}
                </Text>

                <Text style={styles.itemType}>
                  {item.type || item.category || "Clothing"}
                </Text>

                {item.colour ? (
                  <Text style={styles.itemColour}>Colour: {item.colour}</Text>
                ) : null}

                {item.material ? (
                  <Text style={styles.itemColour}>
                    Material: {item.material}
                  </Text>
                ) : null}

                {item.pattern ? (
                  <Text style={styles.itemColour}>Pattern: {item.pattern}</Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>

        {clothes.length === 0 && (
          <Text style={styles.emptyText}>
            This collection currently has no clothes.
          </Text>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerTitle}>Shared with ClosetAI</Text>
          <Text style={styles.footerText}>
            Organize your wardrobe. Discover your style.
          </Text>
        </View>
      </ScrollView>
      <Modal
        visible={!!selectedImage}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedImage(null)}
      >
        <Pressable
          style={styles.imageModal}
          onPress={() => setSelectedImage(null)}
        >
          <Pressable
            style={styles.imagePreview}
            onPress={(event) => event.stopPropagation()}
          >
            <Image
              source={{ uri: selectedImage }}
              style={styles.expandedImage}
              resizeMode="contain"
            />
          </Pressable>

          <Pressable
            style={styles.modalClose}
            onPress={() => setSelectedImage(null)}
          >
            <Text style={styles.modalCloseText}>✕</Text>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FA",
  },
  scrollContent: {
    paddingBottom: 35,
  },
  center: {
    flex: 1,
    backgroundColor: "#F8F7FA",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  loadingText: {
    marginTop: 15,
    color: "#666",
    fontSize: 15,
  },
  errorIcon: {
    fontSize: 45,
    marginBottom: 15,
  },
  errorTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#292333",
  },
  errorText: {
    marginTop: 10,
    color: "#777",
    textAlign: "center",
    lineHeight: 22,
  },
  brand: {
    marginTop: 25,
    fontSize: 20,
    fontWeight: "bold",
    color: "#8B5CF6",
  },
  header: {
    padding: 22,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEF2",
  },
  logo: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#8B5CF6",
  },
  tagline: {
    color: "#888",
    marginTop: 5,
    fontSize: 12,
  },
  heading: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 20,
  },
  eyebrow: {
    fontSize: 11,
    letterSpacing: 2,
    color: "#8B5CF6",
    fontWeight: "bold",
  },
  title: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#282331",
    marginTop: 9,
  },
  subtitle: {
    fontSize: 14,
    color: "#777",
    marginTop: 7,
  },
  count: {
    fontSize: 13,
    color: "#999",
    marginTop: 9,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 14,
  },
  imageModal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.96)",
    justifyContent: "center",
    alignItems: "center",
  },

  imagePreview: {
    width: "100%",
    height: "85%",
    justifyContent: "center",
    alignItems: "center",
  },

  expandedImage: {
    width: "100%",
    height: "100%",
  },

  modalClose: {
    position: "absolute",
    top: 40,
    right: 22,
    backgroundColor: "#333",
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
  },

  modalCloseText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },
  card: {
    width: "48.5%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#EEEEF2",
  },
  image: {
    width: "100%",
    height: 190,
    backgroundColor: "#F0EFF3",
  },
  noImage: {
    justifyContent: "center",
    alignItems: "center",
  },
  noImageText: {
    color: "#888",
  },
  cardDetails: {
    padding: 12,
  },
  itemName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#292333",
  },
  itemType: {
    fontSize: 12,
    color: "#8B5CF6",
    marginTop: 6,
  },
  itemColour: {
    fontSize: 12,
    color: "#777",
    marginTop: 5,
  },
  emptyText: {
    textAlign: "center",
    color: "#888",
    padding: 25,
  },
  footer: {
    alignItems: "center",
    marginTop: 25,
    padding: 25,
    borderTopWidth: 1,
    borderTopColor: "#EEEEF2",
  },
  footerTitle: {
    fontWeight: "bold",
    fontSize: 17,
    color: "#8B5CF6",
  },
  footerText: {
    color: "#888",
    fontSize: 12,
    marginTop: 7,
    textAlign: "center",
  },
});
