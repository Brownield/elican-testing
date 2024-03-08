import React, {ReactNode, useEffect, useState} from 'react';
import {Error} from '@/shared/ui';

interface ErrorBoundaryProps {
    children?: ReactNode;
}

export const ErrorBoundary: React.FC<ErrorBoundaryProps> = ({children}) => {
    const [hasError, setHasError] = useState(false);
    //@ts-ignore
    const [error, setError] = useState<any>(null);

    useEffect(() => {
        const errorHandler = (error: ErrorEvent) => {
            setHasError(true);
            setError(error.message);
            // Log or handle error as needed
            console.error(error);
        };

        window.addEventListener('error', errorHandler);

        return () => {
            window.removeEventListener('error', errorHandler);
        };
    }, []);

    if (hasError) {
        return <Error/>;
    }

    return <>{children}</>;
};
