import { Fragment, useCallback, useContext, useEffect, useRef, useState } from 'react';
import styles from '@patternfly/react-styles/css/components/Drawer/drawer';
import { css } from '@patternfly/react-styles';
import { DrawerColorVariant, DrawerContext } from './Drawer';
import { formatBreakpointMods, getLanguageDirection } from '../../helpers/util';
import { useSSRSafeId } from '../../helpers';
import { FocusTrap } from '../../helpers/FocusTrap/FocusTrap';
import cssPanelMdFlexBasis from '@patternfly/react-tokens/dist/esm/c_drawer__panel_md_FlexBasis';
import cssPanelMdFlexBasisMin from '@patternfly/react-tokens/dist/esm/c_drawer__panel_md_FlexBasis_min';
import cssPanelMdFlexBasisMax from '@patternfly/react-tokens/dist/esm/c_drawer__panel_md_FlexBasis_max';
import { IS_INERT } from '../../helpers/inert';

export interface DrawerPanelFocusTrapObject {
  /** Enables a focus trap on the drawer panel content. This will also automatically
   * handle focus management when the panel expands and when it collapses. Do not pass
   * this prop if the isStatic prop on the drawer component is true.
   */
  enabled?: boolean;
  /** The element to focus when the drawer panel content expands. By default the
   * first focusable element will receive focus. If there are no focusable elements, the
   * panel itself will receive focus.
   */
  elementToFocusOnExpand?: HTMLElement | SVGElement | string;
  /** One or more id's to use for the drawer panel content's accessible label. */
  'aria-labelledby'?: string;
}

export interface DrawerPanelContentProps extends Omit<React.HTMLProps<HTMLDivElement>, 'onResize'> {
  /** Additional classes added to the drawer. */
  className?: string;
  /** ID of the drawer panel */
  id?: string;
  /** Content to be rendered in the drawer panel. */
  children?: React.ReactNode;
  /** Flag indicating that the drawer panel should not have a border. */
  hasNoBorder?: boolean;
  /** Flag indicating that the drawer panel should be resizable. */
  isResizable?: boolean;
  /** @beta Flag indicating that the drawer panel should disable glass styles. This prop is intended to work with isPill drawers. */
  hasNoGlass?: boolean;
  /** @beta Flag indicating that the drawer panel should use glass styles when in glass theme */
  isGlass?: boolean;
  /** @beta Flag indicating that the drawer panel should use plain styles. This only applies when the drawer is static or inline. */
  isPlain?: boolean;
  /** @beta Flag indicating that plain styles should be disabled when glass styles are used. This only applies when the drawer is static or inline. */
  isNoPlainOnGlass?: boolean;
  /** Legacy callback for pointer release, Enter, and Escape. */
  onResize?: (event: MouseEvent | TouchEvent | React.KeyboardEvent, width: number, id: string) => void;
  /** Callback with the applied panel size in pixels after a drag or an arrow key resize. */
  onSizeChange?: (size: number) => void;
  /** Callback when the user clicks, taps, or presses Enter on the splitter without dragging it. */
  onSplitterActivate?: (event: MouseEvent | TouchEvent | React.KeyboardEvent) => void;
  /** Ref to the splitter. Use it to move focus without querying the Drawer markup. */
  splitterRef?: React.Ref<HTMLDivElement>;
  /** The minimum size of a drawer. */
  minSize?: string;
  /** The starting size of a drawer. */
  defaultSize?: string;
  /** The maximum size of a drawer. */
  maxSize?: string;
  /** The increment amount for keyboard drawer resizing. */
  increment?: number;
  /** Aria label for the resizable drawer splitter. */
  resizeAriaLabel?: string;
  /** Additional classes for the resizable drawer splitter. */
  splitterClassName?: string;
  /** Render the default decorative handle on the splitter. */
  hasSplitterHandle?: boolean;
  /** Width for drawer panel at various breakpoints. Overridden by resizable drawer minSize and defaultSize. */
  widths?: {
    default?: 'width_25' | 'width_33' | 'width_50' | 'width_66' | 'width_75' | 'width_100';
    lg?: 'width_25' | 'width_33' | 'width_50' | 'width_66' | 'width_75' | 'width_100';
    xl?: 'width_25' | 'width_33' | 'width_50' | 'width_66' | 'width_75' | 'width_100';
    '2xl'?: 'width_25' | 'width_33' | 'width_50' | 'width_66' | 'width_75' | 'width_100';
  };
  /**
   * Color variant of the background of the drawer panel.
   * The `no-background`is deprecated; use the `isPlain` prop instead.
   */
  colorVariant?: DrawerColorVariant | 'no-background' | 'default' | 'secondary';
  /** Adds and customizes a focus trap on the drawer panel content. */
  focusTrap?: DrawerPanelFocusTrapObject;
}

const activationThreshold = 4;

export const DrawerPanelContent: React.FunctionComponent<DrawerPanelContentProps> = ({
  className,
  id,
  children,
  hasNoBorder = false,
  isResizable = false,
  hasNoGlass = false,
  isGlass = false,
  isPlain = false,
  isNoPlainOnGlass = false,
  onResize,
  onSizeChange,
  onSplitterActivate,
  splitterRef: externalSplitterRef,
  minSize,
  defaultSize,
  maxSize,
  increment = 5,
  resizeAriaLabel = 'Resize',
  splitterClassName,
  hasSplitterHandle = true,
  widths,
  colorVariant = DrawerColorVariant.default,
  focusTrap,
  style,
  ...props
}: DrawerPanelContentProps) => {
  const panelId = useSSRSafeId('pf-drawer-panel-');
  const panel = useRef<HTMLDivElement>(undefined);
  const splitterRef = useRef<HTMLDivElement>(undefined);
  const setSplitterRef = useCallback(
    (element: HTMLDivElement) => {
      splitterRef.current = element;
      if (typeof externalSplitterRef === 'function') {
        return externalSplitterRef(element);
      }
      if (externalSplitterRef) {
        (externalSplitterRef as React.MutableRefObject<HTMLDivElement>).current = element;
      }
    },
    [externalSplitterRef]
  );
  const stopResize = useRef<() => void>(undefined);
  const [separatorValue, setSeparatorValue] = useState(0);
  const {
    position,
    isExpanded,
    isStatic,
    onExpand,
    drawerRef,
    drawerContentRef,
    isInline,
    inlineMediaQuery,
    isViewport
  } = useContext(DrawerContext);
  const hidden = isStatic ? false : !isExpanded;
  const [isExpandedInternal, setIsExpandedInternal] = useState(!hidden);
  const [isFocusTrapActive, setIsFocusTrapActive] = useState(false);
  const [shouldCollapseSpace, setShouldCollapseSpace] = useState(hidden);
  const previouslyFocusedElement = useRef(null);
  const lastSize = useRef(0);

  useEffect(() => () => stopResize.current?.(), [hidden, isResizable]);

  if (isStatic && focusTrap?.enabled) {
    // eslint-disable-next-line no-console
    console.warn(
      `DrawerPanelContent: The focusTrap.enabled prop cannot be true if the Drawer's isStatic prop is true. This will cause a permanent focus trap.`
    );
  }

  useEffect(() => {
    if (!isStatic && isExpanded) {
      setIsExpandedInternal(isExpanded);
      setShouldCollapseSpace(false);
    }
  }, [isStatic, isExpanded]);

  const getSizeElement = () => {
    if (isViewport) {
      return drawerRef?.current ?? drawerContentRef?.current;
    }
    return drawerContentRef?.current ?? drawerRef?.current;
  };

  const calcValueNow = () => {
    let splitterPos;
    let drawerSize;
    const sizeEl = getSizeElement();

    if (!sizeEl || !panel.current || !splitterRef.current || !drawerRef?.current) {
      return 0;
    }

    const isRTL = getLanguageDirection(panel.current) === 'rtl';
    const isInlineLayout = inlineMediaQuery
      ? panel.current.ownerDocument.defaultView?.matchMedia?.(inlineMediaQuery).matches
      : isInline;

    if (isInlineLayout && (position === 'end' || position === 'right')) {
      if (isRTL) {
        splitterPos = panel.current.getBoundingClientRect().left - splitterRef.current.getBoundingClientRect().right;
        drawerSize = drawerRef.current.getBoundingClientRect().left - drawerRef.current.getBoundingClientRect().right;
      } else {
        splitterPos = panel.current.getBoundingClientRect().right - splitterRef.current.getBoundingClientRect().left;
        drawerSize = drawerRef.current.getBoundingClientRect().right - drawerRef.current.getBoundingClientRect().left;
      }
    } else if (isInlineLayout && (position === 'start' || position === 'left')) {
      if (isRTL) {
        splitterPos = splitterRef.current.getBoundingClientRect().left - panel.current.getBoundingClientRect().right;
        drawerSize = drawerRef.current.getBoundingClientRect().left - drawerRef.current.getBoundingClientRect().right;
      } else {
        splitterPos = splitterRef.current.getBoundingClientRect().right - panel.current.getBoundingClientRect().left;
        drawerSize = drawerRef.current.getBoundingClientRect().right - drawerRef.current.getBoundingClientRect().left;
      }
    } else if (position === 'end' || position === 'right') {
      if (isRTL) {
        splitterPos = sizeEl.getBoundingClientRect().left - splitterRef.current.getBoundingClientRect().right;
        drawerSize = sizeEl.getBoundingClientRect().left - sizeEl.getBoundingClientRect().right;
      } else {
        splitterPos = sizeEl.getBoundingClientRect().right - splitterRef.current.getBoundingClientRect().left;
        drawerSize = sizeEl.getBoundingClientRect().right - sizeEl.getBoundingClientRect().left;
      }
    } else if (position === 'start' || position === 'left') {
      if (isRTL) {
        splitterPos = splitterRef.current.getBoundingClientRect().left - sizeEl.getBoundingClientRect().right;
        drawerSize = sizeEl.getBoundingClientRect().left - sizeEl.getBoundingClientRect().right;
      } else {
        splitterPos = splitterRef.current.getBoundingClientRect().right - sizeEl.getBoundingClientRect().left;
        drawerSize = sizeEl.getBoundingClientRect().right - sizeEl.getBoundingClientRect().left;
      }
    } else if (position === 'bottom') {
      splitterPos = sizeEl.getBoundingClientRect().bottom - splitterRef.current.getBoundingClientRect().top;
      drawerSize = sizeEl.getBoundingClientRect().bottom - sizeEl.getBoundingClientRect().top;
    }

    const newSplitterPos = (splitterPos / drawerSize) * 100;
    return Math.round((newSplitterPos + Number.EPSILON) * 100) / 100;
  };

  const getPanelSize = () => {
    const rect = panel.current.getBoundingClientRect();
    return position === 'bottom' ? rect.height : rect.width;
  };

  const resizeTo = (size: number) => {
    if (position === 'bottom') {
      panel.current.style.overflowAnchor = 'none';
    }
    panel.current.style.setProperty(cssPanelMdFlexBasis.name, `${size}px`);
    lastSize.current = size;
    setSeparatorValue(calcValueNow());
  };

  const startResize = (start: Pick<MouseEvent, 'clientX' | 'clientY'>, touchId?: number) => {
    if (stopResize.current) {
      return;
    }
    const ownerDocument = panel.current.ownerDocument;
    const drawer = drawerRef?.current;
    const resizingClass = styles.modifiers.resizing;
    const isTouch = touchId !== undefined;
    const isBottom = position === 'bottom';
    const isStart = position === 'start' || position === 'left';
    const isRTL = getLanguageDirection(panel.current) === 'rtl';
    const initialSize = getPanelSize();
    lastSize.current = initialSize;
    let moved = false;

    const getPoint = (event: MouseEvent | TouchEvent) =>
      'changedTouches' in event
        ? Array.from(event.changedTouches).find(({ identifier }) => identifier === touchId)
        : event;

    const move = (event: MouseEvent | TouchEvent) => {
      const point = getPoint(event);
      if (!point) {
        return;
      }
      if (isTouch) {
        event.preventDefault();
      }
      event.stopPropagation();
      const dx = point.clientX - start.clientX;
      const dy = point.clientY - start.clientY;
      moved ||= Math.max(Math.abs(dx), Math.abs(dy)) >= activationThreshold;
      if (moved || !onSplitterActivate) {
        const delta = isBottom ? -dy : dx * (isStart === isRTL ? -1 : 1);
        resizeTo(initialSize + delta);
      }
    };
    const end = (event: MouseEvent | TouchEvent) => {
      if (!getPoint(event) || ('button' in event && event.button !== 0)) {
        return;
      }
      const appliedSize = getPanelSize();
      if (isTouch && onSplitterActivate && event.cancelable) {
        event.preventDefault();
      }
      cleanup();
      onResize?.(event, lastSize.current, id);
      if (moved || lastSize.current !== initialSize) {
        onSizeChange?.(appliedSize);
      } else {
        onSplitterActivate?.(event);
      }
    };
    const cancel = (event: TouchEvent) => {
      if (getPoint(event)) {
        cleanup();
      }
    };
    const cleanup = () => {
      drawer?.classList.remove(resizingClass);
      ownerDocument.removeEventListener('mousemove', move);
      ownerDocument.removeEventListener('mouseup', end);
      ownerDocument.removeEventListener('touchmove', move);
      ownerDocument.removeEventListener('touchend', end);
      ownerDocument.removeEventListener('touchcancel', cancel);
      ownerDocument.defaultView?.removeEventListener('blur', cleanup);
      stopResize.current = undefined;
    };
    stopResize.current = cleanup;
    drawer?.classList.add(resizingClass);
    ownerDocument.defaultView?.addEventListener('blur', cleanup);
    if (isTouch) {
      ownerDocument.addEventListener('touchmove', move, { passive: false });
      ownerDocument.addEventListener('touchend', end);
      ownerDocument.addEventListener('touchcancel', cancel);
    } else {
      ownerDocument.addEventListener('mousemove', move);
      ownerDocument.addEventListener('mouseup', end);
    }
  };

  const handleTouchStart = (event: React.TouchEvent) => {
    event.stopPropagation();
    const touch = event.changedTouches[0];
    if (touch) {
      startResize(touch, touch.identifier);
    }
  };

  const handleMousedown = (event: React.MouseEvent) => {
    if (event.button === 0) {
      event.stopPropagation();
      event.preventDefault();
      startResize(event.nativeEvent);
    }
  };

  const handleKeys = (e: React.KeyboardEvent) => {
    const isRTL = getLanguageDirection(panel.current) === 'rtl';

    const key = e.key;
    if (
      key !== 'Escape' &&
      key !== 'Enter' &&
      key !== 'ArrowUp' &&
      key !== 'ArrowDown' &&
      key !== 'ArrowLeft' &&
      key !== 'ArrowRight'
    ) {
      if (stopResize.current) {
        e.preventDefault();
      }
      return;
    }
    e.preventDefault();

    if (key === 'Escape' || key === 'Enter') {
      onResize?.(e, lastSize.current, id);
      if (key === 'Enter') {
        onSplitterActivate?.(e);
      }
      return;
    }
    const size = getPanelSize();
    let delta = 0;
    if (key === 'ArrowRight') {
      if (isRTL) {
        delta = position === 'left' || position === 'start' ? -increment : increment;
      } else {
        delta = position === 'left' || position === 'start' ? increment : -increment;
      }
    } else if (key === 'ArrowLeft') {
      if (isRTL) {
        delta = position === 'left' || position === 'start' ? increment : -increment;
      } else {
        delta = position === 'left' || position === 'start' ? -increment : increment;
      }
    } else if (key === 'ArrowUp') {
      delta = increment;
    } else if (key === 'ArrowDown') {
      delta = -increment;
    }
    resizeTo(size + delta);
    const appliedSize = getPanelSize();
    if (appliedSize !== size) {
      onSizeChange?.(appliedSize);
    }
  };
  const boundaryCssVars: any = {};
  if (defaultSize) {
    boundaryCssVars[cssPanelMdFlexBasis.name] = defaultSize;
  }
  if (minSize) {
    boundaryCssVars[cssPanelMdFlexBasisMin.name] = minSize;
  }
  if (maxSize) {
    boundaryCssVars[cssPanelMdFlexBasisMax.name] = maxSize;
  }

  const isValidFocusTrap = focusTrap?.enabled && !isStatic;
  const Component = isValidFocusTrap ? FocusTrap : 'div';

  const focusTrapProps = {
    tabIndex: -1,
    'aria-modal': true,
    role: 'dialog',
    active: isFocusTrapActive,
    'aria-labelledby': focusTrap?.['aria-labelledby'] || id || panelId,
    focusTrapOptions: {
      fallbackFocus: () => panel.current,
      onActivate: () => {
        if (previouslyFocusedElement.current !== document.activeElement) {
          previouslyFocusedElement.current = document.activeElement;
        }
      },
      onDeactivate: () => {
        previouslyFocusedElement.current &&
          previouslyFocusedElement.current.focus &&
          previouslyFocusedElement.current.focus();
      },
      clickOutsideDeactivates: true,
      returnFocusOnDeactivate: false,
      // FocusTrap's initialFocus can accept false as a value to prevent initial focus.
      // We want to prevent this in case false is ever passed in.
      initialFocus: focusTrap?.elementToFocusOnExpand || undefined,
      escapeDeactivates: false
    }
  };

  return (
    <Component
      {...(isValidFocusTrap && focusTrapProps)}
      id={id || panelId}
      className={css(
        styles.drawerPanel,
        isResizable && styles.modifiers.resizable,
        hasNoGlass && 'pf-m-no-glass',
        isGlass && styles.modifiers.glass,
        isPlain && styles.modifiers.plain,
        isNoPlainOnGlass && styles.modifiers.noPlainOnGlass,
        hasNoBorder && styles.modifiers.noBorder,
        formatBreakpointMods(widths, styles),
        colorVariant === DrawerColorVariant.noBackground && styles.modifiers.noBackground,
        colorVariant === DrawerColorVariant.secondary && styles.modifiers.secondary,
        className
      )}
      onTransitionEnd={(ev) => {
        if ((ev.target as HTMLElement) === panel.current) {
          if (!hidden && ev.nativeEvent.propertyName === 'transform') {
            onExpand(ev);
          }
          setIsExpandedInternal(!hidden);
          // We also need to collapse the space when the panel is hidden to prevent automation from scrolling to it
          if (hidden && ev.nativeEvent.propertyName === 'transform') {
            setShouldCollapseSpace(true);
          }
          if (isValidFocusTrap && ev.nativeEvent.propertyName === 'transform') {
            setIsFocusTrapActive((prevIsFocusTrapActive) => !prevIsFocusTrapActive);
          }
        }
      }}
      hidden={hidden}
      style={{
        ...((defaultSize || minSize || maxSize) && boundaryCssVars),
        ...style
      }}
      {...(shouldCollapseSpace && { inert: IS_INERT })}
      {...props}
      ref={panel}
    >
      {isExpandedInternal && (
        <Fragment>
          {isResizable && (
            <Fragment>
              <div
                className={css(
                  styles.drawerSplitter,
                  position !== 'bottom' && styles.modifiers.vertical,
                  splitterClassName
                )}
                role="separator"
                tabIndex={0}
                aria-orientation={position === 'bottom' ? 'horizontal' : 'vertical'}
                aria-label={resizeAriaLabel}
                aria-valuenow={separatorValue}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-controls={id || panelId}
                onMouseDown={handleMousedown}
                onKeyDown={handleKeys}
                onTouchStart={handleTouchStart}
                ref={setSplitterRef}
              >
                {hasSplitterHandle && <div className={css(styles.drawerSplitterHandle)} aria-hidden></div>}
              </div>
              <div className={css(styles.drawerPanelMain)}>{children}</div>
            </Fragment>
          )}
          {!isResizable && children}
        </Fragment>
      )}
    </Component>
  );
};
DrawerPanelContent.displayName = 'DrawerPanelContent';
