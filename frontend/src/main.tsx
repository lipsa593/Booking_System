import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';

// Cache API responses and share requests between frontend components.
const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			retry: 1,
		},
	},
});

// Find the root element from index.html where React will render the app.
const rootElement = document.getElementById('root');

if (!rootElement) {
	throw new Error('Could not find the app root element in index.html.');
}

// StrictMode helps React point out common development issues.
createRoot(rootElement).render(
	<QueryClientProvider client={queryClient}>
		<App />
	</QueryClientProvider>,
);
