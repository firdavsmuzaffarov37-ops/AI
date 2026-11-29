import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  createNavigationContainerRef,
  DefaultTheme,
  NavigationContainer,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AuroraBackground from "../components/AuroraBackground";
import SidebarNav from "../components/SidebarNav";
import MobileBottomNav from "../components/MobileBottomNav";
import DashboardScreen from "../screens/DashboardScreen";
import ChatScreen from "../screens/ChatScreen";
import DeepResearchScreen from "../screens/DeepResearchScreen";
import ImageGeneratorScreen from "../screens/ImageGeneratorScreen";
import NotesScreen from "../screens/NotesScreen";
import WriterScreen from "../screens/WriterScreen";
import TranslatorScreen from "../screens/TranslatorScreen";
import ProfileSettingsScreen from "../screens/ProfileSettingsScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

const Stack = createNativeStackNavigator();
export const navigationRef = createNavigationContainerRef();

const AUTH_ROUTES = ["Login", "Register"];

export default function RootNavigator() {
  const { width } = useWindowDimensions();
  const isDesktopOrTablet = width >= 768;

  const { theme } = useTheme();
  const { isAuthenticated } = useAuth();

  const [activeRoute, setActiveRoute] = useState(isAuthenticated ? "Dashboard" : "Login");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const navigateTo = (routeName, params) => {
    if (navigationRef.isReady()) {
      navigationRef.navigate(routeName, params);
      setActiveRoute(routeName);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setActiveRoute("Login");
    } else {
      setActiveRoute("Dashboard");
    }
  }, [isAuthenticated]);

  const navTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: "transparent",
      card: "transparent",
      text: theme.text,
      border: theme.glassBorder,
      primary: theme.accent,
    },
  };

  const isAuthPage = !isAuthenticated || AUTH_ROUTES.includes(activeRoute);

  return (
    <AuroraBackground>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <View style={[styles.shell, isDesktopOrTablet && styles.shellRow]}>
          {/* Collapsible Glass Sidebar on Desktop & Tablet (only shown when authenticated) */}
          {isDesktopOrTablet && !isAuthPage && (
            <SidebarNav
              activeRoute={activeRoute}
              onNavigate={(route) => navigateTo(route)}
              collapsed={sidebarCollapsed}
              onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
              onOpenAuth={(target = "Login") => navigateTo(target)}
            />
          )}

          {/* Main React Navigation Stack Container */}
          <View style={styles.mainStage}>
            <NavigationContainer
              ref={navigationRef}
              theme={navTheme}
              onStateChange={() => {
                const current = navigationRef.getCurrentRoute()?.name;
                if (current) setActiveRoute(current);
              }}
            >
              <Stack.Navigator
                screenOptions={{
                  headerShown: false,
                  animation: "fade",
                  contentStyle: { backgroundColor: "transparent" },
                }}
              >
                {!isAuthenticated ? (
                  <>
                    <Stack.Screen name="Login" component={LoginScreen} />
                    <Stack.Screen name="Register" component={RegisterScreen} />
                  </>
                ) : (
                  <>
                    <Stack.Screen name="Dashboard" component={DashboardScreen} />
                    <Stack.Screen name="Chat" component={ChatScreen} />
                    <Stack.Screen name="DeepResearch" component={DeepResearchScreen} />
                    <Stack.Screen name="ImageGenerator" component={ImageGeneratorScreen} />
                    <Stack.Screen name="Notes" component={NotesScreen} />
                    <Stack.Screen name="Writer" component={WriterScreen} />
                    <Stack.Screen name="Translator" component={TranslatorScreen} />
                    <Stack.Screen name="Profile">
                      {(props) => (
                        <ProfileSettingsScreen
                          {...props}
                          onOpenAuth={(target = "Login") => navigateTo(target)}
                        />
                      )}
                    </Stack.Screen>
                  </>
                )}
              </Stack.Navigator>
            </NavigationContainer>
          </View>

          {/* Responsive Floating Bottom Navigation on Mobile (only shown when authenticated) */}
          {!isDesktopOrTablet && !isAuthPage && (
            <MobileBottomNav
              activeRoute={activeRoute}
              onNavigate={(route) => navigateTo(route)}
            />
          )}
        </View>
      </SafeAreaView>
    </AuroraBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  shell: {
    flex: 1,
  },
  shellRow: {
    flexDirection: "row",
  },
  mainStage: {
    flex: 1,
  },
});

