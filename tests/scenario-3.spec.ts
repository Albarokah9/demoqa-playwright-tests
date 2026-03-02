import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { BookStorePage } from './pages/BookStorePage';
import bookStoreData from './fixtures/bookStore.json';

/**
 * Test Suite: Skenario 3 - Search a Book & Add to Collection
 * File: scenario-3.spec.ts
 *
 * Menguji fungsionalitas pencarian buku, penambahan buku ke koleksi,
 * pencarian case insensitive, buku duplikat, dan bug trim spasi di Book Store DemoQA.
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

    // Cleanup: Hapus buku dari koleksi (jika ada) sebelum test
    await bookStorePage.deleteBookFromCollection();

    // Navigasi ke Book Store
    await bookStorePage.clickGoToBookStore();
  });

  test.describe('Happy Path', () => {
    test('TC-F-003: Mencari buku dan hasil pencarian tampil secara real-time', async () => {
      // Test Steps:
      // 1. Ketik keyword "Git Pocket Guide" pada field search
      // 2. Verifikasi buku "Git Pocket Guide" muncul di hasil pencarian
      await bookStorePage.searchBook(bookStoreData.searchBook.searchTerm);
      await bookStorePage.verifyBookVisible(bookStoreData.searchBook.expectedTitle);
    });

    test('TC-F-004: Menambahkan buku ke koleksi berhasil', async () => {
      // Test Steps:
      // 1. Klik judul buku "Git Pocket Guide"
      // 2. Klik tombol "Add To Your Collection"
      // 3. Verifikasi popup "Book added to your collection."
      // 4. Klik Back To Book Store
      await bookStorePage.clickBookTitle(bookStoreData.addToCollection.bookTitle);
      await bookStorePage.addToCollection();
      await bookStorePage.clickBackToBookStore();
    });

    test('TC-F-005: Pencarian buku mendukung case insensitive', async () => {
      // Test Steps:
      // 1. Ketik "git POCKET GUIDE" (case berbeda) pada field search
      // 2. Verifikasi buku "Git Pocket Guide" tetap muncul di hasil
      await bookStorePage.searchBook(bookStoreData.caseInsensitiveSearch.searchTerm);
      await bookStorePage.verifyBookVisible(bookStoreData.caseInsensitiveSearch.expectedTitle);
    });
  });

  test.describe('Negative Case', () => {
    test('TC-N-009: Menambahkan buku duplikat yang sudah ada di koleksi', async () => {
      // Test Steps:
      // 1. Klik buku "Git Pocket Guide" yang sudah ada di koleksi
      // 2. Klik "Add To Your Collection"
      // 3. Verifikasi popup "Book already present in the your collection!"
      await bookStorePage.clickBookTitle(bookStoreData.duplicateBook.bookTitle);
      await bookStorePage.addToCollectionExpectDuplicate();
    });
  });

  test.describe('Known Bug', () => {
    test('TC-BUG-001: Pencarian tidak menghandle trim spasi tambahan', async () => {
      // Test Steps:
      // 1. Ketik "  Git Pocket Guide  " (dengan spasi di awal/akhir) pada field search
      // 2. Verifikasi buku TIDAK muncul (known bug - search tidak trim input)
      await bookStorePage.searchBook(bookStoreData.trimSpaceBug.searchTerm);
      await bookStorePage.verifyNoBookResult();
    });
  });

});
