import { useState, useCallback, useEffect } from 'react';
import { fetchSnippets, createSnippet, deleteSnippet } from '../services/api';
import toast from 'react-hot-toast';

export function useSnippets() {
  const [snippets, setSnippets]   = useState([]);
  const [loading, setLoading]     = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchSnippets();
      setSnippets(res.data || []);
    } catch {
      // silently fail on initial load
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = useCallback(async ({ title, language, code }) => {
    try {
      const res = await createSnippet({ title, language, code });
      setSnippets((prev) => [res.data, ...prev]);
      toast.success('Snippet saved!');
      return res.data;
    } catch (err) {
      toast.error(`Save failed: ${err.message}`);
      return null;
    }
  }, []);

  const remove = useCallback(async (id) => {
    try {
      await deleteSnippet(id);
      setSnippets((prev) => prev.filter((s) => s.id !== id));
      toast.success('Snippet deleted');
    } catch (err) {
      toast.error(`Delete failed: ${err.message}`);
    }
  }, []);

  return { snippets, loading, save, remove, reload: load };
}
