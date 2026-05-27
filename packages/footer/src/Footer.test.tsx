import React from 'react';
import { render, screen } from '@testing-library/react';
import Footer from './Footer';

describe('Footer', () => {
  it('renders all section headings', () => {
    render(<Footer />);
    expect(screen.getByText('ABOUT')).toBeInTheDocument();
    expect(screen.getByText('HELP')).toBeInTheDocument();
    expect(screen.getByText('CONTACT')).toBeInTheDocument();
    expect(screen.getByText('FOLLOW US')).toBeInTheDocument();
  });

  it('renders About section links', () => {
    render(<Footer />);
    expect(screen.getByText('Who we are?')).toBeInTheDocument();
    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
  });

  it('renders Help section links', () => {
    render(<Footer />);
    expect(screen.getByText('Support')).toBeInTheDocument();
    expect(screen.getByText('Help Center')).toBeInTheDocument();
  });

  it('renders Contact section links', () => {
    render(<Footer />);
    expect(screen.getByText('Terms & Condition')).toBeInTheDocument();
    expect(screen.getByText('Return & Exchange Policy')).toBeInTheDocument();
  });

  it('renders Follow Us section links', () => {
    render(<Footer />);
    expect(screen.getByText('Facebook')).toBeInTheDocument();
    expect(screen.getByText('Instagram')).toBeInTheDocument();
  });

  it('renders inside a <footer> element', () => {
    render(<Footer />);
    expect(document.querySelector('footer')).toBeInTheDocument();
  });

  it('renders copyright notice', () => {
    render(<Footer />);
    expect(screen.getByText(/greencart haven/i)).toBeInTheDocument();
  });
});
