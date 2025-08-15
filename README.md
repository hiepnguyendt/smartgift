# AI Message Generator with Amazon Bedrock

A React application that leverages Amazon Bedrock with Claude 3.7 Sonnet to generate professional Vietnamese business messages based on user input.

## Features

- **AI Message Generation**: Uses Amazon Bedrock with Claude 3.7 Sonnet for intelligent message creation
- **Vietnamese Business Focus**: Specialized in Vietnamese business communication standards
- **Multi-Context Support**: Handles debt collection, events, promotions, congratulations, and thank you messages
- **Dynamic Form Fields**: Conditional fields appear based on message type
- **Professional Templates**: Contextual message generation with proper business etiquette
- **Contact Integration**: Automatic inclusion of phone numbers and website URLs
- **Responsive Design**: Clean, modern UI that works on all devices

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set up AWS Bedrock Configuration

1. Copy the example environment file:
```bash
copy .env.example .env.local
```

⚠️ **Security Warning**: Use `.env.local` for your real credentials. This file is ignored by git and won't be committed to the repository.

2. Set up AWS credentials with Bedrock access:
   - Create an AWS account if you don't have one
   - Enable Amazon Bedrock in your AWS region
   - Request access to Claude 3.7 Sonnet model
   - Create IAM user with Bedrock permissions

3. Add your AWS credentials to the `.env` file:
```
REACT_APP_AWS_REGION=us-east-1
REACT_APP_AWS_ACCESS_KEY_ID=your_aws_access_key_id
REACT_APP_AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
REACT_APP_BEDROCK_MODEL_ID=anthropic.claude-3-7-sonnet-20250219-v1:0
```

### 3. Run the Application

```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

## Form Fields

The application includes a form with the following fields:

- **Company Name** (required): Your company or organization name
- **Customer Name** (optional): Customer's first name for personalization
- **Message Prompt** (required): The main prompt for message generation
- **Image Prompt** (optional): Description for image generation
- **Button Link** (optional): URL that will be linked to the primary action button

## Project Structure

```
src/
├── components/
│   ├── MessageForm.js      # Form component for user input
│   ├── MessageForm.css     # Styles for the form
│   ├── MessageDisplay.js   # Component to display generated content
│   └── MessageDisplay.css  # Styles for the display component
├── services/
│   └── claudeService.js    # API service for Claude integration
├── App.js                  # Main application component
└── App.css                 # Main application styles
```

## API Integration

The app uses the official Anthropic SDK to communicate with Claude 3.5 Sonnet. The image generation is currently using placeholder images, but can be easily integrated with services like:

- DALL-E
- Midjourney API
- Stable Diffusion
- Other image generation services

## Available Scripts

### `npm start`
Runs the app in development mode at [http://localhost:3000](http://localhost:3000)

### `npm run build`
Builds the app for production to the `build` folder

### `npm test`
Launches the test runner

## Security Note

This demo uses `dangerouslyAllowBrowser: true` for the Anthropic client. In production, you should:

1. Use a backend server to make API calls
2. Never expose API keys in the frontend
3. Implement proper authentication and rate limiting

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
