import { useState } from 'react';
import './MyNameMyRoomInputForm.css';

export default function MyNameMyRoomInputForm({handleSubmit}) {
    const [name, setName] = useState('');
    const [room, setRoom] = useState('');
    function handleFormSubmit(e) {  
        e.preventDefault();
        handleSubmit(name, room);
        setName('');
        setRoom('');
    }
    return (
        <div className='MyNameMyRoomInputForm'>
            <h2>Welcome to Mychat</h2>
            <form  onSubmit={handleFormSubmit}>
                    <input 
                        type='text' 
                        id='name' 
                        name='name' 
                        value={name}
                        onChange={(e)=>setName(e.target.value)} 
                        placeholder='Enter your name'
                    />
                    <input 
                        type='text' 
                        id='room' 
                        name='room' 
                        value={room} 
                        onChange={(e)=>setRoom(e.target.value)} 
                        placeholder='Enter your key' 
                    />
                <input 
                    type='submit' 
                    value="Submit"
                />
            </form>
        </div>
    )
}