import { post } from '@/utils/http.ts'
import type { FileEntity } from '@/api/file/type.ts'

enum API {
  FILE_UPLOAD_URL = '/sys/file/upload',
  FILE_DOWNLOAD_URL = '/sys/file/download',
}

export const uploadFile = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return post<FileEntity>(API.FILE_UPLOAD_URL, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

export const getFileUrl = async (id: string) => {
  const res = await post<Blob>(`${API.FILE_DOWNLOAD_URL}/${id}`, null, {
    unwrapResponse: false,
    responseType: 'blob',
  })
  return URL.createObjectURL(res.data as unknown as Blob)
}
