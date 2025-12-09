// our-dimain.com/new-meetup
// pages/new-user/index.js
// pages/new-user/index.js
import { useRouter } from 'next/router';
import { useContext } from 'react';
import GlobalContext from '../store/globalContext';
import NewMeetupForm from '../../components/meetups/NewMeetupForm';

function NewUserPage() {
  const router = useRouter();
  const globalCtx = useContext(GlobalContext);

  async function addUserHandler(enteredUserData) {
    await globalCtx.updateGlobals({ cmd: 'addUser', newVal: enteredUserData });
    router.push('/');
  }

  return <NewMeetupForm onAddMeetup={addUserHandler} />;
}

export default NewUserPage;
