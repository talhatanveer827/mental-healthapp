import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useMutation } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { radius, spacing } from '@app/design-tokens';
import { Body, Card, Heading, LinkButton, Screen } from '../../src/components/ui';
import { api } from '../../src/lib/api';
import { useAppStore } from '../../src/store/app-store';
import { useTheme } from '../../src/theme';
import { enqueueMood, flushMoodQueue } from '../../src/lib/offline-queue';
export default function Today() { const {t}=useTranslation(); const theme=useTheme(); const name=useAppStore((s)=>s.preferredName); const [mood,setMood]=useState<number>(); useEffect(()=>{void flushMoodQueue();},[]); const save=useMutation({mutationFn:api.saveMood,onSuccess:()=>{void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);Alert.alert(t('today.saved'));},onError:async(_error,input)=>{await enqueueMood(input);Alert.alert(t('today.queued'));}}); const choose=(value:number)=>{setMood(value);save.mutate({clientId:crypto.randomUUID(),mood:value,recordedAt:new Date().toISOString()});}; return <Screen><ScrollView contentContainerStyle={styles.content}><Heading>{t('today.greeting',{name})}</Heading><Card><Heading style={styles.cardTitle}>{t('today.prompt')}</Heading><View style={styles.moods}>{[1,2,3,4,5].map((value)=><Pressable key={value} accessibilityRole="button" accessibilityLabel={t(`today.moods.${value}`)} accessibilityState={{selected:mood===value}} onPress={()=>choose(value)} style={[styles.mood,{borderColor:theme.border,backgroundColor:mood===value?theme.primary:theme.surface}]}><Body style={{color:mood===value?theme.background:theme.text}}>{value}</Body></Pressable>)}</View></Card><Heading style={styles.cardTitle}>{t('today.suggestion')}</Heading><Card><Heading style={styles.cardTitle}>{t('today.grounding')}</Heading><Body>{t('today.wins')}</Body><LinkButton>{t('common.continue')}</LinkButton></Card><View style={styles.quick}><LinkButton>{t('today.breathing')}</LinkButton><LinkButton>{t('today.journal')}</LinkButton><LinkButton>{t('common.support')}</LinkButton></View></ScrollView></Screen> }
const styles=StyleSheet.create({content:{gap:spacing[5],paddingBottom:spacing[10]},cardTitle:{fontSize:20},moods:{flexDirection:'row',justifyContent:'space-between'},mood:{width:48,height:48,borderRadius:radius.full,borderWidth:1,alignItems:'center',justifyContent:'center'},quick:{gap:spacing[2]}});
