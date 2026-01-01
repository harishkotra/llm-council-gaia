# 🚀 LLM Council with Gaia Nodes

A collaborative AI system where multiple language models work together as a council to answer your questions. Each model provides its perspective, peers evaluate the responses, and a chairman synthesizes the best insights into a final answer.

Think of it like having a board meeting with different AI experts, where they debate, rank each other's ideas, and come to a consensus.

<img width="1216" height="1297" alt="image" src="https://github.com/user-attachments/assets/9bb4b2c0-0db9-4bf7-953a-7353b9724ca4" />

## How It Works

The council operates in three stages:

1. **Stage 1: Individual Responses** - All models independently answer your question
2. **Stage 2: Peer Rankings** - Each model evaluates and ranks the other responses
3. **Stage 3: Final Synthesis** - A chairman model synthesizes all perspectives into a comprehensive answer

This multi-stage approach reduces hallucinations and produces more thoughtful, well-reasoned responses.

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A running Gaia node (or access to existing ones)

### Quick Start

1. **Clone and install dependencies:**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd ../frontend
   npm install
   ```

2. **Configure your Gaia nodes:**
   
   Edit `backend/.env` and add your Gaia node URLs and API keys:
   ```env
   GAIA_NODE_1_URL=https://your-node-1.gaia.domains/v1
   GAIA_NODE_1_API_KEY=your-api-key
   GAIA_NODE_2_URL=https://your-node-2.gaia.domains/v1
   GAIA_NODE_2_API_KEY=your-api-key
   
   # Designate which node acts as chairman
   CHAIRMAN_NODE=GAIA_NODE_1
   
   PORT=3000
   DATA_DIR=./data/conversations
   ```

3. **Start the backend:**
   ```bash
   cd backend
   npm run dev
   ```
   The API will run on `http://localhost:3000`

4. **Start the frontend (in a new terminal):**
   ```bash
   cd frontend
   npm run dev
   ```
   Open `http://localhost:5173` in your browser

5. **Start asking questions!** Create a new conversation and watch the council deliberate.

## Running Your Own Gaia Nodes

Gaia nodes are decentralized AI inference nodes. Here's how to set one up:

### Prerequisites for Running a Node

- A machine with decent specs (GPU recommended for better performance)
- Docker (optional but recommended)
- Basic command line knowledge

### Installation

The easiest way is to use the official Gaia setup script:

```bash
bash <(curl -sSfl "https://raw.githubusercontent.com/GaiaNet-AI/gaianet-node/main/start.sh")
```

This script will:
- Download and install Gaia
- Set up a default model
- Start your node
- Give you a unique node URL and API key

### After Installation

Once your node is running, you'll get:
- A node URL (something like `https://0x1234...gaia.domains/v1`)
- An API key (usually `gaia` by default)

Add these to your `backend/.env` file and restart the backend.

### Customizing Your Node

You can configure which model your node runs, adjust performance settings, and more. Check the [Gaia documentation](https://www.gaianet.ai) for advanced configuration.

## Project Structure

```
.
├── backend/              # Node.js/Express API
│   ├── src/
│   │   ├── server.js     # Express server & API routes
│   │   ├── council.js    # Council orchestration logic
│   │   ├── gaia-client.js # Gaia node communication
│   │   ├── config.js     # Configuration management
│   │   └── storage.js    # Conversation persistence
│   ├── data/             # Stored conversations
│   └── package.json
│
├── frontend/             # React + Vite
│   ├── src/
│   │   ├── App.jsx       # Main app component
│   │   ├── App.css       # Styling
│   │   └── components/   # UI components
│   └── package.json
│
└── README.md
```

## API Endpoints

### Conversations

- `GET /api/conversations` - List all conversations
- `POST /api/conversations` - Create a new conversation
- `GET /api/conversations/:id` - Get a specific conversation
- `POST /api/conversations/:id/message` - Send a message to the council

### Nodes

- `GET /api/nodes` - List available Gaia nodes

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GAIA_NODE_*_URL` | Gaia node endpoint | Required |
| `GAIA_NODE_*_API_KEY` | Gaia node API key | Required |
| `CHAIRMAN_NODE` | Which node synthesizes final response | `GAIA_NODE_1` |
| `PORT` | Backend server port | `3000` |
| `DATA_DIR` | Where to store conversations | `./data/conversations` |

## Development

### Backend Development

```bash
cd backend
npm run dev  # Runs with nodemon for auto-reload
```

### Frontend Development

```bash
cd frontend
npm run dev  # Runs Vite dev server with HMR
```

### Building for Production

```bash
# Backend (no build needed, just run with Node)
cd backend
npm start

# Frontend
cd frontend
npm run build
npm run preview
```

## How the Council Works (Technical Details)

### Stage 1: Collection
- All configured Gaia nodes receive the user's question
- Each node generates a response independently
- Responses are collected and stored

### Stage 2: Evaluation
- Each node receives all responses (anonymized as A, B, C, etc.)
- Each node ranks the responses by quality
- Rankings are aggregated to determine consensus

### Stage 3: Synthesis
- The chairman node receives all responses, evaluations, and rankings
- Chairman synthesizes a final answer incorporating the best insights
- Final response is returned to the user

## Troubleshooting

### "Socket hang up" errors
- Check that your Gaia nodes are running and accessible
- Verify API keys are correct
- Ensure network connectivity to the node URLs

### Conversations not saving
- Check that `DATA_DIR` exists and is writable
- Verify the path in `.env` is correct

### Frontend can't connect to backend
- Ensure backend is running on the configured port
- Check that the Vite proxy in `frontend/vite.config.js` points to the correct backend URL
- Look for CORS errors in the browser console

### Slow responses
- More Gaia nodes = slower (but better) responses
- Consider using fewer nodes for faster iteration
- Check node performance and network latency

## Contributing

This is a proof-of-concept project. Feel free to fork, modify, and experiment!

Some ideas for improvements:
- Add more sophisticated ranking algorithms
- Implement streaming responses
- Add conversation search and filtering
- Support for different model types
- Web UI improvements and accessibility

## Resources

- [Gaia Network](https://www.gaianet.ai) - Learn about Gaia nodes
- [Gaia Documentation](https://docs.gaianet.ai) - Technical docs
- [OpenAI API Docs](https://platform.openai.com/docs) - API reference (Gaia uses compatible endpoints)

Inspired by Andrej Karpathy's [LLM Council](https://github.com/karpathy/llm-council) project.
