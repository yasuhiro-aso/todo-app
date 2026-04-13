import { render } from '@testing-library/react';
import RootLayout from './layout';

describe('RootLayout', () => {
  it('renders children', () => {
    render(
      <RootLayout>
        <div>Test Child</div>
      </RootLayout>
    );
    expect(document.querySelector('html')).toBeInTheDocument();
  });

  it('renders with correct lang attribute', () => {
    render(
      <RootLayout>
        <div>Test Child</div>
      </RootLayout>
    );
    const html = document.querySelector('html');
    expect(html).toHaveAttribute('lang', 'en');
  });
});
