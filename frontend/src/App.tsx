import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import { LoginPage } from './pages/auth/LoginPage';
import { VerifyPage } from './pages/auth/VerifyPage';
import Dashboard from './pages/dashboard';
import MainLayout from './layouts/MainLayout';
import { BoardDetailPage } from './pages/boards/BoardDetailPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { PublicRoute } from './components/auth/PublicRoute';
import UserProfile from './pages/users/UserProfile';
import GithubCallback from './pages/auth/GithubCallback';

function App() {
    return (
        <ConfigProvider
            theme={{
                algorithm: theme.darkAlgorithm,
                token: {
                    // dark theme colors
                    colorPrimary: '#1890ff',
                    colorBgContainer: '#1f1f1f',
                    colorBgElevated: '#2a2a2a',
                    colorBorder: '#434343',
                    colorText: '#e8e8e8',
                    colorTextSecondary: '#a8a8a8',
                    borderRadius: 6,
                },
                components: {
                    Modal: {
                        contentBg: '#1f1f1f',
                        headerBg: '#1f1f1f',
                    },
                    Card: {
                        colorBgContainer: '#1f1f1f',
                    },
                    Input: {
                        colorBgContainer: '#141414',
                    },
                    Select: {
                        colorBgContainer: '#141414',
                    },
                },
            }}
        >
            <BrowserRouter>
                <Routes>
                    {/*redirect to dashboard if already logged in */}
                    <Route element={<PublicRoute />}>
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/verify" element={<VerifyPage />} />
                    </Route>

                    {/* redirect to login if not logged in */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<MainLayout><Dashboard /></MainLayout>} />
                        <Route path="/board/:id" element={<MainLayout><BoardDetailPage /></MainLayout>} />
                        <Route path="/user/:id" element={<MainLayout><UserProfile /></MainLayout>} />
                        <Route path="/oauth/callback" element={<GithubCallback />} />
                    </Route>

                    {/* redirect to dashboard if logged in */}
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </BrowserRouter>
        </ConfigProvider>
    );
}

export default App;
