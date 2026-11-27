import React, { useState } from "react";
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
import { Check, Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles, User } from "lucide-react-native";
import OrbyteLogo from "../components/OrbyteLogo";
import GlassCard from "../components/GlassCard";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useAppData } from "../context/AppDataContext";

export default function AuthScreen({ navigation, route }) {
  const { theme, isDark } = useTheme();
  const { login, register } = useAuth();
  const { showToast } = useAppData();

  const [tab, setTab] = useState(route?.params?.initialTab || "login"); // 'login' | 'register'

  // Login form
  const [loginEmail, setLoginEmail] = useState("alex@orbyte.ai");
  const [loginPassword, setLoginPassword] = useState("password123");
  const [rememberMe, setRememberMe] = useState(true);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register form
  const [regFullName, setRegFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  const handleLoginSubmit = () => {
    const res = login({
      email: loginEmail,
      password: loginPassword,
      rememberMe,
    });
    if (res.ok) {
      showToast(`Welcome back, ${res.user.fullName}!`, "success");
      navigation.navigate("Dashboard");
    } else {
      showToast(res.error);
    }
  };

  const handleRegisterSubmit = () => {
    const res = register({
      fullName: regFullName,
      email: regEmail,
      password: regPassword,
      confirmPassword: regConfirmPassword,
    });
    if (res.ok) {
      showToast(`Account created for ${res.user.fullName}!`, "success");
      navigation.navigate("Dashboard");
    } else {
      showToast(res.error);
    }
  };

  const handleForgotPassword = () => {
    showToast(`Password reset link sent to ${loginEmail || "your email"}`);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cardWrapper}>
          <View style={styles.logoRow}>
            <OrbyteLogo size={38} />
          </View>

          <Text style={[styles.mainHeading, { color: theme.text }]}>
            {tab === "login" ? "Welcome Back to ORBYTE" : "Create Your ORBYTE Account"}
          </Text>
          <Text style={[styles.subHeading, { color: theme.textMuted }]}>
            {tab === "login"
              ? "Access your ambient intelligence workspace, chats, and neural notes."
              : "Join founders, creators, and engineers accelerating their craft with AI."}
          </Text>

          {/* Login / Register Toggle Tabs */}
          <View
            style={[
              styles.tabSwitch,
              { backgroundColor: theme.chipBg, borderColor: theme.glassBorder },
            ]}
          >
            <Pressable
              onPress={() => setTab("login")}
              style={[
                styles.tabBtn,
                tab === "login" && { backgroundColor: isDark ? "rgba(124, 58, 237, 0.4)" : "#FFFFFF" },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: tab === "login" ? theme.text : theme.textMuted },
                ]}
              >
                Sign In
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setTab("register")}
              style={[
                styles.tabBtn,
                tab === "register" && { backgroundColor: isDark ? "rgba(124, 58, 237, 0.4)" : "#FFFFFF" },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: tab === "register" ? theme.text : theme.textMuted },
                ]}
              >
                Create Account
              </Text>
            </Pressable>
          </View>

          <GlassCard strong padding={24} radius={26}>
            {tab === "login" ? (
              /* LOGIN FORM */
              <View style={styles.formCol}>
                {/* Email Input */}
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Email Address</Text>
                <View
                  style={[
                    styles.inputField,
                    { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
                  ]}
                >
                  <Mail size={16} color={theme.textMuted} />
                  <TextInput
                    value={loginEmail}
                    onChangeText={setLoginEmail}
                    placeholder="name@orbyte.ai"
                    placeholderTextColor={theme.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={[styles.textInput, { color: theme.text }]}
                  />
                </View>

                {/* Password Input */}
                <Text style={[styles.inputLabel, { color: theme.textSecondary, marginTop: 14 }]}>
                  Password
                </Text>
                <View
                  style={[
                    styles.inputField,
                    { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
                  ]}
                >
                  <Lock size={16} color={theme.textMuted} />
                  <TextInput
                    value={loginPassword}
                    onChangeText={setLoginPassword}
                    placeholder="Enter your password"
                    placeholderTextColor={theme.textMuted}
                    secureTextEntry={!showLoginPassword}
                    autoCapitalize="none"
                    style={[styles.textInput, { color: theme.text }]}
                  />
                  <Pressable onPress={() => setShowLoginPassword(!showLoginPassword)}>
                    {showLoginPassword ? (
                      <EyeOff size={16} color={theme.textMuted} />
                    ) : (
                      <Eye size={16} color={theme.textMuted} />
                    )}
                  </Pressable>
                </View>

                {/* Remember Me & Forgot Password */}
                <View style={styles.optionsRow}>
                  <Pressable
                    onPress={() => setRememberMe(!rememberMe)}
                    style={styles.rememberRow}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        {
                          backgroundColor: rememberMe ? theme.accent : "transparent",
                          borderColor: rememberMe ? theme.accent : theme.glassBorder,
                        },
                      ]}
                    >
                      {rememberMe && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
                    </View>
                    <Text style={[styles.rememberText, { color: theme.textSecondary }]}>
                      Remember me
                    </Text>
                  </Pressable>

                  <Pressable onPress={handleForgotPassword}>
                    <Text style={[styles.forgotText, { color: isDark ? "#A5B4FC" : theme.accent }]}>
                      Forgot password?
                    </Text>
                  </Pressable>
                </View>

                {/* Login Button */}
                <Pressable onPress={handleLoginSubmit} style={styles.submitWrap}>
                  <LinearGradient
                    colors={theme.primaryGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitBtn}
                  >
                    <Sparkles size={16} color="#FFFFFF" />
                    <Text style={styles.submitBtnText}>Sign In to ORBYTE</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            ) : (
              /* REGISTER FORM */
              <View style={styles.formCol}>
                {/* Full Name */}
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Full Name</Text>
                <View
                  style={[
                    styles.inputField,
                    { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
                  ]}
                >
                  <User size={16} color={theme.textMuted} />
                  <TextInput
                    value={regFullName}
                    onChangeText={setRegFullName}
                    placeholder="Alex Morgan"
                    placeholderTextColor={theme.textMuted}
                    style={[styles.textInput, { color: theme.text }]}
                  />
                </View>

                {/* Email Address */}
                <Text style={[styles.inputLabel, { color: theme.textSecondary, marginTop: 14 }]}>
                  Work or Personal Email
                </Text>
                <View
                  style={[
                    styles.inputField,
                    { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
                  ]}
                >
                  <Mail size={16} color={theme.textMuted} />
                  <TextInput
                    value={regEmail}
                    onChangeText={setRegEmail}
                    placeholder="alex@domain.com"
                    placeholderTextColor={theme.textMuted}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={[styles.textInput, { color: theme.text }]}
                  />
                </View>

                {/* Password */}
                <Text style={[styles.inputLabel, { color: theme.textSecondary, marginTop: 14 }]}>
                  Create Password (min. 6 characters)
                </Text>
                <View
                  style={[
                    styles.inputField,
                    { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
                  ]}
                >
                  <Lock size={16} color={theme.textMuted} />
                  <TextInput
                    value={regPassword}
                    onChangeText={setRegPassword}
                    placeholder="Create a strong password"
                    placeholderTextColor={theme.textMuted}
                    secureTextEntry={!showRegPassword}
                    autoCapitalize="none"
                    style={[styles.textInput, { color: theme.text }]}
                  />
                  <Pressable onPress={() => setShowRegPassword(!showRegPassword)}>
                    {showRegPassword ? (
                      <EyeOff size={16} color={theme.textMuted} />
                    ) : (
                      <Eye size={16} color={theme.textMuted} />
                    )}
                  </Pressable>
                </View>

                {/* Confirm Password */}
                <Text style={[styles.inputLabel, { color: theme.textSecondary, marginTop: 14 }]}>
                  Confirm Password
                </Text>
                <View
                  style={[
                    styles.inputField,
                    { backgroundColor: theme.inputBg, borderColor: theme.glassBorder },
                  ]}
                >
                  <ShieldCheck size={16} color={theme.textMuted} />
                  <TextInput
                    value={regConfirmPassword}
                    onChangeText={setRegConfirmPassword}
                    placeholder="Re-enter password"
                    placeholderTextColor={theme.textMuted}
                    secureTextEntry={!showRegPassword}
                    autoCapitalize="none"
                    style={[styles.textInput, { color: theme.text }]}
                  />
                </View>

                {/* Create Account Button */}
                <Pressable onPress={handleRegisterSubmit} style={styles.submitWrap}>
                  <LinearGradient
                    colors={["#6366F1", "#9333EA", "#FB923C"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitBtn}
                  >
                    <Sparkles size={16} color="#FFFFFF" />
                    <Text style={styles.submitBtnText}>Create Account</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            )}

            {/* Quick Demo Fill Shortcut */}
            <View style={[styles.demoBox, { borderTopColor: theme.divider }]}>
              <Text style={[styles.demoNote, { color: theme.textMuted }]}>
                Preloaded Demo Account: <Text style={{ color: theme.text }}>alex@orbyte.ai</Text> /{" "}
                <Text style={{ color: theme.text }}>password123</Text>
              </Text>
            </View>
          </GlassCard>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    paddingVertical: 36,
  },
  cardWrapper: {
    width: "100%",
    maxWidth: 460,
  },
  logoRow: {
    alignItems: "center",
    marginBottom: 16,
  },
  mainHeading: {
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  subHeading: {
    fontSize: 13.5,
    textAlign: "center",
    lineHeight: 19,
    marginBottom: 20,
  },
  tabSwitch: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 18,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 10,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "700",
  },
  formCol: {},
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 7,
  },
  inputField: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
  },
  optionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
    marginBottom: 20,
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  rememberText: {
    fontSize: 12.5,
    fontWeight: "500",
  },
  forgotText: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  submitWrap: {
    marginTop: 6,
  },
  submitBtn: {
    height: 48,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "700",
  },
  demoBox: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    alignItems: "center",
  },
  demoNote: {
    fontSize: 11.5,
    textAlign: "center",
  },
});

