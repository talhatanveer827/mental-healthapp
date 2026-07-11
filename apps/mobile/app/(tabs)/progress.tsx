import { StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { radius, spacing } from '@app/design-tokens';
import { Body, Card, Heading, Screen } from '../../src/components/ui';
import { api } from '../../src/lib/api';
import { useTheme } from '../../src/theme';

export default function Progress(){const {t}=useTranslation();const theme=useTheme();const {data,error}=useQuery({queryKey:['progress',30],queryFn:()=>api.getProgress(30)});return <Screen><Heading>{t('progress.title')}</Heading><Body style={styles.space}>{t('progress.body')}</Body><Card><Heading style={styles.sub}>{t('progress.mood')}</Heading><Body>{t('progress.range',{days:30})}</Body>{error?<Body>{t('progress.loadError')}</Body>:!data?.mood.length?<Body>{t('progress.empty')}</Body>:<View accessibilityRole="summary" style={styles.chart}>{data.mood.map((point,index)=><View key={`${point.recordedAt}-${index}`} accessibilityLabel={`${new Date(point.recordedAt).toLocaleDateString()}: ${point.value} out of 5`} style={[styles.bar,{height:point.value*18,backgroundColor:theme.secondary}]}/>)}</View>}{data?.observation&&<Body>{data.observation}</Body>}</Card></Screen>}
const styles=StyleSheet.create({space:{marginVertical:spacing[5]},sub:{fontSize:20},chart:{height:100,flexDirection:'row',alignItems:'flex-end',gap:6},bar:{flex:1,minWidth:8,maxWidth:32,borderRadius:radius.sm}});
