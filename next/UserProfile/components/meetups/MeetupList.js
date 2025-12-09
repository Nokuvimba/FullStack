import MeetupItem from './MeetupItem';
import classes from './MeetupList.module.css';

function MeetupList(props) {
  // We still call the prop "meetups" so the rest of the app works,
  // but it's actually an array of users.
  const users = props.meetups || [];

  return (
    <ul className={classes.list}>
      {users.map((user) => (
        <MeetupItem
          key={user._id || user.userId}
          id={user.userId}
          image={user.avatar}
          title={user.name}
          address={user.email}
          description={user.bio}
        />
      ))}
    </ul>
  );
}

export default MeetupList;
