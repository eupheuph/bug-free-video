// 1. Connect to your Node.js server (Ensure the port matches your Node server)
const socket = io('http://localhost:3000'); 

const localVideo = document.getElementById('localVideo');
const peerDiv = document.getElementById('peerDiv');

let localStream;
let peerConnection;

const config = {
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
};

// 2. Access Camera and Microphone
async function startMedia() {
    try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localVideo.srcObject = localStream;
        console.log("Local stream started.");
    } catch (err) {
        console.error("Error accessing media devices:", err);
    }
}

// 3. Initialize Peer Connection
function createPeerConnection() {
    peerConnection = new RTCPeerConnection(config);

    localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
    });

    peerConnection.ontrack = (event) => {
        if (!document.getElementById('remoteVideo')) {
            const remoteVideo = document.createElement('video');
            remoteVideo.id = 'remoteVideo';
            remoteVideo.autoplay = true;
            remoteVideo.playsInline = true;
            remoteVideo.className = "ratio ratio-16x9 border bg-secondary";
            remoteVideo.srcObject = event.streams[0];
            peerDiv.appendChild(remoteVideo);
            remoteVideo.style.width = "100%";
        }
    };

    peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
            socket.emit('ice-candidate', event.candidate);
        }
    };
}

// 4. Signaling Logic
/*socket.on('offer', async (offer) => {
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
        if (peerConnection) {
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        }
    } catch (e) {
        console.error("Error adding ice candidate", e);
    }
});*/
// 4. Signaling Logic (The Handshake)
socket.on('offer', async (offer) => {
    console.log("Received offer from peer...");
    if (!peerConnection) createPeerConnection();
    
    await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    
    console.log("Sending answer back to peer...");
    socket.emit('answer', answer);
});

socket.on('answer', async (answer) => {
    console.log("Received answer from peer...");
    await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
});

socket.on('ice-candidate', async (candidate) => {
    try {
        if (peerConnection) {
            console.log("Adding ICE candidate...");
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        }
    } catch (e) {
        console.error("Error adding ice candidate", e);
    }
});

startMedia();

// 5. Start the Call manually
const callBtn = document.getElementById('callBtn');

callBtn.onclick = async () => {
    console.log("Starting call...");
    createPeerConnection(); // Initialize the connection object
    
    // Create the Offer
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    
    // Send the offer to the other tab via the server
    socket.emit('offer', offer);
};