import MessageInput from '../MessageInput/MessageInput';
import MessageList from '../MessageList/MessageLsit';
import './MessageListContainer.css';

export default function MessageListContainer({inputMessage, setInputMessage, messages, handelSend}) {

    return (
        <div className='MessageListContainer'>
            <MessageList messages={messages} />
            <MessageInput inputMessage={inputMessage} setInputMessage={setInputMessage} handelSend={handelSend} />
        </div>
    )
}
