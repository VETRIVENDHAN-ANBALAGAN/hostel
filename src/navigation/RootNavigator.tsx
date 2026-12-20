import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAppState } from '../context/AppStateContext';
import { colors } from '../theme';

// Screens
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RoleDashboardScreen } from '../screens/management/RoleDashboardScreen';
import { OperationsHubScreen } from '../screens/management/OperationsHubScreen';
import { NotificationsScreen } from '../screens/management/NotificationsScreen';
import { ProfileScreen } from '../screens/management/ProfileScreen';
import { SystemSettingsScreen } from '../screens/management/SystemSettingsScreen';
import { StudentListScreen } from '../screens/student/StudentListScreen';
import { StudentDetailScreen } from '../screens/student/StudentDetailScreen';
import { RoomDashboardScreen } from '../screens/accommodation/RoomDashboardScreen';
import { GatepassListScreen } from '../screens/gatepass/GatepassListScreen';
import { GatepassCreateScreen } from '../screens/gatepass/GatepassCreateScreen';
import { MessDashboardScreen } from '../screens/mess/MessDashboardScreen';
import { VisitorListScreen } from '../screens/visitors/VisitorListScreen';
import { TicketListScreen } from '../screens/tickets/TicketListScreen';
import { TicketCreateScreen } from '../screens/tickets/TicketCreateScreen';
import { TicketDetailScreen } from '../screens/tickets/TicketDetailScreen';
import { MaintenanceDashboardScreen } from '../screens/maintenance/MaintenanceDashboardScreen';
import { HousekeepingDashboardScreen } from '../screens/housekeeping/HousekeepingDashboardScreen';
import { LaundryDashboardScreen } from '../screens/laundry/LaundryDashboardScreen';
import { InventoryDashboardScreen } from '../screens/inventory/InventoryDashboardScreen';
import { PurchaseListScreen } from '../screens/purchases/PurchaseListScreen';
import { HealthDashboardScreen } from '../screens/health/HealthDashboardScreen';
import { StudentFeesScreen } from '../screens/fees/StudentFeesScreen';
import { ParentCommunicationScreen } from '../screens/parent/ParentCommunicationScreen';
import { ReportsOverviewScreen } from '../screens/reports/ReportsOverviewScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function RoleTabs() {
  const { activeRole } = useAppState();
  const role = activeRole ?? 'student';

  const tabOptions = ({ route }: { route: { name: string } }) => ({
    headerStyle: { backgroundColor: colors.surface },
    headerTitleStyle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' as const },
    headerShadowVisible: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.textMuted,
    tabBarStyle: {
      backgroundColor: colors.surface,
      borderTopColor: colors.divider,
      borderTopWidth: 1,
      height: 64,
      paddingBottom: 9,
      paddingTop: 7,
      elevation: 0,
    },
    tabBarLabelStyle: {
      fontSize: 11,
      fontWeight: '600' as const,
    },
    tabBarIcon: ({ color, size, focused }: { color: string; size: number; focused: boolean }) => {
      let icon: keyof typeof Ionicons.glyphMap = focused ? 'search' : 'search-outline';
      switch (route.name) {
        case 'Home':
        case 'Dashboard':
        case 'Clinic':
          icon = focused ? 'compass' : 'compass-outline';
          break;
        case 'Services':
        case 'Operations':
          icon = focused ? 'grid' : 'grid-outline';
          break;
        case 'Requests':
        case 'Tasks':
        case 'Tickets':
          icon = focused ? 'clipboard' : 'clipboard-outline';
          break;
        case 'Reports':
          icon = focused ? 'bar-chart' : 'bar-chart-outline';
          break;
        case 'Updates':
          icon = focused ? 'chatbubbles' : 'chatbubbles-outline';
          break;
        case 'Profiles':
          icon = focused ? 'medkit' : 'medkit-outline';
          break;
        case 'Notifications':
        case 'Notices':
        case 'Alerts':
          icon = focused ? 'notifications' : 'notifications-outline';
          break;
        case 'Profile':
          icon = focused ? 'person-circle' : 'person-circle-outline';
          break;
      }
      return <Ionicons name={icon} size={size + 1} color={color} />;
    },
  });

  // Student: 5 clean tabs (Home hides top bar for Airbnb floating search pill!)
  if (role === 'student') {
    return (
      <Tab.Navigator screenOptions={tabOptions}>
        <Tab.Screen name="Home" component={RoleDashboardScreen} options={{ headerShown: false, title: 'Explore' }} />
        <Tab.Screen name="Services" component={OperationsHubScreen} options={{ title: 'Services' }} />
        <Tab.Screen name="Requests" component={TicketListScreen} options={{ title: 'Requests' }} />
        <Tab.Screen name="Alerts" component={NotificationsScreen} options={{ title: 'Alerts' }} />
        <Tab.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false, title: 'Profile' }} />
      </Tab.Navigator>
    );
  }

  // Parent: 4 clean tabs
  if (role === 'parent') {
    return (
      <Tab.Navigator screenOptions={tabOptions}>
        <Tab.Screen name="Home" component={RoleDashboardScreen} options={{ headerShown: false, title: 'Explore' }} />
        <Tab.Screen name="Updates" component={ParentCommunicationScreen} options={{ title: 'Updates' }} />
        <Tab.Screen name="Notices" component={NotificationsScreen} options={{ title: 'Notices' }} />
        <Tab.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false, title: 'Profile' }} />
      </Tab.Navigator>
    );
  }

  // Maintenance: focused 3-tab view
  if (role === 'maintenance_staff') {
    return (
      <Tab.Navigator screenOptions={tabOptions}>
        <Tab.Screen name="Dashboard" component={RoleDashboardScreen} options={{ headerShown: false, title: 'Queue' }} />
        <Tab.Screen name="Tickets" component={MaintenanceDashboardScreen} options={{ title: 'Tickets' }} />
        <Tab.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false, title: 'Profile' }} />
      </Tab.Navigator>
    );
  }

  // Health / Medical: focused 4-tab view
  if (role === 'medical_staff') {
    return (
      <Tab.Navigator screenOptions={tabOptions}>
        <Tab.Screen name="Clinic" component={RoleDashboardScreen} options={{ headerShown: false, title: 'Clinic' }} />
        <Tab.Screen name="Profiles" component={HealthDashboardScreen} options={{ title: 'Records' }} />
        <Tab.Screen name="Alerts" component={NotificationsScreen} options={{ title: 'Alerts' }} />
        <Tab.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false, title: 'Profile' }} />
      </Tab.Navigator>
    );
  }

  // Hostel Manager: 5 clean tabs
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Dashboard" component={RoleDashboardScreen} options={{ headerShown: false, title: 'Explore' }} />
      <Tab.Screen name="Tasks" component={TicketListScreen} options={{ title: 'Tasks' }} />
      <Tab.Screen name="Operations" component={OperationsHubScreen} options={{ title: 'Modules' }} />
      <Tab.Screen name="Reports" component={ReportsOverviewScreen} options={{ title: 'Reports' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false, title: 'Profile' }} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { activeRole } = useAppState();

  return (
    <NavigationContainer>
      {!activeRole ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.textPrimary,
            headerTitleStyle: { color: colors.textPrimary, fontSize: 17, fontWeight: '700' },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="MainTabs" component={RoleTabs} options={{ headerShown: false }} />
          <Stack.Screen name="OperationsHub" component={OperationsHubScreen} options={{ title: 'All Services' }} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
          <Stack.Screen name="SystemSettings" component={SystemSettingsScreen} options={{ title: 'Rules & Settings' }} />
          <Stack.Screen name="StudentList" component={StudentListScreen} options={{ title: 'Students' }} />
          <Stack.Screen name="StudentDetail" component={StudentDetailScreen} options={{ title: 'Student Profile' }} />
          <Stack.Screen name="RoomDashboard" component={RoomDashboardScreen} options={{ title: 'Rooms & 3D Map' }} />
          <Stack.Screen name="GatepassList" component={GatepassListScreen} options={{ title: 'Gatepass & Headcount' }} />
          <Stack.Screen name="GatepassCreate" component={GatepassCreateScreen} options={{ title: 'New Gatepass' }} />
          <Stack.Screen name="MessDashboard" component={MessDashboardScreen} options={{ title: 'Mess & Dining' }} />
          <Stack.Screen name="VisitorList" component={VisitorListScreen} options={{ title: 'Visitors & Guests' }} />
          <Stack.Screen name="TicketList" component={TicketListScreen} options={{ title: 'Service Tickets' }} />
          <Stack.Screen name="TicketCreate" component={TicketCreateScreen} options={{ title: 'Create Ticket' }} />
          <Stack.Screen name="TicketDetail" component={TicketDetailScreen} options={{ title: 'Ticket Details' }} />
          <Stack.Screen name="MaintenanceDashboard" component={MaintenanceDashboardScreen} options={{ title: 'Maintenance' }} />
          <Stack.Screen name="HousekeepingDashboard" component={HousekeepingDashboardScreen} options={{ title: 'Housekeeping' }} />
          <Stack.Screen name="LaundryDashboard" component={LaundryDashboardScreen} options={{ title: 'Laundry' }} />
          <Stack.Screen name="InventoryDashboard" component={InventoryDashboardScreen} options={{ title: 'Inventory' }} />
          <Stack.Screen name="PurchaseList" component={PurchaseListScreen} options={{ title: 'Purchases & Accounts' }} />
          <Stack.Screen name="HealthDashboard" component={HealthDashboardScreen} options={{ title: 'Health & Welfare' }} />
          <Stack.Screen name="HealthProfile" component={HealthDashboardScreen} options={{ title: 'Health Profile' }} />
          <Stack.Screen name="StudentFees" component={StudentFeesScreen} options={{ title: 'Fees & Bills' }} />
          <Stack.Screen name="ParentCommunication" component={ParentCommunicationScreen} options={{ title: 'Parent Portal' }} />
          <Stack.Screen name="ReportsOverview" component={ReportsOverviewScreen} options={{ title: 'Reports' }} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
