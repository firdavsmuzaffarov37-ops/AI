import React, { useState } from "react";
import {
  KeyboardAvoidingView,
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
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  X,
} from "lucide-react-native";
import AuroraBackground from "../components/AuroraBackground";
import GlassCard from "../components/GlassCard";
import OrbyteLogo from "../components/OrbyteLogo";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";

export default function LoginScreen({ navigation }) {
  const { theme } = useTheme();
  const { login } = useAuth();
  const { showToast } = useAppData();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = () => {
    setError("");
    const cleanEmail = (email || "").trim();
    if (!cleanEmail) {
      setError("Iltimos, ismingiz yoki emailingizni kiriting.");
      return;
    }
    if (!password) {
      setError("Iltimos, parolingizni kiriting.");
      return;
    }
    const res = login({ email: cleanEmail, password, rememberMe });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    showToast(`Xush kelibsiz, ${res.user.fullName}!`, "success");
  };

  const handleResetPassword = () => {
    if (!resetEmail.trim() || !resetEmail.includes("@")) {
      showToast("Enter a valid email address");
      return;
    }
    setResetSent(true);
    setTimeout(() => {
      setForgotOpen(false);
      setResetSent(false);
      setResetEmail("");
      showToast("Password reset link sent to your inbox", "success");
    }, 1200);
  };

  return (
    <AuroraBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoWrap}>
            <OrbyteLogo size={44} />
          </View>

          <GlassCard strong padding={26} radius={28} highlight style={styles.card}>
            <View style={styles.pillRow}>
              <Sparkles size={13} color="#A78BFA" />
              <Text style={styles.pillText}>WELCOME BACK TO ORBYTE</Text>
            </View>

            <Text style={[styles.title, { color: theme.text }]}>Sign in to your workspace</Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              Access your AI assistant, saved notes, deep research, and vision studio.
            </Text>

            {!!error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Quick Demo Switcher Pills */}
            <View style={{ marginBottom: 14 }}>
              <Text style={[styles.label, { color: theme.textMuted, fontSize: 11, marginBottom: 6 }]}>
                TEZKOR HISOBNI TANLASH:
              </Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {[
                  { name: "Firdavs", val: "firdavs" },
                  { name: "Ali", val: "ali" },
                ].map((item) => {
                  const active = email.toLowerCase() === item.val;
                  return (
                    <Pressable
                      key={item.val}
                      onPress={() => {
                        setEmail(item.val);
                        setPassword("password123");
                      }}
                      style={{
                        paddingHorizontal: 14,
                        paddingVertical: 6,
                        borderRadius: 12,
                        backgroundColor: active
                          ? "rgba(124, 58, 237, 0.35)"
                          : theme.chipBg,
                        borderColor: active ? "#A78BFA" : theme.glassBorder,
                        borderWidth: 1,
                      }}
                    >
                      <Text
                        style={{
                          color: active ? "#FFFFFF" : theme.textSecondary,
                          fontSize: 12,
                          fontWeight: "700",
                        }}
                      >
                        👤 {item.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Email or Username Input */}
            <Text style={[styles.label, { color: theme.textSecondary }]}>Email yoki Foydalanuvchi nomi</Text>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
              ]}
            >
              <Mail size={17} color={theme.textMuted} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="firdavs, ali yoki sizning email"
                placeholderTextColor={theme.textMuted}
                autoCapitalize="none"
                style={[styles.input, { color: theme.text }]}
              />
            </View>

            {/* Password Input */}
            <Text style={[styles.label, { color: theme.textSecondary }]}>Parol</Text>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
              ]}
            >
              <Lock size={17} color={theme.textMuted} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Parolingizni kiriting"
                placeholderTextColor={theme.textMuted}
                secureTextEntry={!showPassword}
                style={[styles.input, { color: theme.text }]}
                onSubmitEditing={handleLogin}
              />
              <Pressable onPress={() => setShowPassword((prev) => !prev)}>
                {showPassword ? (
                  <EyeOff size={17} color={theme.textMuted} />
                ) : (
                  <Eye size={17} color={theme.textMuted} />
                )}
              </Pressable>
            </View>

            {/* Remember Me & Forgot Password */}
            <View style={styles.optionsRow}>
              <Pressable
                onPress={() => setRememberMe((prev) => !prev)}
                style={styles.rememberRow}
              >
                <View
                  style={[
                    styles.checkbox,
                    {
                      backgroundColor: rememberMe ? "#7C3AED" : "transparent",
                      borderColor: rememberMe ? "#A78BFA" : theme.glassBorder,
                    },
                  ]}
                >
                  {rememberMe && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                </View>
                <Text style={[styles.rememberText, { color: theme.textSecondary }]}>
                  Remember me
                </Text>
              </Pressable>

              <Pressable onPress={() => setForgotOpen(true)}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </Pressable>
            </View>

            {/* Login Button */}
            <Pressable onPress={handleLogin} style={{ marginTop: 18 }}>
              <LinearGradient
                colors={theme.activePillGradient}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>Sign In</Text>
                <ArrowRight size={17} color="#FFFFFF" />
              </LinearGradient>
            </Pressable>

            {/* Footer Link to Register */}
            <View style={styles.footerRow}>
              <Text style={[styles.footerMuted, { color: theme.textMuted }]}>
                New to ORBYTE AI?
              </Text>
              <Pressable onPress={() => navigation.navigate("Register")}>
                <Text style={styles.footerLink}>Create account</Text>
              </Pressable>
            </View>
          </GlassCard>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Forgot Password Modal */}
      <Modal
        visible={forgotOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setForgotOpen(false)}
      >
        <Pressable style={styles.modalBg} onPress={() => setForgotOpen(false)}>
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              { backgroundColor: "#0D132E", borderColor: theme.glassBorderStrong },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reset Password</Text>
              <Pressable onPress={() => setForgotOpen(false)}>
                <X size={18} color="#94A3B8" />
              </Pressable>
            </View>
            <Text style={styles.modalSub}>
              Enter the email linked to your ORBYTE AI account and we'll send a secure reset link.
            </Text>

            <View
              style={[
                styles.inputWrap,
                { backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.14)", marginTop: 14 },
              ]}
            >
              <Mail size={16} color="#94A3B8" />
              <TextInput
                value={resetEmail}
                onChangeText={setResetEmail}
                placeholder="you@company.com"
                placeholderTextColor="#94A3B8"
                autoCapitalize="none"
                style={[styles.input, { color: "#FFFFFF" }]}
              />
            </View>

            <Pressable onPress={handleResetPassword} style={{ marginTop: 16 }}>
              <LinearGradient
                colors={["#6366F1", "#8B5CF6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>
                  {resetSent ? "Link Sent ✓" : "Send Reset Link"}
                </Text>
              </LinearGradient>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </AuroraBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  logoWrap: { marginBottom: 22 },
  card: { width: "100%", maxWidth: 440 },
  pillRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  pillText: { fontSize: 11, fontWeight: "800", color: "#A78BFA", letterSpacing: 1 },
  title: { fontSize: 25, fontWeight: "800", letterSpacing: -0.4 },
  subtitle: { fontSize: 13.5, lineHeight: 20, marginTop: 5, marginBottom: 18 },
  errorBox: {
    backgroundColor: "rgba(244, 63, 94, 0.16)",
    borderColor: "rgba(244, 63, 94, 0.45)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  errorText: { color: "#FDA4AF", fontSize: 12.5, fontWeight: "600" },
  label: { fontSize: 12.5, fontWeight: "700", marginBottom: 6, marginTop: 10 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 48,
    borderRadius: 15,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  input: { flex: 1, fontSize: 14.5 },
  optionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
  },
  rememberRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  checkbox: {
    width: 19,
    height: 19,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  rememberText: { fontSize: 13, fontWeight: "600" },
  forgotText: { color: "#A78BFA", fontSize: 13, fontWeight: "700" },
  primaryBtn: {
    height: 48,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 20,
  },
  footerMuted: { fontSize: 13.5 },
  footerLink: { color: "#C4B5FD", fontSize: 13.5, fontWeight: "800" },
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(3, 6, 18, 0.78)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 24,
    borderWidth: 1,
    padding: 22,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  modalTitle: { color: "#F8FAFC", fontSize: 18, fontWeight: "800" },
  modalSub: { color: "#94A3B8", fontSize: 13, lineHeight: 19 },
});

