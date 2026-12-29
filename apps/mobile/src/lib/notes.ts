import type { Note, NoteInput } from '@app/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { request } from './session';

const notesKey = ['notes'];

export const useNotes = () =>
  useQuery({ queryKey: notesKey, queryFn: () => request<Note[]>('GET', '/notes') });

/** Creates a note, or updates one when there is an id. */
export function useSaveNote(id?: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: NoteInput) =>
      id ? request<Note>('PATCH', `/notes/${id}`, input) : request<Note>('POST', '/notes', input),
    onSuccess: () => client.invalidateQueries({ queryKey: notesKey }),
  });
}

export function useDeleteNote(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => request<void>('DELETE', `/notes/${id}`),
    onSuccess: () => client.invalidateQueries({ queryKey: notesKey }),
  });
}
