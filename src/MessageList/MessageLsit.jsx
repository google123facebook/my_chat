import MessageListItem from '../MessageListitem/MessageListItem'
import './MessageList.css'

export default function MessageList({messages}) {

    return (
        <ol className='MessageList'>
            {
                messages.map(message => <MessageListItem key={message.id} message={message} />)
            }
        </ol>
    )
}
