/**
 * GESTOR DE SESIÓN
 * Guarda los tokens en memoria (para leerlos rápido en cada petición) y en el almacén
 * seguro (para recordar la sesión al reabrir la app). Es TypeScript puro, sin React.
 */
import type { AlmacenTokens, Tokens } from './tokens';

export type RenovarRemoto = (refresh: string) => Promise<Tokens>;

export class GestorSesion {
  private tokens: Tokens | null = null;
  private oyentes = new Set<(autenticado: boolean) => void>();
  private renovacionEnCurso: Promise<boolean> | null = null;

  constructor(
    private readonly almacen: AlmacenTokens,
    private readonly renovarRemoto: RenovarRemoto,
  ) {}

  async restaurar(): Promise<boolean> {
    this.tokens = await this.almacen.leer();
    this.avisar();
    return this.tokens !== null;
  }

  async iniciar(tokens: Tokens): Promise<void> {
    this.tokens = tokens;
    await this.almacen.guardar(tokens);
    this.avisar();
  }

  async cerrar(): Promise<void> {
    this.tokens = null;
    await this.almacen.borrar();
    this.avisar();
  }

  obtenerAcceso(): string | null {
    return this.tokens?.access ?? null;
  }

  /**
   * Renueva el access con el refresh (single-flight): si varias peticiones reciben 401
   * al mismo tiempo, solo UNA llama al servidor y todas esperan esa misma promesa.
   */
  renovar(): Promise<boolean> {
    if (!this.renovacionEnCurso) {
      this.renovacionEnCurso = this.ejecutarRenovacion().finally(() => {
        this.renovacionEnCurso = null;
      });
    }
    return this.renovacionEnCurso;
  }

  suscribir(oyente: (autenticado: boolean) => void): () => void {
    this.oyentes.add(oyente);
    return () => this.oyentes.delete(oyente);
  }

  private async ejecutarRenovacion(): Promise<boolean> {
    if (!this.tokens) return false;
    try {
      const nuevos = await this.renovarRemoto(this.tokens.refresh);
      this.tokens = { access: nuevos.access, refresh: nuevos.refresh || this.tokens.refresh };
      await this.almacen.guardar(this.tokens);
      return true;
    } catch {
      return false;
    }
  }

  private avisar() {
    const autenticado = this.tokens !== null;
    this.oyentes.forEach((oyente) => oyente(autenticado));
  }
}
