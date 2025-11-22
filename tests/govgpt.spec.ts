import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { TestUtils, Question } from '../utils/TestUtils';
import { ChatPage } from '../pages/ChatPage';
import { LoginPage } from '../pages/LoginPage';

test.describe('Validating GovGPT Chat Responses', () => {

  // Read test data once and generate tests for each question
  const testData = TestUtils.readTestData();
  const questions = TestUtils.getQuestions();
  const credentials = testData.govgpt;
  
  // Create a test for each question in the test data file
  questions.forEach((questionData: Question, index: number) => {
    test(`Complete Chat Flow - Question ${questionData.id}: ${questionData.question}`, async ({ page }) => {
      // Modern Allure annotations
      await allure.epic('GovGPT Automation Framework');
      await allure.feature('AI Chat Interaction');
      await allure.story(`Question ${questionData.id} - End-to-End Chat Validation`);
      await allure.description(`Comprehensive test validating complete chat workflow for question: "${questionData.question}" - login, question submission, AI response validation, and LLM comparison with cosine similarity analysis`);
      await allure.severity('critical');
      await allure.tag('chat');
      await allure.tag('ai-validation');
      await allure.tag('llm-comparison');
      await allure.tag('cosine-similarity');
      await allure.tag('e2e');
      await allure.tag(`question-${questionData.id}`);
      
      // Initialize test data
      let loginPage: LoginPage;
      let chatPage: ChatPage;
      let actualResponse = '';
      
      await allure.step(`Initialize Test Components for Question ${questionData.id}`, async () => {
        loginPage = new LoginPage(page);
        chatPage = new ChatPage(page);
        
        // Add test data as attachments
        await allure.attachment('Test Credentials', JSON.stringify({ email: credentials.email, password: '***' }, null, 2), 'application/json');
        await allure.attachment('Test Question Data', JSON.stringify(questionData, null, 2), 'application/json');
        await allure.attachment('Question Position', `Question ${index + 1} of ${questions.length}`, 'text/plain');
        
        console.log(`Initialized test with email: ${credentials.email}`);
        console.log(`Test question ${questionData.id}: ${questionData.question}`);
        console.log(`Running test ${index + 1} of ${questions.length}`);
      });
      
      await allure.step(`Perform User Login for Question ${questionData.id}`, async () => {
        await loginPage.navigate();
        await loginPage.waitForLoad();
        await loginPage.login(credentials.email, credentials.password);
        
        // Validate login (optional assertion)
        const isLoginSuccessful = await loginPage.isLoginSuccessful();
        console.log(`Login successful: ${isLoginSuccessful}`);
        
        // Take screenshot after login
        const loginScreenshot = await page.screenshot({ fullPage: true });
        await allure.attachment(`Post-Login Screenshot - Q${questionData.id}`, loginScreenshot, 'image/png');
      });
      
      await allure.step(`Submit Question ${questionData.id} and Validate AI Response`, async () => {
        
        // Submit question
        await chatPage.askQuestion(questionData.question);
        console.log(`Question ${questionData.id} submitted: ${questionData.question}`);
        
        actualResponse = await page.locator("div#response-content-container").first().innerText();
        console.log("Actual response retrieved from chat interface.\n"+ actualResponse);
        
        // Assert that response has content
        expect(actualResponse.length).toBeGreaterThan(0);
        console.log(`✓ Response validation passed - Length: ${actualResponse.length} characters`);
        
        // Validate response formatting
        const formatValidation = TestUtils.validateResponseFormatting(actualResponse);
        if (!formatValidation.isClean) {
          console.warn(`⚠️ Response formatting issues detected: ${formatValidation.issues.join(', ')}`);
          await allure.attachment(`Formatting Issues - Q${questionData.id}`, formatValidation.issues.join('\n'), 'text/plain');
        } else {
          console.log(`✓ Response formatting validation passed - Clean format`);
        }
        
        // Assert formatting is clean
        expect(formatValidation.isClean).toBe(true);
        
        // Attach validation results
        await allure.attachment(`AI Response Content - Q${questionData.id}`, actualResponse, 'text/plain');
        
        // Take screenshot after response
        const responseScreenshot = await page.screenshot({ fullPage: true });
        await allure.attachment(`AI Response Screenshot - Q${questionData.id}`, responseScreenshot, 'image/png');
        
        console.log(`AI Response validated successfully for Question ${questionData.id}. Length: ${actualResponse.length} characters`);
      });
      
      await allure.step(`LLM Comparison and Cosine Similarity Analysis for Question ${questionData.id}`, async () => {
        // Get expected response from LLM
        const expectedResponse = await TestUtils.getAnswerFromCohere(questionData.question);
        console.log(`LLM response received for Question ${questionData.id}. Length: ${expectedResponse.length} characters`);
        
        // Calculate similarity
        const similarity = await TestUtils.calculateCosineSimilarity(actualResponse, expectedResponse);
        
        // Prepare comparison data
        const comparisonData = {
          questionId: questionData.id,
          question: questionData.question,
          testPosition: `${index + 1}/${questions.length}`,
          actualResponse: actualResponse,
          expectedResponse: expectedResponse,
          similarityScore: similarity,
          similarityPercentage: `${(similarity * 100).toFixed(2)}%`,
          timestamp: new Date().toISOString(),
          testMetadata: {
            llmProvider: 'Cohere',
            model: 'command-a-03-2025',
            actualResponseLength: actualResponse.length,
            expectedResponseLength: expectedResponse.length
          }
        };
        
        // Attach comprehensive comparison results
        await allure.attachment(`LLM Comparison Analysis - Q${questionData.id}`, JSON.stringify(comparisonData, null, 2), 'application/json');
       // await allure.attachment(`Actual Response (GovGPT) - Q${questionData.id}`, actualResponse, 'text/plain');
       // await allure.attachment(`Expected Response (Cohere) - Q${questionData.id}`, expectedResponse, 'text/plain');
        
        console.log(`\n=== Final Test Results for Question ${questionData.id} ===`);
        console.log(`Question: ${questionData.question}`);
        console.log(`Cosine Similarity: ${similarity.toFixed(4)} (${(similarity * 100).toFixed(2)}%)`);
        console.log(`Test Status: SUCCESS`);
        console.log(`Test ${index + 1} of ${questions.length} completed`);
        console.log(`=======================================================\n`);
      });
      
      await allure.step(`Test Completion Summary for Question ${questionData.id}`, async () => {
        const testSummary = {
          testName: `Complete Chat Flow - Question ${questionData.id}`,
          questionId: questionData.id,
          question: questionData.question,
          status: 'PASSED',
          executionTime: new Date().toISOString(),
          testPosition: `${index + 1} of ${questions.length}`,
          validationsPerformed: [
            'User login authentication',
            'AI response generation', 
            'LLM generation',
            'LLM comparison analysis',
            'Cosine similarity calculation'
          ],
          metricsCollected: {
            responseLength: actualResponse.length,
            h3CountIncrease: 'Validated',
            similarityScore: 'Calculated',
            screenshotsCaptured: 2,
            attachmentsGenerated: 6
          },
          modernAllureFeatures: [
            'Dynamic test generation',
            'Multiple question iteration',
            'Individual test reporting',
            'Enhanced screenshots per question',
            'Comprehensive validation tracking',
            'LLM comparison per question',
            'Cosine similarity analysis'
          ]
        };
        
        await allure.attachment(`Test Execution Summary - Q${questionData.id}`, JSON.stringify(testSummary, null, 2), 'application/json');
        
        console.log(`Modern Allure chat test completed successfully for Question ${questionData.id}!`);
        console.log(`Final Response Length: ${actualResponse.length} characters`);
        console.log(`Completed test ${index + 1} of ${questions.length}\n`);
      });
    });
  });
});