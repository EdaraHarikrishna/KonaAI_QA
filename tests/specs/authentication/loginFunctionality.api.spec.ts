import { test, expect } from '@playwright/test';

test.describe('Generated API Tests for loginFunctionality', () => {

  test('GET https://konaai-sit.mykonaai.com/', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/', {
      method: 'GET', headers: {
    "accept-language": "en-US",
    "upgrade-insecure-requests": "1",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
    "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": "\"Windows\""
}
    });

    expect(response.status()).toBe(200);
    // Validate content-type if present
    const contentType = response.headers()['content-type'];
    if (contentType) {
        expect(contentType).toContain('application/json');
    }
  });

  test('GET https://konaai-sit.mykonaai.com/assets/msal-configuration.json', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/assets/msal-configuration.json', {
      method: 'GET', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "referer": "https://konaai-sit.mykonaai.com/",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
    "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
    "accept-language": "en-US",
    "sec-ch-ua-mobile": "?0"
}
    });

    expect(response.status()).toBe(200);
    // Validate content-type if present
    const contentType = response.headers()['content-type'];
    if (contentType) {
        expect(contentType).toContain('application/json');
    }
    // Validate JSON parsing
    const json = await response.json();
    expect(json).toBeDefined();
  });

  test('GET https://konaai-sit.mykonaai.com/assets/app-config.json', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/assets/app-config.json', {
      method: 'GET', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "referer": "https://konaai-sit.mykonaai.com/",
    "x-correlation-id": "d2c1c379-acf2-4577-b388-51f54b586c80",
    "accept-language": "en-US",
    "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
    "sec-ch-ua-mobile": "?0",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
    "accept": "application/json, text/plain, */*"
}
    });

    expect(response.status()).toBe(200);
    // Validate content-type if present
    const contentType = response.headers()['content-type'];
    if (contentType) {
        expect(contentType).toContain('application/json');
    }
    // Validate JSON parsing
    const json = await response.json();
    expect(json).toBeDefined();
  });

  test('GET https://konaai-sit.mykonaai.com/assets/i18n/en.json', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/assets/i18n/en.json', {
      method: 'GET', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "referer": "https://konaai-sit.mykonaai.com/login",
    "x-correlation-id": "a06281e6-19a2-4c3d-be07-3200021f87be",
    "accept-language": "en-US",
    "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
    "sec-ch-ua-mobile": "?0",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
    "accept": "application/json, text/plain, */*"
}
    });

    expect(response.status()).toBe(200);
    // Validate content-type if present
    const contentType = response.headers()['content-type'];
    if (contentType) {
        expect(contentType).toContain('application/json');
    }
    // Validate JSON parsing
    const json = await response.json();
    expect(json).toBeDefined();
  });



  test('POST https://konaai-sit.mykonaai.com/api/v1/Login', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/api/v1/Login', {
      method: 'POST', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "referer": "https://konaai-sit.mykonaai.com/login",
    "x-correlation-id": "8e465bf8-7c79-4a59-a703-5f90a9f0c453",
    "accept-language": "en-US",
    "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
    "sec-ch-ua-mobile": "?0",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
    "accept": "application/json, text/plain, */*",
    "x-xss-protection": "1; mode=block",
    "content-type": "application/json"
}, data: {
    "userName": "gnunepally@konaai.com",
    "password": "VGVzdGluZ0AxMjM0NQ==",
    "GrantType": "password"
}
    });

    expect(response.status()).toBe(200);
    // Validate content-type if present
    const contentType = response.headers()['content-type'];
    if (contentType) {
        expect(contentType).toContain('application/json');
    }
    // Validate JSON parsing
    const json = await response.json();
    expect(json).toBeDefined();
  });

  test('GET https://konaai-sit.mykonaai.com/api/v1/menu', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/api/v1/menu', {
      method: 'GET', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzaWQiOiJlYzM2Y2MzYi1lMDcyLTQ4MGItYjhiNy00NjQwMDdhMmY2MTYiLCJVc2VyUm93SWQiOiI1YzY5ZTY4Mi1iZmNhLTRmZTMtOWVjMy0zOTJmMjFhYTIzYTQiLCJVc2VySWQiOiI0IiwibmFtZSI6IkdlaGEgUmVlZGR5IE51bmVwYWxseSIsImVtYWlsIjoiZ251bmVwYWxseUBrb25hYWkuY29tIiwiUm9sZVJvd0lkIjoiNGQ2OTdjZmItNmExMi00NWI4LWJjMTYtZjU4Mzg1NTA1ZTFlIiwiUm9sZUlkIjoiNCIsIlJvbGUiOiJDbGllbnQgQWRtaW4iLCJDbGllbnRJZCI6IjEiLCJDbGllbnRSb3dJZCI6ImUwZTBjYjYwLTAwNGMtNDg2ZS1iMGM1LThhMjUyMGRhNzk1OCIsIkNsaWVudCI6IkRDdWJlIExMUCIsImV4cCI6MTc3MDM2NDIxMywiaXNzIjoiRGN1YmVBdXRob3JpdHkiLCJhdWQiOiJEY3ViZUF1dGhvcml0eSJ9.7qH-ke3xZTs3y82OajSMnuI0jNNWM830yqK0yi-UxmE",
    "referer": "https://konaai-sit.mykonaai.com/login",
    "x-correlation-id": "cde915ef-6c9a-4fd4-afbc-92fcb0efeab2",
    "accept-language": "en-US",
    "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
    "sec-ch-ua-mobile": "?0",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
    "accept": "application/json, text/plain, */*",
    "client-context": "e0e0cb60-004c-486e-b0c5-8a2520da7958",
    "content-type": "application/json",
    "x-xss-protection": "1; mode=block"
}
    });

    expect(response.status()).toBe(200);
    // Validate content-type if present
    const contentType = response.headers()['content-type'];
    if (contentType) {
        expect(contentType).toContain('application/json');
    }
    // Validate JSON parsing
    const json = await response.json();
    expect(json).toBeDefined();
  });

  test('GET https://konaai-sit.mykonaai.com/api/api/UserDetails/Getuser?email=gnunepally@konaai.com', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/api/api/UserDetails/Getuser?email=gnunepally@konaai.com', {
      method: 'GET', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzaWQiOiJlYzM2Y2MzYi1lMDcyLTQ4MGItYjhiNy00NjQwMDdhMmY2MTYiLCJVc2VyUm93SWQiOiI1YzY5ZTY4Mi1iZmNhLTRmZTMtOWVjMy0zOTJmMjFhYTIzYTQiLCJVc2VySWQiOiI0IiwibmFtZSI6IkdlaGEgUmVlZGR5IE51bmVwYWxseSIsImVtYWlsIjoiZ251bmVwYWxseUBrb25hYWkuY29tIiwiUm9sZVJvd0lkIjoiNGQ2OTdjZmItNmExMi00NWI4LWJjMTYtZjU4Mzg1NTA1ZTFlIiwiUm9sZUlkIjoiNCIsIlJvbGUiOiJDbGllbnQgQWRtaW4iLCJDbGllbnRJZCI6IjEiLCJDbGllbnRSb3dJZCI6ImUwZTBjYjYwLTAwNGMtNDg2ZS1iMGM1LThhMjUyMGRhNzk1OCIsIkNsaWVudCI6IkRDdWJlIExMUCIsImV4cCI6MTc3MDM2NDIxMywiaXNzIjoiRGN1YmVBdXRob3JpdHkiLCJhdWQiOiJEY3ViZUF1dGhvcml0eSJ9.7qH-ke3xZTs3y82OajSMnuI0jNNWM830yqK0yi-UxmE",
    "referer": "https://konaai-sit.mykonaai.com/login",
    "x-correlation-id": "884436ff-50d2-4d14-b1bd-69eb286d2988",
    "accept-language": "en-US",
    "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
    "sec-ch-ua-mobile": "?0",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
    "accept": "application/json, text/plain, */*",
    "client-context": "e0e0cb60-004c-486e-b0c5-8a2520da7958",
    "content-type": "application/json",
    "x-xss-protection": "1; mode=block"
}
    });

    expect(response.status()).toBe(200);
    // Validate content-type if present
    const contentType = response.headers()['content-type'];
    if (contentType) {
        expect(contentType).toContain('application/json');
    }
    // Validate JSON parsing
    const json = await response.json();
    expect(json).toBeDefined();
  });

  test('GET https://konaai-sit.mykonaai.com/api/v1/ClientProject', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/api/v1/ClientProject', {
      method: 'GET', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzaWQiOiJlYzM2Y2MzYi1lMDcyLTQ4MGItYjhiNy00NjQwMDdhMmY2MTYiLCJVc2VyUm93SWQiOiI1YzY5ZTY4Mi1iZmNhLTRmZTMtOWVjMy0zOTJmMjFhYTIzYTQiLCJVc2VySWQiOiI0IiwibmFtZSI6IkdlaGEgUmVlZGR5IE51bmVwYWxseSIsImVtYWlsIjoiZ251bmVwYWxseUBrb25hYWkuY29tIiwiUm9sZVJvd0lkIjoiNGQ2OTdjZmItNmExMi00NWI4LWJjMTYtZjU4Mzg1NTA1ZTFlIiwiUm9sZUlkIjoiNCIsIlJvbGUiOiJDbGllbnQgQWRtaW4iLCJDbGllbnRJZCI6IjEiLCJDbGllbnRSb3dJZCI6ImUwZTBjYjYwLTAwNGMtNDg2ZS1iMGM1LThhMjUyMGRhNzk1OCIsIkNsaWVudCI6IkRDdWJlIExMUCIsImV4cCI6MTc3MDM2NDIxMywiaXNzIjoiRGN1YmVBdXRob3JpdHkiLCJhdWQiOiJEY3ViZUF1dGhvcml0eSJ9.7qH-ke3xZTs3y82OajSMnuI0jNNWM830yqK0yi-UxmE",
    "referer": "https://konaai-sit.mykonaai.com/projects/home",
    "x-correlation-id": "ab75c65f-3795-4fd1-9120-d5683154b928",
    "accept-language": "en-US",
    "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
    "sec-ch-ua-mobile": "?0",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
    "accept": "application/json, text/plain, */*",
    "client-context": "e0e0cb60-004c-486e-b0c5-8a2520da7958",
    "content-type": "application/json",
    "x-xss-protection": "1; mode=block"
}
    });

    expect(response.status()).toBe(200);
    // Validate content-type if present
    const contentType = response.headers()['content-type'];
    if (contentType) {
        expect(contentType).toContain('application/json');
    }
    // Validate JSON parsing
    const json = await response.json();
    expect(json).toBeDefined();
  });


});
