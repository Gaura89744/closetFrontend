import React, { useCallback, useState } from "react";

import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  Share,
  Platform,
  Linking,
} from "react-native";
import { useLocalSearchParams, useFocusEffect, router } from "expo-router";
import shareService from "../../../services/shareService";
import clothesService from "../../../services/clothesService";
import ClothesCard from "../../../components/wardrobe/ClothesCard";
import CustomButton from "../../../components/common/CustomButton";
const folderIcons = {
  "t-shirt": "👕",
  tshirt: "👕",
  shirt: "👔",
  shirts: "👔",
  jeans: "👖",
  pants: "👖",
  trousers: "👖",
  shorts: "🩳",
  shoes: "👟",
  sneakers: "👟",
  boots: "🥾",
  kurti: "👗",
  kurta: "👘",
  saree: "🥻",
  dress: "👗",
  jacket: "🧥",
  hoodie: "🧥",
  sweater: "🧶",
  bags: "👜",
  caps: "🧢",
  watches: "⌚",
};

const getFolderIcon = (name) => {
  return folderIcons[name?.toLowerCase().trim()] || "👚";
};
export default function FolderScreen() {
  const params = useLocalSearchParams();

  const folderId = Array.isArray(params.folderId)
    ? params.folderId[0]
    : params.folderId;

  const folderName = Array.isArray(params.folderName)
    ? params.folderName[0]
    : params.folderName || "Folder";

  const category = Array.isArray(params.category)
    ? params.category[0]
    : params.category;

  const [clothes, setClothes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchClothes = useCallback(async () => {
    try {
      setLoading(true);

      const data = await clothesService.getClothesByFolder(folderId);
      setClothes(data.clothes || []);
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Unable to load folder."
      );
    } finally {
      setLoading(false);
    }
  }, [folderId]);

  useFocusEffect(
    useCallback(() => {
      fetchClothes();
    }, [fetchClothes])
  );

  const handleDelete = async (id) => {
    try {
      await clothesService.deleteClothes(id);

      setClothes((previous) => previous.filter((item) => item._id !== id));

      Alert.alert("Success", "Clothing deleted successfully.");
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Unable to delete clothing."
      );
    }
  };
// const handleShareItem = async (item) => {
//   try {
//     const result = await shareService.createItemShare(item._id);

//     const token = result.token || result.share?.token;

//     if (!token) {
//       throw new Error("Backend did not return a share token.");
//     }

//     const shareUrl =
//       Platform.OS === "web"
//         ? `${window.location.origin}/share/${token}`
//         : shareService.getShareUrl(token);

//     const message = `Check out ${item.name} in my ClosetAI wardrobe!\n${shareUrl}`;

//     if (Platform.OS === "web") {
//       // Use the device's native share menu when supported.
//       if (navigator.share) {
//         await navigator.share({
//           title: `Share ${item.name}`,
//           text: `Check out ${item.name} in my ClosetAI wardrobe!`,
//           url: shareUrl,
//         });
//       } else {
//         // Desktop browser fallback: copy the link.
//         await navigator.clipboard.writeText(message);
//         window.alert("Share link copied. You can paste it into WhatsApp.");
//       }
//     } else {
//       // Try opening the WhatsApp app directly on Android.
//       try {
//         const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(
//           message
//         )}`;

//         await Linking.openURL(whatsappUrl);
//       } catch (whatsappError) {
//         // If WhatsApp is unavailable, show Android's share menu.
//         await Share.share({
//           message,
//           title: `Share ${item.name}`,
//         });
//       }
//     }
//   } catch (error) {
//     console.log("ITEM SHARING ERROR:", error);

//     Alert.alert(
//       "Sharing Failed",
//       error.response?.data?.message ||
//         error.message ||
//         "Unable to share clothing."
//     );
//   }
// };
const handleShareItem = async (item) => {
  try {
    const result = await shareService.createItemShare(item._id);

    const token = result.token || result.share?.token;

    if (!token) {
      throw new Error("Backend did not return a share token.");
    }

    const shareUrl = shareService.getShareUrl(token);

    const message = `Check out ${item.name} in my ClosetAI wardrobe!\n${shareUrl}`;

    await Share.share(
      {
        message,
        title: `Share ${item.name}`,
      },
      {
        dialogTitle: "Share clothing with",
      }
    );
  } catch (error) {
    console.log("ITEM SHARING ERROR:", error);

    Alert.alert(
      "Sharing Failed",
      error.response?.data?.message ||
        error.message ||
        "Unable to share clothing."
    );
  }
};
  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#222" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.folderEmoji}>{getFolderIcon(folderName)}</Text>

        <Text style={styles.heading}>{folderName}</Text>
      </View>
      <Text style={styles.subtitle}>{clothes.length} clothing items</Text>

      <CustomButton
        title="+ Add Clothes to This Folder"
        onPress={() =>
          router.push({
            pathname: "/clothes/add-clothes",
            params: {
              category,
              folderId,
            },
          })
        }
      />

      <FlatList
        data={clothes}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={{
          justifyContent: "space-between",
        }}
        renderItem={({ item }) => (
          <ClothesCard
            item={item}
            onDelete={handleDelete}
            onShare={handleShareItem}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            This folder is empty. Add your first clothing item.
          </Text>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7F4",
    padding: 20,
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  heading: {
    fontSize: 25,
    fontWeight: "900",
    color: "#222",
  },

  subtitle: {
    color: "#888",
    marginTop: 8,
    marginBottom: 20,
  },

  list: {
    paddingTop: 20,
    paddingBottom: 30,
  },

  empty: {
    textAlign: "center",
    color: "#888",
    marginTop: 40,
    fontSize: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 25,
    marginBottom: 8,
    gap: 12,
  },

  folderEmoji: {
    fontSize: 35,
  },

  folderImage: {
    width: 55,
    height: 55,
    borderRadius: 12,
    backgroundColor: "#EEEEEE",
  },

  folderImagePlaceholder: {
    width: 55,
    height: 55,
    borderRadius: 12,
    backgroundColor: "#EEEEEE",
    justifyContent: "center",
    alignItems: "center",
  },
});
