import './MessageInput.css'

export default function MessageInput({inputMessage, setInputMessage, handelSend}) {
    function handleSubmit(e) {
        e.preventDefault();
        handelSend();
    }
    return (
        <form className='MessageInput' onSubmit={handleSubmit}> 
            <input type='text' value={inputMessage} onChange={(e)=> setInputMessage(e.target.value)}  placeholder='Enter Message' />
            <input type='submit' value="send" />
        </form>
    )
}