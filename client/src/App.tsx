import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box } from '@mui/material';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import PacketBuilder from './components/PacketBuilder';
import NetworkTopology from './components/NetworkTopology';
import PacketAnalyzer from './components/PacketAnalyzer';
import './App.css';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#00bcd4',
    },
    secondary: {
      main: '#ff4081',
    },
    background: {
      default: '#0a0a0a',
      paper: '#1a1a1a',
    },
  },
  typography: {
    fontFamily: '"Roboto Mono", "Courier New", monospace',
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
          <Header />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/builder" element={<PacketBuilder />} />
            <Route path="/topology" element={<NetworkTopology />} />
            <Route path="/analyzer" element={<PacketAnalyzer />} />
          </Routes>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;