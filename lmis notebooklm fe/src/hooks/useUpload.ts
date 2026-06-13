import { useCallback, useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { api } from '@/services/api';
import type { Document } from '@/types';

export function useUpload() {
  const { addDocument, updateDocument } = useAppStore();
  const [isDragging, setIsDragging] = useState(false);

  const uploadFile = useCallback(async (file: File) => {
    const id = crypto.randomUUID();
    const doc: Document = {
      id,
      name: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date(),
      status: 'uploading',
      progress: 0,
    };
    addDocument(doc);

    try {
      let response;
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        const text = await file.text();
        response = await api.uploadText(text, (progress) => {
          updateDocument(id, { progress, status: progress < 100 ? 'uploading' : 'processing' });
        });
      } else {
        response = await api.uploadDocument(file, (progress) => {
          updateDocument(id, { progress, status: progress < 100 ? 'uploading' : 'processing' });
        });
      }
      updateDocument(id, { status: 'ready', progress: 100 });
      if (response.summary) {
        useAppStore.getState().updateInsights({ summary: response.summary });
      }
    } catch (err) {
      updateDocument(id, { status: 'error' });
    }
  }, [addDocument, updateDocument]);

  const handleFiles = useCallback((files: FileList | File[]) => {
    Array.from(files).forEach(uploadFile);
  }, [uploadFile]);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => setIsDragging(false), []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  return { uploadFile, handleFiles, isDragging, onDragOver, onDragLeave, onDrop };
}
