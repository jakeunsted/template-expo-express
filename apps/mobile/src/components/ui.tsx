import { useId } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { KeyboardAwareScrollView } from './KeyboardAwareScrollView';

/** A scrolling page whose fields stay above the keyboard. */
export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <KeyboardAwareScrollView>
      <View className="w-full max-w-xl gap-5 self-center p-5">{children}</View>
    </KeyboardAwareScrollView>
  );
}

const buttonStyles = {
  primary: { box: 'bg-primary', label: 'text-onPrimary' },
  plain: { box: 'border border-outline', label: 'text-text' },
  danger: { box: 'border border-danger', label: 'text-danger' },
};

interface ButtonProps {
  title: string;
  onPress: () => void;
  kind?: keyof typeof buttonStyles;
  busy?: boolean;
}

export function Button({ title, onPress, kind = 'primary', busy = false }: ButtonProps) {
  const style = buttonStyles[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: busy, busy }}
      disabled={busy}
      onPress={onPress}
      className={`min-h-12 items-center justify-center rounded-lg px-5 py-3 active:opacity-70 ${style.box} ${busy ? 'opacity-50' : ''}`}
    >
      <Text className={`text-base font-semibold ${style.label}`}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, hint, className = '', ...input }: TextInputProps & { label: string; hint?: string }) {
  const id = useId();
  return (
    <View className="gap-1.5">
      <Text nativeID={id} className="text-base font-medium text-text">
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityLabelledBy={id}
        accessibilityHint={hint}
        className={`min-h-12 rounded-lg border border-outline bg-card px-4 py-3 text-base leading-5 text-text ${className}`}
        {...input}
      />
      {hint && <Text className="text-sm text-muted">{hint}</Text>}
    </View>
  );
}

export function ErrorText({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <Text accessibilityRole="alert" accessibilityLiveRegion="polite" className="text-base font-medium text-danger">
      {children}
    </Text>
  );
}
