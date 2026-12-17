import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export interface Tokens {
  access: string;
  refresh: string;
}

export interface AlmacenTokens {
  leer(): Promise<Tokens | null>;
  guardar(tokens: Tokens): Promise<void>;
  borrar(): Promise<void>;
}

const CLAVE_TOKENS = 'crud_tulcanaza_tokens';

export const almacenTokensSeguro: AlmacenTokens = {
  async leer() {
    const crudo =
      Platform.OS === 'web'
        ? globalThis.localStorage?.getItem(CLAVE_TOKENS) ?? null
        : await SecureStore.getItemAsync(CLAVE_TOKENS);
    if (!crudo) return null;
    try {
      const parsed = JSON.parse(crudo) as Partial<Tokens>;
      if (typeof parsed.access === 'string' && typeof parsed.refresh === 'string') {
        return { access: parsed.access, refresh: parsed.refresh };
      }
      return null;
    } catch {
      return null;
    }
  },

  async guardar(tokens: Tokens) {
    const texto = JSON.stringify(tokens);
    if (Platform.OS === 'web') {
      globalThis.localStorage?.setItem(CLAVE_TOKENS, texto);
      return;
    }
    await SecureStore.setItemAsync(CLAVE_TOKENS, texto);
  },

  async borrar() {
    if (Platform.OS === 'web') {
      globalThis.localStorage?.removeItem(CLAVE_TOKENS);
      return;
    }
    await SecureStore.deleteItemAsync(CLAVE_TOKENS);
  },
};
