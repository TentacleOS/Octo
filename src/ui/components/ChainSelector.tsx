import React from 'react';
import { Box, Select, Text } from '@chakra-ui/react';

interface Chain {
  id: string;
  name: string;
  rpcUrl: string;
}

interface ChainSelectorProps {
  selectedChain: string;
  onChainChange: (chain: string) => void;
}

export const ChainSelector: React.FC<ChainSelectorProps> = ({ selectedChain, onChainChange }) => {
  const chains: Chain[] = [
    { id: 'ethereum', name: 'Ethereum', rpcUrl: 'https://eth.alchemy.com/v2/your-key' },
    { id: 'bsc', name: 'BNB Smart Chain', rpcUrl: 'https://bsc.alchemy.com/v2/your-key' },
    { id: 'solana', name: 'Solana', rpcUrl: 'https://solana.alchemy.com/v2/your-key' },
    { id: 'polygon-pos', name: 'Polygon PoS', rpcUrl: 'https://polygon.alchemy.com/v2/your-key' },
    { id: 'arbitrum', name: 'Arbitrum', rpcUrl: 'https://arbitrum.alchemy.com/v2/your-key' },
    { id: 'optimism', name: 'Optimism', rpcUrl: 'https://optimism.alchemy.com/v2/your-key' },
    { id: 'base', name: 'Base', rpcUrl: 'https://base.alchemy.com/v2/your-key' },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const chain = e.target.value;
    onChainChange(chain);
  };

  return (
    <Box p={4} border="1px solid" borderColor="gray.200" borderRadius="md">
      <Text fontSize="lg" fontWeight="bold" mb={3}>
        Blockchain Selector
      </Text>
      <Select
        value={selectedChain}
        onChange={handleChange}
        placeholder="Select a blockchain"
        size="lg"
      >
        {chains.map((chain) => (
          <option key={chain.id} value={chain.id}>
            {chain.name}
          </option>
        ))}
      </Select>
      <Text fontSize="sm" color="gray.500" mt={2}>
        Current: {selectedChain}
      </Text>
    </Box>
  );
};