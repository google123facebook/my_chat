import MyNameMyRoomInputForm from '../MyNameMyroomInputForm/MyNameMyRoomInputForm.jsx';
import { useState } from 'react';
import MainSection from '../MainSection/MainSection';
import './MyChat.css';
import { push, ref } from 'firebase/database';
import database from '../firebase.js';

export default  function MyChat() {

    const [myData, setMydata] = useState({name: "", room: ""});
    const [myId, setMyId] = useState(null);
    
    function handleSubmit(name, room) {
        const peersRef = ref(database, `${room}/peers`);
        const myRef = push(peersRef, {name});
        setMydata({name, room});
        setMyId(myRef.key);
    }

    return (
        <div className='MyChat'>
            {
                !myId ?  
                <MyNameMyRoomInputForm handleSubmit={handleSubmit} />: 
                <MainSection setMyId={setMyId} myName={myData.name} roomRef={ref(database, `${myData.room}`)}  myId={myId} /> 
            }
        </div>
    )
}