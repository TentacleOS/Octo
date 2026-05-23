import React from 'react';
import { Box, Text, VStack, Button, Badge } from '@chakra-ui/react';

interface ActivityItem {
  id: number;
  type: string;
  description: string;
  timestamp: string;
  chain?: string;
}

export const RecentActivity: React.FC = () => {
  const mockActivity: ActivityItem[] = [
    { id: 1, type: 'transaction', description: 'Sent 1.5 ETH to 0x123...', timestamp: '2 mins ago', chain: 'ethereum' },
    { id: 2, type: 'contract', description: 'Interacted with Uniswap V3', timestamp: '15 mins ago', chain: 'ethereum' },
    { id: 3, type: 'balance', description: 'Received 500 USDC', timestamp: '1 hour ago', chain: 'bsc' },
    { id: 4, type: 'transfer', description: 'Transferred 10 SOL', timestamp: '3 hours ago', chain: 'solana' },
  ];

  return (
    <Box p={4} border="1px solid" borderColor="gray.200" borderRadius="md">
      <Text fontSize="xl" fontWeight="bold" mb={3}>
        Recent Activity
      </Text>
      <VStack spacing={3} align="stretch">
        {mockActivity.map((activity, index) => (
          <Box key={activity.id} p={3} bg="gray.50" borderRadius="md">
            <Flex justifyContent="between">
              <Text fontSize="sm">{activity.description}</Text>
              <Badge ml={2} colorScheme={activity.chain === 'ethereum' ? 'blue' : activity.chain === 'bsc' ? 'green' : 'purple'}>
                {activity.chain}
              </Badge>
            </Flex>
            <Text fontSize="xs" color="gray.500" mt={1}>
              {activity.timestamp}
            </Text>
          </Box>
        ))}
      </VStack>
    </Box>
  );
};