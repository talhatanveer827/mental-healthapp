import { useState } from 'react';
import { Alert, FlatList, StyleSheet, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { spacing } from '@app/design-tokens';
import type { JournalEntry } from '@app/shared';
import { Body, Button, Card, Heading, LinkButton, Screen } from '../../src/components/ui';
import { api } from '../../src/lib/api';
import { useTheme } from '../../src/theme';

export default function Reflect() {
  const { t } = useTranslation(); const theme = useTheme(); const client = useQueryClient();
  const [editing, setEditing] = useState(false); const [title, setTitle] = useState(''); const [body, setBody] = useState('');
  const journals = useQuery({ queryKey: ['journals'], queryFn: api.listJournals });
  const save = useMutation({ mutationFn: api.saveJournal, onSuccess: async () => { setTitle(''); setBody(''); setEditing(false); await client.invalidateQueries({ queryKey: ['journals'] }); Alert.alert(t('reflect.saved')); }, onError: () => Alert.alert(t('reflect.saveError')) });
  const remove = useMutation({ mutationFn: api.deleteJournal, onSuccess: async () => client.invalidateQueries({ queryKey: ['journals'] }) });
  const submit = () => { if (!body.trim()) return; save.mutate({ clientId: crypto.randomUUID(), ...(title.trim() ? { title: title.trim() } : {}), body: body.trim(), favorite: false, entryDate: new Date().toISOString() }); };
  return <Screen><FlatList data={journals.data?.items ?? []} keyExtractor={(item) => item.id} contentContainerStyle={styles.content} ListHeaderComponent={<View style={styles.content}><Heading>{t('reflect.title')}</Heading><Body>{t('reflect.body')}</Body>{editing ? <Card><TextInput accessibilityLabel={t('reflect.entryTitle')} placeholder={t('reflect.entryTitle')} placeholderTextColor={theme.textMuted} value={title} onChangeText={setTitle} style={[styles.titleInput,{color:theme.text,borderColor:theme.border}]} /><TextInput accessibilityLabel={t('reflect.entryBody')} placeholder={t('reflect.entryBody')} placeholderTextColor={theme.textMuted} value={body} onChangeText={setBody} multiline textAlignVertical="top" style={[styles.bodyInput,{color:theme.text,borderColor:theme.border}]} /><Button disabled={!body.trim()||save.isPending} onPress={submit}>{t('common.save')}</Button><LinkButton onPress={()=>setEditing(false)}>{t('common.cancel')}</LinkButton></Card> : <Button onPress={()=>setEditing(true)}>{t('reflect.new')}</Button>}</View>} ListEmptyComponent={<Card><Body>{t('reflect.empty')}</Body></Card>} renderItem={({item}:{item:JournalEntry})=><Card><Heading style={styles.itemTitle}>{item.title || new Date(item.entryDate).toLocaleDateString()}</Heading><Body numberOfLines={5}>{item.body}</Body><LinkButton onPress={()=>remove.mutate(item.id)}>{t('reflect.delete')}</LinkButton></Card>} /></Screen>;
}
const styles=StyleSheet.create({content:{gap:spacing[4],paddingBottom:spacing[10]},titleInput:{minHeight:48,borderWidth:1,borderRadius:12,padding:12,fontSize:16},bodyInput:{minHeight:180,borderWidth:1,borderRadius:12,padding:12,fontSize:16},itemTitle:{fontSize:19}});
