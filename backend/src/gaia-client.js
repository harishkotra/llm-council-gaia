import OpenAI from 'openai';

// Create OpenAI clients for each Gaia node
export const createGaiaClients = (nodes) => {
  const clients = {};
  
  nodes.forEach(node => {
    clients[node.name] = new OpenAI({
      baseURL: node.url,
      apiKey: node.apiKey,
    });
  });
  
  return clients;
};

// Query a specific Gaia node with timeout
export const queryGaiaNode = async (clients, nodeName, messages, model = 'gpt-3.5-turbo') => {
  try {
    const client = clients[nodeName];
    if (!client) {
      throw new Error(`No client found for node: ${nodeName}`);
    }

    console.log(`Querying ${nodeName}...`);
    
    // Create a timeout promise
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Request timeout after 120 seconds')), 120000)
    );

    const responsePromise = client.chat.completions.create({
      model: model,
      messages: messages,
      temperature: 0.7,
      max_tokens: 2000,
    });

    const response = await Promise.race([responsePromise, timeoutPromise]);

    console.log(`✓ ${nodeName} responded successfully`);
    return {
      content: response.choices[0].message.content,
      reasoning: response.choices[0].message.reasoning || null,
    };
  } catch (error) {
    console.error(`✗ Error querying ${nodeName}:`, error.message);
    return null;
  }
};

// Query multiple Gaia nodes in parallel
export const queryGaiaNodesParallel = async (clients, nodeNames, messages, model = 'gpt-3.5-turbo') => {
  const promises = nodeNames.map(nodeName => 
    queryGaiaNode(clients, nodeName, messages, model)
      .then(result => ({ nodeName, result }))
  );

  const results = await Promise.allSettled(promises);
  
  return results.reduce((acc, result, index) => {
    const nodeName = nodeNames[index];
    if (result.status === 'fulfilled' && result.value.result) {
      acc[nodeName] = result.value.result;
    } else {
      acc[nodeName] = null;
    }
    return acc;
  }, {});
};