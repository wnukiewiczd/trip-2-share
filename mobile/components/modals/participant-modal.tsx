import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { X } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";

interface ParticipantModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (firstName: string, lastName: string, nickname: string) => void;
  title?: string;
  initialFirstName?: string;
  initialLastName?: string;
  initialNickname?: string;
}

export default function ParticipantModal({
  visible,
  onClose,
  onSave,
  title = "Dodaj uczestnika",
  initialFirstName = "",
  initialLastName = "",
  initialNickname = "",
}: ParticipantModalProps) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [nickname, setNickname] = useState(initialNickname);

  useEffect(() => {
    if (visible) {
      setFirstName(initialFirstName);
      setLastName(initialLastName);
      setNickname(initialNickname);
    }
  }, [visible, initialFirstName, initialLastName, initialNickname]);

  const handleSave = () => {
    if (firstName.trim() && lastName.trim() && nickname.trim()) {
      onSave(firstName.trim(), lastName.trim(), nickname.trim());
      handleClose();
    }
  };

  const handleClose = () => {
    setFirstName("");
    setLastName("");
    setNickname("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={handleClose}>
              <X color={colors.text} size={24} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Imię</Text>
            <TextInput
              style={styles.input}
              value={firstName}
              onChangeText={setFirstName}
              placeholder="np. Jan"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nazwisko</Text>
            <TextInput
              style={styles.input}
              value={lastName}
              onChangeText={setLastName}
              placeholder="np. Kowalski"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ksywa (nick)</Text>
            <TextInput
              style={styles.input}
              value={nickname}
              onChangeText={setNickname}
              placeholder="np. Janek"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <TouchableOpacity
            style={[
              styles.saveButton,
              (!firstName.trim() || !lastName.trim() || !nickname.trim()) &&
                styles.saveButtonDisabled,
            ]}
            onPress={handleSave}
            disabled={!firstName.trim() || !lastName.trim() || !nickname.trim()}
          >
            <Text style={styles.saveButtonText}>Zapisz</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const makeStyles = (colors: any) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-end",
    },
    modalContainer: {
      backgroundColor: colors.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 24,
      maxHeight: "80%",
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 24,
    },
    title: {
      fontSize: 20,
      fontWeight: "600",
      color: colors.text,
    },
    inputGroup: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: "500",
      color: colors.text,
      marginBottom: 8,
    },
    input: {
      height: 48,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 16,
      fontSize: 16,
      color: colors.text,
      backgroundColor: colors.background,
    },
    saveButton: {
      height: 48,
      backgroundColor: colors.primary,
      borderRadius: 8,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 8,
    },
    saveButtonDisabled: {
      backgroundColor: colors.disabled,
    },
    saveButtonText: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.onPrimary,
    },
  });
