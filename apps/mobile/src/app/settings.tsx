import { Text, View } from 'react-native';
import { Button, Screen } from '@/components/ui';
import { logout } from '@/lib/session';
import { useSession } from '@/lib/useSession';

export default function SettingsScreen() {
  const { user } = useSession();
  return (
    <Screen>
      <View className="rounded-xl border border-border bg-card p-5">
        <Text className="text-xl font-bold text-text">{user?.name}</Text>
        <Text className="mt-1 text-base text-muted">{user?.email}</Text>
      </View>
      <Button title="Sign out" kind="plain" onPress={() => void logout()} />
    </Screen>
  );
}
