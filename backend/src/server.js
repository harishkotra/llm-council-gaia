import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { createGaiaClients } from './gaia-client.js';
import { 
  runFullCouncil, 
  generateConversationTitle 
} from './council.js';
import * as storage from './storage.js';

const app = express();
const clients = createGaiaClients(config.nodes);

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'LLM Council API with Gaia Nodes' });
});

// List conversations
app.get('/api/conversations', async (req, res) => {
  try {
    const conversations = await storage.listConversations();
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get conversation
app.get('/api/conversations/:id', async (req, res) => {
  try {
    const conversation = await storage.getConversation(req.params.id);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    res.json(conversation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create conversation
app.post('/api/conversations', async (req, res) => {
  try {
    const conversation = await storage.createConversation();
    res.json(conversation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send message to council
app.post('/api/conversations/:id/message', async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const conversation = await storage.getConversation(req.params.id);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Add user message
    await storage.addUserMessage(req.params.id, content);

    // Ensure there are configured Gaia nodes
    if (!config.nodes || config.nodes.length === 0) {
      console.error('No Gaia nodes configured. Set GAIA_NODE_1_URL and GAIA_NODE_1_API_KEY.');
      return res.status(500).json({ error: 'No Gaia nodes configured. Check server environment.' });
    }

    // Generate title if first message
    if (conversation.messages.length === 0) {
      try {
        const title = await generateConversationTitle(clients, content);
        await storage.updateConversationTitle(req.params.id, title);
      } catch (error) {
        console.error('Error generating title:', error);
      }
    }

    // Run council process
    const councilResults = await runFullCouncil(clients, content);
    
    // Add assistant message with council results
    await storage.addAssistantMessage(req.params.id, councilResults);

    res.json(councilResults);
  } catch (error) {
    console.error('Error processing message:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get available nodes
app.get('/api/nodes', (req, res) => {
  res.json(config.nodes.map(node => ({
    name: node.name,
    displayName: node.displayName
  })));
});

// Start server
const port = config.port;
app.listen(port, () => {
  console.log(`🚀 LLM Council API with Gaia Nodes running on port ${port}`);
  console.log(`📋 Available nodes: ${config.nodes.map(n => n.displayName).join(', ')}`);
  console.log(`👑 Chairman: ${config.nodes.find(n => n.name === config.chairmanNode)?.displayName}`);
});