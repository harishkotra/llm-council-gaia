import { config } from './config.js';
import { queryGaiaNode, queryGaiaNodesParallel } from './gaia-client.js';

// Stage 1: Collect initial responses from all nodes
export const stage1CollectResponses = async (clients, userQuery) => {
  const messages = [{ role: 'user', content: userQuery }];
  
  const results = await queryGaiaNodesParallel(
    clients, 
    config.nodes.map(n => n.name), 
    messages
  );

  return config.nodes
    .map(node => ({
      nodeName: node.name,
      displayName: node.displayName,
      response: results[node.name]?.content || null,
      success: results[node.name] !== null
    }))
    .filter(result => result.success);
};

// Stage 2: Collect peer rankings
export const stage2CollectRankings = async (clients, userQuery, stage1Results) => {
  // Create anonymized responses
  const labelToNode = {};
  const anonymizedResponses = stage1Results.map((result, index) => {
    const label = String.fromCharCode(65 + index); // A, B, C, etc.
    labelToNode[label] = result.nodeName;
    return {
      label,
      response: result.response,
      nodeName: result.nodeName,
      displayName: result.displayName
    };
  });

  // Create evaluation prompt
  const evaluationPrompt = config.prompts.stage2Evaluation(
    userQuery, 
    anonymizedResponses
  );

  const messages = [{ role: 'user', content: evaluationPrompt }];

  // Get evaluations from all nodes
  const results = await queryGaiaNodesParallel(
    clients,
    config.nodes.map(n => n.name),
    messages
  );

  // Parse rankings
  const stage2Results = [];
  for (const node of config.nodes) {
    const result = results[node.name];
    if (result && result.content) {
      const ranking = parseRankingFromText(result.content);
      stage2Results.push({
        nodeName: node.name,
        displayName: node.displayName,
        rankingText: result.content,
        ranking: ranking,
        success: true
      });
    }
  }

  return { stage2Results, labelToNode };
};

// Parse ranking from text
function parseRankingFromText(text) {
  const rankingMatch = text.match(/FINAL RANKING:\s*([\s\S]*?)(?:\n\n|$)/);
  if (!rankingMatch) return [];

  const rankingSection = rankingMatch[1];
  const rankedLetters = [];
  
  const lines = rankingSection.split('\n');
  for (const line of lines) {
    const match = line.match(/^\d+\.\s*Response\s+([A-Z])/);
    if (match) {
      rankedLetters.push(match[1]);
    }
  }

  return rankedLetters;
}

// Calculate aggregate rankings
export const calculateAggregateRankings = (stage2Results, labelToNode) => {
  const nodeRankings = {};

  // Collect all rankings for each node
  for (const result of stage2Results) {
    for (let i = 0; i < result.ranking.length; i++) {
      const label = result.ranking[i];
      const nodeName = labelToNode[label];
      if (nodeName) {
        if (!nodeRankings[nodeName]) {
          nodeRankings[nodeName] = [];
        }
        nodeRankings[nodeName].push(i + 1); // Position in ranking (1-based)
      }
    }
  }

  // Calculate average rankings
  const aggregateRankings = [];
  for (const [nodeName, rankings] of Object.entries(nodeRankings)) {
    const averageRank = rankings.reduce((sum, rank) => sum + rank, 0) / rankings.length;
    const node = config.nodes.find(n => n.name === nodeName);
    
    aggregateRankings.push({
      nodeName,
      displayName: node.displayName,
      averageRank,
      rankingsCount: rankings.length
    });
  }

  // Sort by average rank (lower is better)
  return aggregateRankings.sort((a, b) => a.averageRank - b.averageRank);
};

// Stage 3: Synthesize final response
export const stage3SynthesizeFinal = async (clients, userQuery, stage1Results, stage2Results, aggregateRankings) => {
  const synthesisPrompt = config.prompts.stage3Synthesis(
    userQuery,
    stage1Results,
    stage2Results,
    aggregateRankings
  );

  const messages = [{ role: 'user', content: synthesisPrompt }];

  // Use chairman node for final synthesis
  const chairmanNode = config.nodes.find(n => n.name === config.chairmanNode);
  if (!chairmanNode) {
    throw new Error('Chairman node not found');
  }

  const result = await queryGaiaNode(
    clients,
    chairmanNode.name,
    messages
  );

  if (!result) {
    throw new Error('Chairman synthesis failed');
  }

  return {
    nodeName: chairmanNode.name,
    displayName: chairmanNode.displayName,
    response: result.content,
    success: true
  };
};

// Generate conversation title
export const generateConversationTitle = async (clients, userQuery) => {
  const titlePrompt = config.prompts.titleGeneration(userQuery);
  const messages = [{ role: 'user', content: titlePrompt }];

  // Use first node for title generation
  const firstNode = config.nodes[0];
  const result = await queryGaiaNode(
    clients,
    firstNode.name,
    messages
  );

  if (result && result.content) {
    return result.content.replace(/["']/g, '').trim();
  }

  return 'New Conversation';
};

// Run full council process
export const runFullCouncil = async (clients, userQuery) => {
  console.log('🚀 Starting LLM Council process...');
  
  // Stage 1: Collect responses
  console.log('📋 Stage 1: Collecting initial responses...');
  const stage1Results = await stage1CollectResponses(clients, userQuery);
  
  if (stage1Results.length === 0) {
    throw new Error('No models responded in Stage 1');
  }
  
  console.log(`✅ Stage 1 complete: ${stage1Results.length} responses collected`);

  // Stage 2: Peer rankings
  console.log('🔍 Stage 2: Collecting peer rankings...');
  const { stage2Results, labelToNode } = await stage2CollectRankings(
    clients, 
    userQuery, 
    stage1Results
  );
  
  const aggregateRankings = calculateAggregateRankings(stage2Results, labelToNode);
  console.log('✅ Stage 2 complete');

  // Stage 3: Final synthesis
  console.log('👑 Stage 3: Chairman synthesis...');
  const stage3Result = await stage3SynthesizeFinal(
    clients,
    userQuery,
    stage1Results,
    stage2Results,
    aggregateRankings
  );
  console.log('✅ Stage 3 complete');

  return {
    stage1: stage1Results,
    stage2: stage2Results,
    stage3: stage3Result,
    metadata: {
      labelToNode,
      aggregateRankings
    }
  };
};