import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const Header: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', path: '/' },
    { label: 'Packet Builder', path: '/builder' },
    { label: 'Network Topology', path: '/topology' },
    { label: 'Packet Analyzer', path: '/analyzer' },
  ];

  return (
    <AppBar position="static" sx={{ background: 'linear-gradient(45deg, #0a0a0a 0%, #1a1a1a 100%)', borderBottom: '2px solid #00bcd4' }}>
      <Toolbar>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Typography variant="h5" component="div" sx={{ 
            flexGrow: 1, 
            fontWeight: 'bold',
            background: 'linear-gradient(45deg, #00bcd4, #ff4081)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontFamily: 'Roboto Mono, monospace'
          }}>
            📡 Network Packet Visualizer
          </Typography>
        </motion.div>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          {navItems.map((item) => (
            <Button
              key={item.path}
              component={Link}
              to={item.path}
              sx={{
                color: location.pathname === item.path ? '#00bcd4' : '#ffffff',
                fontWeight: location.pathname === item.path ? 'bold' : 'normal',
                borderBottom: location.pathname === item.path ? '2px solid #00bcd4' : 'none',
                borderRadius: 0,
                '&:hover': {
                  color: '#00bcd4',
                  backgroundColor: 'rgba(0, 188, 212, 0.1)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;