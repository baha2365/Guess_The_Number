const { v4: uuidv4 } = require("uuid")
const NumberGame = require("../public/numberGame")

const rooms = {}

function createRoom(hostId) {

    const roomId = uuidv4()

    rooms[roomId] = {
        id: roomId,
        players: [hostId],
        state: "waiting",
        votes: {},
        game: null
    }

    return rooms[roomId]
}

function joinRoom(roomId, playerId) {

    const room = rooms[roomId]

    if(!room) return null

    room.players.push(playerId)

    return room
}

function voteLevel(roomId, playerId, level) {

    const room = rooms[roomId]

    room.votes[playerId] = level

    if(Object.keys(room.votes).length === room.players.length) {
        return resolveVote(room)
    }

    return null
}

function resolveVote(room) {

    const counts = {
        easy:0,
        medium:0,
        hard:0
    }

    for(const p in room.votes) {
        counts[room.votes[p]]++
    }

    let max = Math.max(counts.easy, counts.medium, counts.hard)

    let winners = []

    for(const k in counts) {
        if(counts[k] === max) winners.push(k)
    }

    let selected = "medium"

    if(winners.length === 1) {
        selected = winners[0]
    }

    room.state = "active"
    room.game = new NumberGame(room.players, selected)

    return selected
}

function getRoom(roomId) {
    return rooms[roomId]
}

module.exports = {
    createRoom,
    joinRoom,
    voteLevel,
    getRoom
}