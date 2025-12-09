import { useRef } from 'react';
import Card from '../ui/Card';
import classes from './NewMeetupForm.module.css';

function NewMeetupForm(props) {
  const nameInputRef = useRef();
  const emailInputRef = useRef();
  const avatarInputRef = useRef();
  const bioInputRef = useRef();

  function submitHandler(event) {
    event.preventDefault();

    const enteredName = nameInputRef.current.value;
    const enteredEmail = emailInputRef.current.value;
    const enteredAvatar = avatarInputRef.current.value;
    const enteredBio = bioInputRef.current.value;

    const userData = {
      name: enteredName,
      email: enteredEmail,
      avatar: enteredAvatar,
      bio: enteredBio,
      // userId will be generated in the context if not provided
    };

    props.onAddMeetup(userData);
  }

  return (
    <Card>
      <form className={classes.form} onSubmit={submitHandler}>
        <div className={classes.control}>
          <label htmlFor="name">Name</label>
          <input type="text" required id="name" ref={nameInputRef} />
        </div>
        <div className={classes.control}>
          <label htmlFor="email">Email</label>
          <input type="email" required id="email" ref={emailInputRef} />
        </div>
        <div className={classes.control}>
          <label htmlFor="avatar">Avatar Image URL</label>
          <input type="url" id="avatar" ref={avatarInputRef} />
        </div>
        <div className={classes.control}>
          <label htmlFor="bio">Bio</label>
          <textarea
            id="bio"
            rows="5"
            ref={bioInputRef}
          ></textarea>
        </div>
        <div className={classes.actions}>
          <button>Add User</button>
        </div>
      </form>
    </Card>
  );
}

export default NewMeetupForm;
