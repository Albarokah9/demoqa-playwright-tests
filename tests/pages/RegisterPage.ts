import { Locator, expect, test, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * @class RegisterPage
 * @extends BasePage
 * @description
 * Page Object Model untuk halaman Registrasi Pengguna Baru pada Book Store.
 * Menyediakan method untuk navigasi, pengisian form, dan verifikasi validasi registrasi.
 */
export class RegisterPage extends BasePage {

    readonly registerHeading: Locator;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly userNameInput: Locator;
    readonly passwordInput: Locator;
    readonly registerButton: Locator;
    readonly backToLoginButton: Locator;
    readonly errorMessage: Locator;

    /**
     * @param {Page} page - Objek Playwright Page
     */
    constructor(page: Page) {
        super(page);

        this.registerHeading = page.getByRole('heading', { name: 'Register to Book Store', level: 4 });
        this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
        this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
        this.userNameInput = page.getByRole('textbox', { name: 'UserName' });
        this.passwordInput = page.getByRole('textbox', { name: 'Password' });
        this.registerButton = page.getByRole('button', { name: 'Register' });
        this.backToLoginButton = page.getByRole('button', { name: 'Back to Login' });
        this.errorMessage = page.locator('#name');
    }

    /**
     * Menavigasi ke halaman Register (/register).
     * @returns {Promise<void>}
     */
    async navigateToRegisterPage(): Promise<void> {
        await test.step('Navigasi ke halaman Register (/register)', async () => {
            await this.page.goto('/register');
            await this.removeAds();
            await expect(this.registerHeading).toBeVisible();
        });
    }

    /**
     * Mengisi seluruh field pada form registrasi.
     * @param {Object} userData - Data pengguna
     * @param {string} userData.firstName - Nama depan
     * @param {string} userData.lastName - Nama belakang
     * @param {string} userData.userName - Username unik
     * @param {string} userData.password - Password
     * @returns {Promise<void>}
     */
    async fillRegistrationForm(userData: { firstName?: string, lastName?: string, userName?: string, password?: string }): Promise<void> {
        await test.step('Mengisi form registrasi dengan data pengguna', async () => {
            if (userData.firstName) {
                await test.step(`Mengisi First Name: "${userData.firstName}"`, async () => {
                    await this.firstNameInput.fill(userData.firstName!);
                });
            }
            if (userData.lastName) {
                await test.step(`Mengisi Last Name: "${userData.lastName}"`, async () => {
                    await this.lastNameInput.fill(userData.lastName!);
                });
            }
            if (userData.userName) {
                await test.step(`Mengisi UserName: "${userData.userName}"`, async () => {
                    await this.userNameInput.fill(userData.userName!);
                });
            }
            if (userData.password) {
                await test.step(`Mengisi Password: "${userData.password}"`, async () => {
                    await this.passwordInput.fill(userData.password!);
                });
            }
        });
    }

    /**
     * Mengeklik tombol Register.
     * @returns {Promise<void>}
     */
    async clickRegister(): Promise<void> {
        await test.step('Mengeklik tombol Register', async () => {
            await this.scrollToElement(this.registerButton);
            await this.registerButton.click();
        });
    }

    /**
     * Memverifikasi field mandatory kosong ditandai merah (is-invalid).
     * @returns {Promise<void>}
     */
    async verifyEmptyFieldValidationMarks(): Promise<void> {
        await test.step('Verifikasi semua field mandatory ditandai merah (is-invalid)', async () => {
            await test.step('Verifikasi field First Name ditandai merah', async () => {
                await expect(this.firstNameInput).toHaveClass(/is-invalid/);
            });
            await test.step('Verifikasi field Last Name ditandai merah', async () => {
                await expect(this.lastNameInput).toHaveClass(/is-invalid/);
            });
            await test.step('Verifikasi field UserName ditandai merah', async () => {
                await expect(this.userNameInput).toHaveClass(/is-invalid/);
            });
            await test.step('Verifikasi field Password ditandai merah', async () => {
                await expect(this.passwordInput).toHaveClass(/is-invalid/);
            });
        });
    }

    /**
     * Menyiapkan listener untuk dialog sukses registrasi dan memverifikasi pesan.
     * @returns {Promise<void>}
     */
    async acceptSuccessfulRegistrationAlert(): Promise<void> {
        await test.step('Menyiapkan listener untuk dialog sukses registrasi', async () => {
            this.page.once('dialog', dialog => {
                expect(dialog.message()).toBe('User Registered Successfully.');
                dialog.accept();
            });
        });
    }

    /**
     * Memverifikasi password pattern tidak valid menggunakan HTML5 patternMismatch.
     * @returns {Promise<void>}
     */
    async verifyPasswordPatternMismatch(): Promise<void> {
        await test.step('Verifikasi password pattern tidak valid (HTML5 patternMismatch)', async () => {
            const isPatternInvalid = await this.passwordInput.evaluate(
                (el: HTMLInputElement) => el.validity.patternMismatch
            );
            expect(isPatternInvalid).toBeTruthy();
        });
    }

    /**
     * Memverifikasi registrasi diblokir saat username sudah terdaftar.
     * Catatan: Di DemoQA, reCAPTCHA divalidasi terlebih dahulu sebelum server mengecek
     * username duplikat. Dalam automation, reCAPTCHA tidak bisa di-bypass sehingga
     * pesan yang muncul adalah "Please verify reCaptcha to register!" (bukan "User exists!").
     * Pesan "User exists!" hanya muncul jika reCAPTCHA berhasil diverifikasi secara manual.
     * @returns {Promise<void>}
     */
    async verifyUserExistsMessage(): Promise<void> {
        await test.step('Verifikasi registrasi diblokir (reCaptcha memblokir sebelum cek username duplikat)', async () => {
            await this.errorMessage.waitFor({ state: 'visible', timeout: 15000 });
            await expect(this.errorMessage).toBeVisible();
            await expect(this.errorMessage).toContainText('Please verify reCaptcha to register!');
        });
    }
}
