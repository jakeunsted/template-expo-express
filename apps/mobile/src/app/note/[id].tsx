import { noteSchema } from '@app/shared';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Text } from 'react-native';
import { Button, ErrorText, Field, Screen } from '@/components/ui';
import { useDeleteNote, useNotes, useSaveNote } from '@/lib/notes';

/** `/note/new` creates a note. Any other id edits that one. */
export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: notes, isPending } = useNotes();
  const note = notes?.find((item) => item.id === id);

  if (id !== 'new' && !note) {
    return (
      <Screen>
        <Text className="text-lg text-text">{isPending ? 'Loading…' : 'This note no longer exists.'}</Text>
      </Screen>
    );
  }
  return <NoteForm id={note?.id} title={note?.title} body={note?.body} />;
}

function NoteForm({ id, title = '', body = '' }: { id?: string; title?: string; body?: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ title, body });
  const [invalid, setInvalid] = useState('');
  const save = useSaveNote(id);
  const remove = useDeleteNote(id ?? '');

  function submit() {
    const input = noteSchema.safeParse(form);
    setInvalid(input.success ? '' : (input.error.issues[0]?.message ?? 'Check the note and try again'));
    if (input.success) save.mutate(input.data, { onSuccess: () => router.back() });
  }

  function confirmDelete() {
    const run = () => remove.mutate(undefined, { onSuccess: () => router.back() });
    // Alert does nothing in a browser.
    if (Platform.OS === 'web') {
      if (window.confirm(`Delete "${title}"?`)) run();
      return;
    }
    Alert.alert(`Delete "${title}"?`, 'You cannot undo this.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: run },
    ]);
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: id ? 'Edit note' : 'New note' }} />
      <Field label="Title" value={form.title} onChangeText={(value) => setForm({ ...form, title: value })} maxLength={200} autoFocus={!id} />
      <Field
        label="Note"
        value={form.body}
        onChangeText={(value) => setForm({ ...form, body: value })}
        maxLength={10000}
        multiline
        textAlignVertical="top"
        className="min-h-40"
      />
      <ErrorText>{invalid || save.error?.message || remove.error?.message}</ErrorText>
      <Button title={id ? 'Save changes' : 'Add note'} onPress={submit} busy={save.isPending} />
      {id && <Button title="Delete note" kind="danger" onPress={confirmDelete} busy={remove.isPending} />}
    </Screen>
  );
}
