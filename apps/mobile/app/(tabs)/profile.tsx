import { Alert, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { spacing } from '@app/design-tokens';
import { Body, Card, Heading, LinkButton, Screen } from '../../src/components/ui';
import { api } from '../../src/lib/api';
import { useAppStore } from '../../src/store/app-store';
import { useTheme } from '../../src/theme';
import { useRouter } from 'expo-router';

export default function Profile(){
  const {t}=useTranslation();const theme=useTheme();const client=useQueryClient();const reduceMotion=useAppStore((s)=>s.reduceMotion);const lowData=useAppStore((s)=>s.lowData);const memory=useAppStore((s)=>s.consents.memory);const setPreference=useAppStore((s)=>s.setPreference);const setConsent=useAppStore((s)=>s.setConsent);
  const memories=useQuery({queryKey:['memories'],queryFn:api.listMemories,enabled:memory});
  const consent=useMutation({mutationFn:(granted:boolean)=>api.setConsent('memory',granted),onSuccess:(_data,granted)=>{setConsent('memory',granted);void client.invalidateQueries({queryKey:['memories']});}});
  const forget=useMutation({mutationFn:api.forgetEverything,onSuccess:()=>client.invalidateQueries({queryKey:['memories']})});
  const deletion=useMutation({mutationFn:api.requestAccountDeletion,onSuccess:()=>Alert.alert(t('profile.deleted'))});const history=useMutation({mutationFn:api.deleteAiHistory,onSuccess:()=>Alert.alert(t('profile.deleted'))});const dataExport=useMutation({mutationFn:api.requestExport,onSuccess:()=>Alert.alert(t('profile.deleted'))});
  const router=useRouter();return <Screen><ScrollView contentContainerStyle={styles.content}><Heading>{t('profile.title')}</Heading><Card><Heading style={styles.sub}>{t('profile.memory')}</Heading><Row label={t('profile.memory')} value={memory} onChange={(value)=>consent.mutate(value)} color={theme.primary}/><Body>{memory?t('profile.memoryOn'):t('profile.memoryOff')}</Body>{memory&&memories.data?.items.map((item)=><Card key={item.id}><Body>{item.summary}</Body><LinkButton onPress={()=>api.deleteMemory(item.id).then(()=>client.invalidateQueries({queryKey:['memories']}))}>{t('reflect.delete')}</LinkButton></Card>)}{memory&&<LinkButton onPress={()=>forget.mutate()}>{t('profile.forget')}</LinkButton>}</Card><Row label={t('profile.reduceMotion')} value={reduceMotion} onChange={(value)=>setPreference('reduceMotion',value)} color={theme.primary}/><Row label={t('profile.lowData')} value={lowData} onChange={(value)=>setPreference('lowData',value)} color={theme.primary}/><LinkButton onPress={()=>router.push('/plans')}>{t('profile.plans')}</LinkButton><LinkButton onPress={()=>dataExport.mutate()}>{t('profile.export')}</LinkButton><LinkButton onPress={()=>history.mutate()}>{t('profile.deleteHistory')}</LinkButton><LinkButton onPress={()=>deletion.mutate()}>{t('profile.deleteAccount')}</LinkButton><LinkButton>{t('profile.privacy')}</LinkButton><LinkButton>{t('profile.limitations')}</LinkButton></ScrollView></Screen>;
}
function Row({label,value,onChange,color}:{label:string;value:boolean;onChange(v:boolean):void;color:string}){return <View style={styles.row}><Body>{label}</Body><Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{true:color}}/></View>}
const styles=StyleSheet.create({content:{gap:spacing[4],paddingBottom:spacing[10]},sub:{fontSize:20},row:{minHeight:52,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}});
