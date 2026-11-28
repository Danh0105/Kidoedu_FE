import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

jest.mock('./routes/AdminAppRoutes', () => () => <div>Admin workspace</div>);
jest.mock('./routes/UserAppRoutes', () => () => <div>Storefront</div>);
jest.mock('./hooks/CartContext', () => ({ CartProvider: ({ children }) => children }));
jest.mock('./hooks/LoadPage', () => ({ __esModule: true, default: ({ children }) => children }));

let container;
let root;

beforeEach(() => {
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
});

afterEach(() => {
    act(() => root.unmount());
    container.remove();
    localStorage.clear();
    jest.useRealTimers();
});

function renderAt(path) {
    // This uses a React root directly, so act flushes the render.
    // eslint-disable-next-line testing-library/no-unnecessary-act
    act(() => root.render(
        <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <App />
        </MemoryRouter>
    ));
}

test.each([
    ['/admin/dashboard', 'Admin workspace'],
    ['/login', 'Storefront'],
])('routes %s into the correct workspace', (path, workspace) => {
    renderAt(path);
    expect(container.textContent).toBe(workspace);
});

test('does not sign out an inactive session after five minutes', () => {
    jest.useFakeTimers();
    localStorage.setItem('access_token', 'local-test-session');
    renderAt('/admin/dashboard');

    act(() => jest.advanceTimersByTime(6 * 60 * 1000));

    expect(localStorage.getItem('access_token')).toBe('local-test-session');
    expect(container.textContent).toBe('Admin workspace');
});
