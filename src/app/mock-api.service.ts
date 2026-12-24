import { Injectable } from '@angular/core';

export type ApiScenario = 'success' | 'server-error' | 'network-error';

@Injectable({ providedIn: 'root' })
export class MockApiService {
  scenario: ApiScenario = 'success';

  setScenario(value: string): void {
    if (value === 'success' || value === 'server-error' || value === 'network-error') {
      this.scenario = value;
    }
  }
}