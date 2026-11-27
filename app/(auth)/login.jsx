import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { Link, router } from "expo-router";

import InputField from "../../components/common/InputField";
import CustomButton from "../../components/common/CustomButton";
import { useAuth } from "../../context/authContext";

export default function Login() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Error", "Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      await login({
        email: email.trim().toLowerCase(),
        password,
      });

      router.replace("/");
    } catch (error) {
      Alert.alert(
        "Login Failed",
        error.response?.data?.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.logo}>ClosetAI.</Text>

        <Text style={styles.heading}>Welcome Back</Text>

        <Text style={styles.subtitle}>
          Your wardrobe, organised in one place.
        </Text>

        <View style={styles.form}>
          <InputField
            label="Email"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <InputField
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />

          <CustomButton title="Login" onPress={handleLogin} loading={loading} />
        </View>

        <Text style={styles.footer}>
          Don't have an account?{" "}
          <Link href="/(auth)/signup" style={styles.link}>
            Sign Up
          </Link>
        </Text>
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
    justifyContent: "center",
    padding: 25,
    paddingBottom: 40,
  },

  logo: {
    fontSize: 34,
    fontWeight: "900",
    color: "#222",
    marginBottom: 40,
  },

  heading: {
    fontSize: 27,
    fontWeight: "800",
    color: "#222",
  },

  subtitle: {
    fontSize: 14,
    color: "#888",
    marginTop: 8,
    marginBottom: 30,
  },

  form: {
    marginTop: 10,
  },

  footer: {
    textAlign: "center",
    marginTop: 25,
    color: "#777",
  },

  link: {
    color: "#222",
    fontWeight: "700",
  },
});
