import React, { useCallback, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  TextInput,
  Platform,
  Share,
} from "react-native";

import { useLocalSearchParams, useFocusEffect, router } from "expo-router";
import shareService from "../../services/shareService";
import ActionMenu from "../../components/common/ActionMenu";
import clothesService from "../../services/clothesService";
import folderService from "../../services/folderService";
import ClothesCard from "../../components/wardrobe/ClothesCard";
import CustomButton from "../../components/common/CustomButton";
export default function CategoryScreen() {
  const params = useLocalSearchParams();

  const category = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  console.log("CURRENT CATEGORY:", category);
  const [clothes, setClothes] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [creatingFolder, setCreatingFolder] = useState(false);
  // const categoryIcons = {
  //   Shirts: "👕",
  //   Pants: "👖",
  //   Jeans: "👖",
  //   Dresses: "👗",
  //   Shoes: "👟",
  //   Jackets: "🧥",
  //   Accessories: "👜",
  // };

  // Add or change clothing icons here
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

// const handleShareItem = async (item) => {
//   try {
//     console.log("ITEM RECEIVED:", item);
//     console.log("ITEM ID:", item?._id);

//     const result = await shareService.createItemShare(item._id);

//     console.log("SHARE API RESPONSE:", result);

//     const token = result.token || result.share?.token;

//     if (!token) {
//       throw new Error("Backend did not return a share token.");
//     }

//     const shareUrl = shareService.getShareUrl(token);

//     console.log("SHARE URL:", shareUrl);

//     await Share.share({
//       message: `Check out ${item.name} in my ClosetAI wardrobe!\n${shareUrl}`,
//       title: `Share ${item.name}`,
//     });
//   } catch (error) {
//     console.log("ITEM SHARING ERROR:", error.response?.data || error);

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
const handleShareFolder = async (folder) => {
  try {
    const result = await shareService.createFolderShare(folder._id);

    const token = result.token || result.share?.token;

    if (!token) {
      throw new Error("Backend did not return a share token.");
    }

    const shareUrl = shareService.getShareUrl(token);

    await Share.share({
      message: `Check out my ${folder.name} collection on ClosetAI!\n${shareUrl}`,
      title: `Share ${folder.name}`,
    });
  } catch (error) {
    console.log("Folder sharing error:", error);

    Alert.alert(
      "Sharing Failed",
      error.response?.data?.message ||
        error.message ||
        "Unable to share folder."
    );
  }
};

  const getFolderIcon = (folderName) => {
    const name = folderName?.toLowerCase().trim();

    return folderIcons[name] || "👚";
  };
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [clothesData, foldersData] = await Promise.all([
        clothesService.getClothesByCategory(category),
        folderService.getFoldersByCategory(category),
      ]);

      setClothes(clothesData.clothes || []);
      setFolders(foldersData.folders || []);
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Unable to load wardrobe."
      );
    } finally {
      setLoading(false);
    }
  }, [category]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const handleCreateFolder = async () => {
    const trimmedName = newFolderName.trim();

    if (!trimmedName) {
      Alert.alert("Missing Name", "Enter a folder name.");
      return;
    }

    try {
      setCreatingFolder(true);

      await folderService.createFolder(trimmedName, category);

      setNewFolderName("");
      setShowCreateFolder(false);

      await fetchData();

      Alert.alert("Success", "Folder created successfully.");
    } catch (error) {
      Alert.alert(
        "Unable to Create Folder",
        error.response?.data?.message || error.message
      );
    } finally {
      setCreatingFolder(false);
    }
  };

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
  const performDeleteFolder = async (folder) => {
    try {
      await folderService.deleteFolder(folder._id);
      await fetchData();

      if (Platform.OS === "web") {
        window.alert("Folder deleted successfully.");
      } else {
        Alert.alert("Success", "Folder deleted.");
      }
    } catch (error) {
      const message =
        error.response?.data?.message || "Unable to delete folder.";

      if (Platform.OS === "web") {
        window.alert(message);
      } else {
        Alert.alert("Unable to Delete", message);
      }
    }
  };

  const handleDeleteFolder = (folder) => {
    const message = `Are you sure you want to delete "${folder.name}"?`;

    if (Platform.OS === "web") {
      if (window.confirm(message)) {
        performDeleteFolder(folder);
      }
      return;
    }

    Alert.alert("Delete Folder", message, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => performDeleteFolder(folder),
      },
    ]);
  };
  const uncategorizedClothes = clothes.filter((item) => !item.folderId);
  const renderHeader = () => (
    <View>
      <Text style={styles.heading}>{category}</Text>

      <Text style={styles.subtitle}>{clothes.length} clothing items</Text>

      <CustomButton
        title="+ Add New Clothes"
        onPress={() =>
          router.push({
            pathname: "/clothes/add-clothes",
            params: { category },
          })
        }
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>My Folders</Text>

        <TouchableOpacity
          onPress={() => setShowCreateFolder((previous) => !previous)}
        >
          <Text style={styles.createText}>
            {showCreateFolder ? "Cancel" : "+ New Folder"}
          </Text>
        </TouchableOpacity>
      </View>

      {showCreateFolder && (
        <View style={styles.createBox}>
          <TextInput
            style={styles.folderInput}
            placeholder="Example: Shirts"
            placeholderTextColor="#999"
            value={newFolderName}
            onChangeText={setNewFolderName}
            maxLength={40}
          />

          <TouchableOpacity
            style={styles.createButton}
            onPress={handleCreateFolder}
            disabled={creatingFolder}
          >
            <Text style={styles.createButtonText}>
              {creatingFolder ? "Creating..." : "Create Folder"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {folders.length > 0 ? (
        <View style={styles.folderGrid}>
          {folders.map((folder) => {
            const count = clothes.filter(
              (item) => item.folderId === folder._id
            ).length;

            return (
              <View key={folder._id} style={styles.folderCard}>
                <TouchableOpacity
                  style={styles.folderMain}
                  onPress={() =>
                    router.push({
                      pathname: "/clothes/folder/[folderId]",
                      params: {
                        folderId: folder._id,
                        folderName: folder.name,
                        category,
                      },
                    })
                  }
                >
                  <View style={styles.folderIcon}>
                    <Text style={styles.folderEmoji}>
                      {getFolderIcon(folder.name)}
                    </Text>
                  </View>
                  <Text style={styles.folderName}>{folder.name}</Text>
                  <Text style={styles.folderCount}>{count} items</Text>
                </TouchableOpacity>

                <View style={styles.folderMenu}>
                  <ActionMenu
                    options={[
                      {
                        label: "Share Folder",
                        icon: "🔗",
                        onPress: () => handleShareFolder(folder),
                      },
                      {
                        label: "Rename Folder",
                        icon: "✏️",
                        disabled: true,
                      },
                      {
                        label: "Delete Folder",
                        icon: "🗑️",
                        danger: true,
                        onPress: () => handleDeleteFolder(folder),
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={styles.noFolders}>
          No folders yet. Create one to organize your clothes.
        </Text>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Uncategorized</Text>
        <Text style={styles.countText}>
          {uncategorizedClothes.length} items
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#222" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={uncategorizedClothes}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: "flex-start" }}
        renderItem={({ item }) => (
          <ClothesCard
            item={item}
            onDelete={handleDelete}
            onShare={handleShareItem}
          />
        )}
        ListHeaderComponent={renderHeader()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No uncategorized clothes in this category.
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
    paddingHorizontal: 20,
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  list: {
    paddingTop: 20,
    paddingBottom: 40,
  },

  heading: {
    fontSize: 25,
    fontWeight: "900",
    marginTop: 20,
    color: "#222",
  },

  subtitle: {
    color: "#888",
    marginTop: 7,
    marginBottom: 18,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 28,
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#222",
  },

  createText: {
    color: "#333",
    fontWeight: "700",
  },

  createBox: {
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
  },

  folderInput: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 9,
    padding: 12,
    color: "#222",
  },

  createButton: {
    backgroundColor: "#222",
    padding: 12,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 10,
  },

  createButtonText: {
    color: "#FFF",
    fontWeight: "700",
  },

  folderGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  folderCard: {
    width: "47%",
    backgroundColor: "#FFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E7E3DC",
    overflow: "hidden",
  },

  folderMain: {
    padding: 16,
  },

  folderIcon: {
    width: 65,
    height: 65,
    borderRadius: 16,
    backgroundColor: "#F5F0E8",
    justifyContent: "center",
    alignItems: "center",
  },

  folderEmoji: {
    fontSize: 36,
  },

  folderName: {
    fontSize: 15,
    fontWeight: "800",
    color: "#222",
  },

  folderCount: {
    fontSize: 12,
    color: "#888",
    marginTop: 5,
  },

  folderMenu: {
    position: "absolute",
    top: 5,
    right: 5,
    zIndex: 2,
  },

  folderMenuText: {
    fontSize: 12,
    color: "#A33",
    fontWeight: "600",
  },

  noFolders: {
    color: "#888",
    fontSize: 13,
    marginTop: 5,
  },

  countText: {
    color: "#888",
    fontSize: 12,
  },

  empty: {
    textAlign: "center",
    color: "#888",
    marginTop: 20,
    fontSize: 13,
  },
});
