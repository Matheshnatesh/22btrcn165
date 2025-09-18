import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import ShortenForm from './components/ShortenForm';
import ResultsList from './components/ResultsList';

export default function App(){
  return (
    <Container maxWidth="md" sx={{ mt:4 }}>
      <Typography variant="h4" gutterBottom>AffordMed — URL Shortener</Typography>
      <Box sx={{ mb:3 }}>
        <ShortenForm />
      </Box>
      <ResultsList />
    </Container>
  );
}