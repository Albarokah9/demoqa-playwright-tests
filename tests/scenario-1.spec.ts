import { test, expect } from '@playwright/test';
import { RegisterPage } from './pages/RegisterPage';
import { faker } from '@faker-js/faker';
import registerData from './fixtures/register.json';

/**
 * Test Suite: Skenario 1 - Registrasi Pengguna Baru
 * File: scenario-1.spec.ts
 *
 * Menguji fungsionalitas registrasi pengguna baru di Book Store DemoQA.
 * Mencakup happy path, edge case, dan negative case untuk validasi password serta username duplikat.
 */
test.describe('Skenario Registrasi Pengguna Book Store', () => {

  let registerPage: RegisterPage;

  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page);
    await registerPage.navigateToRegisterPage();
  });

  test.describe('Happy Path', () => {
    test('TC-F-001: Registrasi berhasil dengan data valid', async ({ page }) => {
      // Test Steps:
      // 1. Isi semua field dengan data valid (dynamic via Faker.js)
      // 2. Klik Register
      // 3. Verifikasi popup "User Registered Successfully."
      await registerPage.acceptSuccessfulRegistrationAlert();

      await registerPage.fillRegistrationForm({
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        userName: faker.internet.username() + Math.floor(Math.random() * 1000),
        password: 'Test12345!*'
      });

      await registerPage.clickRegister();
    });
  });

  test.describe('Edge Case', () => {
    test('TC-E-001: Klik Register tanpa mengisi semua field mandatory', async () => {
      // Test Steps:
      // 1. Langsung klik Register tanpa isi field apapun
      // 2. Verifikasi semua field berubah outline merah dengan icon (!)
      await registerPage.clickRegister();
      await registerPage.verifyEmptyFieldValidationMarks();
    });
  });

  test.describe('Negative Case - Password', () => {
    for (const userData of registerData.invalidPasswordUsers) {
      test(userData.testName, async () => {
        // Test Steps:
        // 1. Isi semua field dengan data valid kecuali password
        // 2. Isi password dengan variasi tidak valid dari fixture
        // 3. Verifikasi HTML5 patternMismatch aktif
        // 4. Klik Register
        await registerPage.fillRegistrationForm({
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          userName: faker.internet.username(),
          password: userData.password
        });

        await registerPage.verifyPasswordPatternMismatch();
        await registerPage.clickRegister();
      });
    }
  });

  test.describe('Negative Case - Username Duplikat', () => {
    test('TC-N-010: Registrasi dengan username yang sudah terdaftar', async () => {
      // Test Steps:
      // 1. Isi form dengan username yang sudah ada di sistem ("Register")
      // 2. Klik Register
      // 3. Verifikasi pesan error "User exists!"
      await registerPage.fillRegistrationForm({
        firstName: registerData.duplicateUser.firstName,
        lastName: registerData.duplicateUser.lastName,
        userName: registerData.duplicateUser.userName,
        password: registerData.duplicateUser.password
      });

      await registerPage.clickRegister();
      await registerPage.verifyUserExistsMessage();
    });
  });
});
