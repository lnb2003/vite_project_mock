export const demoMode = import.meta.env.VITE_ENABLE_MOCK !== 'false'
export const apiBase = demoMode ? '/api' : import.meta.env.VITE_APP_BASE_API
export const uploadUrl = `${apiBase}/admin/product/fileUpload`
