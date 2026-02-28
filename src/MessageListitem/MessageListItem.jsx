import './MessageListItem.css'

export default function MessageListItem({message}) {

    return (
        <li className='MessageListItem'>
            <h3>{message.name}</h3>
            <p>{message.data}</p>
        </li>
    )
}