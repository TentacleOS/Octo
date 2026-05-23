import React from 'react';
import { ThemeProvider as ChakraThemeProvider } from '@chakra-ui/react';
import { theme } from '@chakra-ui/react';

export const ThemeProvider: React.FC = ({ children }) => {
  return (
    <ChakraThemeProvider theme={theme}>
      {children}
    </ChakraThemeProvider>
  );
};