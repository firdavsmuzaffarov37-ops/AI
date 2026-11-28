import React, { useEffect } from "react";
import { Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import { AuthProvider } from "./src/context/AuthContext";
import { AppDataProvider } from "./src/context/AppDataContext";
import { LanguageProvider } from "./src/context/LanguageContext";
import RootNavigator from "./src/navigation/RootNavigator";
import ToastNotification from "./src/components/ToastNotification";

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
              <AppShell />
            </LanguageProvider>
          </AppDataProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
