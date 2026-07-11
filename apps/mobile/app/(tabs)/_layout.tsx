import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../src/theme';
export default function TabLayout() { const {t}=useTranslation(); const theme=useTheme(); const tabs=[['index','today','sunny-outline'],['talk','talk','chatbubble-ellipses-outline'],['reflect','reflect','book-outline'],['progress','progress','trending-up-outline'],['profile','profile','person-outline']] as const; return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:theme.primary,tabBarInactiveTintColor:theme.textMuted,tabBarStyle:{backgroundColor:theme.surface,borderTopColor:theme.border,height:66,paddingBottom:8}}}>{tabs.map(([name,label,icon])=><Tabs.Screen key={name} name={name} options={{title:t(`tabs.${label}`),tabBarAccessibilityLabel:t(`tabs.${label}`),tabBarIcon:({color,size})=><Ionicons name={icon} color={color} size={size}/>}} />)}</Tabs> }
