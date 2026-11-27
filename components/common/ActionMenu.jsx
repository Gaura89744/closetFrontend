import React, { useState } from "react";
import { View, Text, Modal, Pressable, StyleSheet } from "react-native";

const ActionMenu = ({ options = [] }) => {
  const [visible, setVisible] = useState(false);

  // const handleAction = (option) => {
  //   setVisible(false);

  //   // Don't execute disabled or missing actions
  //   if (!option.disabled && option.onPress) {
  //     option.onPress();
  //   }
  // };
const handleAction = (option) => {
  console.log("ACTION MENU SELECTED:", option.label);

  setVisible(false);

  if (!option.disabled && option.onPress) {
    console.log("CALLING ACTION:", option.label);
    option.onPress();
  } else {
    console.log("ACTION IS DISABLED OR MISSING");
  }
};
  return (
    <>
      <Pressable style={styles.menuButton} onPress={() => setVisible(true)}>
        <Text style={styles.dots}>⋮</Text>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <Pressable
            style={styles.menu}
            onPress={(event) => event.stopPropagation()}
          >
            {options.map((option, index) => (
              <Pressable
                key={option.label}
                style={[
                  styles.menuItem,
                  index !== options.length - 1 && styles.borderBottom,
                  option.disabled && styles.disabledItem,
                ]}
                onPress={() => handleAction(option)}
                disabled={option.disabled}
              >
                <Text style={styles.menuIcon}>{option.icon}</Text>

                <Text
                  style={[
                    styles.menuText,
                    option.danger && styles.dangerText,
                    option.disabled && styles.disabledText,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  menuButton: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  dots: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#333",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  menu: {
    width: 210,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  menuIcon: {
    fontSize: 17,
    width: 32,
  },
  menuText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  dangerText: {
    color: "#D43F3F",
  },
  disabledItem: {
    opacity: 0.45,
  },
  disabledText: {
    color: "#999",
  },
});

export default ActionMenu;
