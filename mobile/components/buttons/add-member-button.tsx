import React, { useState } from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { UserPlus } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";
import MemberModal from "@/components/modals/member-modal";

interface AddMemberButtonProps {
  onMemberAdd: (firstName: string, lastName: string, nickname: string) => void;
}

export default function AddMemberButton({ onMemberAdd }: AddMemberButtonProps) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [modalVisible, setModalVisible] = useState(false);

  const handleSave = (
    firstName: string,
    lastName: string,
    nickname: string
  ) => {
    onMemberAdd(firstName, lastName, nickname);
    setModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
      >
        <UserPlus color={colors.onPrimary} size={16} />
        <Text style={styles.addButtonText}>Dodaj</Text>
      </TouchableOpacity>

      <MemberModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
        title="Dodaj uczestnika"
      />
    </>
  );
}

const makeStyles = (colors: any) =>
  StyleSheet.create({
    addButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.primary,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 6,
    },
    addButtonText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.onPrimary,
    },
  });
