import { APP_NAME, loginSchema, registerSchema } from '@app/shared';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { login, register } from '@/lib/session';
import { Button, ErrorText, Field, Screen } from './ui';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (value: string) => setForm((old) => ({ ...old, [key]: value }));

  async function submit() {
    setError('');
    const input = (isRegister ? registerSchema : loginSchema).safeParse(form);
    if (!input.success) {
      setError(input.error.issues[0]?.message ?? 'Check the form and try again');
      return;
    }

    setBusy(true);
    try {
      // Signing in swaps the available screens, so there is nowhere to navigate to by hand.
      await (isRegister ? register(form) : login(form));
    } catch (cause) {
      setError((cause as Error).message);
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View className="border-l-4 border-accent py-1 pl-4">
        <Text accessibilityRole="header" className="text-4xl font-bold tracking-tight text-text">
          {isRegister ? 'Create an account' : APP_NAME}
        </Text>
        {!isRegister && <Text className="mt-1 text-lg text-muted">Sign in to see your notes.</Text>}
      </View>
      {isRegister && (
        <Field label="Name" value={form.name} onChangeText={set('name')} autoComplete="name" textContentType="name" />
      )}
      <Field
        label="Email"
        value={form.email}
        onChangeText={set('email')}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="username"
      />
      <Field
        label="Password"
        hint={isRegister ? 'At least 8 characters.' : undefined}
        value={form.password}
        onChangeText={set('password')}
        secureTextEntry
        autoCapitalize="none"
        autoComplete={isRegister ? 'new-password' : 'current-password'}
        textContentType={isRegister ? 'newPassword' : 'password'}
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <ErrorText>{error}</ErrorText>
      <Button title={isRegister ? 'Create account' : 'Sign in'} onPress={submit} busy={busy} />
      <Link href={isRegister ? '/login' : '/register'} replace className="py-2 text-center text-base text-primary underline">
        {isRegister ? 'Sign in instead' : 'Create an account'}
      </Link>
    </Screen>
  );
}
