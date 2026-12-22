import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { AppLoader } from '../../../../shared/ui/AppLoader';
import { BottomTabBar } from '../BottomTabBar';
import styles from './HomeLayout.module.css';

export function HomeLayout() {
  return (
    <div className={styles.shell}>
      <div className={styles.container}>
        <Suspense fallback={<AppLoader variant="inline" showBrand={false} />}>
          <Outlet />
        </Suspense>
      </div>
      <BottomTabBar />
    </div>
  );
}
