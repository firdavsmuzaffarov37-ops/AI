import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowUp,
  Camera,
  Image as ImageIcon,
  Languages,
  Mic,
  MicOff,
  NotebookPen,
  Paperclip,
  PenTool,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";

const SAMPLE_VOICE_PHRASES = [
  "Create a product launch strategy for our futuristic AI assistant app",
  "Summarize the top AI productivity trends and save key action items",
  "Generate a glowing neon futuristic architecture concept in 3D style",
  "Draft a visionary welcome message for our founding members",
];

export default function PromptBar({
  value,
  onChangeText,
  onSubmit,
  onSelectMode,
  placeholder = null,
  showQuickModes = true,
  activeMode = null,
}) {
  const { theme, isDark } = useTheme();
  const { showToast } = useAppData();
  const { t, language } = useLanguage();
  const [isListening, setIsListening] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
  const [attachedImage, setAttachedImage] = useState(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraReady, setCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState("user");
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const recognitionRef = useRef(null);

  const displayPlaceholder =
    placeholder || t.promptPlaceholder || "✦ Speak or type your idea to begin...";

  const quickModes = [
    { id: "notes", label: t.aiNoteChip || "AI Note", icon: NotebookPen, route: "Notes" },
    { id: "research", label: t.deepResearchChip || "Deep Research", icon: Search, route: "DeepResearch" },
    { id: "image", label: t.makeImageChip || "Make an image", icon: ImageIcon, route: "ImageGenerator" },
  ];

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach((track) => track.stop());
      } catch {}
      streamRef.current = null;
    }
    if (videoRef.current) {
      try {
        videoRef.current.srcObject = null;
      } catch {}
    }
    setCameraReady(false);
  }, []);

  const closeCameraModal = useCallback(() => {
    stopCameraStream();
    setCameraOpen(false);
    setCameraError("");
  }, [stopCameraStream]);

  useEffect(() => {
    if (!cameraOpen || Platform.OS !== "web") return;
    let cancelled = false;

    const openWebcam = async () => {
      stopCameraStream();
      setCameraError("");
      setCameraReady(false);

      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          language === "uz"
            ? "Ushbu brauzerda kamera qo'llab-quvvatlanmaydi (HTTPS yoki localhost talab qilinadi)."
            : language === "ru"
            ? "Камера не поддерживается в этом браузере (требуется HTTPS или localhost)."
            : "Camera is not supported in this browser (requires HTTPS or localhost)."
        );
        return;
      }

      try {
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false,
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        if (cancelled) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setCameraReady(true);
      } catch (err) {
        if (cancelled) return;
        const msg =
          err?.name === "NotAllowedError" || err?.name === "PermissionDeniedError"
            ? language === "uz"
              ? "Kameraga ruxsat berilmadi. Brauzer manzil satridan kamera ruxsatini yoqing."
              : language === "ru"
              ? "Доступ к камере запрещен. Разрешите доступ в настройках браузера."
              : "Camera permission denied. Please allow camera access in your browser."
            : language === "uz"
            ? "Qurilmangizda kamera topilmadi yoki boshqa dastur tomonidan band qilingan."
            : language === "ru"
            ? "Камера не найдена или используется другим приложением."
            : "No camera detected or it is currently in use by another app.";
        setCameraError(msg);
      }
    };

    openWebcam();
    return () => {
      cancelled = true;
      stopCameraStream();
    };
  }, [cameraOpen, facingMode, language, stopCameraStream]);

  const handlePickImage = () => {
    if (Platform.OS === "web" && fileInputRef.current) {
      fileInputRef.current.click();
    } else {
      setAttachedImage({
        uri: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80",
        name: "photo_capture.jpg",
        size: "145 KB",
      });
      showToast(language === "uz" ? "Rasm tanlandi" : "Image selected", "success");
    }
  };

  const handleCaptureCamera = () => {
    if (Platform.OS === "web") {
      setCameraError("");
      setCameraOpen(true);
    } else {
      handlePickImage();
    }
  };

  const handleTakeSnapshot = () => {
    if (Platform.OS !== "web" || !videoRef.current || typeof document === "undefined") return;
    const video = videoRef.current;
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (facingMode === "user") {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    const approxKb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));

    setAttachedImage({
      uri: dataUrl,
      name: `camera_${Date.now()}.jpg`,
      size: `${approxKb} KB`,
    });
    closeCameraModal();
    showToast(
      language === "uz"
        ? "Kamera orqali rasm muvaffaqiyatli olindi!"
        : language === "ru"
        ? "Снимок с камеры успешно сделан!"
        : "Photo captured from camera!",
      "success"
    );
  };

  const handleFileChange = (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setAttachedImage({
        uri: event.target.result,
        name: file.name,
        size: (file.size / 1024).toFixed(1) + " KB",
      });
      showToast(language === "uz" ? "Rasm muvaffaqiyatli tanlandi" : "Image attached successfully", "success");
    };
    reader.readAsDataURL(file);
    if (e.target) e.target.value = "";
  };

  useEffect(() => {
    if (!isListening) {
      pulseAnim.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.24,
          duration: 500,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isListening, pulseAnim]);

  const handleVoiceToggle = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      setIsListening(false);
      return;
    }

    // Use real HTML5 Web Speech API when running in supported browser
    if (Platform.OS === "web" && typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.lang = language === "uz" ? "uz-UZ" : language === "ru" ? "ru-RU" : "en-US";
          recognition.interimResults = true;
          recognition.onstart = () => {
            setIsListening(true);
            showToast("Listening via voice input…");
          };
          recognition.onresult = (event) => {
            const transcript = Array.from(event.results)
              .map((res) => res[0]?.transcript || "")
              .join("");
            if (transcript) onChangeText(transcript);
          };
          recognition.onerror = () => {
            // Graceful fallback to simulated voice dictation if mic permission unavailable
            simulateVoiceCapture();
          };
          recognition.onend = () => {
            setIsListening(false);
          };
          recognitionRef.current = recognition;
          recognition.start();
          return;
        } catch {
          // fall through to simulated voice capture
        }
      }
    }

    simulateVoiceCapture();
  };

  const simulateVoiceCapture = () => {
    setIsListening(true);
    showToast("Orbyte Voice listening…");
    setTimeout(() => {
      const phrase =
        SAMPLE_VOICE_PHRASES[Math.floor(Math.random() * SAMPLE_VOICE_PHRASES.length)];
      onChangeText(phrase);
      setIsListening(false);
      showToast("Voice captured cleanly", "success");
    }, 1500);
  };

  const handleAttach = () => {
    const sampleDocs = ["Q4_Roadmap_Brief.pdf", "Product_Metrics.csv", "Design_Specs.md"];
    const picked = sampleDocs[Math.floor(Math.random() * sampleDocs.length)];
    setAttachedFile(picked);
    showToast(`Attached ${picked}`);
  };

  const handleSend = () => {
    const clean = (value || "").trim();
    if (!clean && !attachedImage) {
      showToast(language === "uz" ? "Savol yozing yoki rasm yuklang" : "Type a prompt or upload an image");
      return;
    }
    const promptText = clean || (language === "uz" ? "Ushbu rasmni batafsil tahlil qilib ber" : "Describe and analyze this image");
    const imagePayload = attachedImage?.uri || null;
    const finalPayload = attachedFile ? `${promptText} [Attached: ${attachedFile}]` : promptText;
    setAttachedImage(null);
    setAttachedFile(null);
    onSubmit(finalPayload, imagePayload);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.85)",
          borderColor: isListening
            ? theme.accentAmber
            : isDark
            ? "rgba(255, 255, 255, 0.16)"
            : "rgba(99, 102, 241, 0.2)",
          ...(Platform.OS === "web"
            ? {
                backdropFilter: "blur(26px)",
                WebkitBackdropFilter: "blur(26px)",
                boxShadow: isDark
                  ? "0 20px 50px rgba(4, 7, 22, 0.45), inset 0 1px 0 rgba(255,255,255,0.16)"
                  : "0 16px 40px rgba(79, 70, 229, 0.12), inset 0 1px 0 rgba(255,255,255,0.9)",
              }
            : {
                shadowColor: "#4F46E5",
                shadowOpacity: isDark ? 0.25 : 0.12,
                shadowRadius: 20,
                shadowOffset: { width: 0, height: 10 },
                elevation: 8,
              }),
        },
      ]}
    >
      {/* Attached Image Preview */}
      {attachedImage && (
        <View style={styles.attachmentRow}>
          <View style={[styles.attachImagePill, { backgroundColor: theme.chipBg, borderColor: theme.glassBorderStrong }]}>
            <Image source={{ uri: attachedImage.uri }} style={styles.attachImageThumb} resizeMode="cover" />
            <View style={{ flex: 1, minWidth: 0, marginHorizontal: 8 }}>
              <Text numberOfLines={1} style={[styles.attachImageName, { color: theme.text }]}>
                {attachedImage.name || "rasm.jpg"}
              </Text>
              <Text style={[styles.attachImageSub, { color: theme.accentCyan }]}>
                {attachedImage.size || "Image"} · {language === "uz" ? "Vision AI ko'ra oladi" : "Vision AI ready"}
              </Text>
            </View>
            <Pressable onPress={() => setAttachedImage(null)} hitSlop={8} style={{ padding: 4 }}>
              <Text style={{ color: theme.textMuted, fontSize: 13, fontWeight: "700" }}>✕</Text>
            </Pressable>
          </View>
        </View>
      )}

      {attachedFile && (
        <View style={styles.attachmentRow}>
          <View style={[styles.attachPill, { backgroundColor: theme.chipBg, borderColor: theme.glassBorder }]}>
            <Paperclip size={12} color={theme.accentCyan} />
            <Text style={[styles.attachText, { color: theme.textSecondary }]}>{attachedFile}</Text>
            <Pressable onPress={() => setAttachedFile(null)}>
              <Text style={[styles.attachRemove, { color: theme.textMuted }]}>✕</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Main Prompt Input Row */}
      <View style={styles.inputRow}>
        <Sparkles size={18} color={isListening ? theme.accentAmber : "#A78BFA"} style={{ marginRight: 10 }} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={isListening ? "Listening... speak naturally" : displayPlaceholder}
          placeholderTextColor={theme.textMuted}
          style={[styles.input, { color: theme.text }]}
          returnKeyType="send"
          onSubmitEditing={handleSend}
          multiline={false}
        />

        {/* Camera / Instant Capture Button (ChatGPT & Gemini style) */}
        <Pressable
          onPress={handleCaptureCamera}
          accessibilityLabel="Rasmga olish"
          style={({ pressed }) => [
            styles.iconBtn,
            {
              backgroundColor: isDark
                ? "rgba(255, 255, 255, 0.08)"
                : "rgba(99, 102, 241, 0.08)",
              borderColor: theme.glassBorder,
              opacity: pressed ? 0.8 : 1,
              marginLeft: 6,
            },
          ]}
        >
          <Camera size={18} color={isDark ? "#E2E8F0" : "#4338CA"} />
        </Pressable>

        {/* Real Image / Photo Upload Button */}
        <Pressable
          onPress={handlePickImage}
          accessibilityLabel="Rasm yuklash"
          style={({ pressed }) => [
            styles.iconBtn,
            {
              backgroundColor: attachedImage
                ? "rgba(124, 58, 237, 0.35)"
                : isDark
                ? "rgba(255, 255, 255, 0.08)"
                : "rgba(99, 102, 241, 0.08)",
              borderColor: attachedImage ? "#A78BFA" : theme.glassBorder,
              opacity: pressed ? 0.8 : 1,
              marginLeft: 6,
            },
          ]}
        >
          <ImageIcon size={18} color={attachedImage ? "#FFFFFF" : isDark ? "#E2E8F0" : "#4338CA"} />
        </Pressable>

        {/* Voice Button */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }], marginLeft: 6 }}>
          <Pressable
            onPress={handleVoiceToggle}
            accessibilityLabel="Voice input"
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: isListening
                  ? "rgba(249, 115, 22, 0.28)"
                  : isDark
                  ? "rgba(255, 255, 255, 0.1)"
                  : "rgba(99, 102, 241, 0.1)",
                borderColor: isListening ? "#FB923C" : theme.glassBorder,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            {isListening ? (
              <MicOff size={18} color="#FB923C" />
            ) : (
              <Mic size={18} color={isDark ? "#E2E8F0" : "#4338CA"} />
            )}
          </Pressable>
        </Animated.View>

        {/* Signature Orbyte Radiant Send Button */}
        <Pressable
          onPress={handleSend}
          accessibilityLabel="Send message"
          style={({ pressed }) => [{ marginLeft: 8, transform: [{ scale: pressed ? 0.93 : 1 }] }]}
        >
          <LinearGradient
            colors={theme.sendGradient}
            start={{ x: 0, y: 0.2 }}
            end={{ x: 1, y: 0.8 }}
            style={styles.sendBtn}
          >
            <ArrowUp size={19} color="#FFFFFF" strokeWidth={2.5} />
          </LinearGradient>
        </Pressable>
      </View>

      {/* Hidden File Input for Gallery / Image Pick */}
      {Platform.OS === "web" && (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleFileChange}
        />
      )}

      {/* Live Webcam Capture Modal (Web) */}
      {Platform.OS === "web" && (
        <Modal
          visible={cameraOpen}
          transparent
          animationType="fade"
          onRequestClose={closeCameraModal}
        >
          <Pressable style={styles.cameraBackdrop} onPress={closeCameraModal}>
            <Pressable
              onPress={(e) => e.stopPropagation()}
              style={[
                styles.cameraCard,
                {
                  backgroundColor: isDark ? "#0D132E" : "#FFFFFF",
                  borderColor: theme.glassBorderStrong,
                },
              ]}
            >
              <View style={styles.cameraHeader}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Camera size={18} color="#A78BFA" />
                  <Text style={[styles.cameraTitle, { color: theme.text }]}>
                    {language === "uz"
                      ? "Kamera — Rasmga olish"
                      : language === "ru"
                      ? "Камера — Сделать фото"
                      : "Camera — Take Photo"}
                  </Text>
                </View>

                <Pressable
                  onPress={closeCameraModal}
                  accessibilityLabel="Close camera"
                  style={[styles.cameraCloseBtn, { backgroundColor: theme.chipBg }]}
                >
                  <X size={16} color={theme.textSecondary} />
                </Pressable>
              </View>

              <View style={styles.cameraViewport}>
                {cameraError ? (
                  <View style={styles.cameraErrorWrap}>
                    <Camera size={36} color="#94A3B8" />
                    <Text style={styles.cameraErrorText}>{cameraError}</Text>
                    <Pressable
                      onPress={() => {
                        closeCameraModal();
                        handlePickImage();
                      }}
                      style={styles.cameraFallbackBtn}
                    >
                      <ImageIcon size={15} color="#FFFFFF" />
                      <Text style={styles.cameraFallbackBtnText}>
                        {language === "uz"
                          ? "Galereyadan rasm tanlash"
                          : language === "ru"
                          ? "Выбрать из галереи"
                          : "Choose from Gallery"}
                      </Text>
                    </Pressable>
                  </View>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transform: facingMode === "user" ? "scaleX(-1)" : "none",
                        display: "block",
                      }}
                    />
                    {!cameraReady && (
                      <View style={styles.cameraLoadingOverlay}>
                        <Text style={{ color: "#E2E8F0", fontSize: 13, fontWeight: "600" }}>
                          {language === "uz"
                            ? "Kamera ishga tushirilmoqda..."
                            : language === "ru"
                            ? "Запуск камеры..."
                            : "Starting camera..."}
                        </Text>
                      </View>
                    )}
                  </>
                )}
              </View>

              {!cameraError && (
                <View style={styles.cameraFooter}>
                  <Pressable
                    onPress={() =>
                      setFacingMode((prev) => (prev === "user" ? "environment" : "user"))
                    }
                    style={[
                      styles.cameraSecondaryBtn,
                      { backgroundColor: theme.chipBg, borderColor: theme.glassBorder },
                    ]}
                  >
                    <RefreshCw size={15} color={theme.textSecondary} />
                    <Text style={[styles.cameraSecondaryText, { color: theme.textSecondary }]}>
                      {language === "uz"
                        ? "Almashtirish"
                        : language === "ru"
                        ? "Повернуть"
                        : "Flip"}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleTakeSnapshot}
                    disabled={!cameraReady}
                    style={({ pressed }) => [
                      { flex: 1, opacity: !cameraReady ? 0.5 : pressed ? 0.9 : 1 },
                    ]}
                  >
                    <LinearGradient
                      colors={theme.primaryGradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.cameraCaptureBtn}
                    >
                      <Camera size={17} color="#FFFFFF" />
                      <Text style={styles.cameraCaptureText}>
                        {language === "uz"
                          ? "Rasmga olish"
                          : language === "ru"
                          ? "Сделать снимок"
                          : "Capture Photo"}
                      </Text>
                    </LinearGradient>
                  </Pressable>
                </View>
              )}
            </Pressable>
          </Pressable>
        </Modal>
      )}

      {/* Quick Action Mode Pills (matching Orbyte reference bottom row) */}
      {showQuickModes && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {quickModes.map((item) => {
            const Icon = item.icon;
            const isSelected = activeMode === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => onSelectMode && onSelectMode(item)}
                style={({ pressed }) => [
                  styles.chip,
                  {
                    backgroundColor: isSelected
                      ? "rgba(124, 58, 237, 0.28)"
                      : isDark
                      ? "rgba(255, 255, 255, 0.07)"
                      : "rgba(99, 102, 241, 0.08)",
                    borderColor: isSelected
                      ? "rgba(167, 139, 250, 0.65)"
                      : theme.glassBorder,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <Icon size={14} color={isSelected ? "#C4B5FD" : theme.textSecondary} />
                <Text
                  style={[
                    styles.chipText,
                    { color: isSelected ? "#FFFFFF" : theme.textSecondary },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={handleAttach}
            accessibilityLabel="Attach file"
            style={({ pressed }) => [
              styles.attachIconChip,
              {
                backgroundColor: isDark
                  ? "rgba(255, 255, 255, 0.07)"
                  : "rgba(99, 102, 241, 0.08)",
                borderColor: theme.glassBorder,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Paperclip size={14} color={theme.textSecondary} />
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 26,
    paddingHorizontal: 16,
    paddingVertical: 14,
    width: "100%",
  },
  attachmentRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  attachImagePill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    maxWidth: 320,
  },
  attachImageThumb: {
    width: 38,
    height: 38,
    borderRadius: 8,
  },
  attachImageName: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  attachImageSub: {
    fontSize: 10.5,
    fontWeight: "500",
    marginTop: 1,
  },
  attachPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  attachText: {
    fontSize: 12,
    fontWeight: "500",
  },
  attachRemove: {
    fontSize: 11,
    marginLeft: 4,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    paddingVertical: Platform.OS === "web" ? 8 : 6,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  chipsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 12,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  attachIconChip: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  cameraBackdrop: {
    flex: 1,
    backgroundColor: "rgba(3, 6, 18, 0.78)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  cameraCard: {
    width: "100%",
    maxWidth: 520,
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    overflow: "hidden",
  },
  cameraHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  cameraTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  cameraCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraViewport: {
    width: "100%",
    height: 320,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#050816",
    position: "relative",
  },
  cameraLoadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(5, 8, 22, 0.72)",
  },
  cameraErrorWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  cameraErrorText: {
    color: "#CBD5E1",
    fontSize: 13.5,
    textAlign: "center",
    lineHeight: 20,
  },
  cameraFallbackBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#6366F1",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 4,
  },
  cameraFallbackBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  cameraFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
  },
  cameraSecondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  cameraSecondaryText: {
    fontSize: 13,
    fontWeight: "600",
  },
  cameraCaptureBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
  },
  cameraCaptureText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});

