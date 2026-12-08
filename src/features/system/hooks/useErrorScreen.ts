import {
	useNavigate,
	useRouter,
	useRouterState,
	type ErrorComponentProps,
} from '@tanstack/react-router';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { isStaleBuildError, reloadOnce } from '@/lib/stale-build';
import { describeError } from '../system.utils';

export function useErrorScreen({ error, reset }: ErrorComponentProps) {
	const router = useRouter();
	const navigate = useNavigate();
	const path = useRouterState({ select: (state) => state.location.href });
	const copy = describeError(error, path);
	const stale = isStaleBuildError(error);

	useEffect(() => {
		if (stale) reloadOnce();
	}, [stale]);

	const retry = () => {
		// Con archivos viejos, reintentar dentro de la app vuelve a fallar: hay que recargar
		if (stale) {
			window.location.reload();
			return;
		}
		reset();
		void router.invalidate();
	};

	const copyDetails = async () => {
		try {
			await navigator.clipboard.writeText(
				`${copy.details}\nFecha: ${new Date().toISOString()}`
			);
			toast.success('Detalles copiados');
		} catch {
			toast.error('No se pudieron copiar los detalles');
		}
	};

	return { ...copy, retry, copyDetails, goHome: () => navigate({ to: '/' }) };
}
