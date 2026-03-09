import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasks as tasksApi } from '../services/api';
import { Task } from '../types';

export const useTasks = (sprintId?: string) => {
  const queryClient = useQueryClient();
  const params = sprintId ? { sprintId } : undefined;

  const { data: taskList = [], isLoading } = useQuery({
    queryKey: ['tasks', sprintId],
    queryFn: () => tasksApi.getAll(params)
  });

  const createTask = useMutation({
    mutationFn: tasksApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['backlog'] });
    }
  });

  const updateTask = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Task> }) =>
      tasksApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['history'] });
    }
  });

  const moveTask = useMutation({
    mutationFn: ({ id, status, sprintId: sid }: { id: string; status: string; sprintId?: string | null }) =>
      tasksApi.move(id, { status, sprintId: sid }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      const previous = queryClient.getQueryData(['tasks', sprintId]);
      queryClient.setQueryData(['tasks', sprintId], (old: Task[] = []) =>
        old.map(t => t._id === id ? { ...t, status: status as Task['status'] } : t)
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(['tasks', sprintId], context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['backlog'] });
    }
  });

  const deleteTask = useMutation({
    mutationFn: tasksApi.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] })
  });

  return { taskList, isLoading, createTask, updateTask, moveTask, deleteTask };
};

export const useBacklog = () => {
  const queryClient = useQueryClient();

  const { data: backlogTasks = [], isLoading } = useQuery({
    queryKey: ['backlog'],
    queryFn: tasksApi.getBacklog
  });

  const addToSprint = useMutation({
    mutationFn: ({ taskId, sprintId }: { taskId: string; sprintId: string }) =>
      tasksApi.addToSprint(taskId, sprintId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['backlog'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    }
  });

  return { backlogTasks, isLoading, addToSprint };
};
