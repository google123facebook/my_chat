import { useEffect, useState } from 'react';
import BottomBar from '../BottomBar/BottomBar';
import UserListSection from '../UserListSection/UserListSection';
import VidoAudioSection from '../VideoAudioSection/VideoAudioSection';
import './MainSection.css';
import { child, off, onChildAdded, onChildRemoved, remove, update} from 'firebase/database';
import MessageListContainer from '../MessageListContainer/MessageListContainer';


export default function MainSection({myName, roomRef, myId, setMyId}) {
    
    const [localVideo, setLocalVideo] = useState({state: "new", stream: null});
    const [localAudio, setLocalAudio] = useState({state: 'new', stream: null});
    const [peers, setPeers] = useState([]);
    const [userAndMessageState, setUserAndMessageState] = useState(1);
    const [inputMessage, setInputMessage] = useState('');
    const [messages, setMessages] = useState([]);

    const peersRef = child(roomRef, 'peers');
    const myRef = child(roomRef, `${myId}`);

    const myOfferRef = child(myRef, 'offer');
    const myAnswerRef = child(myRef, 'answer');
    const myIceRef = child(myRef, 'ice');

    useEffect(()=>{

        const configuration = {
            iceServers: [
              { urls: 'stun:stun3.l.google.com:19302' },
              { urls: 'stun:stun4.l.google.com:19302' }
            ]
          };

        console.log("My Id: ", myId);
        console.log("Name: ", myName);

        onChildAdded(peersRef, (snapshot)=>{
            const id = snapshot.key;
            if(myId === id) return;
            const data = snapshot.val();
            setPeers(p => {
                const peer = p.find( elm => elm.id === id);
                if(peer) return p;
                const pc = new RTCPeerConnection(configuration);
                pc.cState = 'stable';
                return [...p, {...data, queue: [], id, pc, remoteVidoStream: null, remoteAudioStream: null,  isFirstVisiting: false, isLocalVideoTrackSent: false, isLocalAudioTrackSent: false}];
            })
        })

        onChildRemoved(peersRef, (snapshot)=>{
            const id = snapshot.key;
            if(myId === id) return;
            setPeers(p => {
                return p.filter(peer => {
                    if(peer.id !== id) return true;
                    console.log(peer.name, id, peer.id);
                    const {pc, remoteAudioStream, remoteVidoStream} = peer;
                    if(remoteVidoStream) {
                        remoteVidoStream.getVideoTracks().forEach(track => track.stop());
                    }
                    if(remoteAudioStream) {
                        remoteAudioStream.getVideoTracks().forEach(track => track.stop());
                    }
                    pc.close();
                    return false;
                })
            })
        })

        window.onbeforeunload = () =>{
            remove(myRef);
            const myIdRef = child(peersRef, `${myId}`);
            remove(myIdRef);
        }
        // eslint-disable-next-line
    }, []);

    useEffect(()=>{

        function findPeer(id) {
            return peers.find(peer => peer.id === id);
        }

        onChildAdded(myIceRef, async snapshot =>{
            const id = snapshot.key;
            const candidate = snapshot.val();
            remove(snapshot.ref);
            const peer = findPeer(id);
            const pc = peer.pc;
            if(!pc.remoteDescription) { 
                pc.ice = candidate;
                return;
            }
            await pc.addIceCandidate(candidate);
        });

        onChildAdded(myOfferRef, async(snapshot)=>{
            try{
                const id = snapshot.key;
                const peer = findPeer(id);
                const pc = peer.pc;
                pc.cState = 'processing';
                console.log("Resived Offer.");
                const offer = snapshot.val();
                remove(snapshot.ref);
                if(pc.signalingState === 'have-local-offer') {
                    if(id > myId) {
                        console.log("Rollback Offer.");
                        await pc.setLocalDescription({type: "rollback"});
                        pushFrontOfferQueue(id, {type: 'nathing'});
                    }
                    else {
                        return;
                    }
                }
                await pc.setRemoteDescription(offer);
                if(pc.ice) {
                    pc.addIceCandidate(pc.ice);
                    pc.ice = null;
                }
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);
                console.log("Send Answer.");
                const peerAnswerRef = child(roomRef, `${id}/answer`);
                update(peerAnswerRef, {[myId]: answer});
            }
            catch(err) {
                console.log(err);
            }
        });

        onChildAdded(myAnswerRef, async(snapshot)=>{
            try{   
                const id = snapshot.key;
                const answer = snapshot.val();
                remove(snapshot.ref);
                const peer = findPeer(id);
                const pc = peer.pc;
                await pc.setRemoteDescription(answer);
                if(pc.ice) {
                    pc.addIceCandidate(pc.ice);
                    pc.ice = null;
                }
                pc.cState = 'stable';
                console.log("End Offer Answer Cycle.");
                updatePeers('nathing');
            }
            catch(err) {                
                console.log(err);
            }
        });

        return () => {
            off(myOfferRef);
            off(myAnswerRef);
            off(myIceRef);
        }
        // eslint-disable-next-line
    }, [peers.length])

    function pushBackOfferQueue(id, offerType) {
        setPeers(p => {
            return p.map(peer => {
                if(peer.id === id) {
                    peer.queue.push(offerType);
                }
                return peer;
            })
        })
    }

    function pushFrontOfferQueue(id , offerType) {
        setPeers( p => {
            return p.map( peer => {
                if(peer.id === id) {
                    peer.queue.unshift(offerType);
                }
                return peer;
            })
        })
    }


    function updatePeers(id, key, val) {
        setPeers(p => {
            return p.map(peer => {
                if(peer.id === id) {
                    peer[key] = val;
                }
                return peer;
            })
        })
    }
    
    useEffect( ()=>{

        async function makeOffer(peer) {
            const {queue, pc, id} = peer;
            if(queue.length === 0) return;
            console.log(pc.cState);
            if(pc.cState === 'stable') {
                pc.cState = 'processing'
                const data = queue.shift(), obj = {};
                if(data.type === 'addTrack') {
                    pc.addTrack(data.track, data.stream);
                }
                else if(data.type === 'removeTrack') {
                    const sender = pc.getSenders().find(s => s && s.track === data.track);
                    if(sender) {
                        pc.removeTrack(sender);
                    }
                }
                else if(data.type === 'messageChannel') {
                    const messageChannel = pc.createDataChannel('message');
                    peer.messageChannel = messageChannel;
                    messageChannel.onmessage = (e) => {
                        const data = JSON.parse(e.data);
                        data.id = Date.now();
                        setMessages(m => [...m, data]);
                    }
                }
                else if(data.type === 'iceRestart') {
                    obj.iceRestart = true;
                }
                console.log("Send Offer: ", data.type);
                const offer = await pc.createOffer(obj);
                await pc.setLocalDescription(offer);
                const peerOfferRef = child(roomRef, `${id}/offer`)
                update(peerOfferRef, {[myId]: offer});
            }
        }


        peers.forEach( async peer =>{
            const {id, pc, queue} = peer;

            if(queue.length) {
                await makeOffer(peer);
            }

            if(peer.isLocalVideoTrackSent === false) {
                if(localVideo.state === 'add') {
                    const localVideoStream = localVideo.stream;
                    const localVideoTrack = localVideoStream.getVideoTracks()[0];
                    peer.isLocalVideoTrackSent = true;
                    pushBackOfferQueue(id, {type: 'addTrack', track: localVideoTrack, stream: localVideoStream});
                }
            }
            else if(localVideo.state === 'remove') {
                peer.isLocalVideoTrackSent = false;
                console.log("Push Remove Offer");
                const localVideoTrack = localVideo.stream.getVideoTracks()[0];
                pushBackOfferQueue(id, {type: 'removeTrack', track: localVideoTrack});
            }
            if(peer.isLocalAudioTrackSent === false) {
                if(localAudio.state === 'add') {
                    const localAudioStream = localAudio.stream;
                    const localAudioTrack = localAudioStream.getAudioTracks()[0];
                    pushBackOfferQueue(id, {type: 'addTrack', track: localAudioTrack, stream: localAudioStream});
                    peer.isLocalAudioTrackSent = true;
                }
            }
            else if(localAudio.state === 'remove') {
                const localAudioStream = localAudio.stream;
                const localAudioTrack = localAudioStream.getAudioTracks()[0];
                pushBackOfferQueue(id, {type: 'removeTrack', track: localAudioTrack});
                peer.isLocalAudioTrackSent = false;
            }

            if(peer.isFirstVisiting === true) return;
            peer.isFirstVisiting = true;
            
            pc.onconnectionstatechange = () => {
                console.log(pc.connectionState);
                if(pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
                    pushFrontOfferQueue(id, {type: 'iceRestart'});
                }
                if(pc.connectionState === 'connected') {

                    console.log('You connected with: ', peer.name);
                    
                    
                    updatePeers(id, 'isOnline', true);
                }
                else if(pc.connectionState === 'disconnected') {

                    console.log("You disconnected from: ", peer.name);
                    updatePeers(id, 'isOnline', false);
                }
            }

            pc.onsignalingstatechange = () => {
                console.log(pc.signalingState);
                // if(pc.signalingState === 'have-local-offer' || pc.signalingState === 'have-remote-offer') {
                //     pc.cState = pc.signalingState;
                // }
            }
            
            pc.ontrack = (e)=>{
                const stream = e.streams[0];
                const track = e.track;
                if(track.kind === 'video') {
                    stream.onremovetrack = () => {
                        track.stop();
                        updatePeers(id, 'remoteVideoStream', null);
                    }
                    updatePeers(id, 'remoteVideoStream', stream);
                }
                else if(track.kind === 'audio') {
                    stream.onremovetrack = ()=>{
                        track.stop();
                        updatePeers(id, 'remoteAudioStream', null);
                    }
                    updatePeers(id, 'remoteAudioStream', stream);
                }
            }

            pc.onicecandidate = (e) =>{
                if(e.candidate)  {
                    const peerIceRef = child(roomRef, `${id}/ice`)
                    update(peerIceRef, {[myId]: e.candidate});
                }
            }

            pc.ondatachannel = (e) =>{
                const channel = e.channel;
                if(channel.label === 'message') {
                    const messageChannel = channel;
                    peer.messageChannel = messageChannel;
                    messageChannel.onmessage = (event) => {
                        const data = JSON.parse(event.data);
                        data.id = Date.now();
                        setMessages(m=> [...m, data]);
                    }
                }
            }

            const peerAnswerRef = child(roomRef, `${id}/answer/${myId}`);
            console.log("Set up peer.")
            onChildRemoved(peerAnswerRef, (snapshot)=>{
                pc.cState = 'stable';
                console.log("End Offer Answer Cycle.");
                updatePeers('nathing');
            });

            if(myId > id) {
                pushBackOfferQueue(id, {type: 'messageChannel'});
            }
        })
        if(localVideo.state === 'remove') {
            setLocalVideo({state: 'new', stream: null});
        }
        if(localAudio.state === 'remove') {
            setLocalAudio({state: 'new', stream: null});
        }
    // eslint-disable-next-line
    }, [peers, localVideo, localAudio]);


    async function handleStartVideo() {
        try{
            if(localVideo.state === 'new') {
                try{
                    localVideo.state = 'opening';
                    const localVideoStream = await navigator.mediaDevices.getUserMedia({video: true});
                    setLocalVideo(l => {return {state: 'add', stream: localVideoStream}});
                }
                catch(err) {
                    localVideo.state = 'new';
                    console.log(err);
                }
            }
            else if(localVideo.state === 'add') {
                const localVideoStream = localVideo.stream;
                const localVideoTrack = localVideoStream.getVideoTracks()[0];
                localVideoTrack.stop();
                setLocalVideo( l => { return  {...l, state: "remove"}});
            }
        }
        catch(err) {
            console.log(err);
        }

    }
    async function handelStartAudio() {
        try{
            if(localAudio.state === 'new') {
                try{
                    localAudio.state = 'opening'
                    const localAudioStream = await navigator.mediaDevices.getUserMedia({audio: true});
                    setLocalAudio({state: 'add', stream: localAudioStream});
                }
                catch(err) {
                    localAudio.state = 'new';
                    console.log(err);
                }
            }
            else if(localAudio.state === 'add') {
                const localAudioStream = localAudio.stream;
                const localAudioStrack = localAudioStream.getAudioTracks()[0];
                localAudioStrack.stop();
                setLocalAudio((l)=> {
                    return {
                        ...l, state: 'remove'
                    }
                })
            }
        }
        catch(err) {
            console.log(err);
        }
    }

    function handelSend() {
        setMessages(m => [...m, {name: myName, data: inputMessage, id: Date.now()}]);
        peers.forEach(peer => {
            if(peer.messageChannel && peer.messageChannel.readyState === 'open')
            peer.messageChannel.send(JSON.stringify({name: myName, data: inputMessage}));
        });
        setInputMessage('');
    }

    function handleCallEnd() {
        if(localAudio.stream) {
            localAudio.stream.getAudioTracks().forEach(track => track.stop());
        }
        if(localVideo.stream) {
            localVideo.stream.getVideoTracks().forEach(track => track.stop());
        }
        peers.forEach(peer => {
            try{
                const {pc, remoteAudioStream, remoteVidoStream} = peer;
                if(remoteAudioStream) {
                    remoteAudioStream.getAudioTracks().forEach(track => track.stop());
                }
                if(remoteVidoStream) {
                    remoteVidoStream.getVideoTracks().forEach(track => track.stop());
                }
                pc.close();
            }
            catch(err) {
                console.log(err);
            }
        })
        remove(myRef);
        const myIdRef = child(peersRef, `${myId}`);
        remove(myIdRef);
        setMyId('');
    }
    

    const myData1 = {name: myName, isLocalPeer:true, id: myId, isOnline: true, videoStream: localVideo.stream, audioStream: localAudio.stream};
    const myData2 = {name: myName, isLocalPeer:true, id: myId, isOnline: true, isAudioOn: !!localAudio.stream, isVideoOn: !!localVideo.stream};
    return (
        <div className='MainSection'>
            <BottomBar handleCallEnd={handleCallEnd} setUserAndMessageState={setUserAndMessageState} userAndMessageState={userAndMessageState}  handelStartAudio={handelStartAudio} handleStartVideo={handleStartVideo} isVideoOn={!!localVideo.stream} isAudioOn={!!localAudio.stream} />
            <div className='videoAudioListWrapper'>
                 <VidoAudioSection style={userAndMessageState === 0 ?  {width: '100%'}: {}} className={ userAndMessageState !== 0 ? "remove" : ""} peers={peers} myData={myData1}/> 
                { userAndMessageState === 1 &&  <UserListSection peers={peers} myData={myData2} /> }
                { userAndMessageState === 2 && <MessageListContainer handelSend={handelSend} messages={messages} inputMessage={inputMessage} setInputMessage={setInputMessage} />}
            </div>
             
        </div>
    )
}