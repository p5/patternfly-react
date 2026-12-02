import { createContext, useRef } from 'react';
import styles from '@patternfly/react-styles/css/components/Drawer/drawer';
import { css } from '@patternfly/react-styles';
import { useOUIAProps, OUIAProps } from '../../helpers';
import breakpointMd from '@patternfly/react-tokens/dist/esm/t_global_breakpoint_md';
import breakpointLg from '@patternfly/react-tokens/dist/esm/t_global_breakpoint_lg';
import breakpointXl from '@patternfly/react-tokens/dist/esm/t_global_breakpoint_xl';
import breakpoint2xl from '@patternfly/react-tokens/dist/esm/t_global_breakpoint_2xl';

const inlineBreakpoints = {
  md: { className: styles.modifiers.inline, token: breakpointMd },
  lg: { className: styles.modifiers.inlineOnLg, token: breakpointLg },
  xl: { className: styles.modifiers.inlineOnXl, token: breakpointXl },
  '2xl': { className: styles.modifiers.inlineOn_2xl, token: breakpoint2xl }
};

export enum DrawerColorVariant {
  default = 'default',
  secondary = 'secondary',
  /**
   * @deprecated `DrawerColorVariant.noBackground` is deprecated. Use the `isPlain` prop on `DrawerPanelContent` and the `DrawerSection`instead.
   */
  noBackground = 'no-background'
}

export interface DrawerProps extends React.HTMLProps<HTMLDivElement>, OUIAProps {
  /** Additional classes added to the Drawer. */
  className?: string;
  /** Content rendered in the drawer panel */
  children?: React.ReactNode;
  /** Indicates if the drawer is expanded */
  isExpanded?: boolean;
  /** Indicates if the content element and panel element are displayed side by side. */
  isInline?: boolean;
  /** Use inline layout at this breakpoint and above, and overlay layout below it. Overrides isInline. */
  inlineBreakpoint?: keyof typeof inlineBreakpoints;
  /** @beta Indicates if the drawer will have pill styles */
  isPill?: boolean;
  /** @beta Positions the drawer as fixed to fill the viewport. Place the drawer after Page as a sibling. */
  isViewport?: boolean;
  /** Indicates if the drawer will always show both content and panel. */
  isStatic?: boolean;
  /** Position of the drawer panel. left and right are deprecated, use start and end instead. */
  position?: 'start' | 'end' | 'bottom' | 'left' | 'right';
  /** Callback when drawer panel is expanded after waiting 250ms for animation to complete. */
  onExpand?: (event: KeyboardEvent | React.MouseEvent | React.TransitionEvent) => void;
  /** Value to overwrite the randomly generated data-ouia-component-id.*/
  ouiaId?: number | string;
  /** Set the value of data-ouia-safe. Only set to true when the component is in a static state, i.e. no animations are occurring. At all other times, this value must be false. */
  ouiaSafe?: boolean;
}

export interface DrawerContextProps {
  isExpanded: boolean;
  isStatic: boolean;
  onExpand?: (event: KeyboardEvent | React.MouseEvent | React.TransitionEvent) => void;
  position?: string;
  drawerRef?: React.RefObject<HTMLDivElement | null>;
  drawerContentRef?: React.RefObject<HTMLDivElement | null>;
  isInline: boolean;
  inlineMediaQuery?: string;
  isViewport: boolean;
}

export const DrawerContext = createContext<Partial<DrawerContextProps>>({
  isExpanded: false,
  isStatic: false,
  onExpand: () => {},
  position: 'end',
  drawerRef: null,
  drawerContentRef: null,
  isInline: false,
  isViewport: false
});

export const Drawer: React.FunctionComponent<DrawerProps> = ({
  className = '',
  children,
  isExpanded = false,
  isInline = false,
  inlineBreakpoint,
  isPill = false,
  isViewport = false,
  isStatic = false,
  position = 'end',
  onExpand = () => {},
  ouiaId,
  ouiaSafe = true,
  ...props
}: DrawerProps) => {
  const ouiaProps = useOUIAProps(Drawer.displayName, ouiaId, ouiaSafe);
  const drawerRef = useRef<HTMLDivElement>(undefined);
  const drawerContentRef = useRef<HTMLDivElement>(undefined);
  const breakpoint = inlineBreakpoints[inlineBreakpoint];
  const inlineMediaQuery = breakpoint && `(min-width: ${breakpoint.token.value})`;

  return (
    <DrawerContext.Provider
      value={{
        isExpanded,
        isStatic,
        onExpand,
        position,
        drawerRef,
        drawerContentRef,
        isInline,
        inlineMediaQuery,
        isViewport
      }}
    >
      <div
        className={css(
          styles.drawer,
          isExpanded && styles.modifiers.expanded,
          breakpoint ? breakpoint.className : isInline && styles.modifiers.inline,
          isPill && styles.modifiers.pill,
          isViewport && styles.modifiers.viewport,
          isStatic && styles.modifiers.static,
          (position === 'left' || position === 'start') && styles.modifiers.panelLeft,
          position === 'bottom' && styles.modifiers.panelBottom,
          className
        )}
        ref={drawerRef}
        {...props}
        {...ouiaProps}
      >
        {children}
      </div>
    </DrawerContext.Provider>
  );
};
Drawer.displayName = 'Drawer';
