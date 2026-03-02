import { Locator, expect, test, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * @class BookStorePage
 * @extends BasePage
 * @description
 * Page Object Model untuk halaman Book Store pada DemoQA.
 * Menyediakan method untuk navigasi, pencarian buku, dan pengelolaan koleksi.
 */
export class BookStorePage extends BasePage {

    readonly goToBookStoreButton: Locator;
    readonly searchInput: Locator;
    readonly addToCollectionButton: Locator;
    readonly backToBookStoreButton: Locator;
    readonly bookTable: Locator;
    readonly bookRows: Locator;
    readonly noDataLabel: Locator;
    readonly deleteBookButton: Locator;

    /**
     * @param {Page} page - Objek Playwright Page
     */
    constructor(page: Page) {
        super(page);

        this.goToBookStoreButton = page.getByRole('button', { name: 'Go To Book Store' });
        this.searchInput = page.getByRole('textbox', { name: 'Type to search' });
        this.addToCollectionButton = page.getByRole('button', { name: 'Add To Your Collection' });
        this.backToBookStoreButton = page.getByRole('button', { name: 'Back To Book Store' });
        this.bookTable = page.locator('.rt-table');
        this.bookRows = page.locator('.rt-tr-group').filter({ has: page.locator('a') });
        this.noDataLabel = page.locator('.rt-noData');
        this.deleteBookButton = page.locator('#delete-record-9781449325862 svg');
    }

    /**
     * Menghapus buku dari koleksi di halaman Profile (cleanup sebelum test).
     * Flow DemoQA: klik icon hapus → Bootstrap modal konfirmasi → klik OK → browser alert "Book deleted."
     * Jika buku tidak ada di koleksi, method ini akan dilewati.
     * @returns {Promise<void>}
     */
    async deleteBookFromCollection(): Promise<void> {
        await test.step('Menghapus buku dari koleksi (cleanup)', async () => {
            // Tunggu halaman Profile selesai render (tombol Go To Book Store sebagai indikator)
            await this.goToBookStoreButton.waitFor({ state: 'visible', timeout: 15000 });

            if (await this.deleteBookButton.isVisible()) {
                // Klik icon hapus
                await this.deleteBookButton.click();

                // Handle Bootstrap modal konfirmasi (klik tombol OK di modal)
                const modalOkButton = this.page.getByRole('button', { name: 'OK', exact: true });
                await modalOkButton.waitFor({ state: 'visible', timeout: 5000 });

                // Siapkan listener untuk browser alert "Book deleted." sebelum klik OK
                this.page.once('dialog', dialog => dialog.accept());
                await modalOkButton.click();

                // Tunggu tombol OK modal hilang (konfirmasi selesai)
                await modalOkButton.waitFor({ state: 'hidden', timeout: 5000 });
            }
        });
    }

    /**
     * Mengeklik tombol Go To Book Store dari halaman Profile.
     * @returns {Promise<void>}
     */
    async clickGoToBookStore(): Promise<void> {
        await test.step('Mengeklik tombol Go To Book Store', async () => {
            await this.scrollToElement(this.goToBookStoreButton);
            await this.goToBookStoreButton.click();
            await this.removeAds();
        });
    }

    /**
     * Mencari buku menggunakan search textbox.
     * @param {string} searchTerm - Kata kunci pencarian
     * @returns {Promise<void>}
     */
    async searchBook(searchTerm: string): Promise<void> {
        await test.step(`Mencari buku dengan keyword: "${searchTerm}"`, async () => {
            await this.searchInput.fill(searchTerm);
        });
    }

    /**
     * Mengeklik judul buku untuk masuk ke halaman detail.
     * @param {string} bookTitle - Judul buku yang akan diklik
     * @returns {Promise<void>}
     */
    async clickBookTitle(bookTitle: string): Promise<void> {
        await test.step(`Mengeklik judul buku: "${bookTitle}"`, async () => {
            await this.page.getByRole('link', { name: bookTitle }).click();
            await this.removeAds();
        });
    }

    /**
     * Mengeklik tombol Add To Your Collection dan memverifikasi dialog sukses.
     * @returns {Promise<void>}
     */
    async addToCollection(): Promise<void> {
        await test.step('Mengeklik tombol Add To Your Collection', async () => {
            this.page.once('dialog', dialog => {
                expect(dialog.message()).toBe('Book added to your collection.');
                dialog.accept();
            });

            await this.scrollToElement(this.addToCollectionButton);
            await this.addToCollectionButton.click();
        });
    }

    /**
     * Mengeklik tombol Add To Your Collection dan memverifikasi dialog buku duplikat.
     * @returns {Promise<void>}
     */
    async addToCollectionExpectDuplicate(): Promise<void> {
        await test.step('Mengeklik tombol Add To Your Collection (buku sudah ada di koleksi)', async () => {
            this.page.once('dialog', dialog => {
                expect(dialog.message()).toBe('Book already present in the your collection!');
                dialog.accept();
            });

            await this.scrollToElement(this.addToCollectionButton);
            await this.addToCollectionButton.click();
        });
    }

    /**
     * Mengeklik tombol Back To Book Store untuk kembali ke daftar buku.
     * @returns {Promise<void>}
     */
    async clickBackToBookStore(): Promise<void> {
        await test.step('Mengeklik tombol Back To Book Store', async () => {
            await this.scrollToElement(this.backToBookStoreButton);
            await this.backToBookStoreButton.click();
            await this.removeAds();
        });
    }

    /**
     * Memverifikasi buku muncul di hasil pencarian.
     * @param {string} bookTitle - Judul buku yang diharapkan muncul
     * @returns {Promise<void>}
     */
    async verifyBookVisible(bookTitle: string): Promise<void> {
        await test.step(`Verifikasi buku "${bookTitle}" muncul di hasil pencarian`, async () => {
            await expect(this.page.getByRole('link', { name: bookTitle })).toBeVisible();
        });
    }

    /**
     * Memverifikasi tidak ada buku yang muncul di hasil pencarian.
     * @returns {Promise<void>}
     */
    async verifyNoBookResult(): Promise<void> {
        await test.step('Verifikasi tidak ada buku yang muncul di hasil pencarian', async () => {
            await expect(this.bookRows).toHaveCount(0);
        });
    }

    /**
     * Memverifikasi jumlah buku yang muncul di tabel.
     * @param {number} count - Jumlah buku yang diharapkan
     * @returns {Promise<void>}
     */
    async verifyBookCount(count: number): Promise<void> {
        await test.step(`Verifikasi jumlah buku yang muncul: ${count}`, async () => {
            await expect(this.bookRows).toHaveCount(count);
        });
    }
}
