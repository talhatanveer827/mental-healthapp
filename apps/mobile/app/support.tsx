import { Linking, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { spacing } from '@app/design-tokens';
import { Body, Button, Heading, Screen } from '../src/components/ui';
export default function Support(){const{t}=useTranslation();return <Screen><Heading>{t('support.title')}</Heading><Body style={styles.body}>{t('support.body')}</Body><Button onPress={()=>void Linking.openURL('tel:988')}>{t('crisis.call988')}</Button><Button onPress={()=>void Linking.openURL('sms:988')}>{t('crisis.text988')}</Button><Button onPress={()=>void Linking.openURL('tel:911')}>{t('crisis.call911')}</Button></Screen>}const styles=StyleSheet.create({body:{marginVertical:spacing[6]}});
