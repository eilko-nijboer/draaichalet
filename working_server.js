// server.js
const WebSocket = require('ws');
const http = require('http');
const fs = require('fs');
const path = require('path');

// Bewaar WebSocket clients
let wsClients = [];

// HTTP-server op poort 8080
const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/data') {
    let body = '';

    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      console.log('📥 HTTP POST ontvangen:', body);

      // Stuur naar WebSocket clients
      wsClients.forEach(ws => {
        console.log('sending to a client');
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(body);
        }
      });

      res.writeHead(200);
      res.end('OK');
    });
    return;
  }
  console.log("bla. URL is "+req.url);
  if (req.method === 'GET') {
    const fullUrl = new URL(req.url, `http://${req.headers.host}`);
    let body = '';
    console.log('📥 HTTP POST (command) ontvangen:', body);
    console.log('cmd : ',fullUrl.searchParams.get('cmd'));
    console.log('par : ',fullUrl.searchParams.get('param'));
    console.log('cmd : ',fullUrl.searchParams.get('cmd'));
    console.log('par : ',fullUrl.searchParams.get('param'));
    
    var exec = require('child_process').exec;
    
    exec('/home/pi/draaichalet/do '+fullUrl.searchParams.get('cmd')+' '+fullUrl.searchParams.get('param'),
    function (error, stdout, stderr) {
        console.log('stdout: ' + stdout);
        console.log('stderr: ' + stderr);
        if (error !== null) {
             console.log('exec error: ' + error);
        }
    });
    
    res.writeHead(200);
    res.end('OK');
    return;
  }

  // Anders: HTML serveren
  let filePath = './public' + (req.url === '/' ? '/index.html' : req.url);
  const extname = path.extname(filePath);
  const contentType = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css'
  }[extname] || 'text/plain';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('404 - Bestand niet gevonden');
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

// WebSocket-server
const wss = new WebSocket.Server({ server });

wss.on('connection', function connection(ws) {
  console.log("📡 Webpagina verbonden via WebSocket");
  wsClients.push(ws);

  ws.on('close', () => {
    wsClients = wsClients.filter(c => c !== ws);
    console.log("❌ Verbinding verbroken");
  });
});

server.listen(8080, () => {
  console.log(`🌐 HTTP & WS server draait op http://localhost:8080`);
});

