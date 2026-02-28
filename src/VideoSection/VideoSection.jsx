import { useEffect, useRef } from 'react';
import './VideoSection.css';

export default function VideoSection({user}) {
    const videoRef =  useRef();
    const audioRef = useRef();
    useEffect(()=>{
        try{
            if(user.videoStream){
                const videoStream = new MediaStream();
                const videoTrack = user.videoStream.getVideoTracks()[0];
                videoStream.addTrack(videoTrack);
                videoRef.current.srcObject = videoStream;
            }
            else {
                videoRef.current.srcObject = null;
            }
        }
        catch(err) {
            console.log(err);
        }
    }, [user.videoStream])
    useEffect(()=>{
        try{
            if(!user.isLocalPeer){
                audioRef.current.srcObject = user.audioStream;
            }
        }
        catch(err) {
            console.log(err);
        }
    // eslint-disable-next-line
    }, [user.audioStream])
    return (
        <li className='VideoSection'>
            <div className="infoSection">
                <p>{user.name}</p>
                <p>video: {user.videoStream? "on": "off"}</p>
                <p>audio: {user.audioStream? "on": "off"}</p>
            </div>
            <audio ref={audioRef} autoPlay ></audio>
            <video autoPlay ref={videoRef}></video>
        </li>
    )
}