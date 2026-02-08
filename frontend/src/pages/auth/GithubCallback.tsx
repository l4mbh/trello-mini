import { useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { githubService } from '../../services/githubService';

const GithubCallback = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const processedRef = useRef(false);

    useEffect(() => {
        const code = searchParams.get('code');
        if (code && !processedRef.current) {
            processedRef.current = true;
            githubService.handleCallback(code)
                .then((response) => {
                    // Send message to opener (UserProfile)
                    if (window.opener) {
                        window.opener.postMessage({ type: 'GITHUB_CONNECTED', data: response }, window.location.origin);
                        window.close();
                    } else {
                        // If not in popup, navigate back to profile
                        navigate('/profile');
                    }
                })
                .catch((error) => {
                    console.error('GitHub callback error:', error);
                    // Handle error (maybe show message then close)
                    if (window.opener) {
                        window.close();
                    } else {
                        navigate('/profile');
                    }
                });
        }
    }, [searchParams, navigate]);

    return (
        <div className="flex items-center justify-center h-screen">
            <div className="text-xl">Connecting to GitHub...</div>
        </div>
    );
};

export default GithubCallback;
