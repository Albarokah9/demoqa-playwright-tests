import { Locator, expect, test, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * @class LoginPage
 * @extends BasePage
 * @description
 * Page Object Model untuk halaman Login pada Book Store.
 */
export class LoginPage extends BasePage {

    readonly bookStoreAppHeading: Locator;
    readonly mainHeader: Locator;
    readonly subHeader: Locator;
    readonly profileHeader: Locator;
    readonly userNameInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly newUserButton: Locator;
    readonly logoutButton: Locator;
    readonly loginErrorMessage: Locator;
    readonly userNameValue: Locator;

    /**
     * @param {Page} page - Objek Playwright Page
     */
    constructor(page: Page) {
        super(page);

        this.bookStoreAppHeading = page.getByRole('heading', { name: 'Book Store Application', level: 5 });
        this.mainHeader = page.getByRole('heading', { name: 'Welcome,' });
        this.subHeader = page.getByText('Login in Book Store');
        this.profileHeader = page.getByText('Profile', { exact: true }).first();
        this.userNameInput = page.getByRole('textbox', { name: 'UserName' });
        this.passwordInput = page.getByRole('textbox', { name: 'Password' });
        this.loginButton = page.getByRole('button', { name: 'Login' });
        this.newUserButton = page.getByRole('button', { name: 'New User' });
        this.logoutButton = page.getByRole('button', { name: 'Logout' });
        this.loginErrorMessage = page.locator('#name');
        this.userNameValue = page.locator('#userName-value');
    }

    /**
     * Menavigasi ke halaman Login (/login).
     * @returns {Promise<void>}
     */
    async navigateToLoginPage(): Promise<void> {
        await test.step('Navigasi ke halaman Login (/login)', async () => {
            await this.page.goto('/login');
            await this.removeAds();
            await expect(this.mainHeader).toBeVisible();
            await expect(this.subHeader).toBeVisible();
        });
    }

    /**
     * Mengisi field kredensial pada form login.
     * @param {Object} credentials - Kredensial pengguna
     * @param {string} credentials.userName - Username
     * @param {string} credentials.password - Password
     * @returns {Promise<void>}
     */
    async fillLoginForm(credentials: { userName?: string, password?: string }): Promise<void> {
        await test.step('Mengisi form login dengan kredensial', async () => {
            if (credentials.userName) {
                await test.step(`Mengisi UserName: "${credentials.userName}"`, async () => {
                    await this.userNameInput.fill(credentials.userName!);
                });
            }
            if (credentials.password) {
                await test.step(`Mengisi Password: "${credentials.password}"`, async () => {
                    await this.passwordInput.fill(credentials.password!);
                });
            }
        });
    }

    /**
     * Mengeklik tombol Login.
     * @returns {Promise<void>}
     */
    async clickLogin(): Promise<void> {
        await test.step('Mengeklik tombol Login', async () => {
            await this.scrollToElement(this.loginButton);
            await this.loginButton.click();
        });
    }

    /**
     * Mengklik tombol New User.
     * @returns {Promise<void>}
     */
    async clickNewUser(): Promise<void> {
        await test.step('Mengeklik tombol New User', async () => {
            await this.scrollToElement(this.newUserButton);
            await this.newUserButton.click();
        });
    }

    /**
     * Memverifikasi header halaman Login.
     * @returns {Promise<void>}
     */
    async verifyLoginHeaders(): Promise<void> {
        await test.step('Verifikasi header halaman Login tampil dengan benar', async () => {
            await test.step('Verifikasi heading "Welcome," terlihat', async () => {
                await expect(this.mainHeader).toHaveText('Welcome,');
            });
            await test.step('Verifikasi sub-heading "Login in Book Store" terlihat', async () => {
                await expect(this.subHeader).toHaveText('Login in Book Store');
            });
        });
    }

    /**
     * Memverifikasi field mandatory kosong ditandai merah (is-invalid).
     * @returns {Promise<void>}
     */
    async verifyEmptyFieldValidationMarks(): Promise<void> {
        await test.step('Verifikasi field mandatory ditandai merah (is-invalid)', async () => {
            await test.step('Verifikasi field UserName ditandai merah', async () => {
                await expect(this.userNameInput).toHaveClass(/is-invalid/);
            });
            await test.step('Verifikasi field Password ditandai merah', async () => {
                await expect(this.passwordInput).toHaveClass(/is-invalid/);
            });
        });
    }

    /**
     * Memverifikasi pesan error login.
     * @param {string} expectedErrorText - Text error yang diharapkan
     * @returns {Promise<void>}
     */
    async verifyLoginErrorMessage(expectedErrorText: string): Promise<void> {
        await test.step(`Verifikasi pesan error muncul: "${expectedErrorText}"`, async () => {
            await this.loginErrorMessage.waitFor({ state: 'visible', timeout: 15000 });
            await expect(this.loginErrorMessage).toBeVisible();
            await expect(this.loginErrorMessage).toContainText(expectedErrorText);
        });
    }

    /**
     * Memverifikasi login berhasil: redirect ke /profile, username tampil, tombol Logout ada.
     * @param {string} expectedUserName - Username yang login
     * @returns {Promise<void>}
     */
    async verifySuccessfulLogin(expectedUserName: string): Promise<void> {
        await test.step('Verifikasi login berhasil dan diarahkan ke halaman Profile', async () => {
            await test.step('Verifikasi URL berubah ke /profile', async () => {
                await this.page.waitForURL(/\/profile/, { timeout: 20000, waitUntil: 'domcontentloaded' });
                await expect(this.page).toHaveURL(/\/profile/);
            });

            await test.step(`Verifikasi username "${expectedUserName}" tampil di halaman Profile`, async () => {
                await expect(this.userNameValue).toBeVisible();
                await expect(this.userNameValue).toHaveText(expectedUserName);
            });

            await test.step('Verifikasi tombol Logout tampil', async () => {
                await expect(this.logoutButton).toBeVisible();
                await expect(this.logoutButton).toHaveText('Logout');
            });
        });
    }
}
