import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import loginData from './fixtures/login.json';

/**
 * Test Suite: Skenario 2 - Login Pengguna
 * File: scenario-2.spec.ts
 *
 * Menguji fungsionalitas login pengguna di Book Store DemoQA.
 * Mencakup happy path, edge case, dan negative case untuk kredensial tidak valid.
 */
test.describe('Skenario Login Pengguna Book Store', () => {

  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLoginPage();
    await loginPage.verifyLoginHeaders();
  });

  test.describe('Happy Path', () => {
    test('TC-F-002: Login berhasil dengan kredensial valid dan redirect ke halaman Profile', async ({ page }) => {
      // Test Steps:
      // 1. Isi UserName dan Password dengan kredensial valid
      // 2. Klik Login
      // 3. Verifikasi redirect ke /profile
      // 4. Verifikasi username tampil di halaman Profile
      // 5. Verifikasi tombol Logout tersedia
      await loginPage.fillLoginForm({
        userName: loginData.validLoginUser.userName,
        password: loginData.validLoginUser.password
      });

      await loginPage.clickLogin();
      await loginPage.verifySuccessfulLogin(loginData.validLoginUser.userName);
    });
  });

  test.describe('Edge Case', () => {
    test('TC-E-002: Klik Login tanpa mengisi username maupun password', async () => {
      // Test Steps:
      // 1. Langsung klik Login tanpa isi field apapun
      // 2. Verifikasi field UserName dan Password berubah outline merah
      await loginPage.clickLogin();
      await loginPage.verifyEmptyFieldValidationMarks();
    });
  });

  test.describe('Negative Case', () => {
    for (const user of loginData.invalidLoginUsers) {
      test(user.testName, async () => {
        // Test Steps:
        // 1. Isi UserName dan Password dengan kredensial tidak valid dari fixture
        // 2. Klik Login
        // 3. Verifikasi pesan error "Invalid username or password!"
        await loginPage.fillLoginForm({
          userName: user.userName,
          password: user.password
        });

        await loginPage.clickLogin();
        await loginPage.verifyLoginErrorMessage('Invalid username or password!');
      });
    }
  });

});
