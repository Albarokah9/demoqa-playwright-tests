import { test, expect } from '@playwright/test';
import { RegisterPage } from './pages/RegisterPage';
import { faker } from '@faker-js/faker';
import registerData from './fixtures/register.json';

/**
 * Test Suite: Skenario 1 - Registrasi Pengguna Baru
 * File: scenario-1.spec.ts
 *
 * Menguji fungsionalitas registrasi pengguna baru di Book Store DemoQA.
 */
test.describe('Skenario Registrasi Pengguna Book Store', () => {

  let registerPage: RegisterPage;

  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page);
    await registerPage.navigateToRegisterPage();
  });

  test.describe('Happy Path', () => {
    test(registerData.validUser.testName, async ({ page }) => {
      // Test Steps: Mengisi form registrasi dengan data dynamic (faker) dan memverifikasi dialog sukses.
      await registerPage.acceptSuccessfulRegistrationAlert();

      await registerPage.fillRegistrationForm({
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        userName: faker.internet.username() + Math.floor(Math.random() * 1000),
        password: 'ValidPass1!'
      });

      await registerPage.clickRegister();
    });
  });

  test.describe('Edge Case', () => {
    test(registerData.emptyFieldsUser.testName, async () => {
      // Test Steps: Submit form kosong, verifikasi field menjadi merah (invalid).
      await registerPage.clickRegister();
      await registerPage.verifyEmptyFieldValidationMarks();
    });
  });

  test.describe('Negative Case', () => {
    for (const userData of registerData.invalidPasswordUsers) {
      test(userData.testName, async () => {
        // Test Steps: Mengisi data dengan password tidak sesuai kriteria.
        await registerPage.fillRegistrationForm({
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          userName: faker.internet.username(),
          password: userData.password
        });

        await test.step('Verifikasi password pattern tidak valid (HTML5 patternMismatch)', async () => {
          const isPatternInvalid = await registerPage.passwordInput.evaluate(
            (el: HTMLInputElement) => el.validity.patternMismatch
          );
          expect(isPatternInvalid).toBeTruthy();
        });

        await registerPage.clickRegister();
      });
    }
  });
});
