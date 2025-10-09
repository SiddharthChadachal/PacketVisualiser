export default function LayerVisualizer({ packet }) {
  const layers = [
    {
      name: 'Application Layer',
      color: 'bg-blue-500',
      icon: '🌐',
      data: `${packet.protocol} ${packet.method} ${packet.path}`,
      description: 'HTTP/HTTPS/DNS - User data and application protocols',
    },
    {
      name: 'Transport Layer',
      color: 'bg-purple-500',
      icon: '🚚',
      data: `${packet.protocol === 'DNS' || packet.protocol === 'PING' ? 'UDP' : 'TCP'} | Src:${packet.sourcePort} → Dst:${packet.destPort}`,
      description: 'TCP/UDP - Ensures reliable delivery with ports',
    },
    {
      name: 'Network Layer',
      color: 'bg-green-500',
      icon: '🌍',
      data: `IP | ${packet.sourceIP} → ${packet.destIP}`,
      description: 'IP - Routes packets across networks using IP addresses',
    },
    {
      name: 'Data Link Layer',
      color: 'bg-orange-500',
      icon: '🔗',
      data: 'Ethernet | MAC Addresses',
      description: 'Ethernet/WiFi - Physical addressing and error detection',
    },
  ]

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        📊 Layer Visualization
      </h2>
      <p className="text-sm text-gray-600 mb-6">
        See how data is encapsulated through the TCP/IP stack
      </p>

      <div className="space-y-3">
        {layers.map((layer, index) => (
          <div
            key={index}
            className="layer-animation border-l-4 border-transparent hover:border-blue-500 transition-all"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className={`${layer.color} text-white rounded-lg p-4 shadow-md transform hover:scale-[1.02] transition-all cursor-pointer`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{layer.icon}</span>
                  <h3 className="font-semibold text-lg">{layer.name}</h3>
                </div>
                <span className="text-xs bg-white bg-opacity-30 px-2 py-1 rounded">
                  Layer {4 - index}
                </span>
              </div>
              <div className="bg-white bg-opacity-20 rounded p-2 mb-2">
                <code className="text-sm font-mono">{layer.data}</code>
              </div>
              <p className="text-xs opacity-90">{layer.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Encapsulation Arrow */}
      <div className="mt-6 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-2">⬇️</div>
          <p className="text-sm font-medium text-gray-600">
            Data flows down (Encapsulation)
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Each layer adds its own header
          </p>
        </div>
      </div>
    </div>
  )
}
