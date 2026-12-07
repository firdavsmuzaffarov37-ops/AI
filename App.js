import React, { Component, useEffect } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import { AuthProvider } from "./src/context/AuthContext";
import { AppDataProvider } from "./src/context/AppDataContext";
import { LanguageProvider } from "./src/context/LanguageContext";
import RootNavigator from "./src/navigation/RootNavigator";
import ToastNotification from "./src/components/ToastNotification";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ORBYTE AI ErrorBoundary caught:", error, errorInfo);
  }

  handleReload = () => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.location.reload();
    } else {
      this.setState({ hasError: false, error: null });
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={errorStyles.container}>
          <View style={errorStyles.card}>
            <View style={errorStyles.iconWrap}>
              <Text style={errorStyles.icon}>✦</Text>
            </View>
            <Text style={errorStyles.title}>ORBYTE AI</Text>
            <Text style={errorStyles.subtitle}>
              Ilovada kutilmagan render xatoligi aniqlandi. Ma'lumotlaringiz xavfsiz saqlangan. Ilovani qayta yuklash orqali suhbatni davom ettirishingiz mumkin.
            </Text>
            <Pressable onPress={this.handleReload} style={errorStyles.btn}>
              <Text style={errorStyles.btnText}>Qayta yuklash</Text>
            </Pressable>
          </View>
        </View>
      );
    }
    return this.props.children;
  }
}

const errorStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050816",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    maxWidth: 440,
    width: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderWidth: 1,
    borderColor: "rgba(139, 92, 246, 0.3)",
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(139, 92, 246, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  icon: {
    fontSize: 24,
    color: "#C4B5FD",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },
  btn: {
    backgroundColor: "#6366F1",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
  },
  btnText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
});

const WEB_GLOBAL_STYLES = `
  html, body, #root {
    height: 100%;
    margin: 0;
    padding: 0;
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    overflow: hidden;
  }
  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  ::-webkit-scrollbar-track {
    background: transparent;
  }
  ::-webkit-scrollbar-thumb {
    background: rgba(139, 92, 246, 0.28);
    border-radius: 9999px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: rgba(139, 92, 246, 0.5);
  }
  input:focus, textarea:focus {
    outline: none !important;
  }
`;

function AppShell() {
  const { isDark } = useTheme();

  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.title = "ORBYTE AI — Premium AI Assistant Platform";

      // Inject Google Fonts
      let fontLink = document.getElementById("orbyte-google-fonts");
      if (!fontLink) {
        fontLink = document.createElement("link");
        fontLink.id = "orbyte-google-fonts";
        fontLink.rel = "stylesheet";
        fontLink.href =
          "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap";
        document.head.appendChild(fontLink);
      }

      // Inject Web Global Styles
      let styleTag = document.getElementById("orbyte-web-styles");
      if (!styleTag) {
        styleTag = document.createElement("style");
        styleTag.id = "orbyte-web-styles";
        styleTag.textContent = WEB_GLOBAL_STYLES;
        document.head.appendChild(styleTag);
      }

      // Inject Puter.js v2 SDK for optional free browser-native GPT-4o / Gemini / Claude AI
      let puterScript = document.getElementById("orbyte-puter-sdk");
      if (!puterScript) {
        puterScript = document.createElement("script");
        puterScript.id = "orbyte-puter-sdk";
        puterScript.src = "https://js.puter.com/v2/";
        puterScript.async = true;
        document.head.appendChild(puterScript);
      }

      document.body.style.backgroundColor = isDark ? "#050816" : "#F2F4FB";
    }
  }, [isDark]);

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <RootNavigator />
      <ToastNotification />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppDataProvider>
            <LanguageProvider>
              <ErrorBoundary>
                <AppShell />
              </ErrorBoundary>
            </LanguageProvider>
          </AppDataProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
