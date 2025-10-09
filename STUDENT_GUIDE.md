# 🎓 Student Guide - Network Packet Visualizer

Welcome! This interactive tool will help you understand how network packets work.

## 🌐 Accessing the App

Simply open the URL shared by your instructor in any web browser. No installation needed!

**Compatible with:**
- 💻 Desktop/Laptop (Chrome, Firefox, Safari, Edge)
- 📱 Tablets and Phones
- 🌍 Any device with a modern web browser

## 🎯 What You'll Learn

- How data is packaged for transmission over networks
- The TCP/IP layer model
- Structure of network packets
- How protocols like HTTP, DNS, and TCP work
- Binary representation of network data

## 📚 Getting Started

### Step 1: Choose a Protocol Template

The app provides pre-built templates for common protocols:

- **HTTP**: Web page requests (like when you visit a website)
- **HTTPS**: Secure web requests
- **DNS**: Domain name lookups (converting google.com to an IP address)
- **PING**: Network connectivity testing

Click any template button to load it automatically!

### Step 2: Customize Your Packet

You can modify:

- **Source IP**: The address of the sender (your computer)
- **Destination IP**: The address of the receiver (server)
- **Ports**: 
  - HTTP: Port 80
  - HTTPS: Port 443
  - DNS: Port 53
- **Headers**: Additional information sent with the request
- **Payload**: The actual data being sent

### Step 3: Visualize the Layers

Look at the **Layer Visualization** panel to see:

1. **Application Layer** 🌐 - Your HTTP/DNS request
2. **Transport Layer** 🚚 - TCP/UDP with port numbers
3. **Network Layer** 🌍 - IP addresses for routing
4. **Data Link Layer** 🔗 - Physical network addressing

Notice how each layer adds its own information (headers) to the data!

### Step 4: View Hex Dump

The **Hex Dump View** shows you:
- Binary representation of your packet
- Each byte in hexadecimal format
- Color-coded by layer
- Total packet size

**Hover over bytes** to see them highlighted!

### Step 5: Send the Packet

Two options:

**Option A: Send to Localhost** (requires local server)
- For advanced users running a server on their computer
- Tests real packet transmission

**Option B: Try Example API** ✨ **Recommended**
- Uses a public test API (JSONPlaceholder)
- Always works, no setup required!
- See real HTTP responses

Click the green "Try with Example API" button to see it in action!

## 🧪 Experiments to Try

### Experiment 1: Compare Protocols

1. Load the **HTTP** template
2. Note the port number (80)
3. Load the **HTTPS** template
4. Note the port number (443)
5. What's different?

**Learn**: Different protocols use different ports!

### Experiment 2: See HTTP in Action

1. Load **HTTP** template
2. Click "Try with Example API"
3. Watch the response time
4. See the JSON data returned

**Learn**: How HTTP requests and responses work!

### Experiment 3: Understand Encapsulation

1. Create any packet
2. Look at the Layer Visualization
3. Notice how each layer wraps the previous one
4. Check the Hex Dump to see all layers combined

**Learn**: Data flows down through layers (encapsulation)!

### Experiment 4: Packet Size

1. Start with empty payload
2. Note packet size in Hex Dump
3. Add data to payload field
4. See how packet size increases

**Learn**: More data = larger packets!

### Experiment 5: Change Destinations

1. Try different destination IPs:
   - 127.0.0.1 (localhost - your computer)
   - 8.8.8.8 (Google's DNS)
   - 192.168.1.1 (typical router)
2. See how the Network Layer updates

**Learn**: IP addresses route packets to different destinations!

## 💡 Key Concepts

### What is a Packet?

A packet is like an envelope carrying data across a network. It contains:
- **Headers**: Address and routing information (like envelope address)
- **Payload**: The actual data (like the letter inside)

### Why Layers?

Networks use layers to:
- Separate concerns (routing vs. reliability vs. application)
- Make protocols reusable
- Enable different technologies to work together

### TCP vs UDP

- **TCP** (Transmission Control Protocol)
  - Reliable delivery
  - Used for: Web browsing, email, file transfer
  - Port examples: 80 (HTTP), 443 (HTTPS)

- **UDP** (User Datagram Protocol)
  - Fast but unreliable
  - Used for: Streaming, gaming, DNS
  - Port examples: 53 (DNS)

### Common Ports

- **80**: HTTP (web pages)
- **443**: HTTPS (secure web)
- **53**: DNS (domain lookups)
- **22**: SSH (secure remote access)
- **3306**: MySQL (database)

## 🎮 Interactive Features

### Hover Effects
- Hover over hex bytes to highlight them
- Hover over layers for details

### Real-time Updates
- Changes update visualizations instantly
- See packet structure change as you type

### Templates
- Quick-load common scenarios
- Learn from pre-configured examples

## ❓ FAQs

**Q: Why can't I send to certain addresses?**  
A: Web browsers have security restrictions (CORS). Use the "Example API" button for guaranteed success!

**Q: What's the round-trip time (RTT)?**  
A: The time for your request to reach the server and the response to come back. Lower is faster!

**Q: Can I break anything?**  
A: No! This is a simulation. Feel free to experiment!

**Q: Why do I see hex numbers?**  
A: Computers work in binary/hexadecimal. This shows you the "raw" packet data!

**Q: What's CORS?**  
A: Cross-Origin Resource Sharing - a security feature that prevents websites from making unauthorized requests.

## 🏆 Learning Challenges

### Beginner
- [ ] Send your first packet using Example API
- [ ] Identify all 4 layers in the visualization
- [ ] Change the destination IP
- [ ] Find the packet size in bytes

### Intermediate
- [ ] Compare TCP and UDP headers
- [ ] Calculate header overhead (headers vs payload)
- [ ] Create a custom HTTP POST request
- [ ] Explain what each layer does

### Advanced
- [ ] Design a packet for DNS lookup
- [ ] Analyze the hex dump byte-by-byte
- [ ] Calculate the total bytes for each layer
- [ ] Research and explain common port numbers

## 📝 Notes for Lab Reports

When using this tool for assignments, document:

1. **Packet Configuration**
   - What template did you use?
   - What changes did you make?

2. **Layer Analysis**
   - What information is in each layer?
   - Why is each layer necessary?

3. **Results**
   - Response time
   - Response data
   - Any errors encountered

4. **Observations**
   - What did you learn?
   - How do the layers work together?
   - Real-world applications

## 🆘 Need Help?

- Review the **How it works** section at the bottom of the app
- Check the colored info boxes for tips
- Try the "Example API" button if localhost doesn't work
- Ask your instructor for assistance

## 🌟 Pro Tips

1. **Start Simple**: Use templates before customizing
2. **Observe Changes**: Watch how visualizations update
3. **Experiment**: There's no wrong way to explore!
4. **Read Tooltips**: Hover for additional information
5. **Use Example API**: Most reliable for testing

---

**Happy Learning! 🚀**

Remember: Understanding how data travels across networks is fundamental to computer science, cybersecurity, and web development!

*Questions? Ask your instructor or explore the app to discover more!*
