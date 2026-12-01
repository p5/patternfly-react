import { render } from '@testing-library/react';
import { Card } from '../components/Card';
import { setWarningsEnabled } from './devWarning';

const originalNodeEnv = process.env.NODE_ENV;

afterEach(() => {
  process.env.NODE_ENV = originalNodeEnv;
  setWarningsEnabled(true);
  jest.restoreAllMocks();
});

test('reports a usage warning outside production', () => {
  const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
  render(<Card isCompact isLarge />);
  expect(warning).toHaveBeenCalledWith('Card: Cannot use isCompact with isLarge. Defaulting to isCompact');
});

test('omits the warning in production', () => {
  const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
  process.env.NODE_ENV = 'production';
  render(<Card isCompact isLarge />);
  expect(warning).not.toHaveBeenCalled();
});

test('omits the warning if the application disables warnings', () => {
  const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
  setWarningsEnabled(false);
  render(<Card isCompact isLarge />);
  expect(warning).not.toHaveBeenCalled();
});
