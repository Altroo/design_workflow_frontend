import '@testing-library/jest-dom';
import { TextEncoder } from 'util';

// --- Mock next-auth ---
jest.mock('next-auth/react', () => ({
	useSession: jest.fn(() => ({
		data: null,
		status: 'unauthenticated',
	})),
	signIn: jest.fn(),
	signOut: jest.fn(),
}));

// --- TextEncoder polyfill ---
global.TextEncoder = TextEncoder;
