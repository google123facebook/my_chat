import './UserListItem.css';

export default function UserListItem({data}) {
    return (
        <li className='UserListItem'>
            <p>{data.name}</p>
            <p>Video: {data.isVideoOn ? 'on': 'off'}</p>
            <p>Audio: {data.isAudioOn ? 'on': 'off'}</p>
            <p>Status: {data.isOnline ? 'online': 'offline'}</p>
        </li>
    )
}