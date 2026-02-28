import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { BookStorePage } from './pages/BookStorePage';
import bookStoreData from './fixtures/bookStore.json';

/**
 * Test Suite: Skenario 3 - Search a Book
 * File: scenario-3.spec.ts
 *
 * Menguji fungsionalitas pencarian dan penambahan buku ke koleksi di Book Store DemoQA.
 */
test.describe('Skenario Search a Book - Book Store', () => {
  // Serial mode: mencegah rate-limit dari DemoQA karena setiap test perlu login
  test.describe.configure({ mode: 'serial' });

  let loginPage: LoginPage;
  let bookStorePage: BookStorePage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    bookStorePage = new BookStorePage(page);

    // Precondition: Login terlebih dahulu
    await loginPage.navigateToLoginPage();
    await loginPage.fillLoginForm({
      userName: bookStoreData.credentials.userName,
      password: bookStoreData.credentials.password
    });
    await loginPage.clickLogin();
    await loginPage.verifySuccessfulLogin(bookStoreData.credentials.userName);

    // Navigasi ke Book Store
    await bookStorePage.clickGoToBookStore();
  });

  test.describe('Happy Path', () => {
    test(bookStoreData.searchBook.testName, async () => {
      // Test Steps: Mencari buku via search textbox, verifikasi hasil muncul real-time.
      await bookStorePage.searchBook(bookStoreData.searchBook.searchTerm);
      await bookStorePage.verifyBookVisible(bookStoreData.searchBook.expectedTitle);
    });

    test(bookStoreData.addToCollection.testName, async () => {
      // Test Steps: Klik judul buku, klik Add To Collection, verifikasi popup sukses.
      await bookStorePage.clickBookTitle(bookStoreData.addToCollection.bookTitle);
      await bookStorePage.addToCollection();
    });

    test(bookStoreData.caseInsensitiveSearch.testName, async () => {
      // Test Steps: Search dengan case berbeda, verifikasi buku tetap muncul.
      await bookStorePage.searchBook(bookStoreData.caseInsensitiveSearch.searchTerm);
      await bookStorePage.verifyBookVisible(bookStoreData.caseInsensitiveSearch.expectedTitle);
    });
  });

  test.describe('Known Bug', () => {
    test(bookStoreData.trimSpaceBug.testName, async () => {
      // Test Steps: Search dengan spasi tambahan, verifikasi buku TIDAK muncul (known bug - tidak handle trim).
      await bookStorePage.searchBook(bookStoreData.trimSpaceBug.searchTerm);
      await bookStorePage.verifyNoBookResult();
    });
  });

});
