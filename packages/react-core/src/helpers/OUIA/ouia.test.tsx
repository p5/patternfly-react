import { render, screen } from '@testing-library/react';
import { Button } from '../../components/Button';
import { FormSelect } from '../../components/FormSelect';
import { setOUIAEnabled } from './ouia';

const fields = (
  <>
    <Button ouiaId="save">Save</Button>
    <FormSelect aria-label="City" ouiaId="city" />
  </>
);

afterEach(() => setOUIAEnabled(true));

test('adds OUIA attributes by default', () => {
  render(fields);
  expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-ouia-component-id', 'save');
  expect(screen.getByRole('combobox', { name: 'City' })).toHaveAttribute('data-ouia-component-id', 'city');
});

test('omits generated OUIA attributes from class and function components when disabled', () => {
  setOUIAEnabled(false);
  render(fields);
  for (const element of [
    screen.getByRole('button', { name: 'Save' }),
    screen.getByRole('combobox', { name: 'City' })
  ]) {
    expect(element).not.toHaveAttribute('data-ouia-component-type');
    expect(element).not.toHaveAttribute('data-ouia-safe');
    expect(element).not.toHaveAttribute('data-ouia-component-id');
  }
});
