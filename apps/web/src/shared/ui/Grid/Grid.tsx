import type { CSSProperties, HTMLAttributes } from 'react';
import clsx from 'clsx';
import styles from './Grid.module.css';

export type GridColumns = 1 | 2 | 3 | 4 | 'auto-fit';
export type GridGap = 'xs' | 'sm' | 'md' | 'lg';
export type GridAlign = 'stretch' | 'start' | 'center' | 'end';
export type GridElement = 'div' | 'ul' | 'section' | 'main';

export interface GridProps extends HTMLAttributes<HTMLElement> {
  columns?: GridColumns;
  gap?: GridGap;
  align?: GridAlign;
  minItemWidth?: string;
  as?: GridElement;
}

const COLUMNS_CLASS: Record<GridColumns, string> = {
  1: styles.cols1,
  2: styles.cols2,
  3: styles.cols3,
  4: styles.cols4,
  'auto-fit': styles.colsAutoFit,
};

const GAP_CLASS: Record<GridGap, string> = {
  xs: styles.gapXs,
  sm: styles.gapSm,
  md: styles.gapMd,
  lg: styles.gapLg,
};

const ALIGN_CLASS: Record<GridAlign, string> = {
  stretch: styles.alignStretch,
  start: styles.alignStart,
  center: styles.alignCenter,
  end: styles.alignEnd,
};

export function Grid({
  columns = 2,
  gap = 'md',
  align = 'stretch',
  minItemWidth,
  as: Component = 'div',
  className,
  style,
  children,
  ...rest
}: GridProps) {
  const mergedStyle: CSSProperties | undefined = minItemWidth
    ? ({ ...style, '--grid-min-width': minItemWidth } as CSSProperties)
    : style;

  return (
    <Component
      className={clsx(
        styles.grid,
        COLUMNS_CLASS[columns],
        GAP_CLASS[gap],
        ALIGN_CLASS[align],
        className,
      )}
      style={mergedStyle}
      {...rest}
    >
      {children}
    </Component>
  );
}
