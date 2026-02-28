import { Page, Locator, test } from '@playwright/test';

/**
 * @class BasePage
 * @description
 * Base Page Object Model yang menjadi fondasi untuk semua halaman.
 * Menyediakan helper methods: removeAds, scrollToElement, waitForPageReady.
 */
export class BasePage {
    readonly page: Page;

    /**
     * @param {Page} page - Objek Playwright Page
     */
    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Menghapus elemen iklan (ads) dan iframe yang menutupi elemen interaktif di DemoQA.
     * @returns {Promise<void>}
     */
    async removeAds(): Promise<void> {
        await test.step('Menghapus elemen iklan (ads overlay) dari halaman', async () => {
            await this.page.evaluate(() => {
                const iframes = document.querySelectorAll('iframe');
                iframes.forEach(iframe => iframe.remove());

                const adSelectors = [
                    '#fixedban',
                    '#adplus-anchor',
                    '.adsbygoogle',
                    '#Ad.Plus-728x90',
                    '#google_ads_iframe',
                    'div[id*="google_ads"]',
                    'div[id*="ad-"]',
                ];
                adSelectors.forEach(selector => {
                    document.querySelectorAll(selector).forEach(el => el.remove());
                });

                const footer = document.querySelector('footer');
                if (footer) footer.remove();
            });
        });
    }

    /**
     * Scroll halaman ke elemen tertentu agar terlihat di viewport.
     * @param {Locator} locator - Locator elemen tujuan scroll
     * @returns {Promise<void>}
     */
    async scrollToElement(locator: Locator): Promise<void> {
        await locator.scrollIntoViewIfNeeded();
    }

    /**
     * Menunggu halaman selesai loading (DOM content loaded).
     * @returns {Promise<void>}
     */
    async waitForPageReady(): Promise<void> {
        await this.page.waitForLoadState('domcontentloaded');
    }
}
