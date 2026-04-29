import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ActivityIndicator, View, Text, Platform, useWindowDimensions } from "react-native";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import type { RootStackParamList, MainTabParamList } from "./src/navigation/types";
import { WelcomeScreen } from "./src/screens/WelcomeScreen";
import { LoginScreen } from "./src/screens/LoginScreen";
import { SignupScreen } from "./src/screens/SignupScreen";
import { BuyerHomeScreen } from "./src/screens/BuyerHomeScreen";
import { OrdersScreen } from "./src/screens/OrdersScreen";
import { ListingsScreen } from "./src/screens/ListingsScreen";
import { MessagesScreen } from "./src/screens/MessagesScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { TripDetailScreen } from "./src/screens/TripDetailScreen";
import { PlaceBidScreen } from "./src/screens/PlaceBidScreen";
import { OrderDetailScreen } from "./src/screens/OrderDetailScreen";
import { ListingDetailScreen } from "./src/screens/ListingDetailScreen";
import { ChatScreen } from "./src/screens/ChatScreen";
import { NotificationsScreen } from "./src/screens/NotificationsScreen";
import { FavoritesScreen } from "./src/screens/FavoritesScreen";
import { SellersScreen } from "./src/screens/SellersScreen";

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const { colors: th } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: th.primary,
        tabBarInactiveTintColor: th.mutedForeground,
        headerStyle: { backgroundColor: th.background },
        headerTintColor: th.foreground,
        headerTitleStyle: { fontWeight: "800", fontSize: 16 },
        tabBarStyle: {
          backgroundColor: th.card,
          borderTopColor: th.border,
          paddingBottom: 4,
          height: 58,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={BuyerHomeScreen}
        options={{ title: "Início", tabBarLabel: "Início" }}
      />
      <Tab.Screen
        name="ExploreTab"
        component={ListingsScreen}
        options={{ title: "Anúncios", tabBarLabel: "Anúncios" }}
      />
      <Tab.Screen
        name="OrdersTab"
        component={OrdersScreen}
        options={{ title: "Pedidos", tabBarLabel: "Pedidos" }}
      />
      <Tab.Screen
        name="MessagesTab"
        component={MessagesScreen}
        options={{ title: "Mensagens", tabBarLabel: "Msgs" }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: "Perfil", tabBarLabel: "Perfil" }}
      />
    </Tab.Navigator>
  );
}

function RootNav() {
  const { ready, user } = useAuth();
  const { colors: th } = useTheme();

  if (!ready)
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: th.background,
        }}
      >
        <ActivityIndicator size="large" color={th.primary} />
        <Text style={{ marginTop: 12, color: th.mutedForeground, fontWeight: "700" }}>WebMilhas</Text>
      </View>
    );

  return (
    <RootStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: th.background },
        headerTintColor: th.foreground,
        headerTitleStyle: { fontWeight: "800" },
      }}
      initialRouteName={user ? "MainTabs" : "Welcome"}
    >
      <RootStack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
      <RootStack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <RootStack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }} />
      <RootStack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <RootStack.Screen name="TripDetail" component={TripDetailScreen} options={{ title: "Pedido" }} />
      <RootStack.Screen name="PlaceBid" component={PlaceBidScreen} options={{ title: "Lance" }} />
      <RootStack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: "Pedido" }} />
      <RootStack.Screen name="ListingDetail" component={ListingDetailScreen} options={{ title: "Anúncio" }} />
      <RootStack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params.title || "Chat" })} />
      <RootStack.Screen name="Notifications" component={NotificationsScreen} />
      <RootStack.Screen name="Favorites" component={FavoritesScreen} options={{ title: "Favoritos" }} />
      <RootStack.Screen name="Sellers" component={SellersScreen} options={{ title: "Vendedores" }} />
    </RootStack.Navigator>
  );
}

function AppStatusBar() {
  const { isDark, colors: th } = useTheme();
  return <StatusBar style={isDark ? "light" : "dark"} backgroundColor={th.background} />;
}

function AppWebShell({ children }: { children: React.ReactNode }) {
  const { colors: th } = useTheme();
  const { width, height } = useWindowDimensions();

  if (Platform.OS !== "web") {
    return <>{children}</>;
  }

  const isNarrow = width <= 460;
  const frameWidth = Math.min(width, 430);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: th.background,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: frameWidth,
          height,
          overflow: "hidden",
          borderRadius: isNarrow ? 0 : 28,
          borderWidth: isNarrow ? 0 : 1,
          borderColor: th.border,
          backgroundColor: th.background,
        }}
      >
        {children}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppWebShell>
            <NavigationContainer>
              <RootNav />
            </NavigationContainer>
          </AppWebShell>
          <AppStatusBar />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
