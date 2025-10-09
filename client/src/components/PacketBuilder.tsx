import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  TextField, 
  Select, 
  MenuItem, 
  FormControl, 
  InputLabel, 
  Button, 
  Box,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Divider
} from '@mui/material';
import { motion } from 'framer-motion';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import io, { Socket } from 'socket.io-client';

interface PacketData {
  type: string;
  srcMac: string;
  destMac: string;
  srcIP: string;
  destIP: string;
  srcPort: number;
  destPort: number;
  payload: string;
  flags?: number;
  icmpType?: number;
}

interface GeneratedPacket {
  id: string;
  timestamp: number;
  type: string;
  layers: any;
  totalSize: number;
  status: string;
}

const PacketBuilder: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [packetData, setPacketData] = useState<PacketData>({
    type: 'tcp',
    srcMac: '00:00:00:00:00:01',
    destMac: '00:00:00:00:00:02',
    srcIP: '192.168.1.10',
    destIP: '192.168.1.20',
    srcPort: 8080,
    destPort: 80,
    payload: 'Hello, Network!',
    flags: 0x02, // SYN flag
    icmpType: 8, // Echo Request
  });
  const [generatedPacket, setGeneratedPacket] = useState<GeneratedPacket | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('packet-generated', (packet: GeneratedPacket) => {
      setGeneratedPacket(packet);
      setIsGenerating(false);
    });

    newSocket.on('error', (error) => {
      console.error('Packet generation error:', error);
      setIsGenerating(false);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const handleInputChange = (field: keyof PacketData, value: string | number) => {
    setPacketData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const generatePacket = () => {
    if (socket && !isGenerating) {
      setIsGenerating(true);
      socket.emit('generate-packet', packetData);
    }
  };

  const getProtocolDescription = (type: string) => {
    const descriptions = {
      tcp: 'Transmission Control Protocol - Reliable, connection-oriented protocol with error checking and flow control.',
      udp: 'User Datagram Protocol - Fast, connectionless protocol with minimal overhead.',
      icmp: 'Internet Control Message Protocol - Used for network diagnostics and error reporting.',
    };
    return descriptions[type as keyof typeof descriptions] || '';
  };

  const formatHexValue = (value: number, bytes: number = 2) => {
    return '0x' + value.toString(16).padStart(bytes * 2, '0').toUpperCase();
  };

  const renderLayerDetails = (layer: any, layerName: string) => {
    return (
      <Accordion key={layerName} sx={{ mb: 1, backgroundColor: 'rgba(0, 188, 212, 0.05)' }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="h6" sx={{ textTransform: 'uppercase', fontWeight: 'bold' }}>
            {layerName} Layer ({layer.size} bytes)
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container spacing={2}>
            {Object.entries(layer).map(([key, value]) => (
              <Grid item xs={12} sm={6} md={4} key={key}>
                <Box>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </Typography>
                  <Typography variant="body2" sx={{ 
                    fontFamily: 'Roboto Mono, monospace',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    mt: 0.5
                  }}>
                    {typeof value === 'number' && key.includes('Port') ? value :
                     typeof value === 'number' && key.includes('flags') ? formatHexValue(value) :
                     typeof value === 'number' && key.includes('Type') ? formatHexValue(value, 1) :
                     typeof value === 'number' && key.includes('Protocol') ? formatHexValue(value, 1) :
                     String(value)}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </AccordionDetails>
      </Accordion>
    );
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Typography variant="h3" gutterBottom sx={{ 
          textAlign: 'center', 
          mb: 4,
          background: 'linear-gradient(45deg, #00bcd4, #ff4081)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontFamily: 'Roboto Mono, monospace'
        }}>
          Packet Builder & Analyzer
        </Typography>

        <Grid container spacing={3}>
          {/* Packet Configuration */}
          <Grid item xs={12} md={6}>
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
              <CardContent>
                <Typography variant="h5" gutterBottom>
                  Configure Packet
                </Typography>
                
                <FormControl fullWidth sx={{ mb: 3 }}>
                  <InputLabel>Protocol Type</InputLabel>
                  <Select
                    value={packetData.type}
                    onChange={(e) => handleInputChange('type', e.target.value)}
                    label="Protocol Type"
                  >
                    <MenuItem value="tcp">TCP (Transmission Control Protocol)</MenuItem>
                    <MenuItem value="udp">UDP (User Datagram Protocol)</MenuItem>
                    <MenuItem value="icmp">ICMP (Internet Control Message Protocol)</MenuItem>
                  </Select>
                </FormControl>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 3, fontStyle: 'italic' }}>
                  {getProtocolDescription(packetData.type)}
                </Typography>

                <Divider sx={{ my: 2 }} />

                {/* Ethernet Layer */}
                <Typography variant="h6" gutterBottom sx={{ color: '#00bcd4' }}>
                  Ethernet Layer (Layer 2)
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Source MAC"
                      value={packetData.srcMac}
                      onChange={(e) => handleInputChange('srcMac', e.target.value)}
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Destination MAC"
                      value={packetData.destMac}
                      onChange={(e) => handleInputChange('destMac', e.target.value)}
                      size="small"
                    />
                  </Grid>
                </Grid>

                {/* IP Layer */}
                <Typography variant="h6" gutterBottom sx={{ color: '#ff4081' }}>
                  IP Layer (Layer 3)
                </Typography>
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Source IP"
                      value={packetData.srcIP}
                      onChange={(e) => handleInputChange('srcIP', e.target.value)}
                      size="small"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Destination IP"
                      value={packetData.destIP}
                      onChange={(e) => handleInputChange('destIP', e.target.value)}
                      size="small"
                    />
                  </Grid>
                </Grid>

                {/* Transport Layer */}
                {packetData.type !== 'icmp' && (
                  <>
                    <Typography variant="h6" gutterBottom sx={{ color: '#4caf50' }}>
                      {packetData.type.toUpperCase()} Layer (Layer 4)
                    </Typography>
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          label="Source Port"
                          type="number"
                          value={packetData.srcPort}
                          onChange={(e) => handleInputChange('srcPort', parseInt(e.target.value))}
                          size="small"
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          label="Destination Port"
                          type="number"
                          value={packetData.destPort}
                          onChange={(e) => handleInputChange('destPort', parseInt(e.target.value))}
                          size="small"
                        />
                      </Grid>
                    </Grid>
                  </>
                )}

                {/* Application Layer */}
                <Typography variant="h6" gutterBottom sx={{ color: '#ff9800' }}>
                  Application Layer (Layer 7)
                </Typography>
                <TextField
                  fullWidth
                  label="Payload Data"
                  multiline
                  rows={3}
                  value={packetData.payload}
                  onChange={(e) => handleInputChange('payload', e.target.value)}
                  sx={{ mb: 3 }}
                />

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={generatePacket}
                    disabled={isGenerating}
                    sx={{
                      background: 'linear-gradient(45deg, #00bcd4, #0097a7)',
                      fontSize: '1.1em',
                      py: 1.5,
                      '&:hover': {
                        background: 'linear-gradient(45deg, #0097a7, #00bcd4)',
                      },
                    }}
                  >
                    {isGenerating ? 'Generating...' : 'Generate Packet'}
                  </Button>
                </motion.div>
              </CardContent>
            </Card>
          </Grid>

          {/* Packet Visualization */}
          <Grid item xs={12} md={6}>
            <Card sx={{ background: 'rgba(26, 26, 26, 0.8)', border: '1px solid #333' }}>
              <CardContent>
                <Typography variant="h5" gutterBottom>
                  Generated Packet
                </Typography>
                
                {generatedPacket ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Box sx={{ mb: 3 }}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="h6">
                          Packet ID: {generatedPacket.id}
                        </Typography>
                        <Chip
                          label={generatedPacket.status}
                          color="primary"
                          variant="outlined"
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        Generated: {new Date(generatedPacket.timestamp).toLocaleString()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Total Size: {generatedPacket.totalSize} bytes
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    {/* Layer Stack Visualization */}
                    <Typography variant="h6" gutterBottom>
                      Packet Structure
                    </Typography>
                    <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                      {Object.entries(generatedPacket.layers).map(([layerName, layer]) => 
                        renderLayerDetails(layer, layerName)
                      )}
                    </Box>
                  </motion.div>
                ) : (
                  <Box textAlign="center" py={4}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      No packet generated yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Configure your packet parameters and click "Generate Packet" to see the structure here.
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </motion.div>
    </Container>
  );
};

export default PacketBuilder;