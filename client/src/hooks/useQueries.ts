import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

// ─── Cases ───────────────────────────────────────────────────
export function useCases() {
  return useQuery({ queryKey: ['cases'], queryFn: () => api.get<any[]>('/cases') });
}

export function useCase(id: string) {
  return useQuery({
    queryKey: ['cases', id],
    queryFn: () => api.get<any>(`/cases/${id}`),
    enabled: !!id,
  });
}

export function useCaseStats() {
  return useQuery({ queryKey: ['case-stats'], queryFn: () => api.get<any>('/cases/stats/overview') });
}

export function useUpdateCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.patch(`/cases/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cases'] }),
  });
}

export function useCreateCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => api.post('/cases', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cases'] }),
  });
}

// ─── Tasks ───────────────────────────────────────────────────
export function useTasks(caseId?: string, workstreamId?: string) {
  const params = new URLSearchParams();
  if (caseId) params.set('caseId', caseId);
  if (workstreamId) params.set('workstreamId', workstreamId);
  return useQuery({
    queryKey: ['tasks', caseId, workstreamId],
    queryFn: () => api.get<any[]>(`/tasks?${params}`),
    enabled: !!caseId,
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.patch(`/tasks/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => api.post('/tasks', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

// ─── Documents ───────────────────────────────────────────────
export function useDocuments(caseId?: string) {
  return useQuery({
    queryKey: ['documents', caseId],
    queryFn: () => api.get<any[]>(`/documents?caseId=${caseId}`),
    enabled: !!caseId,
  });
}

export function useUpdateDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.patch(`/documents/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['documents'] }),
  });
}

// ─── Messages ────────────────────────────────────────────────
export function useMessages(caseId?: string, internal?: boolean) {
  const params = new URLSearchParams();
  if (caseId) params.set('caseId', caseId);
  if (internal !== undefined) params.set('internal', String(internal));
  return useQuery({
    queryKey: ['messages', caseId, internal],
    queryFn: () => api.get<any[]>(`/messages?${params}`),
    enabled: !!caseId,
    refetchInterval: 10_000,
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => api.post('/messages', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['messages'] }),
  });
}

// ─── Workstreams ─────────────────────────────────────────────
export function useWorkstreams(caseId?: string) {
  return useQuery({
    queryKey: ['workstreams', caseId],
    queryFn: () => api.get<any[]>(`/workstreams?caseId=${caseId}`),
    enabled: !!caseId,
  });
}

export function useUpdateWorkstream() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.patch(`/workstreams/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['workstreams'] }),
  });
}

// ─── Timeline ────────────────────────────────────────────────
export function useTimeline(caseId?: string) {
  return useQuery({
    queryKey: ['timeline', caseId],
    queryFn: () => api.get<any[]>(`/timeline?caseId=${caseId}`),
    enabled: !!caseId,
  });
}

export function useRecentTimeline() {
  return useQuery({
    queryKey: ['timeline', 'recent'],
    queryFn: () => api.get<any[]>('/timeline/recent'),
  });
}

export function useCreateTimelineEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => api.post('/timeline', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['timeline'] }),
  });
}

// ─── Deadlines ───────────────────────────────────────────────
export function useDeadlines(caseId?: string) {
  const params = caseId ? `?caseId=${caseId}` : '';
  return useQuery({
    queryKey: ['deadlines', caseId],
    queryFn: () => api.get<any[]>(`/deadlines${params}`),
  });
}

export function useCreateDeadline() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => api.post('/deadlines', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['deadlines'] }),
  });
}

// ─── Intake ──────────────────────────────────────────────────
export function useIntake(caseId?: string) {
  return useQuery({
    queryKey: ['intake', caseId],
    queryFn: () => api.get<any[]>(`/intake?caseId=${caseId}`),
    enabled: !!caseId,
  });
}

export function useSubmitIntake() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => api.post('/intake', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['intake'] }),
  });
}

// ─── Profiles ────────────────────────────────────────────────
export function useProfiles() {
  return useQuery({
    queryKey: ['profiles'],
    queryFn: () => api.get<any[]>('/profiles'),
  });
}

export function useDemoUsers() {
  return useQuery({
    queryKey: ['demo-users'],
    queryFn: () => api.get<any[]>('/auth/demo-users'),
  });
}
