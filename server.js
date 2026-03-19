const express = require("express")
const WebSocket = require("ws")
const { v4: uuidv4 } = require("uuid")

const path = require("path")
const { register, login } = require("./auth");


const {
    createRoom,
    joinRoom,
    voteLevel,
    getRoom
} = require("./rooms/roomManager")

const app = express()


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname,"public")))


const server = app.listen(3010, "0.0.0.0", () => {
    console.log("Server running on port 3010")
})

const wss = new WebSocket.Server({ server })

const clients = {}

app.post("/api/register", async (req, res) => {
  const { name, password } = req.body;
  if(!name || !password) return res.status(400).json({ error: "Missing fields" });

  const user = await register(name, password);
  if(!user) return res.status(409).json({ error: "User exists" });

  res.json({ userId: user.id, name: user.name });
});

app.post("/api/login", async (req, res) => {
  const { name, password } = req.body;
  if(!name || !password) return res.status(400).json({ error: "Missing fields" });

  const user = await login(name, password);
  if(!user) return res.status(401).json({ error: "Invalid credentials" });

  res.json({ userId: user.id, name: user.name });
});

// WebSocket
function broadcast(room, data) {
  room.players.forEach(pid => {
    const client = clients[pid];
    if(client && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(data));
    }
  });
}

wss.on("connection", (ws) => {
    const playerId = uuidv4();
    clients[playerId] = { ws, name: "Player" + playerId.slice(0,4) };

    ws.send(JSON.stringify({
        type:"connected",
        playerId
    }));

    ws.on("message", (msg) => {
        const data = JSON.parse(msg);

        if(data.type === "set_name") {
            const client = clients[playerId];
            if(client) client.name = data.name;
            return;
        }

        if(data.type === "create_room") {

            const room = createRoom(playerId)

            ws.send(JSON.stringify({
                type:"room_created",
                roomId: room.id
            }))

        }

        if(data.type === "join_room") {

            const room = joinRoom(data.roomId, playerId)

            broadcast(room,{
                type:"player_joined",
                playerId
            })

        }

        if(data.type === "vote_level") {

            const level = voteLevel(data.roomId, playerId, data.level)

            if(level) {

                const room = getRoom(data.roomId)

                broadcast(room,{
                    type:"game_start",
                    level
                })

                const currentPlayerId = room.game.getCurrentPlayer();
                broadcast(room,{
                    type:"turn",
                    player: clients[currentPlayerId].name
                })

            }

        }

        if(data.type === "guess") {

            const room = getRoom(data.roomId)

            const result = room.game.guess(playerId, data.number)

            if(result.error) {
                ws.send(JSON.stringify(result))
                return
            }

            if(result.result === "correct") {

                broadcast(room,{
                    type:"winner",
                    player: clients[playerId].name,
                    number: result.number
                })

                room.state = "finished"

                return
            }

            if(result.result === "game_over") {

                broadcast(room,{
                    type:"game_over",
                    number: result.number
                })

                room.state = "finished"

                return
            }

            broadcast(room,{
                type:"hint",
                hint: result.hint,
                attemptsLeft: result.attemptsLeft
            })

            const currentPlayerId = room.game.getCurrentPlayer();
            broadcast(room,{
                type:"turn",
                player: clients[currentPlayerId].name
            })

        }

    })

})