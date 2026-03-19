const randomNumber = require("../utils/random")

class NumberGame {

    constructor(players, level) {

        this.players = players
        this.level = level
        this.secretNumber = randomNumber()

        this.turnIndex = 0
        this.winner = null

        if(level === "easy") this.attempts = 10
        if(level === "medium") this.attempts = 7
        if(level === "hard") this.attempts = 4
    }

    getCurrentPlayer() {
        return this.players[this.turnIndex]
    }

    nextTurn() {
        this.turnIndex++
        if(this.turnIndex >= this.players.length) {
            this.turnIndex = 0
        }
    }

    guess(playerId, number) {

        if(this.getCurrentPlayer() !== playerId) {
            return { error: "Not your turn" }
        }

        if(number === this.secretNumber) {

            this.winner = playerId

            return {
                result: "correct",
                number: this.secretNumber
            }
        }

        this.attempts--

        if(this.attempts <= 0) {
            return {
                result: "game_over",
                number: this.secretNumber
            }
        }

        let hint = ""

        if(number > this.secretNumber){
             hint = "smaller"
        }
        else{ hint = "bigger"
    }

        this.nextTurn()

        return {
            result: "hint",
            hint,
            attemptsLeft: this.attempts
        }
    }

}

module.exports = NumberGame