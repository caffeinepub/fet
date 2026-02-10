import { createRouter, RouterProvider, createRoute, createRootRoute, Outlet, redirect } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import FeedPage from './pages/feed/FeedPage';
import ProfilePage from './pages/profile/ProfilePage';
import EditProfilePage from './pages/profile/EditProfilePage';
import FollowersListPage from './pages/profile/FollowersListPage';
import FollowingListPage from './pages/profile/FollowingListPage';
import CreatePostPage from './pages/post/CreatePostPage';
import PostDetailPage from './pages/post/PostDetailPage';
import SearchPage from './pages/search/SearchPage';
import InboxPage from './pages/messages/InboxPage';
import ConversationPage from './pages/messages/ConversationPage';
import AppLayout from './components/layout/AppLayout';
import ProfileSetupModal from './components/auth/ProfileSetupModal';
import { Toaster } from './components/ui/sonner';
import { ThemeProvider } from 'next-themes';

function AuthenticatedLayout() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const isAuthenticated = !!identity;

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  return (
    <>
      <AppLayout>
        <Outlet />
      </AppLayout>
      {showProfileSetup && <ProfileSetupModal />}
    </>
  );
}

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster />
    </>
  ),
});

const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'authenticated',
  component: AuthenticatedLayout,
  beforeLoad: ({ context }) => {
    const { identity } = context as { identity?: unknown };
    if (!identity) {
      throw redirect({ to: '/login' });
    }
  },
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
});

const signupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/signup',
  component: SignupPage,
});

const feedRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/',
  component: FeedPage,
});

const searchRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/search',
  component: SearchPage,
});

const createPostRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/create',
  component: CreatePostPage,
});

const profileRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/profile/$userId',
  component: ProfilePage,
});

const editProfileRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/profile/edit',
  component: EditProfilePage,
});

const followersRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/profile/$userId/followers',
  component: FollowersListPage,
});

const followingRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/profile/$userId/following',
  component: FollowingListPage,
});

const postDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/post/$postId',
  component: PostDetailPage,
});

const inboxRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/messages',
  component: InboxPage,
});

const conversationRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/messages/$userId',
  component: ConversationPage,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  signupRoute,
  authenticatedRoute.addChildren([
    feedRoute,
    searchRoute,
    createPostRoute,
    profileRoute,
    editProfileRoute,
    followersRoute,
    followingRoute,
    postDetailRoute,
    inboxRoute,
    conversationRoute,
  ]),
]);

function App() {
  const { identity } = useInternetIdentity();

  const router = createRouter({
    routeTree,
    context: { identity },
    defaultPreload: 'intent',
  });

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}

export default App;
