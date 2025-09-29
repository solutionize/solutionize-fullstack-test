import { useState, useEffect } from 'react';
import type { Post, User } from '../types'
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Picker } from '@react-native-picker/picker';

const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('')

  const getUsers = async (): Promise<User[]> => {
    setLoading(true)
    const res = await fetch('http://localhost:3000/users');

    if (res.status !== 200) {
      setError('Could not retrieve posts.')
      setLoading(false)
      return []
    }

    try {
      const data: User[] = await res.json();
      setUsers(data);
      setLoading(false);
      return data
    } catch (e) {
      setError('Failed to parse response from the server.')
      setLoading(false)
      return []
    }
  };

  return { users, getUsers, loading, error }
}

const usePosts = () => {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('')

  const getPosts = async (userId: string | number): Promise<Post[]> => {
    setLoading(true)
    const res = await fetch(`http://localhost:3000/posts/${userId}`);

    if (res.status !== 200) {
      setError('Could not retrieve posts.')
      setLoading(false)
      return []
    }

    try {
      const data: Post[] = await res.json();
      setPosts(data)
      setLoading(false)
      return data
    } catch (e) {
      setError('Failed to parse response from the server.')
      setLoading(false);
      return []
    }
  };

  return { posts, getPosts, loading, error }
}

const UserPicker = ({ users, selectedUser, onUserPick }: { users: User[], selectedUser: number | undefined, onUserPick: (userId: number) => void }) => {
  return <Picker
    selectedValue={`${selectedUser}`}
    onValueChange={(itemValue) => {
      onUserPick(parseInt(itemValue))
    }
    }>
    {users.map((user) => (
      <Picker.Item key={user.id} label={user.name} value={user.id} />
    ))}
  </Picker>
}

const PostList = ({ user }: { user: number }) => {
  const { posts, getPosts, loading } = usePosts()

  useEffect(() => {
    getPosts(user)
  }, [user])

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />

  return <ScrollView>
    {posts.map((post: any) => (
      <View key={post.id} style={{ paddingVertical: 8, paddingHorizontal: 14 }}>
        <Text style={{ fontSize: 17, fontWeight: 'bold', paddingVertical: 7 }}>{post.title}</Text>
        <Text>{post.body}</Text>
      </View>
    ))
    }
  </ScrollView>
}

export default function App() {
  const [selectedUser, setSelectedUser] = useState<number>()
  const { users, getUsers, loading } = useUsers()

  useEffect(() => {
    const main = async () => {
      const _users = await getUsers()
      setSelectedUser(_users[0].id)
    }
    main()
  }, [])

  if (loading) return <View style={{ flex: 1 }}><ActivityIndicator /></View>

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <View style={{ flex: 0.3 }}>
        <UserPicker users={users} selectedUser={selectedUser} onUserPick={setSelectedUser} />
      </View>
      <View style={{ flex: 1 }}>
        {selectedUser ? <PostList user={selectedUser} /> : <Text>Select User</Text>}
      </View>
    </View>
  );
}
