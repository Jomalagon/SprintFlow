import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sprints as sprintsApi } from '../services/api';
import { useAppStore } from '../store/useAppStore';
import { Sprint } from '../types';
import { useEffect } from 'react';

export const useSprints = () => {
  const { setActiveSprint, setSprints } = useAppStore();
  const queryClient = useQueryClient();

  const { data: sprintList = [], isLoading } = useQuery({
    queryKey: ['sprints'],
    queryFn: sprintsApi.getAll
  });

  useEffect(() => {
    if (sprintList.length > 0) {
      setSprints(sprintList);
      const active = sprintList.find((s: Sprint) => s.status === 'Activo');
      if (active) setActiveSprint(active);
    }
  }, [sprintList, setActiveSprint, setSprints]);

  const createSprint = useMutation({
    mutationFn: sprintsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sprints'] })
  });

  const closeSprint = useMutation({
    mutationFn: (id: string) => sprintsApi.close(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sprints'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    }
  });

  return { sprintList, isLoading, createSprint, closeSprint };
};
