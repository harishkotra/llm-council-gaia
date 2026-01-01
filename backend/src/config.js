import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Parse Gaia nodes from environment variables
const parseGaiaNodes = () => {
  const nodes = [];
  let nodeIndex = 1;
  
  while (process.env[`GAIA_NODE_${nodeIndex}_URL`]) {
    const name = `GAIA_NODE_${nodeIndex}`;
    const url = process.env[`GAIA_NODE_${nodeIndex}_URL`];
    const apiKey = process.env[`GAIA_NODE_${nodeIndex}_API_KEY`];
    
    if (url && apiKey) {
      nodes.push({
        name,
        url,
        apiKey,
        displayName: `Gaia Node ${nodeIndex}`
      });
    }
    nodeIndex++;
  }
  
  return nodes;
};

export const config = {
  nodes: parseGaiaNodes(),
  chairmanNode: process.env.CHAIRMAN_NODE || 'GAIA_NODE_1',
  port: process.env.PORT || 3000,
  dataDir: process.env.DATA_DIR || join(__dirname, '../data/conversations'),
  
  // Prompts for each stage
  prompts: {
    stage2Evaluation: (userQuery, responses) => `
You are an expert evaluator. I will show you a user question and several AI responses to that question. 
Your task is to carefully evaluate each response and rank them by quality.

User Question: ${userQuery}

Here are the responses:

${responses.map((response, index) => `
Response ${String.fromCharCode(65 + index)}:
${response.response}
`).join('\n')}

Please evaluate each response for:
1. Accuracy and factual correctness
2. Insight and depth of understanding  
3. Clarity and coherence
4. Completeness in addressing the question

Provide your analysis for each response, then give a FINAL RANKING in this exact format:
FINAL RANKING:
1. Response X
2. Response Y  
3. Response Z
etc.

Where X, Y, Z are the response letters (A, B, C, etc.) ranked from best to worst.
`,

    stage3Synthesis: (userQuery, stage1Results, stage2Results, aggregateRankings) => `
You are the Chairman of an AI Council. You have access to responses from multiple AI models and their peer evaluations.

User Question: ${userQuery}

=== STAGE 1: Individual Responses ===
${stage1Results.map(result => `
Model: ${result.displayName}
Response: ${result.response}
`).join('\n')}

=== STAGE 2: Peer Reviews and Rankings ===
${stage2Results.map(result => `
Evaluator: ${result.displayName}
Analysis: ${result.rankingText}
`).join('\n')}

=== AGGREGATE RANKINGS ===
${aggregateRankings.map((ranking, index) => `${index + 1}. ${ranking.displayName} (Average Rank: ${ranking.averageRank.toFixed(2)})`).join('\n')}

Your task as Chairman is to synthesize all this information into a single, comprehensive response that:
1. Considers all the individual responses and their strengths/weaknesses
2. Takes into account the peer evaluations and rankings
3. Resolves any contradictions or disagreements
4. Provides the most accurate, insightful, and helpful answer possible

Please provide a well-reasoned final response that represents the collective wisdom of the council.
`,

    titleGeneration: (userQuery) => `
Generate a brief 3-5 word title for this conversation starter: "${userQuery}"
Respond with just the title, nothing else.
`
  }
};