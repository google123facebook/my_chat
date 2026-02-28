import UserListItem from '../UserListItem/UserListItem';
import './UserListSection.css';

export default function UserListSection({myData, peers}) {
    return (
        <ul className='UserListSection'>
            <UserListItem key={myData.id} data={myData} />
            {
                peers.map(peer => <UserListItem key={peer.id} data={{ name: peer.name, id: peer.id, isOnline: peer.isOnline, isAudioOn: !!peer.remoteAudioStream, isVideoOn: !!peer.remoteVideoStream}} />)
            }
        </ul>
    )
}