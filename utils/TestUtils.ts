import * as fs from 'fs';
import * as path from 'path';
import { CohereClientV2 } from 'cohere-ai';

/**
 * Interface for question structure
 */
export interface Question {
    id: number;
    question: string;
    expectedKeywords?: string[];
}

/**
 * Interface for test data structure
 */
export interface TestData {
    [key: string]: any;
    questions?: Question[];
}

/**
 * Utility class for common operations
 */
export class TestUtils {
    /**
     * Read entire test data from JSON file
     * @param filePath - Path to the test data file
     * @returns Parsed test data object containing all data (credentials, questions, etc.)
     */
    static readTestData(filePath: string = 'data/testData.json'): TestData {
        try {
            const absolutePath = path.resolve(filePath);
            const testData = fs.readFileSync(absolutePath, 'utf-8');
            return JSON.parse(testData) as TestData;
        } catch (error) {
            throw new Error(`Failed to read test data file: ${error}`);
        }
    }

    /**
     * Get questions from test data
     * @param filePath - Path to the test data file
     * @returns Array of questions
     */
    static getQuestions(filePath: string = 'data/testData.json'): Question[] {
        const testData = this.readTestData(filePath);
        
        if (!testData.questions || !Array.isArray(testData.questions)) {
            throw new Error('Questions not found in test data or not in correct format');
        }
        
        return testData.questions;
    }

    /**
     * Get answer from Cohere LLM for a given question
     * @param question - The question to ask
     * @returns Promise<string> - The answer from LLM
     */
    static async getAnswerFromCohere(question: string): Promise<string> {
        try {
            // Initialize Cohere client
            const cohere = new CohereClientV2({
                token: 'n3wmibEC3wTQO06OLfuiZmVDOeAmdjHViwhPuJbf',
            });
            
            // Get response from Cohere
            const response = await cohere.chat({
                model: 'command-a-03-2025',
                messages: [
                    {
                        role: 'user',
                        content: question,
                    },
                ],
            });
            
            // Extract text from response content
            let answerText = 'No response';
            if (response.message?.content && response.message.content.length > 0) {
                const content = response.message.content[0];
                if ('text' in content) {
                    answerText = content.text;
                }
            }
            
            return answerText;
        } catch (error) {
            console.error(`Error getting answer from Cohere: ${error}`);
            return `Error: Unable to get response from LLM`;
        }
    }

    /**
     * Calculate cosine similarity between two strings
     * @param text1 - First string
     * @param text2 - Second string
     * @returns Promise<number> - Similarity value between 0 and 1 (1 being most similar)
     */
    static async calculateCosineSimilarity(text1: string, text2: string): Promise<number> {
        try {
            // Simple tokenization (split by words and convert to lowercase)
            const words1 = text1.toLowerCase().split(/\s+/).filter(word => word.length > 0);
            const words2 = text2.toLowerCase().split(/\s+/).filter(word => word.length > 0);
            
            // Create vocabulary (unique words from both texts)
            const vocabulary = new Set([...words1, ...words2]);
            
            // Create vectors
            const vector1: number[] = [];
            const vector2: number[] = [];
            
            vocabulary.forEach(word => {
                vector1.push(words1.filter(w => w === word).length);
                vector2.push(words2.filter(w => w === word).length);
            });
            
            // Calculate cosine similarity
            const dotProduct = vector1.reduce((sum, val, i) => sum + val * vector2[i], 0);
            const magnitude1 = Math.sqrt(vector1.reduce((sum, val) => sum + val * val, 0));
            const magnitude2 = Math.sqrt(vector2.reduce((sum, val) => sum + val * val, 0));
            
            if (magnitude1 === 0 || magnitude2 === 0) {
                return 0;
            }
            
            const similarity = dotProduct / (magnitude1 * magnitude2);
            
            console.log(`\n=== Cosine Similarity Calculation ===`);
            console.log(`Text 1: ${text1.substring(0, 50)}...`);
            console.log(`Text 2: ${text2.substring(0, 50)}...`);
            console.log(`Similarity Score: ${similarity.toFixed(4)}`);
            console.log(`====================================\n`);
            
            return similarity;
            
        } catch (error) {
            console.error(`Error calculating cosine similarity: ${error}`);
            return 0;
        }
    }

    /**
     * Validate response formatting to ensure it's clean and complete
     * @param response - The response text to validate
     * @returns Object containing validation result and issues found
     */
    static validateResponseFormatting(response: string): { isClean: boolean; issues: string[] } {
        const issues: string[] = [];

        // Check for empty or very short response
        if (!response || response.trim().length < 10) {
            issues.push('Response is too short or empty');
        }

        // Check for broken HTML tags
        const unclosedTags = response.match(/<[^>]*$/g);
        if (unclosedTags) {
            issues.push('Contains unclosed HTML tags');
        }

        return {
            isClean: issues.length === 0,
            issues
        };
    }

}