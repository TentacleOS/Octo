import React from 'react';
import { Box, Grid, Text, VStack } from '@chakra-ui/react';

export const Dashboard: React.FC = () => {
  return (
    <Box>
      <VStack align="stretch" spacing={4}>
        <Box>
          <Text fontSize="3xl" fontWeight="bold" mb={2}>
            tentacleOS Dashboard
          </Text>
          <Text fontSize="sm" color="gray.500">
            Blockchain AI Operating System v1.0.0
          </Text>
        </Box>

        <Grid gridTemplateColumns="repeat(auto-fit, minmax(300px, 1fr))" gap={4}>
          <Box p={4} border="1px solid" borderColor="gray.200" borderRadius="md">
            <Text fontSize="xl" fontWeight="bold">System Status</Text>
            <Text fontSize="md" mt={2}>Running</Text>
            <Text fontSize="sm" color="green.500">All systems operational</Text>
          </Box>

          <Box p={4} border="1px solid" borderColor="gray.200" borderRadius="md">
            <Text fontSize="xl" fontWeight="bold">Agents</Text>
            <Text fontSize="md" mt={2}>4 active agents</Text>
            <Text fontSize="sm" color="green.500">Blockchain, Code, System, General</Text>
          </Box>

          <Box p={4] border="1px solid" borderColor="gray.200" borderRadius="md">
            <Text fontSize="xl" fontWeight="bold">Blockchain</Text>
            <Text fontSize="md" mt={2}>Connected to Ethereum</Text>
            <Text fontSize="sm" color="blue.500">Alchemy API: Active</Text>
          </Box>
        </Grid>

        <Box p={4} border="1px solid" borderColor="gray.200" borderRadius="md">
          <Text fontSize="xl" fontWeight="bold">Recent Activity</Text>
          <Text fontSize="sm" mt={2}>No recent activity</Text>
        </Box>
      </VStack>
    </Box>
  );
};