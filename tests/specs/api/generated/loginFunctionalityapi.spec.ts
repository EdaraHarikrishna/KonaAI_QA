import { test, expect } from '@playwright/test';

test.describe('Generated API Tests for loginFunctionality', () => {

  test('GET /', async ({ request }) => {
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
    expect(response.ok()).toBeTruthy();
  });

  test('GET /assets/msal-configuration.json', async ({ request }) => {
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
    expect(response.ok()).toBeTruthy();
    const json = await response.json();
    expect(json).toBeDefined();
    expect(json).toHaveProperty('msal');
  });

  test('GET /assets/app-config.json', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/assets/app-config.json', {
      method: 'GET', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "referer": "https://konaai-sit.mykonaai.com/",
    "x-correlation-id": "019258d3-fbbc-4fcb-ae50-9cf447d8dd76",
    "accept-language": "en-US",
    "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
    "sec-ch-ua-mobile": "?0",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
    "accept": "application/json, text/plain, */*"
}
    });

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();
    const json = await response.json();
    expect(json).toBeDefined();
    expect(json).toHaveProperty('apiBaseUrl');
  });

  test('GET /assets/i18n/en.json', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/assets/i18n/en.json', {
      method: 'GET', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "referer": "https://konaai-sit.mykonaai.com/login",
    "x-correlation-id": "4908ed86-3960-4005-b4a5-56654bd6e153",
    "accept-language": "en-US",
    "sec-ch-ua": "\"Not(A:Brand\";v=\"8\", \"Chromium\";v=\"144\", \"Google Chrome\";v=\"144\"",
    "sec-ch-ua-mobile": "?0",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
    "accept": "application/json, text/plain, */*"
}
    });

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();
    const json = await response.json();
    expect(json).toBeDefined();
    expect(json).toHaveProperty('LOGIN_FORM');
  });


  test('POST /api/v1/Login', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/api/v1/Login', {
      method: 'POST', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "referer": "https://konaai-sit.mykonaai.com/login",
    "x-correlation-id": "41b7c264-50cf-4c8d-bc2b-73afb54116fa",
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
    expect(response.ok()).toBeTruthy();
    const json = await response.json();
    expect(json).toBeDefined();
    expect(json).toHaveProperty('@odata.context');
  });

  test('GET /api/v1/menu', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/api/v1/menu', {
      method: 'GET', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzaWQiOiJlNWJkYWUwZC0wZjcxLTQ0N2YtYjgzOS02MmMyMjVjZjU0NWYiLCJVc2VyUm93SWQiOiI1YzY5ZTY4Mi1iZmNhLTRmZTMtOWVjMy0zOTJmMjFhYTIzYTQiLCJVc2VySWQiOiI0IiwibmFtZSI6IkdlaGEgUmVlZGR5IE51bmVwYWxseSIsImVtYWlsIjoiZ251bmVwYWxseUBrb25hYWkuY29tIiwiUm9sZVJvd0lkIjoiNGQ2OTdjZmItNmExMi00NWI4LWJjMTYtZjU4Mzg1NTA1ZTFlIiwiUm9sZUlkIjoiNCIsIlJvbGUiOiJDbGllbnQgQWRtaW4iLCJDbGllbnRJZCI6IjEiLCJDbGllbnRSb3dJZCI6ImUwZTBjYjYwLTAwNGMtNDg2ZS1iMGM1LThhMjUyMGRhNzk1OCIsIkNsaWVudCI6IkRDdWJlIExMUCIsImV4cCI6MTc3MDM2MzA0NiwiaXNzIjoiRGN1YmVBdXRob3JpdHkiLCJhdWQiOiJEY3ViZUF1dGhvcml0eSJ9.TRX3_n0wv6k1JTaEgO2UbWyO0SJx2CgryrNXYncsfSE",
    "referer": "https://konaai-sit.mykonaai.com/login",
    "x-correlation-id": "b94d5c99-5db6-4403-9db4-cc51df33bc9f",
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
    expect(response.ok()).toBeTruthy();
    const json = await response.json();
    expect(json).toBeDefined();
    expect(json).toHaveProperty('@odata.context');
  });

  test('GET /api/api/UserDetails/Getuser', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/api/api/UserDetails/Getuser?email=gnunepally@konaai.com', {
      method: 'GET', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzaWQiOiJlNWJkYWUwZC0wZjcxLTQ0N2YtYjgzOS02MmMyMjVjZjU0NWYiLCJVc2VyUm93SWQiOiI1YzY5ZTY4Mi1iZmNhLTRmZTMtOWVjMy0zOTJmMjFhYTIzYTQiLCJVc2VySWQiOiI0IiwibmFtZSI6IkdlaGEgUmVlZGR5IE51bmVwYWxseSIsImVtYWlsIjoiZ251bmVwYWxseUBrb25hYWkuY29tIiwiUm9sZVJvd0lkIjoiNGQ2OTdjZmItNmExMi00NWI4LWJjMTYtZjU4Mzg1NTA1ZTFlIiwiUm9sZUlkIjoiNCIsIlJvbGUiOiJDbGllbnQgQWRtaW4iLCJDbGllbnRJZCI6IjEiLCJDbGllbnRSb3dJZCI6ImUwZTBjYjYwLTAwNGMtNDg2ZS1iMGM1LThhMjUyMGRhNzk1OCIsIkNsaWVudCI6IkRDdWJlIExMUCIsImV4cCI6MTc3MDM2MzA0NiwiaXNzIjoiRGN1YmVBdXRob3JpdHkiLCJhdWQiOiJEY3ViZUF1dGhvcml0eSJ9.TRX3_n0wv6k1JTaEgO2UbWyO0SJx2CgryrNXYncsfSE",
    "referer": "https://konaai-sit.mykonaai.com/login",
    "x-correlation-id": "d330a2e3-a42e-493c-ab5f-d7dae0694e85",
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
    expect(response.ok()).toBeTruthy();
    const json = await response.json();
    expect(json).toBeDefined();
    expect(json).toHaveProperty('0');
  });

  test('GET /api/v1/ClientProject', async ({ request }) => {
    const response = await request.fetch('https://konaai-sit.mykonaai.com/api/v1/ClientProject', {
      method: 'GET', headers: {
    "sec-ch-ua-platform": "\"Windows\"",
    "authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzaWQiOiJlNWJkYWUwZC0wZjcxLTQ0N2YtYjgzOS02MmMyMjVjZjU0NWYiLCJVc2VyUm93SWQiOiI1YzY5ZTY4Mi1iZmNhLTRmZTMtOWVjMy0zOTJmMjFhYTIzYTQiLCJVc2VySWQiOiI0IiwibmFtZSI6IkdlaGEgUmVlZGR5IE51bmVwYWxseSIsImVtYWlsIjoiZ251bmVwYWxseUBrb25hYWkuY29tIiwiUm9sZVJvd0lkIjoiNGQ2OTdjZmItNmExMi00NWI4LWJjMTYtZjU4Mzg1NTA1ZTFlIiwiUm9sZUlkIjoiNCIsIlJvbGUiOiJDbGllbnQgQWRtaW4iLCJDbGllbnRJZCI6IjEiLCJDbGllbnRSb3dJZCI6ImUwZTBjYjYwLTAwNGMtNDg2ZS1iMGM1LThhMjUyMGRhNzk1OCIsIkNsaWVudCI6IkRDdWJlIExMUCIsImV4cCI6MTc3MDM2MzA0NiwiaXNzIjoiRGN1YmVBdXRob3JpdHkiLCJhdWQiOiJEY3ViZUF1dGhvcml0eSJ9.TRX3_n0wv6k1JTaEgO2UbWyO0SJx2CgryrNXYncsfSE",
    "referer": "https://konaai-sit.mykonaai.com/projects/home",
    "x-correlation-id": "efce2e5c-0f5d-44d2-905b-47e0a16e60a2",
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
    expect(response.ok()).toBeTruthy();
    const json = await response.json();
    expect(json).toBeDefined();
    expect(json).toHaveProperty('@odata.context');
  });


});
