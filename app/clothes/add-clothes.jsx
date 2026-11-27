import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  ActivityIndicator,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";

import InputField from "../../components/common/InputField";
import CustomButton from "../../components/common/CustomButton";
import categories from "../../constants/categories";
import clothesService from "../../services/clothesService";
import folderService from "../../services/folderService";

export default function AddClothes() {
  const params = useLocalSearchParams();

  const initialCategory = Array.isArray(params.category)
    ? params.category[0]
    : params.category || "";

  const initialFolderId = Array.isArray(params.folderId)
    ? params.folderId[0]
    : params.folderId || "";

  const [image, setImage] = useState(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [type, setType] = useState("");
  const [colour, setColour] = useState("");
  const [material, setMaterial] = useState("");
  const [pattern, setPattern] = useState("");

  const [folders, setFolders] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState(initialFolderId);

  const [newFolderName, setNewFolderName] = useState("");
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);

  const [loading, setLoading] = useState(false);
  const [loadingFolders, setLoadingFolders] = useState(false);

  // Load folders whenever category changes
  useEffect(() => {
    const fetchFolders = async () => {
      if (!category) {
        setFolders([]);
        setSelectedFolderId("");
        return;
      }

      try {
        setLoadingFolders(true);

        const data = await folderService.getFoldersByCategory(category);
        const fetchedFolders = data.folders || [];

        setFolders(fetchedFolders);

        // Keep the preselected folder only if it belongs to this category
        if (
          selectedFolderId &&
          !fetchedFolders.some((folder) => folder._id === selectedFolderId)
        ) {
          setSelectedFolderId("");
        }
      } catch (error) {
        Alert.alert(
          "Error",
          error.response?.data?.message || "Unable to load folders."
        );
      } finally {
        setLoadingFolders(false);
      }
    };

    fetchFolders();
  }, [category]);

  // Open gallery
 const pickImage = async () => {
   try {
     if (Platform.OS !== "web") {
       const permission =
         await ImagePicker.requestMediaLibraryPermissionsAsync();

       if (!permission.granted) {
         Alert.alert(
           "Permission Required",
           "Please allow gallery access to select a photo."
         );
         return;
       }
     }

     const result = await ImagePicker.launchImageLibraryAsync({
       mediaTypes: ["images"],
       allowsEditing: true,
       aspect: [4, 5],
       quality: 0.8,
     });

     if (!result.canceled && result.assets?.length > 0) {
       setImage(result.assets[0]);
     }
   } catch (error) {
     console.log("Image picker error:", error);
     if (Platform.OS === "web") {
       window.alert("Unable to open image gallery.");
     } else {
       Alert.alert("Error", "Unable to open image gallery.");
     }
   }
 };

  // Open camera
  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow camera access to take a photo."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  // Create a folder
  const handleCreateFolder = async () => {
    const trimmedName = newFolderName.trim();

    if (!trimmedName) {
      Alert.alert("Missing Name", "Please enter a folder name.");
      return;
    }

    if (!category) {
      Alert.alert("Select Category", "Please select a category first.");
      return;
    }

    try {
      setCreatingFolder(true);

      const data = await folderService.createFolder(trimmedName, category);

      const createdFolder = data.folder;

      setFolders((previous) =>
        [...previous, createdFolder].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      );

      setSelectedFolderId(createdFolder._id);
      setNewFolderName("");
      setShowCreateFolder(false);

      Alert.alert("Success", "Folder created and selected.");
    } catch (error) {
      Alert.alert(
        "Unable to Create Folder",
        error.response?.data?.message || error.message
      );
    } finally {
      setCreatingFolder(false);
    }
  };

  // Save clothing
  const handleSave = async () => {
    if (!image || !name.trim() || !category || !type.trim()) {
      Alert.alert(
        "Missing Details",
        "Please add a photo, name, category and type."
      );
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("name", name.trim());
      formData.append("category", category);
      formData.append("type", type.trim());
      formData.append("colour", colour.trim());
      formData.append("material", material.trim());
      formData.append("pattern", pattern.trim());

      // Folder is optional. No folderId means direct category upload.
      if (selectedFolderId) {
        formData.append("folderId", selectedFolderId);
      }

      // const filename =
      //   image.fileName || image.uri.split("/").pop() || "clothing.jpg";

      // const extension = filename.split(".").pop().toLowerCase();

      // const mimeType =
      //   image.mimeType ||
      //   (extension === "png"
      //     ? "image/png"
      //     : extension === "webp"
      //     ? "image/webp"
      //     : "image/jpeg");

      // formData.append("image", {
      //   uri: image.uri,
      //   name: filename,
      //   type: mimeType,
      // });
const filename = image.fileName || image.uri.split("/").pop() || "clothing.jpg";

if (Platform.OS === "web") {
  // Expo Web provides the actual File object on the selected asset.
  if (!image.file) {
    throw new Error(
      "Could not read the selected image. Please choose it again."
    );
  }

  formData.append("image", image.file, filename);
} else {
  const extension = filename.split(".").pop()?.toLowerCase();

  const mimeType =
    image.mimeType ||
    (extension === "png"
      ? "image/png"
      : extension === "webp"
      ? "image/webp"
      : "image/jpeg");

  formData.append("image", {
    uri: image.uri,
    name: filename,
    type: mimeType,
  });
}
      await clothesService.addClothes(formData);

      Alert.alert("Success", "Your clothing has been added to your wardrobe.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Upload Failed",
        error.response?.data?.message ||
          error.message ||
          "Unable to save clothing."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="none"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Add New Clothes</Text>

        <Text style={styles.subtitle}>
          Add a clothing item to your digital wardrobe.
        </Text>

        <View style={styles.photoBox}>
          {image ? (
            <Image source={{ uri: image.uri }} style={styles.preview} />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.cameraIcon}>📸</Text>
              <Text style={styles.placeholderText}>Add clothing photo</Text>
            </View>
          )}
        </View>

        <View style={styles.photoButtons}>
          <TouchableOpacity style={styles.photoButton} onPress={takePhoto}>
            <Text style={styles.photoButtonText}>📷 Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
            <Text style={styles.photoButtonText}>🖼 Choose Photo</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Clothing Category</Text>

        <View style={styles.categoryContainer}>
          {categories.map((item) => (
            <TouchableOpacity
              key={item.name}
              style={[
                styles.categoryButton,
                category === item.name && styles.selectedCategory,
              ]}
              onPress={() => {
                setCategory(item.name);
                setSelectedFolderId("");
              }}
            >
              <Text
                style={[
                  styles.categoryText,
                  category === item.name && styles.selectedCategoryText,
                ]}
              >
                {item.icon} {item.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Folder selection */}
        {category ? (
          <View style={styles.folderSection}>
            <Text style={styles.label}>Save Location</Text>

            <Text style={styles.folderHint}>
              Choose a folder or save directly in {category}.
            </Text>

            <TouchableOpacity
              style={[
                styles.folderOption,
                !selectedFolderId && styles.selectedFolder,
              ]}
              onPress={() => setSelectedFolderId("")}
            >
              <Text
                style={[
                  styles.folderOptionText,
                  !selectedFolderId && styles.selectedFolderText,
                ]}
              >
                📂 Directly in {category}
              </Text>
              {!selectedFolderId && <Text style={styles.checkMark}>✓</Text>}
            </TouchableOpacity>

            {loadingFolders ? (
              <ActivityIndicator color="#222" style={{ marginVertical: 15 }} />
            ) : (
              folders.map((folder) => (
                <TouchableOpacity
                  key={folder._id}
                  style={[
                    styles.folderOption,
                    selectedFolderId === folder._id && styles.selectedFolder,
                  ]}
                  onPress={() => setSelectedFolderId(folder._id)}
                >
                  <Text
                    style={[
                      styles.folderOptionText,
                      selectedFolderId === folder._id &&
                        styles.selectedFolderText,
                    ]}
                  >
                    📁 {folder.name}
                  </Text>

                  {selectedFolderId === folder._id && (
                    <Text style={styles.checkMark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))
            )}

            {showCreateFolder ? (
              <View style={styles.createFolderBox}>
                <TextInput
                  style={styles.folderInput}
                  placeholder="Enter folder name"
                  value={newFolderName}
                  onChangeText={setNewFolderName}
                />
                <View style={styles.createFolderActions}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setShowCreateFolder(false);
                      setNewFolderName("");
                    }}
                  >
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.createButton}
                    onPress={handleCreateFolder}
                    disabled={creatingFolder}
                  >
                    <Text style={styles.createButtonText}>
                      {creatingFolder ? "Creating..." : "Create"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.newFolderButton}
                onPress={() => setShowCreateFolder(true)}
              >
                <Text style={styles.newFolderText}>+ Create New Folder</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : null}

        <View style={styles.form}>
          <InputField
            label="Clothing Name"
            placeholder="Example: Black Kurta"
            value={name}
            onChangeText={setName}
          />

          <InputField
            label="Type"
            placeholder="Example: Shirt, T-Shirt, Kurta"
            value={type}
            onChangeText={setType}
          />

          <InputField
            label="Colour"
            placeholder="Example: Black"
            value={colour}
            onChangeText={setColour}
          />

          <InputField
            label="Material"
            placeholder="Example: Cotton"
            value={material}
            onChangeText={setMaterial}
          />

          <InputField
            label="Pattern"
            placeholder="Example: Plain, Printed, Striped"
            value={pattern}
            onChangeText={setPattern}
          />

          <CustomButton
            title="Save to My Wardrobe"
            onPress={handleSave}
            loading={loading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7F4",
  },

  content: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 60,
  },

  heading: {
    fontSize: 25,
    fontWeight: "900",
    color: "#222",
    marginTop: 25,
  },

  subtitle: {
    color: "#888",
    marginTop: 8,
    marginBottom: 22,
  },

  photoBox: {
    height: 230,
    borderRadius: 16,
    backgroundColor: "#E9E5DE",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },

  preview: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  placeholder: {
    alignItems: "center",
  },

  cameraIcon: {
    fontSize: 45,
  },

  placeholderText: {
    color: "#777",
    marginTop: 8,
  },

  photoButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
    marginBottom: 25,
  },

  photoButton: {
    flex: 1,
    padding: 14,
    backgroundColor: "#222",
    borderRadius: 10,
    alignItems: "center",
  },

  photoButtonText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 12,
  },

  label: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 12,
    color: "#333",
  },

  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginBottom: 25,
  },

  categoryButton: {
    backgroundColor: "#FFF",
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#DDD",
  },

  selectedCategory: {
    backgroundColor: "#222",
    borderColor: "#222",
  },

  categoryText: {
    color: "#333",
    fontSize: 12,
    fontWeight: "600",
  },

  selectedCategoryText: {
    color: "#FFF",
  },

  folderSection: {
    marginBottom: 20,
  },

  folderHint: {
    color: "#888",
    fontSize: 12,
    marginTop: -5,
    marginBottom: 12,
  },

  folderOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#DDD",
    marginBottom: 9,
  },

  selectedFolder: {
    borderColor: "#222",
    backgroundColor: "#EDEAE4",
  },

  folderOptionText: {
    color: "#444",
    fontWeight: "600",
  },

  selectedFolderText: {
    color: "#222",
  },

  checkMark: {
    color: "#222",
    fontWeight: "900",
  },

  newFolderButton: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#999",
    alignItems: "center",
  },

  newFolderText: {
    color: "#333",
    fontWeight: "700",
  },

  createFolderBox: {
    padding: 12,
    backgroundColor: "#FFF",
    borderRadius: 12,
    marginTop: 5,
  },

  folderInput: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 9,
    padding: 12,
    color: "#222",
  },

  createFolderActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 12,
  },

  cancelButton: {
    padding: 11,
  },

  cancelText: {
    color: "#777",
    fontWeight: "600",
  },

  createButton: {
    backgroundColor: "#222",
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 8,
  },

  createButtonText: {
    color: "#FFF",
    fontWeight: "700",
  },

  form: {
    marginTop: 5,
  },
});
