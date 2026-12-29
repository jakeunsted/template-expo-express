import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

export function KeyboardAwareScrollView({ children }: { children: React.ReactNode }) {
  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === 'android' ? 'height' : undefined}>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
