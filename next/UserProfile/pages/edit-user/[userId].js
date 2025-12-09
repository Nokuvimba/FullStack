// pages/edit-user/[userId].js
import { useRouter } from 'next/router';
import { useContext, useEffect, useState } from 'react';
import GlobalContext from '../store/globalContext';
import classes from '../../components/meetups/NewMeetupForm.module.css';
import CircularTimer from '../../components/ui/CircularTimer';

export default function EditUserPage() {
  const router = useRouter();
  const globalCtx = useContext(GlobalContext);

  const userId = (router.query.userId || '').toString().trim();
  const { users, dataLoaded } = globalCtx.theGlobalObject;

  const user = users.find((u) => (u.userId || '').trim() === userId);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatar] = useState('');
  const [bio, setBio] = useState('');

  // TIMER STATE
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [timerId, setTimerId] = useState(null);

  // Pre-fill the form when the user loads
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setAvatar(user.avatar || '');
      setBio(user.bio || '');
    }
  }, [user]);

  // START TIMER when the page loads
  useEffect(() => {
    if (!user) return;

    const id = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    setTimerId(id);

    // CLEANUP when navigating away
    return () => clearInterval(id);
  }, [user]);

  // When timer reaches zero, redirect home
  useEffect(() => {
    if (secondsLeft <= 0) {
      clearInterval(timerId);
      router.push('/');
    }
  }, [secondsLeft, timerId, router]);

  if (!dataLoaded) {
    return <div>Loading user data...</div>;
  }

  if (!user) {
    return <div>User not found.</div>;
  }

  async function saveChangesHandler(e) {
    e.preventDefault();

    const updatedUser = {
      userId: user.userId,
      name,
      email,
      avatar,
      bio,
    };

    await globalCtx.updateGlobals({ cmd: 'updateUser', newVal: updatedUser });

    clearInterval(timerId); // stop auto-logout
    router.push(`/${user.userId}`);
  }

  function cancelEdit() {
    clearInterval(timerId); // stop the timer early
    router.push(`/${user.userId}`);
  }

  return (
    <section className={classes.form}>
      <h1>Edit User</h1>

      {/* Circular Logout Timer Display */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '1rem',
        }}
      >
        <CircularTimer seconds={secondsLeft} total={60} />
      </div>
      <p style={{ textAlign: 'center', fontWeight: 'bold', color: 'red' }}>
        Auto‑logout in: {secondsLeft}s
      </p>

      <form onSubmit={saveChangesHandler}>
        <div className={classes.control}>
          <label>Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className={classes.control}>
          <label>Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />
        </div>

        <div className={classes.control}>
          <label>Avatar URL</label>
          <input
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            type="url"
          />
        </div>

        <div className={classes.control}>
          <label>Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows="4"
          />
        </div>

        <div className={classes.actions}>
          <button type="submit">Save changes</button>
          <button type="button" onClick={cancelEdit}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
