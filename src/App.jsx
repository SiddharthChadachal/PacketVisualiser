import { useState } from 'react'
import PacketBuilder from './components/PacketBuilder'
import LayerVisualizer from './components/LayerVisualizer'
import HexViewer from './components/HexViewer'
import PacketSender from './components/PacketSender'
import './App.css'

function App() {
  const [packet, setPacket] = useState({
    protocol: 'HTTP',
    sourceIP: '192.168.1.100',
    destIP: '127.0.0.1',
    sourcePort: '54321',
    destPort: '80',
    method: 'GET',
    path: '/',
    headers: 'User-Agent: PacketVisualizer/1.0',
    payload: '',
  })

  const [sentPacket, setSentPacket] = useState(null)
  const [response, setResponse] = useState(null)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
            📦 Network Packet Visualizer
          </h1>
          <p className="mt-2 text-gray-600">
            Learn how network packets work by building, visualizing, and sending them!
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Packet Builder */}
          <div className="space-y-6">
            <PacketBuilder packet={packet} setPacket={setPacket} />
            <PacketSender 
              packet={packet} 
              setSentPacket={setSentPacket}
              setResponse={setResponse}
            />
          </div>

          {/* Right Column - Visualization */}
          <div className="space-y-6">
            <LayerVisualizer packet={packet} />
            <HexViewer packet={packet} />
            
            {/* Response Section */}
            {response && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  📥 Response Received
                </h3>
                <div className="bg-green-50 border border-green-200 rounded-md p-4">
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono overflow-x-auto">
                    {JSON.stringify(response, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Educational Info */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            🎓 How Network Packets Work
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="font-semibold text-gray-800">Encapsulation</h3>
              <p className="text-sm text-gray-600 mt-2">
                Data is wrapped in layers (Application → Transport → Network → Data Link)
              </p>
            </div>
            <div className="border-l-4 border-purple-500 pl-4">
              <h3 className="font-semibold text-gray-800">Headers</h3>
              <p className="text-sm text-gray-600 mt-2">
                Each layer adds headers with routing and control information
              </p>
            </div>
            <div className="border-l-4 border-green-500 pl-4">
              <h3 className="font-semibold text-gray-800">Protocols</h3>
              <p className="text-sm text-gray-600 mt-2">
                TCP ensures reliable delivery, UDP is faster but unreliable
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-600">
          <p>Built for educational purposes • Visualize and understand network packets</p>
        </div>
      </footer>
    </div>
  )
}

export default App
