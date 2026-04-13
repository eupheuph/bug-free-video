/*const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const port = process.env.PORT || 3000;
const socket = io('http://localhost:3000'); 

app.use(express.static(__dirname + "/public"))
let  clients =0

io.on('connection',function(socket){
    socket.on('NewClient', function(){
        if(clients < 2){
            if(clients == 1){
                this.emit('CreatePeer')
            
            }
        }
            else{
                this.emit('SessionActive')
                clients++;
            }
})
        socket.on('Offer', SendOffer)
        socket.on('Answer', SendAnswer)
        socket.on('disconnect', Disconnect)
})
function Disconnect() {
    if (clients > 0) {
        clients--
    }
    function SendOffer(offer) {
        this.broadcast.emit('BackOffer', offer) 
    }
    function SendAnswer(data) {
        this.broadcast.emit('BackAnswer', data) 
    }
    http.listen(port, () => console.log('Active on {port} port'))
}
*/
const express = require('express');
const app = express();
const http = require('http').createServer(app);

// This is the correct way to initialize socket.io on the server
const io = require('socket.io')(http, {
    cors: {
        origin: "http://127.0.0.1:5500", // Allow your Live Server
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('offer', (data) => socket.broadcast.emit('offer', data));
    socket.on('answer', (data) => socket.broadcast.emit('answer', data));
    socket.on('ice-candidate', (data) => socket.broadcast.emit('ice-candidate', data));
    socket.on('end-call', () => {socket.broadcast.emit('end-call');});
});

// The server listens on 3000
http.listen(3000, () => {
    console.log('Signaling server is live on http://localhost:3000');
});