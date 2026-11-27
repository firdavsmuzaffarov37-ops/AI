import React, { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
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
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react-native";
import AuroraBackground from "../components/AuroraBackground";
import GlassCard from "../components/GlassCard";
import OrbyteLogo from "../components/OrbyteLogo";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";

export default function RegisterScreen({ navigation }) {
  const { theme } = useTheme();
  const { register } = useAuth();
  const { showToast } = useAppData();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const passwordStrength = useMemo(() => {
    if (!password) return { label: "", color: "transparent", width: "0%" };
    if (password.length < 6) return { label: "Weak", color: "#F43F5E", width: "33%" };
    if (password.length < 10) return { label: "Good", color: "#F59E0B", width: "66%" };
    return { label: "Strong", color: "#10B981", width: "100%" };
  }, [password]);

  const handleRegister = () => {
    setError("");
    const res = register({ fullName, email, password, confirmPassword });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    showToast(`Welcome to ORBYTE AI, ${res.user.fullName}!`, "success");
    navigation.navigate("Dashboard");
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
            <OrbyteLogo size={38} />
          </View>

          <GlassCard strong padding={26} radius={28} highlight style={styles.card}>
            <View style={styles.pillRow}>
              <Sparkles size={13} color="#38BDF8" />
              <Text style={styles.pillText}>CREATE YOUR ORBYTE ID</Text>
            </View>

            <Text style={[styles.title, { color: theme.text }]}>Join ORBYTE AI</Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              Unlock your personal AI assistant, deep research engine, and creative studio.
            </Text>

            {!!error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Full Name */}
            <Text style={[styles.label, { color: theme.textSecondary }]}>Full Name</Text>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
              ]}
            >
              <User size={17} color={theme.textMuted} />
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                placeholder="Maya Lin"
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text }]}
              />
            </View>

            {/* Email */}
            <Text style={[styles.label, { color: theme.textSecondary }]}>Email Address</Text>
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
                placeholder="maya@company.com"
                placeholderTextColor={theme.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[styles.input, { color: theme.text }]}
              />
            </View>

            {/* Password */}
            <Text style={[styles.label, { color: theme.textSecondary }]}>Password</Text>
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
                placeholder="Minimum 6 characters"
                placeholderTextColor={theme.textMuted}
                secureTextEntry={!showPassword}
                style={[styles.input, { color: theme.text }]}
              />
              <Pressable onPress={() => setShowPassword((prev) => !prev)}>
                {showPassword ? (
                  <EyeOff size={17} color={theme.textMuted} />
                ) : (
                  <Eye size={17} color={theme.textMuted} />
                )}
              </Pressable>
            </View>

            {!!password && (
              <View style={styles.strengthWrap}>
                <View style={[styles.strengthTrack, { backgroundColor: theme.chipBg }]}>
                  <View
                    style={[
                      styles.strengthFill,
                      { backgroundColor: passwordStrength.color, width: passwordStrength.width },
                    ]}
                  />
                </View>
                <Text style={[styles.strengthLabel, { color: passwordStrength.color }]}>
                  {passwordStrength.label}
                </Text>
              </View>
            )}

            {/* Confirm Password */}
            <Text style={[styles.label, { color: theme.textSecondary }]}>Confirm Password</Text>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
              ]}
            >
              <ShieldCheck size={17} color={theme.textMuted} />
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Re-enter your password"
                placeholderTextColor={theme.textMuted}
                secureTextEntry={!showPassword}
                style={[styles.input, { color: theme.text }]}
                onSubmitEditing={handleRegister}
              />
            </View>

            {/* Create Account CTA */}
            <Pressable onPress={handleRegister} style={{ marginTop: 20 }}>
              <LinearGradient
                colors={theme.activePillGradient}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>Create Account</Text>
                <ArrowRight size={17} color="#FFFFFF" />
              </LinearGradient>
            </Pressable>

            <View style={styles.footerRow}>
              <Text style={[styles.footerMuted, { color: theme.textMuted }]}>
                Already have an account?
              </Text>
              <Pressable onPress={() => navigation.navigate("Login")}>
                <Text style={styles.footerLink}>Sign In</Text>
              </Pressable>
            </View>
          </GlassCard>
        </ScrollView>
      </KeyboardAvoidingView>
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
  logoWrap: { marginBottom: 20 },
  card: { width: "100%", maxWidth: 450 },
  pillRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  pillText: { fontSize: 11, fontWeight: "800", color: "#38BDF8", letterSpacing: 1 },
  title: { fontSize: 25, fontWeight: "800", letterSpacing: -0.4 },
  subtitle: { fontSize: 13.5, lineHeight: 20, marginTop: 5, marginBottom: 16 },
  errorBox: {
    backgroundColor: "rgba(244, 63, 94, 0.16)",
    borderColor: "rgba(244, 63, 94, 0.45)",
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  errorText: { color: "#FDA4AF", fontSize: 12.5, fontWeight: "600" },
  label: { fontSize: 12.5, fontWeight: "700", marginBottom: 6, marginTop: 10 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 46,
    borderRadius: 15,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  input: { flex: 1, fontSize: 14.5 },
  strengthWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 8,
  },
  strengthTrack: { flex: 1, height: 5, borderRadius: 999, overflow: "hidden" },
  strengthFill: { height: "100%", borderRadius: 999 },
  strengthLabel: { fontSize: 11.5, fontWeight: "700", minWidth: 46, textAlign: "right" },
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
    marginTop: 18,
  },
  footerMuted: { fontSize: 13.5 },
  footerLink: { color: "#C4B5FD", fontSize: 13.5, fontWeight: "800" },
});

