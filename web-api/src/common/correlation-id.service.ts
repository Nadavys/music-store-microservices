import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

@Injectable()
export class CorrelationIdService {
  private readonly storage = new AsyncLocalStorage<string>();

  run<T>(id: string, fn: () => T): T {
    return this.storage.run(id, fn);
  }

  get(): string | undefined {
    return this.storage.getStore();
  }
}
