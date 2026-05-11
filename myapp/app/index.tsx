import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, ActivityIndicator, Platform, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Screen, Doctor, Conversation, MedicalReport, Notification } from '../types';
import { MOCK_DOCTORS, MOCK_CONVERSATIONS, MOCK_NOTIFICATIONS, MOCK_REPORTS } from '../constants';
import { getHealthAssistantResponse } from '../services/geminiService';
import { Home, Calendar, MessageCircle, User, Menu, Search, Bell, LogOut, ChevronRight, Star, Clock, MapPin, X, Send, Paperclip } from 'lucide-react-native';

const { width } = Dimensions.get('window');

// --- Global Layout Components ---

const BottomNav = ({ active, onNav }: { active: string, onNav: (s: Screen) => void }) => (
  <View className="h-20 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 flex-row justify-around items-center px-4 absolute bottom-0 w-full z-40">
    <TouchableOpacity onPress={() => onNav(Screen.Home)} className="items-center gap-1 flex-1">
      <Home size={24} color={active === 'home' ? '#4F46E5' : '#94A3B8'} />
      <Text className={`text-[10px] font-bold ${active === 'home' ? 'text-primary' : 'text-slate-400'}`}>Home</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={() => onNav(Screen.DoctorList)} className="items-center gap-1 flex-1">
      <Calendar size={24} color={active === 'visits' ? '#4F46E5' : '#94A3B8'} />
      <Text className={`text-[10px] font-medium ${active === 'visits' ? 'text-primary' : 'text-slate-400'}`}>Visits</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={() => onNav(Screen.ChatList)} className="items-center gap-1 flex-1">
      <View className="relative">
        <MessageCircle size={24} color={active === 'chat' ? '#4F46E5' : '#94A3B8'} />
        <View className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900" />
      </View>
      <Text className={`text-[10px] font-medium ${active === 'chat' ? 'text-primary' : 'text-slate-400'}`}>Chat</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={() => onNav(Screen.Profile)} className="items-center gap-1 flex-1">
      <User size={24} color={active === 'profile' ? '#4F46E5' : '#94A3B8'} />
      <Text className={`text-[10px] font-medium ${active === 'profile' ? 'text-primary' : 'text-slate-400'}`}>Profile</Text>
    </TouchableOpacity>
  </View>
);

const SideMenu = ({ isOpen, onClose, onNav }: { isOpen: boolean, onClose: () => void, onNav: (s: Screen) => void }) => {
  if (!isOpen) return null;
  return (
    <Modal transparent animationType="fade" visible={isOpen} onRequestClose={onClose}>
      <View className="flex-1">
        <TouchableOpacity className="absolute inset-0 bg-slate-900/40" onPress={onClose} activeOpacity={1} />
        <View className="absolute top-0 left-0 h-full w-72 bg-white dark:bg-slate-800 p-6 shadow-2xl">
          <View className="flex-row justify-between items-center mb-10 mt-10">
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 bg-primary/10 rounded-xl items-center justify-center">
                <Home size={20} color="#4F46E5" />
              </View>
              <Text className="font-extrabold text-xl dark:text-white">TeleMed.</Text>
            </View>
            <TouchableOpacity onPress={onClose} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-full">
              <X size={16} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView className="flex-1">
            {[
              { icon: Home, label: 'Home', s: Screen.Home },
              { icon: Bell, label: 'Notifications', s: Screen.Notifications },
              { icon: Calendar, label: 'Appointments', s: Screen.DoctorList },
              { icon: User, label: 'My Profile', s: Screen.Profile },
            ].map((item, index) => (
              <TouchableOpacity key={index} onPress={() => { onNav(item.s); onClose(); }} className="flex-row items-center gap-4 p-4 rounded-2xl mb-2">
                <item.icon size={20} color="#4F46E5" />
                <Text className="text-slate-600 dark:text-slate-300 font-bold text-sm">{item.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity onPress={() => { onNav(Screen.Login); onClose(); }} className="p-4 flex-row items-center gap-4 mt-auto mb-10">
            <LogOut size={20} color="#EF4444" />
            <Text className="text-red-500 font-bold text-sm">Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const Header = ({ title, subtitle, onMenu }: { title: string, subtitle?: string, onMenu: () => void }) => (
  <View className="px-6 pt-12 pb-6 flex-row justify-between items-center bg-white dark:bg-slate-900">
    <View>
      <Text className="text-2xl font-extrabold text-slate-900 dark:text-white">{title}</Text>
      {subtitle && <Text className="text-slate-500 text-sm font-medium">{subtitle}</Text>}
    </View>
    <TouchableOpacity onPress={onMenu} className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl items-center justify-center">
      <Menu size={24} color="#1E293B" />
    </TouchableOpacity>
  </View>
);

const SplashView = ({ onComplete }: { onComplete: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View className="flex-1 items-center justify-center bg-white dark:bg-slate-900">
      <View className="w-24 h-24 bg-primary/10 rounded-3xl items-center justify-center mb-6">
        <Home size={48} color="#4F46E5" />
      </View>
      <Text className="text-3xl font-extrabold text-slate-900 dark:text-white">TeleMed<Text className="text-primary">.</Text></Text>
      <Text className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">Premium Healthcare</Text>
      <ActivityIndicator size="large" color="#4F46E5" className="mt-16" />
    </View>
  );
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.Splash);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = (s: Screen) => {
    setCurrentScreen(s);
    setSearchQuery('');
  };

  if (currentScreen === Screen.Splash) {
    return <SplashView onComplete={() => navigate(Screen.Home)} />;
  }

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900">
      <SideMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onNav={navigate} />

      {currentScreen === Screen.Home && (
        <View className="flex-1">
          <Header title="Hi, Juhi!" subtitle="How are you feeling today?" onMenu={() => setIsMenuOpen(true)} />
          <ScrollView className="flex-1 px-6">
            <View className="bg-primary p-6 rounded-[32px] mb-8 relative overflow-hidden">
              <View className="z-10">
                <Text className="text-white/80 font-bold text-xs uppercase tracking-wider mb-2">Early Health Update</Text>
                <Text className="text-white text-2xl font-bold mb-4">You have an appointment today!</Text>
                <TouchableOpacity className="bg-white/20 self-start px-6 py-3 rounded-2xl flex-row items-center gap-2">
                  <Text className="text-white font-bold text-sm">Join Now</Text>
                  <ChevronRight size={16} color="white" />
                </TouchableOpacity>
              </View>
            </View>

            <View className="flex-row gap-4 mb-8">
              <View className="flex-1 bg-blue-50 dark:bg-blue-900/10 p-5 rounded-[28px] items-center">
                <View className="w-12 h-12 bg-blue-100 rounded-2xl items-center justify-center mb-3">
                  <Home size={24} color="#3B82F6" />
                </View>
                <Text className="font-bold text-sm dark:text-white">Pharmacy</Text>
              </View>
              <View className="flex-1 bg-purple-50 dark:bg-purple-900/10 p-5 rounded-[28px] items-center">
                <View className="w-12 h-12 bg-purple-100 rounded-2xl items-center justify-center mb-3">
                  <Calendar size={24} color="#A855F7" />
                </View>
                <Text className="font-bold text-sm dark:text-white">Lab Tests</Text>
              </View>
            </View>

            <Text className="text-xl font-bold mb-4 dark:text-white">Top Doctors</Text>
            {MOCK_DOCTORS.slice(0, 3).map(doctor => (
              <TouchableOpacity key={doctor.id} className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-[24px] mb-4 flex-row items-center gap-4">
                <View className="w-16 h-16 bg-slate-200 rounded-2xl" />
                <View className="flex-1">
                  <Text className="font-bold text-slate-900 dark:text-white">{doctor.name}</Text>
                  <Text className="text-slate-500 text-xs">{doctor.specialty} • {doctor.hospital}</Text>
                  <View className="flex-row items-center gap-1 mt-1">
                    <Star size={12} color="#F59E0B" fill="#F59E0B" />
                    <Text className="text-xs font-bold">{doctor.rating}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <BottomNav active="home" onNav={navigate} />
        </View>
      )}

      {/* Screen.DoctorList, Screen.ChatList, etc would be implemented similarly */}

    </SafeAreaView>
  );
}
