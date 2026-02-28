import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import loginData from './fixtures/login.json';

/**
 * Test Suite: Skenario 2 - Login Pengguna
 * File: scenario-2.spec.ts
 *
 * Menguji fungsionalitas login pengguna di Book Store DemoQA.
 */
test.describe('Skenario Login Pengguna Book Store', () => {

  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigateToLoginPage();
    await loginPage.verifyLoginHeaders();
  });

  test.describe('Happy Path', () => {
    test(loginData.validLoginUser.testName, async ({ page }) => {
      // Test Steps: Login dengan kredensial valid, verifikasi redirect ke Profile dan tombol Logout.
      await loginPage.fillLoginForm({
        userName: loginData.validLoginUser.userName,
        password: loginData.validLoginUser.password
      });

      await loginPage.clickLogin();
      await loginPage.verifySuccessfulLogin(loginData.validLoginUser.userName);
    });
  });

  test.describe('Edge Case', () => {
    test(loginData.emptyFieldsUser.testName, async () => {
      // Test Steps: Submit form kosong, verifikasi field di-highlight merah.
      await loginPage.clickLogin();
      await loginPage.verifyEmptyFieldValidationMarks();
    });
  });

  test.describe('Negative Case', () => {
    for (const user of loginData.invalidLoginUsers) {
      test(user.testName, async () => {
        // Test Steps: Login dengan kredensial tidak valid, verifikasi pesan error.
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
