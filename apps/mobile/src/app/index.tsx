import { Link, Stack } from 'expo-router';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { Button, ErrorText } from '@/components/ui';
import { useNotes } from '@/lib/notes';

export default function NotesScreen() {
  const { data: notes, error, isPending, isRefetching, refetch } = useNotes();

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Link href="/settings" className="px-2 py-2 text-base text-primary">
              Settings
            </Link>
          ),
        }}
      />
      <FlatList
        className="flex-1 bg-background"
        contentContainerClassName="w-full max-w-xl gap-3 self-center p-5"
        contentInsetAdjustmentBehavior="automatic"
        data={notes}
        keyExtractor={(note) => note.id}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />}
        ListHeaderComponent={
          <View className="gap-3">
            <Link href="/note/new" asChild>
              <Pressable accessibilityRole="button" className="min-h-12 items-center justify-center rounded-lg bg-primary px-5 py-3 active:opacity-70">
                <Text className="text-base font-semibold text-onPrimary">Add note</Text>
              </Pressable>
            </Link>
            {error && (
              <>
                <ErrorText>{error.message}</ErrorText>
                <Button title="Try again" kind="plain" onPress={() => void refetch()} />
              </>
            )}
          </View>
        }
        ListEmptyComponent={
          error ? undefined : (
            <View className="border-l-4 border-accent py-1 pl-4">
              <Text className="text-lg text-text">
                {isPending ? 'Loading your notes…' : 'Nothing here yet. Add your first note and it will show up here.'}
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <Link href={{ pathname: '/note/[id]', params: { id: item.id } }} asChild>
            <Pressable accessibilityRole="button" className="rounded-xl border border-border bg-card p-5 active:opacity-70">
              <Text className="text-xl font-bold text-text">{item.title}</Text>
              {item.body !== '' && (
                <Text numberOfLines={3} className="mt-1 text-base text-muted">
                  {item.body}
                </Text>
              )}
            </Pressable>
          </Link>
        )}
      />
    </>
  );
}
