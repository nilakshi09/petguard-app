import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, Text, View } from 'react-native';

import AuthShell, { OrDivider } from '@/components/AuthShell';
import { Button, TextField } from '@/components/ui';
import { AuthError, isValidEmail, useAuth } from '@/context/AuthContext';
import { font, useTheme } from '@/theme';

export default function LoginScreen() {
  const { signIn, signInDemo } = useAuth();
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState<'login' | 'demo' | null>(null);

  const submit = async () => {
    const next: typeof errors = {};
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading('login');
    try {
      await signIn(email, password);
    } catch (e) {
      setErrors({ form: e instanceof AuthError ? e.message : 'Something went wrong. Please try again.' });
      setLoading(null);
    }
  };

  const demo = async () => {
    setLoading('demo');
    try {
      await signInDemo();
    } catch {
      setErrors({ form: 'Could not open the demo account. Please try again.' });
      setLoading(null);
    }
  };

  const forgot = () => {
    const msg = 'Password reset needs the PetGuard server. In this demo, create a new account or use the demo account.';
    if (Platform.OS === 'web') setErrors({ form: msg });
    else Alert.alert('Reset password', msg);
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to check on your pets."
      footer={
        <>
          <Text style={{ color: colors.textMuted, fontFamily: font.medium }}>New to PetGuard?</Text>
          <Link href="/signup" replace style={{ color: colors.primary, fontFamily: font.bold }}>
            Create account
          </Link>
        </>
      }
    >
      <TextField
        label="Email"
        icon="mail-outline"
        placeholder="you@example.com"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          if (errors.email || errors.form) setErrors({});
        }}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
        error={errors.email}
      />
      <View style={{ gap: 10 }}>
        <TextField
          label="Password"
          icon="lock-closed-outline"
          placeholder="Your password"
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            if (errors.password || errors.form) setErrors({});
          }}
          secure
          autoComplete="password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
          error={errors.password}
        />
        <Pressable onPress={forgot} hitSlop={8} style={{ alignSelf: 'flex-end' }}>
          <Text style={{ color: colors.primary, fontFamily: font.semibold, fontSize: 13 }}>Forgot password?</Text>
        </Pressable>
      </View>

      {errors.form ? (
        <View style={{ backgroundColor: colors.dangerSoft, padding: 12, borderRadius: 12 }}>
          <Text style={{ color: colors.danger, fontFamily: font.semibold, fontSize: 13 }}>{errors.form}</Text>
        </View>
      ) : null}

      <Button label="Log in" icon="log-in-outline" onPress={submit} loading={loading === 'login'} disabled={loading === 'demo'} />
      <OrDivider />
      <Button label="Try the demo account" icon="sparkles-outline" variant="outline" onPress={demo} loading={loading === 'demo'} disabled={loading === 'login'} />
    </AuthShell>
  );
}
