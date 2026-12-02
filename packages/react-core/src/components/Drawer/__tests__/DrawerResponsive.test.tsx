import { render, screen } from '@testing-library/react';
import styles from '@patternfly/react-styles/css/components/Drawer/drawer';
import { Drawer } from '../Drawer';
import { DrawerContent } from '../DrawerContent';
import { DrawerPanelContent } from '../DrawerPanelContent';

test.each([
  ['md', styles.modifiers.inline],
  ['lg', styles.modifiers.inlineOnLg],
  ['xl', styles.modifiers.inlineOnXl],
  ['2xl', styles.modifiers.inlineOn_2xl]
] as const)('Uses the PatternFly inline modifier for the %s breakpoint', (inlineBreakpoint, modifier) => {
  render(<Drawer data-testid="drawer" isInline inlineBreakpoint={inlineBreakpoint} />);
  expect(screen.getByTestId('drawer')).toHaveClass(styles.drawer, modifier, { exact: true });
  expect(screen.getByTestId('drawer')).not.toHaveAttribute('inlineBreakpoint');
});

test('Keeps the panel mounted when the inline layout changes', () => {
  const panelContent = <DrawerPanelContent>Panel content</DrawerPanelContent>;
  const { rerender } = render(
    <Drawer isExpanded inlineBreakpoint="lg">
      <DrawerContent panelContent={panelContent} />
    </Drawer>
  );
  const panel = screen.getByText('Panel content');
  rerender(
    <Drawer isExpanded isInline>
      <DrawerContent panelContent={panelContent} />
    </Drawer>
  );
  expect(screen.getByText('Panel content')).toBe(panel);
});
