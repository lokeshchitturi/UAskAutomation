import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Interface for question structure
 */
export interface Question {
    id: number;
    question: string;
}

/**
 * Chat Page Object Model
 * Handles all interactions with the GovGPT chat interface
 */
export class ChatPage extends BasePage {
    // Page locators
    private readonly chatInput: Locator;
    private readonly submitButton: Locator;
    private readonly chatMessages: Locator;
    private readonly latestResponse: Locator;
    private readonly loadingIndicator: Locator;
    private readonly errorMessage: Locator;
    private readonly chatContainer: Locator;

    constructor(page: Page) {
        super(page, 'https://govgpt.sandbox.dge.gov.ae/');
        
        // Initialize locators with multiple possible selectors
        this.chatInput = this.page.locator('[data-placeholder*="Ask anything"]').first();
        this.submitButton = this.page.locator("[type='submit']").first();
        this.chatMessages = this.page.locator('.message, .chat-message, [data-testid="chat-message"]');
        this.latestResponse = this.page.locator('.message, .chat-message, [data-testid="chat-message"]').last();
        this.loadingIndicator = this.page.locator('.loading, .spinner, [data-testid="loading"]');
        this.errorMessage = this.page.locator('.error, .error-message, [data-testid="error"]');
        this.chatContainer = this.page.locator('.chat, .chat-container, [data-testid="chat-container"]');
    }

    /**
     * Ask a question and wait for the complete response
     * Logic: 
     * 1. Wait for input field to be available
     * 2. Fill the question text
     * 3. Submit the question
     * 4. Wait for shimmer effect to disappear (indicates response is complete)
     * 5. Wait for response container to be visible
     * @param question - The question to ask
     * @returns Promise<void> - Completes when response is fully received
     */
    async askQuestion(question: string): Promise<void> {
        console.log(`Asking question: ${question}`);
        
        // Step 1: Wait for chat input to be available and visible
        // Timeout of 30 seconds to handle slow loading
        await this.chatInput.waitFor({ state: 'visible', timeout: 30000 });
        
        // Step 2: Fill the question into the chat input field
        console.log(`Filling chat input with question: ${question}`);
        await this.chatInput.fill(question);
        console.log('Question filled in chat input');
      
        // Step 3: Submit the question by clicking submit button
        await this.submitButton.click();
        console.log('Question submitted');  
        
        // Step 4: Wait for shimmer text to disappear
        // Shimmer effect appears during AI processing and disappears when complete
        // This is the key indicator that the AI has finished generating the response
        const shimmerText = this.page.locator('span.shimmer-text');
        await shimmerText.waitFor({ state: 'hidden', timeout: 100000 }); // 100s timeout for AI processing
        expect(shimmerText).toBeHidden();
        console.log('Response received - shimmer text disappeared');
        
        // Step 5: Wait for response container to be visible
        await this.page.locator("div#response-content-container").first().waitFor({ state: 'visible', timeout: 50000 });
        console.log('Response container is now visible');
    }
}