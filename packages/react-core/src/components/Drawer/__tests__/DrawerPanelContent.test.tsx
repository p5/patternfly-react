import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import cssPanelMdFlexBasis from '@patternfly/react-tokens/dist/esm/c_drawer__panel_md_FlexBasis';
import { DrawerPanelContent } from '../DrawerPanelContent';
import { Drawer } from '../Drawer';
import styles from '@patternfly/react-styles/css/components/Drawer/drawer';

test(`Renders with only class ${styles.drawerPanel} by default`, () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).toHaveClass(styles.drawerPanel, { exact: true });
});

test(`Renders with class ${styles.modifiers.noBackground} when deprecated colorVariant="no-background" is used`, () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent colorVariant="no-background">Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).toHaveClass(styles.modifiers.noBackground);
});

test(`Renders with class ${styles.modifiers.secondary} when colorVariant="secondary"`, () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent colorVariant="secondary">Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).toHaveClass(styles.modifiers.secondary);
});

jest.mock('../../../helpers/GenerateId/GenerateId');

function mockPanelSize(panel: HTMLElement) {
  jest.spyOn(panel, 'getBoundingClientRect').mockImplementation(() => {
    const requested = parseFloat(panel.style.getPropertyValue(cssPanelMdFlexBasis.name)) || 200;
    const width = Math.min(220, requested);
    return { x: 0, y: 0, width, height: 400, left: 0, right: width, top: 0, bottom: 400, toJSON: () => ({}) };
  });
}

test('Reports splitter activation separately from resize and exposes the splitter ref', () => {
  const onSplitterActivate = jest.fn();
  const onSizeChange = jest.fn();
  const onResize = jest.fn();
  const splitterRef = createRef<HTMLDivElement>();
  render(
    <Drawer isExpanded position="start">
      <DrawerPanelContent
        id="panel"
        data-testid="panel"
        isResizable
        {...{ onSplitterActivate, onSizeChange, onResize, splitterRef }}
      />
    </Drawer>
  );
  mockPanelSize(screen.getByTestId('panel'));
  const splitter = screen.getByRole('separator');
  expect(splitterRef.current).toBe(splitter);

  fireEvent.mouseDown(splitter, { clientX: 200 });
  fireEvent.mouseMove(document, { clientX: 202 });
  fireEvent.mouseUp(document, { clientX: 202 });
  expect(onSplitterActivate).toHaveBeenCalledTimes(1);
  expect(onSizeChange).not.toHaveBeenCalled();
  expect(onResize).toHaveBeenCalledWith(expect.objectContaining({ type: 'mouseup' }), 200, 'panel');

  fireEvent.mouseDown(splitter, { clientX: 200 });
  fireEvent.mouseMove(document, { clientX: 240 });
  fireEvent.mouseMove(document, { clientX: 200 });
  fireEvent.mouseUp(document, { clientX: 200 });
  expect(onSplitterActivate).toHaveBeenCalledTimes(1);
  expect(onSizeChange).toHaveBeenLastCalledWith(200);

  fireEvent.mouseDown(splitter, { clientX: 200 });
  fireEvent.mouseMove(document, { clientX: 240 });
  fireEvent.mouseUp(document, { clientX: 240 });
  expect(onSizeChange).toHaveBeenLastCalledWith(220);
  expect(onResize).toHaveBeenLastCalledWith(expect.objectContaining({ type: 'mouseup' }), 240, 'panel');

  fireEvent.keyDown(splitter, { key: 'Enter' });
  expect(onSplitterActivate).toHaveBeenCalledTimes(2);
  fireEvent.keyDown(splitter, { key: 'Escape' });
  expect(onSplitterActivate).toHaveBeenCalledTimes(2);
  fireEvent.keyDown(splitter, { key: 'ArrowLeft' });
  expect(onSizeChange).toHaveBeenLastCalledWith(215);
  expect(onResize).toHaveBeenCalledTimes(5);
});

test('An unfinished resize does not affect a different Drawer', () => {
  const firstChange = jest.fn();
  const secondChange = jest.fn();
  const { unmount } = render(
    <Drawer isExpanded position="start">
      <DrawerPanelContent isResizable data-testid="first panel" resizeAriaLabel="First" onSizeChange={firstChange} />
    </Drawer>
  );
  render(
    <Drawer isExpanded position="start">
      <DrawerPanelContent isResizable data-testid="second panel" resizeAriaLabel="Second" onSizeChange={secondChange} />
    </Drawer>
  );
  mockPanelSize(screen.getByTestId('first panel'));
  mockPanelSize(screen.getByTestId('second panel'));
  fireEvent.mouseDown(screen.getByRole('separator', { name: 'First' }), { clientX: 200 });
  unmount();
  fireEvent.mouseDown(screen.getByRole('separator', { name: 'Second' }), { clientX: 200 });
  fireEvent.mouseMove(document, { clientX: 210 });
  fireEvent.mouseUp(document, { clientX: 210 });
  expect(firstChange).not.toHaveBeenCalled();
  expect(secondChange).toHaveBeenCalledWith(210);
});

test('Supports styling the splitter without the default handle', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent isResizable splitterClassName="custom-splitter" hasSplitterHandle={false} />
    </Drawer>
  );
  const splitter = screen.getByRole('separator', { name: 'Resize' });
  expect(splitter).toHaveClass(styles.drawerSplitter, 'custom-splitter');
  expect(splitter).toBeEmptyDOMElement();
  expect(splitter).toHaveAttribute('tabindex', '0');
});

test('A touch cancellation does not activate the splitter or report a resize', () => {
  const onSplitterActivate = jest.fn();
  const onSizeChange = jest.fn();
  render(
    <Drawer isExpanded position="start">
      <DrawerPanelContent isResizable {...{ onSplitterActivate, onSizeChange }} />
    </Drawer>
  );
  const touch = { identifier: 1, clientX: 200, clientY: 0 };
  fireEvent.touchStart(screen.getByRole('separator'), { changedTouches: [touch] });
  fireEvent.touchCancel(document, { changedTouches: [touch] });
  fireEvent.touchEnd(document, { changedTouches: [touch] });
  expect(onSplitterActivate).not.toHaveBeenCalled();
  expect(onSizeChange).not.toHaveBeenCalled();

  fireEvent.touchStart(screen.getByRole('separator'), { changedTouches: [touch] });
  fireEvent.touchEnd(document, { changedTouches: [touch] });
  expect(onSplitterActivate).toHaveBeenCalledTimes(1);
});

test('Does not render with aria-labelledby by default', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).not.toHaveAccessibleName();
});

test('Renders with aria-labelledby when focusTrap.enabled is true', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent focusTrap={{ enabled: true }}>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).toHaveAccessibleName('Drawer panel content');
});

test('Renders with aria-labelledby when id is passed in', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent id="drawer-panel-content" focusTrap={{ enabled: true }}>
        Drawer panel content
      </DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).toHaveAccessibleName('Drawer panel content');
});

test('Renders with custom aria-labelledby', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent focusTrap={{ enabled: true, 'aria-labelledby': 'drawer-panel-title' }}>
        <span id="drawer-panel-title">Title</span>
        <span>Drawer panel content</span>
      </DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content').parentElement).toHaveAccessibleName('Title');
});

test('Does not render with aria-modal="true" by default', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).not.toHaveAttribute('aria-modal');
});

test('Renders with aria-modal="true" when focusTrap.enabled is true', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent focusTrap={{ enabled: true }}>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).toHaveAttribute('aria-modal', 'true');
});

test('Does not render with role="dialog" by default', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('Renders with role="dialog" when focusTrap.enabled is true', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent focusTrap={{ enabled: true }}>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByRole('dialog')).toBeInTheDocument();
});

test('Does not render with inert when drawer is expanded', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent data-testid="drawer-content">Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByTestId('drawer-content')).not.toHaveAttribute('inert');
});

test('Renders with inert when drawer is collapsed', () => {
  render(
    <Drawer>
      <DrawerPanelContent data-testid="drawer-content">Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByTestId('drawer-content')).toHaveAttribute('inert');
});

test('Applies style prop as expected', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent style={{ backgroundColor: 'red', padding: '20px' }}>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  const panelContent = screen.getByText('Drawer panel content');
  expect(panelContent).toHaveStyle({ backgroundColor: 'red', padding: '20px' });
});

test('Style prop overrides boundaryCssVars', () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent
        defaultSize="200px"
        minSize="100px"
        maxSize="400px"
        style={{
          '--pf-v6-c-drawer__panel--md--FlexBasis': '300px',
          '--pf-v6-c-drawer__panel--md--FlexBasis--min': '150px',
          '--pf-v6-c-drawer__panel--md--FlexBasis--max': '500px'
        }}
      >
        Drawer panel content
      </DrawerPanelContent>
    </Drawer>
  );

  const panelContent = screen.getByText('Drawer panel content');
  expect(panelContent).toHaveStyle({
    '--pf-v6-c-drawer__panel--md--FlexBasis': '300px',
    '--pf-v6-c-drawer__panel--md--FlexBasis--min': '150px',
    '--pf-v6-c-drawer__panel--md--FlexBasis--max': '500px'
  });
});

test(`Renders with class 'pf-m-no-glass' when hasNoGlass is true`, () => {
  render(
    <Drawer isExpanded isPill>
      <DrawerPanelContent hasNoGlass>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).toHaveClass('pf-m-no-glass');
});

test(`Renders with class ${styles.modifiers.glass} when isGlass is true`, () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent isGlass>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).toHaveClass(styles.modifiers.glass);
});

test(`Renders with class ${styles.modifiers.plain} when isPlain is true`, () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent isPlain>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).toHaveClass(styles.modifiers.plain);
});

test(`Renders with class ${styles.modifiers.noPlainOnGlass} when isNoPlainOnGlass is true`, () => {
  render(
    <Drawer isExpanded>
      <DrawerPanelContent isNoPlainOnGlass>Drawer panel content</DrawerPanelContent>
    </Drawer>
  );

  expect(screen.getByText('Drawer panel content')).toHaveClass(styles.modifiers.noPlainOnGlass);
});
