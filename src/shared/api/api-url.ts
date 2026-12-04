import { InjectionToken } from '@angular/core';

/** Base URL of the mock API. Production only changes this value. */
export const API_URL = new InjectionToken<string>('API_URL', { factory: () => '/api' });
