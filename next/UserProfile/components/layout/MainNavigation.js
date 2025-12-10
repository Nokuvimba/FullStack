import classes from './MainNavigation.module.css';
import Link from 'next/link';
import HamMenu from '../generic/HamMenu';
import HamMenuFAB from '../generic/HamMenuFAB';
import { useContext } from 'react';
import GlobalContext from '../../pages/store/globalContext';
import HamMenuContent from './HamMenuContent';
import { useRouter } from 'next/router';

function MainNavigation() {
  const globalCtx = useContext(GlobalContext);
  const router = useRouter();

  function toggleMenuHide() {
    globalCtx.updateGlobals({ cmd: 'hideHamMenu', newVal: false });
  }

  // use users instead of meetings
  const users = globalCtx.theGlobalObject.users || [];

  const contents = users.map((user) => ({
    title: user.name,
    webAddress: '/' + user.userId,   // detail page: /[userId]
  }));

  return (
    <header className={classes.header}>
      <HamMenuContent contents={contents} />
      <HamMenu toggleMenuHide={toggleMenuHide} />
      <HamMenuFAB toggleMenuHide={toggleMenuHide} />
      <nav>
        <ul>
          <li>
            <Link href='/'>All Users</Link> ({users.length})
          </li>
          <li>
            {/* new user page */}
            <Link href='/new-user'>Add New User</Link>
          </li>
          <li>
            <Link href="/admin/catalog">Admin</Link>
          </li>

        </ul>
      </nav>
    </header>
  );
}

export default MainNavigation;