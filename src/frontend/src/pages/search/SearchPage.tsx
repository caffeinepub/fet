import { useState } from 'react';
import { Input } from '../../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { useSearchUsers, useSearchPosts } from '../../hooks/useQueries';
import UserResultRow from '../../components/search/UserResultRow';
import PostResultCard from '../../components/search/PostResultCard';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import { Search } from 'lucide-react';
import { useDebounce } from 'react-use';

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');

  useDebounce(() => setDebouncedTerm(searchTerm), 500, [searchTerm]);

  const { data: users, isLoading: usersLoading } = useSearchUsers(debouncedTerm);
  const { data: posts, isLoading: postsLoading } = useSearchPosts(debouncedTerm);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Search</h1>
        <Input
          type="search"
          placeholder="Search users and posts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full"
        />
      </div>

      {!debouncedTerm ? (
        <EmptyState
          icon={Search}
          title="Start searching"
          description="Search for users and posts by typing above"
        />
      ) : (
        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="posts">Posts</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="mt-6">
            {usersLoading ? (
              <LoadingState message="Searching users..." />
            ) : users && users.length > 0 ? (
              <div className="space-y-3">
                {users.map((user) => (
                  <UserResultRow key={user.principal} userResult={user} />
                ))}
              </div>
            ) : (
              <EmptyState icon={Search} title="No users found" />
            )}
          </TabsContent>

          <TabsContent value="posts" className="mt-6">
            {postsLoading ? (
              <LoadingState message="Searching posts..." />
            ) : posts && posts.length > 0 ? (
              <div className="space-y-6">
                {posts.map((post) => (
                  <PostResultCard key={post.id.toString()} post={post} />
                ))}
              </div>
            ) : (
              <EmptyState icon={Search} title="No posts found" />
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
