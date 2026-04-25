import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, ActivityIndicator } from 'react-native';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import VitalsScreen from '../screens/VitalsScreen';
import HistoryScreen from '../screens/HistoryScreen';
import HistoryDetailScreen from '../screens/HistoryDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AppointmentsScreen from '../screens/AppointmentsScreen';
import CreateAppointmentScreen from '../screens/CreateAppointmentScreen';
import TasksScreen from '../screens/TasksScreen';
import CreateTaskScreen from '../screens/CreateTaskScreen';
import MedicalHistoryScreen from '../screens/MedicalHistoryScreen';
import DocumentsScreen from '../screens/DocumentsScreen';
import WellnessNewsScreen from '../screens/WellnessNewsScreen';

const Stack = createNativeStackNavigator();

const headerStyle = { headerStyle: { backgroundColor: '#1565C0' }, headerTintColor: '#fff' };

const SESSION_KEY = 'wellness_session';

const AppNavigator = () => {
  const [employee,    setEmployee]    = useState(null);
  const [initialised, setInitialised] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(SESSION_KEY)
      .then(raw => { if (raw) setEmployee(JSON.parse(raw)); })
      .finally(() => setInitialised(true));
  }, []);

  const handleLogin = emp => {
    AsyncStorage.setItem(SESSION_KEY, JSON.stringify(emp));
    setEmployee(emp);
  };

  const handleLogout = () => {
    AsyncStorage.removeItem(SESSION_KEY);
    setEmployee(null);
  };

  if (!initialised) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f4f8' }}>
        <ActivityIndicator size="large" color="#1565C0" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={headerStyle}>
        {employee ? (
          <>
            <Stack.Screen name="Dashboard" options={{ title: 'Wellness Dashboard' }}>
              {props => <DashboardScreen {...props} employee={employee} onLogout={handleLogout} />}
            </Stack.Screen>

            <Stack.Screen name="Vitals" options={{ title: 'Capture Vitals' }}>
              {props => <VitalsScreen {...props} employee={employee} />}
            </Stack.Screen>

            <Stack.Screen name="History" options={{ title: 'Vitals History' }}>
              {props => <HistoryScreen {...props} employee={employee} />}
            </Stack.Screen>

            <Stack.Screen name="HistoryDetail" options={{ title: 'Record Detail' }} component={HistoryDetailScreen} />

            <Stack.Screen name="Profile" options={{ title: 'My Profile' }}>
              {props => (
                <ProfileScreen
                  {...props}
                  employee={employee}
                  onEmployeeUpdate={updated => setEmployee(updated)}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="Appointments" options={{ title: 'My Appointments' }}>
              {props => <AppointmentsScreen {...props} employee={employee} />}
            </Stack.Screen>

            <Stack.Screen name="CreateAppointment"
              options={({ route }) => ({
                title: route.params?.mode === 'reschedule' ? 'Reschedule Appointment' : 'New Appointment',
              })}
            >
              {props => <CreateAppointmentScreen {...props} employee={employee} />}
            </Stack.Screen>

            <Stack.Screen name="Tasks" options={{ title: 'My Tasks' }}>
              {props => <TasksScreen {...props} employee={employee} />}
            </Stack.Screen>

            <Stack.Screen name="CreateTask" options={{ title: 'New Task' }}>
              {props => <CreateTaskScreen {...props} employee={employee} />}
            </Stack.Screen>

            <Stack.Screen name="MedicalHistory" options={{ title: 'Medical History' }}>
              {props => <MedicalHistoryScreen {...props} employee={employee} />}
            </Stack.Screen>

            <Stack.Screen name="Documents" options={{ title: 'My Documents' }}>
              {props => <DocumentsScreen {...props} employee={employee} />}
            </Stack.Screen>

            <Stack.Screen name="WellnessNews" options={{ title: 'Health & Wellness' }} component={WellnessNewsScreen} />
          </>
        ) : (
          <Stack.Screen name="Login" options={{ headerShown: false }}>
            {props => <LoginScreen {...props} onLogin={handleLogin} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
