export default function HexViewer({ packet }) {
  // Simulate packet bytes - In real scenario, this would be actual packet bytes
  const generatePacketBytes = () => {
    const parts = []
    
    // Ethernet Header (14 bytes)
    parts.push({ 
      label: 'Ethernet', 
      bytes: 'FF FF FF FF FF FF 00 00 00 00 00 00 08 00',
      color: 'text-orange-600'
    })
    
    // IP Header (20 bytes)
    const ipBytes = `45 00 00 ${(packet.payload?.length || 0).toString(16).padStart(2, '0')} 00 00 40 00 40 06`
    const sourceIPHex = packet.sourceIP.split('.').map(n => parseInt(n).toString(16).padStart(2, '0')).join(' ')
    const destIPHex = packet.destIP.split('.').map(n => parseInt(n).toString(16).padStart(2, '0')).join(' ')
    parts.push({ 
      label: 'IP Header', 
      bytes: `${ipBytes} ${sourceIPHex} ${destIPHex}`,
      color: 'text-green-600'
    })
    
    // TCP/UDP Header (20 bytes for TCP, 8 for UDP)
    const sourcePortHex = parseInt(packet.sourcePort || 0).toString(16).padStart(4, '0')
    const destPortHex = parseInt(packet.destPort || 0).toString(16).padStart(4, '0')
    const tcpBytes = `${sourcePortHex.match(/.{1,2}/g).join(' ')} ${destPortHex.match(/.{1,2}/g).join(' ')} 00 00 00 00 00 00 00 00`
    parts.push({ 
      label: packet.protocol === 'DNS' ? 'UDP Header' : 'TCP Header', 
      bytes: tcpBytes,
      color: 'text-purple-600'
    })
    
    // Application Data
    const appData = `${packet.method} ${packet.path} HTTP/1.1\\r\\n${packet.headers}`.substring(0, 48)
    const appBytes = Array.from(appData).map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' ')
    parts.push({ 
      label: 'Application Data', 
      bytes: appBytes,
      color: 'text-blue-600'
    })
    
    return parts
  }

  const packetParts = generatePacketBytes()
  const allBytes = packetParts.flatMap(part => part.bytes.split(' '))

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        🔍 Hex Dump View
      </h2>
      <p className="text-sm text-gray-600 mb-4">
        Binary representation of your packet (simplified simulation)
      </p>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-4 text-sm">
        {packetParts.map((part, idx) => (
          <div key={idx} className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded ${part.color.replace('text-', 'bg-')}`}></div>
            <span className="font-medium">{part.label}</span>
          </div>
        ))}
      </div>

      {/* Hex Dump */}
      <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
        <div className="font-mono text-sm">
          {packetParts.map((part, partIdx) => (
            <div key={partIdx} className="mb-3">
              <div className={`${part.color} font-bold mb-1 opacity-80`}>
                ; {part.label}
              </div>
              <div className="flex flex-wrap gap-1">
                {part.bytes.split(' ').map((byte, byteIdx) => (
                  <span
                    key={byteIdx}
                    className={`hex-byte ${part.color} bg-opacity-10 px-1 rounded hover:bg-opacity-30`}
                  >
                    {byte}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Packet Size Info */}
      <div className="mt-4 flex justify-between text-sm text-gray-600">
        <span>Total Bytes: <strong>{allBytes.length}</strong></span>
        <span>Size: <strong>{allBytes.length} bytes ({(allBytes.length * 8)} bits)</strong></span>
      </div>
    </div>
  )
}
