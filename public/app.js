let ws
let playerId = null
let roomId = null
let playerName = null

function log(msg){
    const div = document.getElementById("log")
    div.innerHTML += "<div>"+msg+"</div>"
    div.scrollTop = div.scrollHeight
}

async function login() {
    const username = document.getElementById("usernameInput").value.trim();
    const password = document.getElementById("passwordInput").value.trim();
    if(!username || !password) return;

    const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: username, password })
    });

    const data = await res.json();

    if(res.ok){
        playerName = data.name;

        log("Logged in as " + data.name);

        document.getElementById("authDiv").style.display = "none";

        if(ws && ws.readyState === WebSocket.OPEN){
            ws.send(JSON.stringify({
                type: "set_name",
                name: playerName
            }));
        }

    } else {
        log("Login failed: " + data.error);
    }
}

async function register() {
    const username = document.getElementById("usernameInput").value.trim();
    const password = document.getElementById("passwordInput").value.trim();
    if(!username || !password) return;

    const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: username, password })
    });

    const data = await res.json();

    if(res.ok){
        playerName = data.name;

        log("Registered as " + data.name);

        document.getElementById("authDiv").style.display = "none";

        if(ws && ws.readyState === WebSocket.OPEN){
            ws.send(JSON.stringify({
                type: "set_name",
                name: playerName
            }));
        }

    } else {
        log("Register failed: " + data.error);
    }
}

function connect(){

    ws = new WebSocket("ws://" + location.host)

    ws.onopen = () => {
        console.log("WS connected")
    }

    ws.onmessage = (event)=>{

        const data = JSON.parse(event.data)
        console.log(data)

        if(data.type==="connected"){
            playerId = data.playerId
            log("Connected as " + playerId)
        }

        if(data.type==="room_created"){
            roomId = data.roomId
            log("Room created: " + roomId)
        }

        if(data.type==="player_joined"){
            log("Player joined: " + data.playerId)
        }

        if(data.type==="game_start"){
            log("Game started level: " + data.level)
        }

        if(data.type==="turn"){
            log("🎯 Turn: " + data.player)
        }

        if(data.type === "hint") {
            const imga = document.getElementById("image_changer");

            if(data.hint === "smaller") {
                imga.src = "images/Screenshot 2026-03-16 032627.png";
            } else if(data.hint === "bigger") {
                imga.src = "images/Screenshot 2026-03-16 032656.png";
            }

            log("Hint: " + data.hint + " | attempts left: " + data.attemptsLeft);
        }

        if(data.type==="winner"){
            log("🏆 Winner: " + data.player + " number: " + data.number)

            const imga = document.getElementById("image_changer");
            imga.src = "/images/Screenshot 2026-03-16 032219.png";
        }

        if(data.type==="game_over"){
            log("💀 Game Over! Number was " + data.number)
        }

    }
}

connect()

function createRoom(){
    ws.send(JSON.stringify({
        type:"create_room"
    }))
}

function joinRoom(){
    roomId = document.getElementById("roomId").value

    ws.send(JSON.stringify({
        type:"join_room",
        roomId: roomId
    }))
}

function vote(level){
    ws.send(JSON.stringify({
        type:"vote_level",
        roomId: roomId,
        level: level
    }))
}

function guess(){
    const number = parseInt(document.getElementById("numberInput").value)

    ws.send(JSON.stringify({
        type:"guess",
        roomId: roomId,
        number: number
    }))
}