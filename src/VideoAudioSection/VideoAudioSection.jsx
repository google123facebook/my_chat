import VideoSection from '../VideoSection/VideoSection';
import {useEffect, useRef} from 'react';
import './VideoAudioSection.css';

export default function VidoAudioSection({peers, myData, style, className}) {
    const ulRef = useRef(null);

    useEffect(()=>{

        function makeBalance(m, width, height, wp = 0, hp = 0) {
            let newCol = -1;
            // let newRow = -1;
            for (let col = 1; col <= m; ++col) {
                let row = Math.floor(m / col);
                if(m % col) ++row;
                let newWidth = width - wp * (col - 1);
                let newHeight = height - hp * (row - 1);
                let r1 = newWidth * row / (col * newHeight);
                let r2 = 1 / r1;
                if((r1 >= 1 && r1 <= 2) || (r2 >= 1 && r2 <= 2)) {
                    // console.log(r1, r2);
                    newCol = col;
                    // newRow = row;    
                    break
                }
            }
            if(newCol !== -1) {
                // console.log(newRow, newCol);
                ulRef.current.style.gridTemplateColumns = `repeat(${newCol}, 1fr)`
            }
            else {
                // console.log("Missed");
            }
        }
        const ulElm = ulRef.current;
        const m = peers.length + 1;
        // console.log(ulElm.clientWidth, ulElm.clientHeight);
        makeBalance(m, ulElm.clientWidth, ulElm.clientHeight);
        const resizeObserber = new ResizeObserver((e)=>{
            const {height, width}= e[0].contentRect;
            makeBalance(m, width, height);

        })

        resizeObserber.observe(ulRef.current);
        return () =>  resizeObserber.disconnect();
    }, [ulRef, peers.length])
    console.log(className);
    const updatedClassName = "VideoAudioSection " + className;
    console.log(updatedClassName);
    return (
        <ul ref={ulRef} className={updatedClassName} style={style}>
            <VideoSection user={myData} key={myData.id}/>
            {
                peers.map(peer => <VideoSection key={peer.id} user={{name: peer.name, id: peer.id, isOnline: peer.isOnline, videoStream: peer.remoteVideoStream, audioStream: peer.remoteAudioStream}} />)
            }     
        </ul>
    )
}