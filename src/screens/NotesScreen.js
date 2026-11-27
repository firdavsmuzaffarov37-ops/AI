import React, { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Edit3,
  Mic,
  NotebookPen,
  Pin,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react-native";
import GlassCard from "../components/GlassCard";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";

const TAGS = ["All", "Product", "Design", "Strategy", "Research", "Meeting", "Ideas"];
const ACCENTS = ["#7C3AED", "#3B82F6", "#F97316", "#10B981", "#EC4899"];

export default function NotesScreen() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { theme, isDark } = useTheme();
  const { notes, addNote, updateNote, deleteNote, togglePinNote, showToast } = useAppData();

  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tag, setTag] = useState("Ideas");
  const [accent, setAccent] = useState("#7C3AED");

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...notes]
      .sort((a, b) => Number(b.pinned) - Number(a.pinned))
      .filter((n) => {
        const tagOk = activeTag === "All" || n.tag === activeTag;
        const textOk =
          !q ||
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tag.toLowerCase().includes(q);
        return tagOk && textOk;
      });
  }, [notes, query, activeTag]);

  const openCreateModal = () => {
    setEditingNote(null);
    setTitle("");
    setContent("");
    setTag("Ideas");
    setAccent("#7C3AED");
    setModalOpen(true);
  };

  const openEditModal = (note) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
    setTag(note.tag);
    setAccent(note.accent || "#7C3AED");
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!title.trim() && !content.trim()) {
      showToast("Write a title or note body first");
      return;
    }
    if (editingNote) {
      updateNote(editingNote.id, {
        title: title.trim() || "Untitled Note",
        content: content.trim(),
        tag,
        accent,
      });
    } else {
      addNote({
        title: title.trim() || "Untitled Smart Note",
        content: content.trim(),
        tag,
        accent,
      });
    }
    setModalOpen(false);
  };

  const handleQuickVoiceNote = () => {
    addNote({
      title: "Voice Memo · Product Inspiration",
      content:
        "Captured via ORBYTE Voice: Combine ambient audio transcription with instant action-item detection so every meeting automatically produces structured follow-ups.",
      tag: "Meeting",
      accent: "#F97316",
      aiSummary: "Voice note auto-structured into 1 key product insight.",
    });
  };

  const handleAiEnhance = (note) => {
    updateNote(note.id, {
      aiSummary: `AI Polished: Core themes distilled from "${note.title}" — prioritized for quick executive recall.`,
    });
    showToast("Note enhanced with AI summary", "success");
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingHorizontal: isMobile ? 16 : 30 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.headerRow, isMobile && { flexDirection: "column", alignItems: "stretch", gap: 12 }]}>
        <View>
          <View style={styles.badge}>
            <NotebookPen size={13} color="#FB923C" />
            <Text style={styles.badgeText}>SMART MEMORY VAULT</Text>
          </View>
          <Text style={[styles.title, { color: theme.text }]}>AI Notes</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Capture voice thoughts, organize ideas, and let ORBYTE auto-summarize your knowledge.
          </Text>
        </View>

        <View style={styles.headerButtons}>
          <Pressable
            onPress={handleQuickVoiceNote}
            style={[
              styles.voiceBtn,
              { backgroundColor: theme.glass, borderColor: theme.glassBorder },
            ]}
          >
            <Mic size={16} color="#FB923C" />
            <Text style={[styles.voiceBtnText, { color: theme.text }]}>Voice Note</Text>
          </Pressable>

          <Pressable onPress={openCreateModal}>
            <LinearGradient
              colors={["#F59E0B", "#F97316"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.newBtn}
            >
              <Plus size={16} color="#FFFFFF" />
              <Text style={styles.newBtnText}>New Note</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>

      {/* Search & Tag Filters */}
      <View style={styles.toolbar}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
          ]}
        >
          <Search size={16} color={theme.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search notes, tags, summaries..."
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.text }]}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagsRow}
        >
          {TAGS.map((t) => {
            const active = activeTag === t;
            return (
              <Pressable
                key={t}
                onPress={() => setActiveTag(t)}
                style={[
                  styles.tagPill,
                  {
                    backgroundColor: active ? "rgba(249, 115, 22, 0.25)" : theme.glass,
                    borderColor: active ? "#FB923C" : theme.glassBorder,
                  },
                ]}
              >
                <Text style={[styles.tagText, { color: active ? "#FFFFFF" : theme.textSecondary }]}>
                  {t}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Notes Grid */}
      <View style={styles.notesGrid}>
        {filteredNotes.map((note) => (
          <View key={note.id} style={{ width: isMobile ? "100%" : "48.6%" }}>
            <GlassCard padding={18} radius={22} style={styles.noteCard}>
              <View style={[styles.accentStrip, { backgroundColor: note.accent || "#7C3AED" }]} />

              <View style={styles.noteTop}>
                <View style={[styles.noteTagBadge, { backgroundColor: `${note.accent || "#7C3AED"}26` }]}>
                  <Text style={[styles.noteTagText, { color: note.accent || "#A78BFA" }]}>
                    {note.tag}
                  </Text>
                </View>

                <View style={styles.noteIcons}>
                  <Pressable onPress={() => togglePinNote(note.id)} style={{ padding: 4 }}>
                    <Pin
                      size={15}
                      color={note.pinned ? "#FB923C" : theme.textMuted}
                      fill={note.pinned ? "#FB923C" : "transparent"}
                    />
                  </Pressable>
                  <Pressable onPress={() => openEditModal(note)} style={{ padding: 4 }}>
                    <Edit3 size={15} color={theme.textMuted} />
                  </Pressable>
                  <Pressable onPress={() => deleteNote(note.id)} style={{ padding: 4 }}>
                    <Trash2 size={15} color={theme.textMuted} />
                  </Pressable>
                </View>
              </View>

              <Text style={[styles.noteTitle, { color: theme.text }]}>{note.title}</Text>
              <Text style={[styles.noteContent, { color: theme.textSecondary }]}>
                {note.content}
              </Text>

              {note.aiSummary && (
                <View
                  style={[
                    styles.aiSummaryBox,
                    { backgroundColor: theme.chipBg, borderColor: theme.glassBorder },
                  ]}
                >
                  <Sparkles size={13} color="#A78BFA" style={{ marginTop: 2 }} />
                  <Text style={[styles.aiSummaryText, { color: theme.textSecondary }]}>
                    {note.aiSummary}
                  </Text>
                </View>
              )}

              <View style={styles.noteFooter}>
                <Text style={[styles.noteTime, { color: theme.textMuted }]}>{note.updatedAt}</Text>
                <Pressable onPress={() => handleAiEnhance(note)} style={styles.enhanceBtn}>
                  <Sparkles size={12} color={isDark ? "#C4B5FD" : theme.accent} />
                  <Text style={[styles.enhanceText, { color: isDark ? "#C4B5FD" : theme.accent }]}>
                    AI Enhance
                  </Text>
                </Pressable>
              </View>
            </GlassCard>
          </View>
        ))}

        {filteredNotes.length === 0 && (
          <GlassCard style={{ width: "100%", alignItems: "center", paddingVertical: 32 }}>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No notes found</Text>
            <Text style={[styles.emptySub, { color: theme.textMuted }]}>
              Tap "New Note" or "Voice Note" to capture your first smart note.
            </Text>
          </GlassCard>
        )}
      </View>

      {/* Create / Edit Note Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setModalOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setModalOpen(false)}>
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              {
                backgroundColor: isDark ? "#0D132E" : "#FFFFFF",
                borderColor: theme.glassBorderStrong,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editingNote ? "Edit Smart Note" : "Create Smart Note"}
              </Text>
              <Pressable onPress={() => setModalOpen(false)} style={[styles.closeBtn, { backgroundColor: theme.chipBg }]}>
                <X size={16} color={theme.textSecondary} />
              </Pressable>
            </View>

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Note title..."
              placeholderTextColor={theme.textMuted}
              style={[
                styles.modalInput,
                { color: theme.text, backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
              ]}
            />

            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="Write your ideas, meeting points, or research notes..."
              placeholderTextColor={theme.textMuted}
              multiline
              style={[
                styles.modalTextarea,
                { color: theme.text, backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
              ]}
            />

            <View style={styles.tagPickerRow}>
              {TAGS.filter((t) => t !== "All").map((t) => (
                <Pressable
                  key={t}
                  onPress={() => setTag(t)}
                  style={[
                    styles.miniTag,
                    {
                      backgroundColor: tag === t ? "rgba(124, 58, 237, 0.28)" : theme.chipBg,
                      borderColor: tag === t ? "#A78BFA" : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: "600", color: tag === t ? "#FFFFFF" : theme.textSecondary }}>
                    {t}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.colorRow}>
              {ACCENTS.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setAccent(c)}
                  style={[
                    styles.colorDot,
                    {
                      backgroundColor: c,
                      borderWidth: accent === c ? 3 : 0,
                      borderColor: "#FFFFFF",
                    },
                  ]}
                />
              ))}
            </View>

            <Pressable onPress={handleSave} style={{ marginTop: 16 }}>
              <LinearGradient
                colors={theme.primaryGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.saveModalBtn}
              >
                <Text style={styles.saveModalText}>
                  {editingNote ? "Save Changes" : "Save Smart Note"}
                </Text>
              </LinearGradient>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    paddingTop: 20,
    paddingBottom: 40,
    maxWidth: 1080,
    width: "100%",
    alignSelf: "center",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 18,
  },
  badge: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  badgeText: { fontSize: 11, fontWeight: "800", color: "#FB923C", letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 4, maxWidth: 500 },
  headerButtons: { flexDirection: "row", gap: 10 },
  voiceBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  voiceBtnText: { fontSize: 13, fontWeight: "700" },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  newBtnText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
  toolbar: { gap: 12, marginBottom: 18 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 15,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 14 },
  tagsRow: { gap: 8 },
  tagPill: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  tagText: { fontSize: 12.5, fontWeight: "600" },
  notesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  noteCard: { position: "relative" },
  accentStrip: { position: "absolute", top: 0, left: 0, right: 0, height: 3 },
  noteTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  noteTagBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  noteTagText: { fontSize: 11, fontWeight: "800" },
  noteIcons: { flexDirection: "row", gap: 6 },
  noteTitle: { fontSize: 16.5, fontWeight: "800", marginBottom: 6 },
  noteContent: { fontSize: 13.5, lineHeight: 20, marginBottom: 12 },
  aiSummaryBox: {
    flexDirection: "row",
    gap: 8,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  aiSummaryText: { flex: 1, fontSize: 12, lineHeight: 17 },
  noteFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  noteTime: { fontSize: 11.5 },
  enhanceBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  enhanceText: { fontSize: 12, fontWeight: "700" },
  emptyTitle: { fontSize: 16, fontWeight: "700", marginBottom: 4 },
  emptySub: { fontSize: 13 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(3, 6, 18, 0.78)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  modalCard: {
    width: "100%",
    maxWidth: 500,
    borderRadius: 26,
    borderWidth: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: { fontSize: 18, fontWeight: "800" },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  modalInput: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 12,
  },
  modalTextarea: {
    minHeight: 120,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    fontSize: 14,
    textAlignVertical: "top",
    marginBottom: 14,
  },
  tagPickerRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  miniTag: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  colorRow: { flexDirection: "row", gap: 10 },
  colorDot: { width: 26, height: 26, borderRadius: 13 },
  saveModalBtn: {
    height: 46,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  saveModalText: { color: "#FFFFFF", fontSize: 14.5, fontWeight: "700" },
});

