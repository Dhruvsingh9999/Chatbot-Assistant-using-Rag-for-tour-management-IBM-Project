# Gemini API Setup Instructions

## Getting Your API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey) or [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new API key for Gemini
3. Copy your API key

## Configuration

Create a `.env` file in the `backend` directory with the following content:

```
GEMINI_API_KEY=your_actual_api_key_here
```

Replace `your_actual_api_key_here` with your actual Gemini API key.

## Example

```
GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

## Features Enabled

Once configured, the following features will be enabled:

1. **AI Chatbot**: Natural language travel assistant that understands Hinglish (Hindi-English mix)
2. **Smart Trip Planning**: AI-powered itinerary generation using CSV data and Gemini's knowledge
3. **Contextual Responses**: Answers based on your CSV data (hotels, places, food, transport) combined with AI knowledge

## Note

- The chatbot will work without the API key but with limited functionality
- Trip planning will use template-based responses if API key is not configured
- Make sure to keep your API key secure and never commit it to version control

