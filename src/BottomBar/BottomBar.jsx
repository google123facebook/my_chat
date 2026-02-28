import Button from '../Button/Button'
import './BottomBar.css'

export default function BottomBar({ handleCallEnd,handleStartVideo, handelStartAudio, isVideoOn, isAudioOn, setUserAndMessageState, userAndMessageState}) {

    return (
        <div className='BottomBar'>
            <Button onClick={handleCallEnd}  className="endCallBtn"> end call  </Button>
            <Button onClick={handleStartVideo} className='startStopVidoBtn' >{isVideoOn ? "Stop Video": "Start Video"}</Button>
            <Button onClick={handelStartAudio} className="StarStopAudioBtn"> {isAudioOn ? "Stop Audio" : "Start Audio"}</Button>
            <Button onClick={()=> userAndMessageState === 1? setUserAndMessageState(0): setUserAndMessageState(1)} className="showHideUseListBtn"> {userAndMessageState === 1? <img src='image/user-solid.svg' alt='end call' />: 'Show User List'}</Button>
            <Button onClick={()=> userAndMessageState === 2? setUserAndMessageState(0): setUserAndMessageState(2)} className="showHideMessageBtn">{userAndMessageState === 2? 'Hide Messages': "Show Messages"}</Button>
        </div>
    )
}