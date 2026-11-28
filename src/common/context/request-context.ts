import { AsyncLocalStorage } from 'async_hooks';

export interface RequestContextStore {
  /** ID del usuario JWT (claim sub) */
  userId?: string;
  /** username del JWT si existe */
  username?: string;
  /** email del JWT si existe */
  email?: string;
}

/**
 * Contexto por request (AsyncLocalStorage).
 * Permite leer el usuario JWT desde services, subscribers o helpers de BD
 * sin pasar el Request manualmente.
 */
class RequestContext {
  private readonly storage = new AsyncLocalStorage<RequestContextStore>();

  run<T>(store: RequestContextStore, fn: () => T): T {
    return this.storage.run(store, fn);
  }

  get(): RequestContextStore {
    return this.storage.getStore() ?? {};
  }

  getUserId(): string | undefined {
    return this.get().userId;
  }

  getUsername(): string | undefined {
    return this.get().username;
  }
}

export const requestContext = new RequestContext();
