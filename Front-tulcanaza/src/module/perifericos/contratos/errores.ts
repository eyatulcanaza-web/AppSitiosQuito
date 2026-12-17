export class ErrorPeriferico extends Error {
  readonly bloqueado: boolean;

  constructor(mensaje: string, bloqueado = false) {
    super(mensaje);
    this.name = 'ErrorPeriferico';
    this.bloqueado = bloqueado;
  }
}
