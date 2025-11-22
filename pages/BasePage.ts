import { Page, Locator } from '@playwright/test';

/**
 * Base Page class that all page objects extend
 * Contains common functionality and properties
 */
export abstract class BasePage {
    protected page: Page;
    protected url: string;

    constructor(page: Page, url: string) {
        this.page = page;
        this.url = url;
    }

    /**
     * Navigate to the page
     */
    async navigate(): Promise<void> {
        await this.page.goto(this.url);
    }

    /**
     * Get the current page title
     */
    async getTitle(): Promise<string> {
        return await this.page.title();
    }

    /**
     * Wait for page to load completely
     */
    async waitForLoad(): Promise<void> {
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Take a screenshot of the current page
     */
    async takeScreenshot(name: string): Promise<void> {
        await this.page.screenshot({ path: `screenshots/${name}.png` });
    }

    /**
     * Wait for an element to be visible
     */
    async waitForElement(locator: Locator, timeout: number = 30000): Promise<void> {
        await locator.waitFor({ state: 'visible', timeout });
    }

    /**
     * Click on an element with wait
     */
    async clickElement(locator: Locator): Promise<void> {
        await this.waitForElement(locator);
        await locator.click();
    }

    /**
     * Fill text in an input field
     */
    async fillText(locator: Locator, text: string): Promise<void> {
        await this.waitForElement(locator);
        await locator.fill(text);
    }

    /**
     * Get text content of an element
     */
    async getText(locator: Locator): Promise<string> {
        await this.waitForElement(locator);
        return await locator.textContent() || '';
    }
}