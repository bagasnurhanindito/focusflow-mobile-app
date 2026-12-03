import { Tabs } from "expo-router";
import { BarChart3, CheckSquare, Timer } from "lucide-react-native";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: "#0B0F19",
          borderBottomWidth: 1,
          borderBottomColor: "#1E293B",
        },
        headerTitleStyle: {
          color: "#F8FAFC",
          fontWeight: "700",
          fontSize: 18,
        },
        tabBarStyle: {
          backgroundColor: "#0B0F19",
          borderTopWidth: 1,
          borderTopColor: "#1E293B",
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: "#818CF8",
        tabBarInactiveTintColor: "#64748B",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "FocusFlow",
          tabBarLabel: "Fokus",
          tabBarIcon: ({ color, size }) => <Timer color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: "Daftar Tugas & Preset",
          tabBarLabel: "Tugas",
          tabBarIcon: ({ color, size }) => (
            <CheckSquare color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: "Statistik Fokus",
          tabBarLabel: "Statistik",
          tabBarIcon: ({ color, size }) => (
            <BarChart3 color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
