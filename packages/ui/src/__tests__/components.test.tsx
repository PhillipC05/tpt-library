import { describe, it, expect } from 'vitest';
import {
  Button,
  Card,
  Badge,
  Input,
  Label,
  Alert,
  EmptyState,
  LoadingState,
} from '../index.js';

describe('UI Components', () => {
  describe('Button', () => {
    it('is exported and is a function', () => {
      expect(typeof Button).toBe('function');
    });

    it('has correct default variant classes via snapshot', () => {
      const element = Button({ children: 'Click' });
      expect(element.props.className).toContain('bg-blue-600');
    });

    it('applies secondary variant classes', () => {
      const element = Button({ variant: 'secondary', children: 'Cancel' });
      expect(element.props.className).toContain('bg-slate-100');
    });

    it('applies ghost variant classes', () => {
      const element = Button({ variant: 'ghost', children: 'Ghost' });
      expect(element.props.className).toContain('bg-transparent');
    });

    it('applies danger variant classes', () => {
      const element = Button({ variant: 'danger', children: 'Delete' });
      expect(element.props.className).toContain('bg-red-600');
    });

    it('passes additional props', () => {
      const element = Button({ children: 'Test', disabled: true, type: 'submit' });
      expect(element.props.disabled).toBe(true);
      expect(element.props.type).toBe('submit');
    });
  });

  describe('Card', () => {
    it('is exported and is a function', () => {
      expect(typeof Card).toBe('function');
    });

    it('renders children', () => {
      const element = Card({ children: 'Card content' });
      expect(element.props.children).toBe('Card content');
    });

    it('has rounded-lg class', () => {
      const element = Card({ children: 'Test' });
      expect(element.props.className).toContain('rounded-lg');
    });
  });

  describe('Badge', () => {
    it('is exported and is a function', () => {
      expect(typeof Badge).toBe('function');
    });

    it('renders with default variant', () => {
      const element = Badge({ children: 'Tag' });
      expect(element.props.className).toContain('bg-slate-100');
    });

    it('renders with success variant', () => {
      const element = Badge({ variant: 'success', children: 'Active' });
      expect(element.props.className).toContain('bg-green-100');
    });

    it('renders with danger variant', () => {
      const element = Badge({ variant: 'danger', children: 'Overdue' });
      expect(element.props.className).toContain('bg-red-100');
    });

    it('renders with warning variant', () => {
      const element = Badge({ variant: 'warning', children: 'Pending' });
      expect(element.props.className).toContain('bg-amber-100');
    });

    it('renders with info variant', () => {
      const element = Badge({ variant: 'info', children: 'Info' });
      expect(element.props.className).toContain('bg-blue-100');
    });
  });

  describe('Input', () => {
    it('is exported and is a function', () => {
      expect(typeof Input).toBe('function');
    });

    it('renders with default classes', () => {
      const element = Input({});
      expect(element.props.className).toContain('w-full');
    });

    it('passes placeholder', () => {
      const element = Input({ placeholder: 'Search...' });
      expect(element.props.placeholder).toBe('Search...');
    });

    it('passes type', () => {
      const element = Input({ type: 'email' });
      expect(element.props.type).toBe('email');
    });
  });

  describe('Label', () => {
    it('is exported and is a function', () => {
      expect(typeof Label).toBe('function');
    });

    it('renders children', () => {
      const element = Label({ children: 'Email' });
      expect(element.props.children[0]).toBe('Email');
    });

    it('shows required asterisk when required is true', () => {
      const element = Label({ children: 'Name', required: true });
      const children = element.props.children;
      const asterisk = children.find(
        (c: React.ReactElement) => c?.props?.className?.includes('text-red-500'),
      );
      expect(asterisk).toBeDefined();
      expect(asterisk.props.children).toBe('*');
    });

    it('does not show asterisk when required is false', () => {
      const element = Label({ children: 'Name' });
      const children = element.props.children;
      if (Array.isArray(children)) {
        const asterisk = children.find(
          (c: React.ReactElement) => c?.props?.className?.includes('text-red-500'),
        );
        expect(asterisk).toBeUndefined();
      }
    });
  });

  describe('Alert', () => {
    it('is exported and is a function', () => {
      expect(typeof Alert).toBe('function');
    });

    it('renders with default info variant', () => {
      const element = Alert({ children: 'Notice' });
      expect(element.props.className).toContain('bg-blue-50');
    });

    it('renders with success variant', () => {
      const element = Alert({ variant: 'success', children: 'Saved' });
      expect(element.props.className).toContain('bg-green-50');
    });

    it('renders with warning variant', () => {
      const element = Alert({ variant: 'warning', children: 'Careful' });
      expect(element.props.className).toContain('bg-amber-50');
    });

    it('renders with error variant', () => {
      const element = Alert({ variant: 'error', children: 'Failed' });
      expect(element.props.className).toContain('bg-red-50');
    });

    it('has role="alert"', () => {
      const element = Alert({ children: 'Notice' });
      expect(element.props.role).toBe('alert');
    });
  });

  describe('EmptyState', () => {
    it('is exported and is a function', () => {
      expect(typeof EmptyState).toBe('function');
    });

    it('renders title', () => {
      const element = EmptyState({ title: 'No results' });
      const h3 = element.props.children[0];
      expect(h3.props.children).toBe('No results');
    });

    it('renders description when provided', () => {
      const element = EmptyState({ title: 'Empty', description: 'Nothing here' });
      const p = element.props.children[1];
      expect(p.props.children).toBe('Nothing here');
    });

    it('does not render description when omitted', () => {
      const element = EmptyState({ title: 'Empty' });
      const p = element.props.children[1];
      expect(p).toBeFalsy();
    });
  });

  describe('LoadingState', () => {
    it('is exported and is a function', () => {
      expect(typeof LoadingState).toBe('function');
    });

    it('has role="status"', () => {
      const element = LoadingState({});
      expect(element.props.role).toBe('status');
    });

    it('contains an SVG spinner', () => {
      const element = LoadingState({});
      const svg = element.props.children[0];
      expect(svg.type).toBe('svg');
      expect(svg.props.className).toContain('animate-spin');
    });

    it('has sr-only loading text', () => {
      const element = LoadingState({});
      const srOnly = element.props.children[1];
      expect(srOnly.props.children).toBe('Loading...');
      expect(srOnly.props.className).toContain('sr-only');
    });
  });
});
