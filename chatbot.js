// Gemini API Chatbot - Token Efficient Implementation
class GeminiChatbot {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
        this.conversationHistory = [];
        this.maxHistoryLength = 6; // Keep only last 3 exchanges (6 messages) to reduce tokens
        this.isProcessing = false;

        this.initializeElements();
        this.attachEventListeners();
        this.addWelcomeMessage();
    }

    initializeElements() {
        this.toggleBtn = document.getElementById('chatbot-toggle');
        this.chatWindow = document.getElementById('chatbot-window');
        this.messagesContainer = document.getElementById('chatbot-messages');
        this.inputField = document.getElementById('chatbot-input');
        this.sendBtn = document.getElementById('chatbot-send');
        this.clearBtn = document.getElementById('clear-chat');
        this.typingIndicator = document.getElementById('typing-indicator');
        this.tokenInfo = document.getElementById('token-info');
    }

    attachEventListeners() {
        this.toggleBtn.addEventListener('click', () => this.toggleChat());
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.clearBtn.addEventListener('click', () => this.clearConversation());

        this.inputField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        this.inputField.addEventListener('input', () => {
            this.sendBtn.disabled = this.inputField.value.trim() === '';
        });
    }

    toggleChat() {
        this.toggleBtn.classList.toggle('active');
        this.chatWindow.classList.toggle('active');

        if (this.chatWindow.classList.contains('active')) {
            this.inputField.focus();
        }
    }

    addWelcomeMessage() {
        const welcomeMsg = this.createMessageElement(
            "👋 Hello! I'm your food assistant. Ask me about recipes, nutrition, or anything food-related!",
            'bot'
        );
        this.messagesContainer.appendChild(welcomeMsg);
    }

    createMessageElement(text, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;

        // Simple markdown-like formatting for bot messages
        if (type === 'bot') {
            messageDiv.innerHTML = this.formatBotMessage(text);
        } else {
            messageDiv.textContent = text;
        }

        return messageDiv;
    }

    formatBotMessage(text) {
        // Basic formatting: convert **bold** and `code`
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>');
    }

    async sendMessage() {
        const userMessage = this.inputField.value.trim();

        if (!userMessage || this.isProcessing) return;

        // Add user message to UI
        const userMsgElement = this.createMessageElement(userMessage, 'user');
        this.messagesContainer.appendChild(userMsgElement);

        // Clear input
        this.inputField.value = '';
        this.sendBtn.disabled = true;

        // Scroll to bottom
        this.scrollToBottom();

        // Show typing indicator
        this.typingIndicator.classList.add('active');
        this.isProcessing = true;

        try {
            // Add to conversation history with token-efficient structure
            this.conversationHistory.push({
                role: 'user',
                parts: [{ text: userMessage }]
            });

            // Limit history to reduce token usage
            if (this.conversationHistory.length > this.maxHistoryLength) {
                this.conversationHistory = this.conversationHistory.slice(-this.maxHistoryLength);
            }

            // Get response from Gemini
            const response = await this.callGeminiAPI(userMessage);

            // Hide typing indicator
            this.typingIndicator.classList.remove('active');

            // Add bot response to UI
            const botMsgElement = this.createMessageElement(response, 'bot');
            this.messagesContainer.appendChild(botMsgElement);

            // Add to conversation history
            this.conversationHistory.push({
                role: 'model',
                parts: [{ text: response }]
            });

            // Update token info
            this.updateTokenInfo();

        } catch (error) {
            this.typingIndicator.classList.remove('active');
            const errorMsg = this.createMessageElement(
                '❌ Sorry, I encountered an error. Please try again.',
                'bot'
            );
            this.messagesContainer.appendChild(errorMsg);
            console.error('Chatbot error:', error);
        } finally {
            this.isProcessing = false;
            this.scrollToBottom();
        }
    }

    async callGeminiAPI(userMessage) {
        // Create a token-efficient system instruction
        const systemInstruction = "You are a helpful food assistant. Be concise and friendly. Keep responses under 150 words.";

        // Prepare the request body with conversation history
        const requestBody = {
            contents: this.conversationHistory,
            systemInstruction: {
                parts: [{ text: systemInstruction }]
            },
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 200, // Limit response length to save tokens
                topP: 0.8,
                topK: 40
            }
        };

        const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'API request failed');
        }

        const data = await response.json();

        if (!data.candidates || !data.candidates[0]?.content?.parts?.[0]?.text) {
            throw new Error('Invalid response format from API');
        }

        return data.candidates[0].content.parts[0].text;
    }

    clearConversation() {
        // Keep only welcome message
        this.messagesContainer.innerHTML = '';
        this.conversationHistory = [];
        this.addWelcomeMessage();
        this.updateTokenInfo();
    }

    updateTokenInfo() {
        const messageCount = this.conversationHistory.length;
        this.tokenInfo.textContent = `💬 ${messageCount} messages in context`;
    }

    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const GEMINI_API_KEY = 'AIzaSyCobq9z0PylkVFlu7d1JO_y0PBzrrY4Kys';
    window.chatbot = new GeminiChatbot(GEMINI_API_KEY);
});
