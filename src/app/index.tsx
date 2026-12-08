// app/index.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  addItem,
  deleteItem,
  ItemStatus,
  LostFoundItem,
  subscribeToItems,
  toggleItemStatus,
  updateItem,
} from "../services/itemService";

type FilterOption = "All" | ItemStatus;

export default function HomeScreen() {
  // Cloud data state
  const [items, setItems] = useState<LostFoundItem[]>([]); // State to hold the list of lost/found items
  const [loading, setLoading] = useState<boolean>(true); // State to indicate if data is being loaded from Firestore
  const [filter, setFilter] = useState<FilterOption>("All"); // State to hold the current filter option (All, Lost, Found)

  // Modal & Form state
  const [modalVisible, setModalVisible] = useState<boolean>(false); // State to control the visibility of the create/edit modal
  const [editingId, setEditingId] = useState<string | null>(null); // State to hold the ID of the item being edited (null if creating a new item)
  const [title, setTitle] = useState<string>(""); // State to hold the title of the item being created/edited
  const [location, setLocation] = useState<string>(""); // State to hold the location of the item being created/edited
  const [contact, setContact] = useState<string>(""); // State to hold the contact number of the item being created/edited
  const [status, setStatus] = useState<ItemStatus>("Lost"); // State to hold the status (Lost/Found) of the item being created/edited
  const [submitting, setSubmitting] = useState<boolean>(false); // State to indicate if the form is being submitted to Firestore

  // Subscribe to real-time Firestore updates on mount
  useEffect(() => {
    const unsubscribe = subscribeToItems(
      (data) => {
        setItems(data);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore Listener Error:", error);
        Alert.alert("Connection Error", "Could not sync with Firebase.");
        setLoading(false);
      }
    ); // Subscribe to Firestore updates and set the items state when data changes

    return () => unsubscribe();
  }, []);

  // Filtered list based on selected tab
  const filteredItems = useMemo(() => {
    if (filter === "All") return items;
    return items.filter((item) => item.status === filter);
  }, [items, filter]); // Memoized filtered list of items based on the selected filter option (All, Lost, Found)

  const lostCount = items.filter((i) => i.status === "Lost").length; // Count of lost items
  const foundCount = items.filter((i) => i.status === "Found").length; // Count of found items

  const openCreateModal = () => {
    setEditingId(null);
    setTitle("");
    setLocation("");
    setContact("");
    setStatus("Lost");
    setModalVisible(true);
  }; // Function to open the modal for creating a new item, resetting all form fields to default values

  const openEditModal = (item: LostFoundItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setLocation(item.location);
    setContact(item.contact);
    setStatus(item.status);
    setModalVisible(true);
  }; // Function to open the modal for editing an existing item, populating the form fields with the item's current data

  const handleSave = async () => {
    if (!title.trim() || !location.trim() || !contact.trim()) {
      Alert.alert("Missing Fields", "Please fill in all fields before saving.");
      return;
    } // Validate that all form fields are filled before attempting to save the item; if any field is empty, show an alert and return early

    try {
      setSubmitting(true);
      if (editingId) {
        await updateItem(editingId, { title, location, contact, status });
      } else {
        await addItem({ title, location, contact, status });
      }
      setModalVisible(false);
    } catch (error) {
      console.error("Save Error:", error);
      Alert.alert("Error", "Failed to save item to Firebase.");
    } finally {
      setSubmitting(false);
    }
  }; // Function to handle saving the item to Firestore; if editingId is set, update the existing item, otherwise add a new item. Handles errors and shows alerts if saving fails.

  const handleToggleStatus = async (item: LostFoundItem) => {
    try {
      await toggleItemStatus(item.id, item.status);
    } catch (error) {
      console.error("Toggle Error:", error);
      Alert.alert("Error", "Could not update status.");
    }
  }; // Function to toggle the status of an item between "Lost" and "Found"; calls the toggleItemStatus service function and handles errors by showing an alert if the operation fails.

  const handleDelete = (item: LostFoundItem) => {
    Alert.alert(
      "Delete Notice",
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteItem(item.id);
            } catch (error) {
              console.error("Delete Error:", error);
              Alert.alert("Error", "Could not delete item.");
            }
          },
        },
      ]
    );
  }; // Function to handle deleting an item; shows a confirmation alert before proceeding with the deletion. If confirmed, calls the deleteItem service function and handles errors by showing an alert if the operation fails.

  const renderItem = ({ item }: { item: LostFoundItem }) => {
    const isLost = item.status === "Lost";

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <View style={[styles.badge, isLost ? styles.badgeLost : styles.badgeFound]}>
            <Text style={[styles.badgeText, isLost ? styles.lostText : styles.foundText]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={15} color="#64748B" />
          <Text style={styles.infoText}>{item.location}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="call-outline" size={15} color="#64748B" />
          <Text style={styles.infoText}>{item.contact}</Text>
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.toggleButton} onPress={() => handleToggleStatus(item)}>
            <Ionicons
              name={isLost ? "checkmark-circle-outline" : "help-circle-outline"}
              size={16}
              color="#2563EB"
            />
            <Text style={styles.toggleText}>{isLost ? "Mark as Found" : "Mark as Lost"}</Text>
          </TouchableOpacity>

          <View style={styles.iconButtons}>
            <TouchableOpacity style={styles.editButton} onPress={() => openEditModal(item)}>
              <Ionicons name="create-outline" size={18} color="#334155" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item)}>
              <Ionicons name="trash-outline" size={18} color="#DC2626" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }; // Function to render each item in the FlatList; displays the item's title, status badge, location, contact number, and action buttons for toggling status, editing, and deleting the item.

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Campus Lost & Found</Text>
          <Text style={styles.headerSubtitle}>Live Cloud Sync via Firebase</Text>
        </View>
        <TouchableOpacity style={styles.postButton} onPress={openCreateModal}>
          <Ionicons name="add" size={22} color="#FFFFFF" />
          <Text style={styles.postButtonText}>Post</Text>
        </TouchableOpacity>
      </View>

      {/* Summary stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, styles.statLost]}>
          <Text style={[styles.statNumber, styles.lostText]}>{lostCount}</Text>
          <Text style={styles.statLabel}>Lost Items</Text>
        </View>
        <View style={[styles.statCard, styles.statFound]}>
          <Text style={[styles.statNumber, styles.foundText]}>{foundCount}</Text>
          <Text style={styles.statLabel}>Found Items</Text>
        </View>
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {(["All", "Lost", "Found"] as FilterOption[]).map((option) => (
          <TouchableOpacity
            key={option}
            style={[styles.chip, filter === option && styles.chipActive]}
            onPress={() => setFilter(option)}
          >
            <Text style={[styles.chipText, filter === option && styles.chipTextActive]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Live feed */}
      {loading ? (
        <ActivityIndicator size="large" color="#2563EB" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="cloud-done-outline" size={56} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>No items posted yet</Text>
              <Text style={styles.emptyText}>Tap "+ Post" to add the first notice to Firebase.</Text>
            </View>
          }
        />
      )}

      {/* Create / Edit modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingId ? "Edit Notice" : "Post New Notice"}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#475569" />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Status</Text>
            <View style={styles.statusRow}>
              <TouchableOpacity
                style={[styles.statusButton, status === "Lost" && styles.statusLostActive]}
                onPress={() => setStatus("Lost")}
              >
                <Text style={[styles.statusText, status === "Lost" && styles.statusTextActive]}>
                  Lost
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.statusButton, status === "Found" && styles.statusFoundActive]}
                onPress={() => setStatus("Found")}
              >
                <Text style={[styles.statusText, status === "Found" && styles.statusTextActive]}>
                  Found
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Item Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Blue Casio Calculator"
              placeholderTextColor="#94A3B8"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Main Library 2nd Floor"
              placeholderTextColor="#94A3B8"
              value={location}
              onChangeText={setLocation}
            />

            <Text style={styles.label}>Contact Number</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 0771234567"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              value={contact}
              onChangeText={setContact}
            />

            <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>
                  {editingId ? "Update Notice" : "Publish to Cloud"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0F172A",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  postButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  postButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
    marginLeft: 4,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginTop: 18,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: 12,
  },
  statLost: {
    backgroundColor: "#FEF2F2",
  },
  statFound: {
    backgroundColor: "#F0FDF4",
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "bold",
  },
  statLabel: {
    fontSize: 12,
    color: "#475569",
    marginTop: 4,
  },
  lostText: {
    color: "#DC2626",
  },
  foundText: {
    color: "#16A34A",
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
    gap: 8,
  },
  chip: {
    backgroundColor: "#E2E8F0",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipActive: {
    backgroundColor: "#0F172A",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "bold",
    color: "#0F172A",
    marginRight: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeLost: {
    backgroundColor: "#FEE2E2",
  },
  badgeFound: {
    backgroundColor: "#DCFCE7",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  infoText: {
    fontSize: 14,
    color: "#475569",
    marginLeft: 8,
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    marginTop: 14,
    paddingTop: 12,
  },
  toggleButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  toggleText: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "600",
    marginLeft: 6,
  },
  iconButtons: {
    flexDirection: "row",
    gap: 8,
  },
  editButton: {
    backgroundColor: "#F1F5F9",
    padding: 8,
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: "#FEF2F2",
    padding: 8,
    borderRadius: 8,
  },
  emptyBox: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E293B",
    marginTop: 12,
  },
  emptyText: {
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.4)",
  },
  modalBox: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 30,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F172A",
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 6,
    marginTop: 10,
  },
  statusRow: {
    flexDirection: "row",
    gap: 10,
  },
  statusButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  statusLostActive: {
    backgroundColor: "#DC2626",
    borderColor: "#DC2626",
  },
  statusFoundActive: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
  },
  statusTextActive: {
    color: "#FFFFFF",
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#0F172A",
  },
  saveButton: {
    backgroundColor: "#2563EB",
    alignItems: "center",
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 20,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
});
