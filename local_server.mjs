import http from 'http';
import { handler } from './index.mjs';

// Ρυθμίσεις
const PORT = 3000;
const HOST = '0.0.0.0';

const server = http.createServer(async (req, res) => {
    try {
        const result = await handler({});
        
        res.writeHead(result.statusCode, result.headers);
        res.end(result.body);
    } catch (error) {
        res.writeHead(500);
        res.end('Server Error: ' + error.message);
    }
});

server.listen(PORT, HOST, () => {
    console.log(`Server running!`);
    console.log(`Local:   http://localhost:${PORT}`);
    console.log(`Network: http://< 192.168.1.185>:${PORT}`);
});