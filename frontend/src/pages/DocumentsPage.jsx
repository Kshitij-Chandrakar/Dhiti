import { useCallback, useEffect, useRef, useState } from 'react'

import { apiClient } from '../lib/apiClient'
import { formatFileSize, formatRelativeTime, getApiErrorMessage } from '../lib/uiHelpers'

function normalizeDocument(document) {
  return {
    id: document.document_id,
    name: document.original_filename || document.filename || 'Untitled document',
    type: (document.file_type || '').replace('.', '').toUpperCase() || 'FILE',
    sizeLabel: formatFileSize(document.file_size),
    uploadedAtLabel: formatRelativeTime(document.upload_date),
  }
}

export function DocumentsPage() {
  const fileInputRef = useRef(null)
  const [documents, setDocuments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isUploading, setIsUploading] = useState(false)
  const [deletingDocumentId, setDeletingDocumentId] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const loadDocuments = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')

    try {
      // Fetch the current user's uploaded files from the backend.
      const response = await apiClient.get('/documents')
      const payload = Array.isArray(response.data) ? response.data : []
      setDocuments(payload.map(normalizeDocument))
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to load your documents.'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadDocuments()
    }, 0)

    return () => window.clearTimeout(timeoutId)
  }, [loadDocuments])

  const handleUploadButtonClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelection = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }

    setIsUploading(true)
    setErrorMessage('')

    try {
      // Send the selected file as multipart/form-data for upload and indexing.
      const formData = new FormData()
      formData.append('file', file)
      await apiClient.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      await loadDocuments()
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to upload the selected document.'))
    } finally {
      setIsUploading(false)
    }
  }

  const handleDeleteDocument = async (documentId) => {
    setDeletingDocumentId(documentId)
    setErrorMessage('')

    try {
      // Deleting a document also removes its stored RAG chunks on the backend.
      await apiClient.delete(`/documents/${documentId}`)
      setDocuments((current) => current.filter((document) => document.id !== documentId))
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to delete this document.'))
    } finally {
      setDeletingDocumentId('')
    }
  }

  return (
    <div className="h-full overflow-y-auto px-4 py-5 sm:px-6 app-scrollbar">
      <section className="rounded-3xl border border-[#e9ddff] bg-white/85 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8f74c8]">Document Library</p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink-900">Your uploaded files</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadDocuments}
              disabled={isLoading || isUploading}
              className="rounded-2xl border border-[#ddcaff] bg-white px-4 py-2 text-sm font-semibold text-[#6a4fb0] transition hover:bg-[#f9f4ff] disabled:cursor-not-allowed disabled:opacity-70"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={handleUploadButtonClick}
              disabled={isUploading}
              className="rounded-2xl border border-[#ddcaff] bg-[#f9f4ff] px-4 py-2 text-sm font-semibold text-[#6a4fb0] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isUploading ? 'Uploading...' : '+ Upload'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              className="hidden"
              onChange={handleFileSelection}
            />
          </div>
        </div>

        {errorMessage ? (
          <div className="mt-4 rounded-xl border border-[#f8bfd7] bg-[#fff4f8] px-3 py-2 text-sm text-[#a63768]">
            {errorMessage}
          </div>
        ) : null}

        {isLoading ? (
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={`document-loading-${index + 1}`} className="h-32 animate-pulse rounded-2xl bg-[#f4edff]" />
            ))}
          </div>
        ) : null}

        {!isLoading && documents.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-[#dbc8ff] bg-[#fbf8ff] px-4 py-6 text-center">
            <p className="text-sm text-[#7e6fa0]">No documents uploaded yet. Upload PDF, DOCX, or TXT files to start.</p>
          </div>
        ) : null}

        {!isLoading && documents.length > 0 ? (
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {documents.map((document) => (
              <article key={document.id} className="rounded-2xl border border-[#eadfff] bg-white p-4 shadow-sm">
                <div className="inline-flex rounded-full bg-[#f7f1ff] px-2.5 py-1 text-[11px] font-semibold text-[#6f5a9d]">
                  {document.type}
                </div>
                <h3 className="mt-3 truncate text-sm font-semibold text-[#3c2e63]">{document.name}</h3>
                <p className="mt-2 text-xs text-[#7e6fa0]">Size: {document.sizeLabel}</p>
                <p className="mt-1 text-xs text-[#7e6fa0]">Uploaded: {document.uploadedAtLabel}</p>
                <button
                  type="button"
                  onClick={() => handleDeleteDocument(document.id)}
                  disabled={deletingDocumentId === document.id}
                  className="mt-3 rounded-xl border border-[#f2c4d8] bg-[#fff6fa] px-3 py-1.5 text-xs font-semibold text-[#a63768] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {deletingDocumentId === document.id ? 'Deleting...' : 'Delete'}
                </button>
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  )
}
