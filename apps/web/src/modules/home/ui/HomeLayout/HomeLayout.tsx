import { Outlet } from 'react-router';
import { BottomTabBar } from '../BottomTabBar';
import styles from './HomeLayout.module.css';

export function HomeLayout() {
  return (
    <div className={styles.shell}>
      <div className={styles.container}>
        <Outlet />
      </div>
      <BottomTabBar />
    </div>
  );
}
