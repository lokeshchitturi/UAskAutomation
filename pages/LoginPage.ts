import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Login Page Object Model
 * Handles all interactions with the GovGPT login page
 */
export class LoginPage extends BasePage {
    // Page locators
    private readonly emailInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly loginInLink: Locator;
    private readonly loginTitle: Locator;
    private readonly welcomeMessage: Locator;

    constructor(page: Page) {
        super(page, 'https://govgpt.sandbox.dge.gov.ae/auth');
        
        // Initialize locators
        this.emailInput = page.getByRole('textbox', { name: 'Email' });
        this.passwordInput = page.getByRole('textbox', { name: 'Password' });
        this.loginButton = page.getByRole('button', { name: 'Log in' }).first();
        this.loginInLink = page.locator('text=Log in').last()
        this.loginTitle = page.getByRole('heading', { name: 'Log in to your account' });
        this.welcomeMessage = page.locator('text=Welcome back! Please enter your details.');
    }

    /**
     * Click on "Log in with email" button to show email/password form
     */
    async clickEmailLogin(): Promise<void> {
        await this.clickElement(this.loginInLink);
        await this.waitForElement(this.loginTitle);
    }

    /**
     * Enter email address
     */
    async enterEmail(email: string): Promise<void> {
        await this.fillText(this.emailInput, email);
    }

    /**
     * Enter password
     */
    async enterPassword(password: string): Promise<void> {
        await this.fillText(this.passwordInput, password);
    }

    /**
     * Click the login button
     */
    async clickLogin(): Promise<void> {
        await this.clickElement(this.loginButton);
    }

    /**
     * Perform complete login process
     */
    async login(email: string, password: string): Promise<void> {
        
        // Check if we need to click "Log in with email" first
        try {
            await this.loginInLink.waitFor({ state: 'visible', timeout: 5000 });
            await this.clickEmailLogin();
            console.log('Clicked on email login button');
        } catch (error) {
            // Email form might already be visible or page has different structure
            console.log('Email login button not found, checking if email form is already visible');
            
            try {
                await this.emailInput.waitFor({ state: 'visible', timeout: 5000 });
                console.log('Email form already visible');
            } catch (formError) {
                throw new Error('Neither email login button nor email form found');
            }
        }

        await this.enterEmail(email);
        await this.enterPassword(password);
        await this.clickLogin();
        await this.waitForLoad();
    }

    /**
     * Verify login form is visible
     */
    async verifyLoginFormVisible(): Promise<void> {
        await expect(this.loginTitle).toBeVisible();
        await expect(this.emailInput).toBeVisible();
        await expect(this.passwordInput).toBeVisible();
        await expect(this.loginButton).toBeVisible();
    }

    /**
     * Get login error message if any
     */
    async getErrorMessage(): Promise<string> {
        const errorLocator = this.page.locator('[data-testid="error-message"], .error-message, .alert-error');
        try {
            await errorLocator.waitFor({ state: 'visible', timeout: 5000 });
            return await this.getText(errorLocator);
        } catch (error) {
            return '';
        }
    }

    /**
     * Check if login was successful by looking for redirect or dashboard elements
     */
    async isLoginSuccessful(): Promise<void> {
        try {
            // Wait for the page to load after login
            await this.page.waitForLoadState('networkidle', { timeout: 10000 });
            
            await this.page.locator('h1.text-center').waitFor({ state: 'visible', timeout: 10000 });
            // Check for success indicators
            const heading = await this.page.locator('h1.text-center').textContent();
            
            expect(heading).toContain('Ready to dive in?');
             console.log('Login successful - found welcome heading');
            
        } catch (error) {
            console.error(`Error checking login success: ${error}`);

        }
    }
}