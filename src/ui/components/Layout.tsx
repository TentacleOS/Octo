import React from 'react';
import { Box, Flex, Text } from '@chakra-ui/react';

export const Layout: React.FC = ({ children }) => {
  return (
    <Box minH="100vh" bg="gray.50">
      <Flex direction="column" h="100vh">
        {/* Header */}
        <Box h={16} bg="blue.600" color="white" d="flex" alignItems="center" px={4}>
          <Text fontSize="xl" fontWeight="bold">
            tentacleOS
          </Text>
          <Box flex={1}></Box>
          <Text fontSize="sm">v1.0.0</Text>
        </Box>

        {/* Main Content */}
        <Box flex={1} p={4} overflowY="auto">
          {children}
        </Box>

        {/* Footer */}
        <Box h={8} bg="gray.800" color="white" d="flex" alignItems="center" px={4}>
          <Text fontSize="sm">© 2026 tentacleOS. All rights reserved.</Text>
        </Box>
      </Flex>
    </Box>
  );
};