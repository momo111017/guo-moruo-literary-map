import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { About } from './About';

describe('About', () => {
  it('lists both project leads without exposing a student ID', () => {
    render(<About />);

    expect(screen.getByText('李雨韩、费成')).toBeInTheDocument();
    expect(screen.queryByText(/2025141040251/)).not.toBeInTheDocument();
  });
});
