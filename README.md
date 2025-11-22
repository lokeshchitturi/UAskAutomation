# UAsk Automation Framework

A streamlined Playwright automation framework for GovGPT chat interface testing with modern Allure reporting, LLM response validation, and cosine similarity analysis.

## 🚀 Features

- **LLM Integration**: Cohere AI API integration for response comparison  
- **Modern Allure Reporting**: Comprehensive test reporting with detailed attachments
- **Cosine Similarity Analysis**: Advanced response quality validation using similarity metrics
- **Serial Test Execution**: Controlled test execution to avoid conflicts
- **TypeScript Support**: Full type safety and IntelliSense support

## 📋 Prerequisites

Before setting up the project, ensure you have:

- **Node.js** (v16 or higher)
- **npm** (comes with Node.js)  
- **Git** (for cloning the repository)
- **Java** (for Allure reporting)

## 🛠️ Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/lokeshchitturi/PlaywrightWithTypeScript.git
cd UAskAutomation
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Install Playwright Browsers
```bash
npx playwright install
```

### 4. Configuration Setup
- Update test data in `data/testData.json` with your questions
- Configure credentials and environment settings as needed
- Ensure Cohere API access is configured in TestUtils

## 🧪 Running Tests

### Basic Test Execution
```bash
# Run all tests (headless)
npm test

# Run tests with browser visible  
npm run test:headed

# Run tests in debug mode
npm run test:debug

# Run tests with UI mode
npm run test:ui

# Run specific test
npx playwright test tests/govgpt.spec.ts

# Run specific question test
npx playwright test tests/govgpt.spec.ts -g "Question 1"
```

## 📊 Report Management

### Clean Previous Reports
```bash
# Clean all report directories (allure-results, allure-report, test-results, playwright-report)
npm run clean:reports
```

### Allure Reports

#### Generate Allure Report
```bash
npm run allure:generate
```

#### Open Allure Report
```bash
npm run allure:open
```

#### Complete Test + Report Workflow
```bash
npm run test:allure
```

### Playwright Reports
```bash
npm run test:report
```

## 🗂️ Project Structure

```
UAskAutomation/
├── data/
│   └── testData.json           # Test questions and credentials
├── pages/
│   ├── BasePage.ts            # Base page object model
│   ├── LoginPage.ts           # Login page interactions
│   └── ChatPage.ts            # Simplified chat interface interactions  
├── tests/
│   └── govgpt.spec.ts         # Main chat flow tests with dynamic question iteration
├── utils/
│   └── TestUtils.ts           # Core utilities (data reading, LLM integration, similarity)
├── allure-results/            # Generated test results (auto-generated)
├── allure-report/             # Generated HTML reports (auto-generated)
├── test-results/              # Playwright test results (auto-generated)
├── playwright-report/         # Playwright HTML reports (auto-generated)
├── playwright.config.ts       # Playwright configuration (serial execution)
└── package.json              # Project dependencies and scripts
```

## 🔍 Test Validations Performed

Each test performs these core validations:

1. **User Login Authentication** - Validates successful user authentication
2. **AI Response Generation** - Ensures GovGPT generates responses
3. **Response Content Validation** - Verifies response length > 0  
4. **LLM Generation** - Validates Cohere API response generation
5. **LLM Comparison Analysis** - Compares GovGPT vs Cohere responses
6. **Cosine Similarity Calculation** - Measures response quality (0-1 scale)

## 📈 Key Features & Improvements

### Serial Execution
- **Configuration**: `workers: 1` + `fullyParallel: false`
- **Benefit**: Prevents test conflicts, cleaner state management
- **Result**: Tests run one after another for reliability

### Dynamic Test Generation
- **Source**: `data/testData.json` questions array
- **Benefit**: Automatic test creation for each question  
- **Scaling**: Add new questions → get new tests automatically

### Enhanced Validations
- **Response Length Check**: `expect(actualResponse.length).toBeGreaterThan(0)`
- **Content Validation**: Ensures meaningful AI responses
- **Early Failure Detection**: Fails fast on empty responses


### Allure Reports Include:
- Individual test results per question
- Screenshot attachments (login + response)
- LLM comparison data with similarity scores
- Test execution summaries and metrics
- Comprehensive validation tracking
- Environment and execution metadata

### Metrics Tracked:
- Response length (characters)
- Cosine similarity scores (0-1 scale)  
- Execution timestamps
- Screenshots captured per test
- JSON attachments with detailed analysis

## 🛠️ Development Commands

### TypeScript Compilation
```bash
npm run compile
```

### Clean Build Files  
```bash
npm run clean
```

## � Configuration

### Test Data Format
Update `data/testData.json`:

```json
{
  "questions": [
    {
      "id": 1,
      "question": "Who is the ruler of Dubai?"
    },
    {
      "id": 2, 
      "question": "What is the capital of UAE?"
    }
  ],
  "govgpt": {
    "email": "your-email@domain.com",
    "password": "your-password"
  }
}
```

### Playwright Configuration
- **Serial Execution**: Tests run one at a time
- **Timeouts**: 60s test timeout, 30s action timeout
- **Screenshots**: Captured on failure
- **Videos**: Retained on failure
- **Browsers**: Chrome (others commented out)

## 🆘 Troubleshooting

### Common Issues:

1. **Allure Command Not Found**
   ```bash
   npm install -g allure-commandline
   ```

2. **Browsers Not Installed**  
   ```bash
   npx playwright install
   ```

3. **Reports Not Cleaning**
   ```bash
   npm run clean:reports
   ```

4. **Tests Running in Parallel**
   - Check `fullyParallel: false` in playwright.config.ts
   - Verify `workers: 1` setting

## 📄 License

This project is licensed under the ISC License.
