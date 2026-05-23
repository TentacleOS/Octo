import React from 'react';
import { Box, Grid, Text, VStack } from '@chakra-ui/react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  color?: string;
  icon?: React.ReactNode;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, subtitle, color = 'blue', icon = null }) => {
  return (
    <Box p={4} border="1px solid" borderColor="gray.200" borderRadius="md" bg="white">
      <Flex justifyContent="between" alignItems="flex-start">
        <Box>
          <Text fontSize="xl" fontWeight="bold" mb={2}>
            {value}
          </Text>
          <Text fontSize="sm" color="gray.600">
            {title}
          </Text>
          <Text fontSize="xs" color="gray.400">
            {subtitle}
          </Text>
        </Box>
        {icon && (
          <Box w={12} h={12} bg={color + ".100"} borderRadius="full" d="flex" alignItems="center" justifyContent="center">
            {icon}
          </Box>
        )}
      </Flex>
    </Box>
  );
};