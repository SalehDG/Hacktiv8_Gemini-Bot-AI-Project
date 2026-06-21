const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

const conversationHistory = [];

form.addEventListener('submit', handleChatSubmit);

async function handleChatSubmit(event) {
  event.preventDefault();

  const userText = input.value.trim();
  if (!userText) return;

  input.value = '';
  input.disabled = true;

  const userMessageElement = appendMessage('user', userText);
  const thinkingMessageElement = appendMessage('bot', 'Thinking...');

  try {
    const payload = {
      conversation: [...conversationHistory, { role: 'user', text: userText }]
    };

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const botText = extractBotText(data);

    updateMessageText(thinkingMessageElement, botText);
    conversationHistory.push({ role: 'user', text: userText });
    conversationHistory.push({ role: 'model', text: botText });
  } catch (error) {
    console.error('Chat request failed:', error);
    updateMessageText(thinkingMessageElement, 'Failed to get response from server.');
  } finally {
    input.disabled = false;
    input.focus();
  }
}

function extractBotText(data) {
  if (!data || typeof data.result !== 'string') {
    return 'Sorry, no response received.';
  }

  const trimmedResult = data.result.trim();
  return trimmedResult || 'Sorry, no response received.';
}

function appendMessage(sender, text) {
  const messageElement = document.createElement('div');
  messageElement.classList.add('message', sender);
  messageElement.textContent = text;
  chatBox.appendChild(messageElement);
  chatBox.scrollTop = chatBox.scrollHeight;
  return messageElement;
}

function updateMessageText(messageElement, text) {
  if (!messageElement) return;
  messageElement.textContent = text;
  chatBox.scrollTop = chatBox.scrollHeight;
}
