const io = require('socket.io-client');

// 1. Connect to your Node.js server
// Change 3000 to your actual Node port if different
const socket = io('http://localhost:5500'); 

const localVideo = document.getElementById('localVideo');
const peerDiv = document.getElementById('peerDiv');

let localStream;
let peerConnection;

// STUN servers help find your public IP address and port for peer-to-peer connections
const config = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' }
    ]
};

// 2. Access Camera and Microphone
async function startMedia() {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localVideo.srcObject = localStream;
        console.log("Local stream started.");
    } catch (err) {
        console.error("Error accessing media devices:", err);
        alert("Please allow camera/mic access!");
    }
}

// 3. Initialize the Peer Connection
function createPeerConnection() {
    peerConnection = new RTCPeerConnection(config);

    // Add local tracks (video/audio) to the connection
    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });

    // Listen for remote tracks and display them
    peerConnection.ontrack = (event) => {
        if (!document.getElementById('remoteVideo')) {
            const remoteVideo = document.createElement('video');
            remoteVideo.id = 'remoteVideo';
            remoteVideo.autoplay = true;
            remoteVideo.playsInline = true;
            remoteVideo.className = "ratio ratio-16x9 border bg-secondary";
            remoteVideo.srcObject = event.streams[0];
            peerDiv.appendChild(remoteVideo);
        }
    };

    // Send ICE candidates to the other peer through the signaling server
    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            socket.emit('ice-candidate', event.candidate);
        }
    };
}

// 4. Signaling Handlers (The "Phone Call" Logic)
socket.on('offer', async (offer) => {
    if (!peerConnection) createPeerConnection();
    await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    socket.emit('answer', answer);
});

socket.on('answer', async (answer) => {
    await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
});

socket.on('ice-candidate', async (candidate) => {
    try {
        await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (e) {
        console.error("Error adding ice candidate", e);
    }
});

// Booting
startMedia();