import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth, UserRole } from '@/contexts/auth-context';
import * as AuthSession from 'expo-auth-session';
import { CodeChallengeMethod, useAuthRequest, useAutoDiscovery } from 'expo-auth-session';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

// Eliminado WebBrowser.maybeCompleteAuthSession(); flujo ahora con credenciales directas

export default function LoginScreen() {
  // Completa la sesión en web/navegador (recomendado por Expo AuthSession)
  WebBrowser.maybeCompleteAuthSession();
  const { loginWithTokens, loading } = useAuth();
  const domain = Constants.expoConfig?.extra?.EXPO_PUBLIC_AUTH0_DOMAIN as string | undefined;
  const clientId = Constants.expoConfig?.extra?.EXPO_PUBLIC_AUTH0_CLIENT_ID as string | undefined;

  const [mode, setMode] = useState<'login'|'register'>('login');
  const [role, setRole] = useState<UserRole>('cliente');
  const [error, setError] = useState<string | null>(null);

  const issuer = domain ? `https://${domain}` : undefined;
  // Selecciona redirectUri según plataforma (web usa origen actual; nativo usa esquema)
  const redirectUri = Platform.select({
    web: AuthSession.makeRedirectUri(), // típicamente http://localhost:8081 para dev web
    default: AuthSession.makeRedirectUri({ scheme: 'rutingester' })
  });

  // Debug: imprime el redirectUri actual en consola para copiarlo a Auth0
  useEffect(() => {
    console.log('redirectUri =', redirectUri);
  }, [redirectUri]);

  const discovery = useAutoDiscovery(issuer || '');
  const [loginRequest, loginResponse, promptLoginAsync] = useAuthRequest(
    {
      clientId: clientId || '',
      redirectUri,
      scopes: ['openid', 'profile', 'email'],
      responseType: AuthSession.ResponseType.Code,
      codeChallengeMethod: CodeChallengeMethod.S256,
    },
    discovery
  );
  const [signupRequest, signupResponse, promptSignupAsync] = useAuthRequest(
    {
      clientId: clientId || '',
      redirectUri,
      scopes: ['openid', 'profile', 'email'],
      responseType: AuthSession.ResponseType.Code,
      codeChallengeMethod: CodeChallengeMethod.S256,
      extraParams: { screen_hint: 'signup' },
    },
    discovery
  );

  useEffect(() => {
    const run = async () => {
      if (!discovery) return;
      if (loginResponse?.type === 'success' && loginResponse.params.code) {
        try {
          console.log('[AuthSession] exchanging code (login) with redirectUri:', (loginRequest as any)?.redirectUri || redirectUri);
          const tokenRes = await AuthSession.exchangeCodeAsync(
            {
              clientId: clientId || '',
              code: loginResponse.params.code,
              // Usa exactamente el redirectUri que se utilizó en la autorización
              redirectUri: (loginRequest as any)?.redirectUri || redirectUri,
              extraParams: { code_verifier: loginRequest?.codeVerifier || '' },
            },
            { tokenEndpoint: discovery.tokenEndpoint! }
          );
          console.log('[AuthSession] tokenRes login =', tokenRes);
          // Acepta ambas formas (snake_case y camelCase) según la plataforma/versión
          const access_token = ((tokenRes as any).access_token ?? (tokenRes as any).accessToken) as string | undefined;
          const id_token = ((tokenRes as any).id_token ?? (tokenRes as any).idToken) as string | undefined;
          if (access_token) {
            await loginWithTokens(role, { access_token, id_token });
            // No navegamos aquí; AppShell mostrará el Drawer automáticamente cuando user exista
          }
        } catch (e: any) {
          setError(e?.message || 'Error intercambiando token');
        }
      }
    };
    run();
  }, [loginResponse, discovery]);

  useEffect(() => {
    const run = async () => {
      if (!discovery) return;
      if (signupResponse?.type === 'success' && signupResponse.params.code) {
        try {
          console.log('[AuthSession] exchanging code (signup) with redirectUri:', (signupRequest as any)?.redirectUri || redirectUri);
          const tokenRes = await AuthSession.exchangeCodeAsync(
            {
              clientId: clientId || '',
              code: signupResponse.params.code,
              // Usa exactamente el redirectUri que se utilizó en la autorización
              redirectUri: (signupRequest as any)?.redirectUri || redirectUri,
              extraParams: { code_verifier: signupRequest?.codeVerifier || '' },
            },
            { tokenEndpoint: discovery.tokenEndpoint! }
          );
          console.log('[AuthSession] tokenRes signup =', tokenRes);
          const access_token = ((tokenRes as any).access_token ?? (tokenRes as any).accessToken) as string | undefined;
          const id_token = ((tokenRes as any).id_token ?? (tokenRes as any).idToken) as string | undefined;
          if (access_token) {
            await loginWithTokens(role, { access_token, id_token });
          }
        } catch (e: any) {
          setError(e?.message || 'Error intercambiando token');
        }
      }
    };
    run();
  }, [signupResponse, discovery]);

  // Nota: flujo universal login removido; usamos credenciales directas

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</ThemedText>
      <ThemedText style={{ opacity: 0.8 }}>Serás redirigido al login de Auth0</ThemedText>
      {(!domain || !clientId) && (
        <ThemedText style={{ color: '#ef4444' }}>Configura AUTH0 en app.json (domain y clientId)</ThemedText>
      )}

      <View style={styles.switchRow}>
        <Pressable onPress={() => setMode('login')} style={[styles.modeBtn, mode==='login' && styles.modeBtnActive]}><ThemedText style={mode==='login'?styles.modeActiveText:styles.modeText}>Login</ThemedText></Pressable>
        <Pressable onPress={() => setMode('register')} style={[styles.modeBtn, mode==='register' && styles.modeBtnActive]}><ThemedText style={mode==='register'?styles.modeActiveText:styles.modeText}>Registro</ThemedText></Pressable>
      </View>
          <View style={styles.roleRow}>
            <ThemedText style={{ fontWeight: '600' }}>Rol:</ThemedText>
            <Pressable onPress={() => setRole('cliente')} style={[styles.roleChip, role==='cliente' && styles.roleChipActive]}><ThemedText style={role==='cliente'?styles.roleChipActiveText:styles.roleChipText}>Cliente</ThemedText></Pressable>
            <Pressable onPress={() => setRole('entrenador')} style={[styles.roleChip, role==='entrenador' && styles.roleChipActive]}><ThemedText style={role==='entrenador'?styles.roleChipActiveText:styles.roleChipText}>Entrenador</ThemedText></Pressable>
          </View>
      {error && <ThemedText style={styles.errorText}>{error}</ThemedText>}
      {mode==='login' ? (
        <Pressable
          disabled={!loginRequest || !discovery || loading}
          onPress={async () => {
            if (!loginRequest || !discovery) return;
            const res = await promptLoginAsync();
            console.log('loginResponse =', res);
          }}
          style={({ pressed }) => [styles.btn, pressed && { opacity: 0.9 }, (!loginRequest||loading)&&{opacity:0.6}]}> 
          <IconSymbol name="person.crop.circle.fill" size={22} color="#fff" />
          <ThemedText style={styles.btnText}>Entrar</ThemedText>
        </Pressable>
      ) : (
        <Pressable
          disabled={!signupRequest || !discovery || loading}
          onPress={async () => {
            if (!signupRequest || !discovery) return;
            const res = await promptSignupAsync();
            console.log('signupResponse =', res);
          }}
          style={({ pressed }) => [styles.btn, pressed && { opacity: 0.9 }, (!signupRequest||loading)&&{opacity:0.6}]}> 
          <IconSymbol name="plus.circle.fill" size={22} color="#fff" />
          <ThemedText style={styles.btnText}>Registrarme</ThemedText>
        </Pressable>
      )}
    </ThemedView>
  );
}

// (Universal login hash parsing removido)

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 10, justifyContent: 'center' },
  switchRow: { flexDirection: 'row', alignSelf: 'center', gap: 12, marginTop: 12 },
  modeBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999, backgroundColor: 'rgba(79,70,229,0.1)' },
  modeBtnActive: { backgroundColor: '#4f46e5' },
  modeText: { fontWeight: '600', color: '#4f46e5' },
  modeActiveText: { fontWeight: '700', color: '#fff' },
  btn: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#4f46e5',
    paddingVertical: 14,
    borderRadius: 12,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  btnOutline: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#4f46e5',
    backgroundColor: 'transparent',
  },
  outlineText: { color: '#4f46e5', fontWeight: '700', fontSize: 16 },
  linkBtn: { alignSelf: 'center', padding: 8 },
  linkText: { color: '#4f46e5', fontWeight: '600' },
  input: { marginTop: 12, backgroundColor: 'rgba(79,70,229,0.06)', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  roleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  roleChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(79,70,229,0.12)' },
  roleChipActive: { backgroundColor: '#4f46e5' },
  roleChipText: { fontSize: 12, fontWeight: '600', color: '#4f46e5' },
  roleChipActiveText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  errorText: { marginTop: 8, color: '#ef4444', fontWeight: '600' },
});
