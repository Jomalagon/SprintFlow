import { useQuery } from '@tanstack/react-query';
import { users as usersApi } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { useEffect } from 'react';

export const useUsers = () => {
  const { setUsers } = useAppStore();

  const { data: userList = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getAll
  });

  useEffect(() => {
    if (userList.length > 0) setUsers(userList);
  }, [userList, setUsers]);

  return { userList, isLoading };
};
