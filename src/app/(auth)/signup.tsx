import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import AuthShell from '@/components/AuthShell';
import { Button, TextField } from '@/components/ui';
import { AuthError, isValidEmail, passwordStrength, useAuth } from '@/context/AuthContext';
import { font, useTheme } from '@/theme';

type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm' | 'terms' | 'form', string>>;

export default function SignupScreen() {
  const { signUp } = useAuth();
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const strength = passwordStrength(password);
  const strengthColor = [colors.danger, colors.danger, colors.warning, colors.success, colors.success][strength.score];

  const clear = (k: keyof Errors) => {
    if (errors[k] || errors.form) setErrors((e) => ({ ...e, [k]: undefined, form: undefined }));
  };

  const submit = async () => {
    const next: Errors = {};
    if (name.trim().length < 2) next.name = 'Enter your name.';
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (password.length < 8) next.password = 'Use at least 8 characters.';
    if (confirm !== password) next.confirm = 'Passwords do not match.';
    if (!agreed) next.terms = 'Please accept the terms to continue.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    try {
      await signUp(name, email, password);
    } catch (e) {
      setErrors({ form: e instanceof AuthError ? e.message : 'Something went wrong. Please try again.' });
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create account"
      subtitle="Set up PetGuard in less than a minute."
      footer={
        <>
          <Text style={{ color: colors.textMuted, fontFamily: font.medium }}>Already have an account?</Text>
          <Link href="/login" replace style={{ color: colors.primary, fontFamily: font.bold }}>
            Log in
          </Link>
        </>
      }
    >
      <TextField
        label="Full name"
        icon="person-outline"
        placeholder="Your name"
        value={name}
        onChangeText={(t) => {
          setName(t);
          clear('name');
        }}
        autoComplete="name"
        textContentType="name"
        error={errors.name}
      />
      <TextField
        label="Email"
        icon="mail-outline"
        placeholder="you@example.com"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          clear('email');
        }}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        error={errors.email}
      />
      <View style={{ gap: 8 }}>
        <TextField
          label="Password"
          icon="lock-closed-outline"
          placeholder="At least 8 characters"
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            clear('password');
          }}
          secure
          autoComplete="new-password"
          textContentType="newPassword"
          error={errors.password}
        />
        {password ? (
          <View style={styles.strengthRow}>
            <View style={styles.bars}>
              {[1, 2, 3, 4].map((i) => (
                <View key={i} style={[styles.bar, { backgroundColor: i <= strength.score ? strengthColor : colors.border }]} />
              ))}
            </View>
            <Text style={{ color: strengthColor, fontFamily: font.semibold, fontSize: 12 }}>{strength.label}</Text>
          </View>
        ) : null}
      </View>
      <TextField
        label="Confirm password"
        icon="shield-checkmark-outline"
        placeholder="Type it again"
        value={confirm}
        onChangeText={(t) => {
          setConfirm(t);
          clear('confirm');
        }}
        secure
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={submit}
        error={errors.confirm}
      />

      <Pressable
        onPress={() => {
          setAgreed((a) => !a);
          clear('terms');
        }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: agreed }}
        style={styles.terms}
      >
        <View style={[styles.check, { borderColor: errors.terms ? colors.danger : agreed ? colors.primarySolid : colors.border, backgroundColor: agreed ? colors.primarySolid : 'transparent' }]}>
          {agreed ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
        </View>
        <Text style={{ color: colors.textMuted, fontFamily: font.medium, fontSize: 13, flex: 1 }}>
          I agree to the Terms of Service and Privacy Policy.
        </Text>
      </Pressable>
      {errors.terms ? <Text style={{ color: colors.danger, fontFamily: font.medium, fontSize: 12, marginTop: -8 }}>{errors.terms}</Text> : null}

      {errors.form ? (
        <View style={{ backgroundColor: colors.dangerSoft, padding: 12, borderRadius: 12 }}>
          <Text style={{ color: colors.danger, fontFamily: font.semibold, fontSize: 13 }}>{errors.form}</Text>
        </View>
      ) : null}

      <Button label="Create account" icon="arrow-forward" onPress={submit} loading={loading} />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  strengthRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bars: { flexDirection: 'row', gap: 4, flex: 1 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  terms: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  check: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
