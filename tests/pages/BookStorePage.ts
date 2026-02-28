import { Locator, expect, test, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * @class BookStorePage
 * @extends BasePage
 * @description
 * Page Object Model untuk halaman Book Store pada DemoQA.
 */
export class BookStorePage extends BasePage {

    readonly goToBookStoreButton: Locator;
    readonly searchInput: Locator;
    readonly addToCollectionButton: Locator;
    readonly backToBookStoreButton: Locator;
    readonly bookTable: Locator;
    readonly bookRows: Locator;
    readonly noDataLabel: Locator;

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
     * Mengeklik tombol Add To Your Collection dan menerima dialog konfirmasi.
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
