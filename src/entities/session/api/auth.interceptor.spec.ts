import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  it('adds the mock token to API requests only', () => {
    const http = TestBed.inject(HttpClient);
    const backend = TestBed.inject(HttpTestingController);

    http.get('/api/accounts').subscribe();
    http.get('https://example.com/data.json').subscribe();

    expect(backend.expectOne('/api/accounts').request.headers.get('Authorization')).toBe(
      'Bearer mock-token',
    );
    expect(
      backend.expectOne('https://example.com/data.json').request.headers.has('Authorization'),
    ).toBe(false);
    backend.verify();
  });
});
