import { promises as fs } from 'fs';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { config } from './config.js';

// Ensure data directory exists
const ensureDataDir = async () => {
  try {
    await fs.mkdir(config.dataDir, { recursive: true });
  } catch (error) {
    console.error('Error creating data directory:', error);
  }
};

// List all conversations
export const listConversations = async () => {
  try {
    await ensureDataDir();
    const files = await fs.readdir(config.dataDir);
    const conversations = [];

    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = join(config.dataDir, file);
        const content = await fs.readFile(filePath, 'utf-8');
        const conversation = JSON.parse(content);
        conversations.push({
          id: conversation.id,
          title: conversation.title,
          createdAt: conversation.createdAt,
          updatedAt: conversation.updatedAt
        });
      }
    }

    return conversations.sort((a, b) => 
      new Date(b.updatedAt) - new Date(a.updatedAt)
    );
  } catch (error) {
    console.error('Error listing conversations:', error);
    return [];
  }
};

// Get conversation by ID
export const getConversation = async (conversationId) => {
  try {
    const filePath = join(config.dataDir, `${conversationId}.json`);
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    return null;
  }
};

// Create new conversation
export const createConversation = async () => {
  const conversation = {
    id: uuidv4(),
    title: 'New Conversation',
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  try {
    await ensureDataDir();
    const filePath = join(config.dataDir, `${conversation.id}.json`);
    await fs.writeFile(filePath, JSON.stringify(conversation, null, 2));
    return conversation;
  } catch (error) {
    console.error('Error creating conversation:', error);
    throw error;
  }
};

// Update conversation title
export const updateConversationTitle = async (conversationId, title) => {
  try {
    const conversation = await getConversation(conversationId);
    if (!conversation) return null;

    conversation.title = title;
    conversation.updatedAt = new Date().toISOString();

    const filePath = join(config.dataDir, `${conversationId}.json`);
    await fs.writeFile(filePath, JSON.stringify(conversation, null, 2));
    return conversation;
  } catch (error) {
    console.error('Error updating conversation title:', error);
    throw error;
  }
};

// Add user message
export const addUserMessage = async (conversationId, content) => {
  try {
    const conversation = await getConversation(conversationId);
    if (!conversation) return null;

    const message = {
      id: uuidv4(),
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };

    conversation.messages.push(message);
    conversation.updatedAt = new Date().toISOString();

    const filePath = join(config.dataDir, `${conversationId}.json`);
    await fs.writeFile(filePath, JSON.stringify(conversation, null, 2));
    return message;
  } catch (error) {
    console.error('Error adding user message:', error);
    throw error;
  }
};

// Add assistant message (council response)
export const addAssistantMessage = async (conversationId, councilResults) => {
  try {
    const conversation = await getConversation(conversationId);
    if (!conversation) return null;

    const message = {
      id: uuidv4(),
      role: 'assistant',
      content: councilResults.stage3.response,
      councilResults: councilResults,
      timestamp: new Date().toISOString()
    };

    conversation.messages.push(message);
    conversation.updatedAt = new Date().toISOString();

    const filePath = join(config.dataDir, `${conversationId}.json`);
    await fs.writeFile(filePath, JSON.stringify(conversation, null, 2));
    return message;
  } catch (error) {
    console.error('Error adding assistant message:', error);
    throw error;
  }
};