const WebSocket = require('ws');

const server = new WebSocket.Server({ port: 3000 });
const clients = new Set();
let nextId = 1;

// розсилка всім клієнтам
function broadcast(data) {
  const json = JSON.stringify(data);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(json);
    }
  }
}

server.on('connection', (ws) => {
  ws.id = nextId++;
  clients.add(ws);
  console.log(`Користувач ${ws.id} приєднався`);

  // системне повідомлення: новий користувач
  broadcast({
    type: 'system',
    text: `Користувач ${ws.id} приєднався до чату`,
  });

  ws.on('message', (message) => {
    const text = message.toString();
    console.log(`Повідомлення від ${ws.id}:`, text);

    broadcast({
      type: 'message',
      fromId: ws.id,
      text,
    });
  });

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`Користувач ${ws.id} від’єднався`);

    // системне повідомлення: користувач пішов
    broadcast({
      type: 'system',
      text: `Користувач ${ws.id} залишив чат`,
    });
  });

  // обробка помилок на рівні конкретного з’єднання
  ws.on('error', (err) => {
    console.error(`Помилка WebSocket у користувача ${ws.id}:`, err);
  });
});

// обробка помилок сервера
server.on('error', (err) => {
  console.error('Помилка сервера WebSocket:', err);
});

console.log('Сервер чату запущено на ws://localhost:3000');
